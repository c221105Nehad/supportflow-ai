
-- ============================================================
-- SUPPORTFLOW AI
-- Initial PostgreSQL Database Schema
-- Migration: create_supportflow_core_schema
-- ============================================================

begin;

-- ------------------------------------------------------------
-- 1. PRIVATE SCHEMA
-- ------------------------------------------------------------

create schema if not exists private;

revoke all on schema private from public, anon, authenticated;

grant usage on schema private to authenticated;


-- ------------------------------------------------------------
-- 2. ENUM TYPES
-- ------------------------------------------------------------

create type public.workspace_role as enum (
  'owner',
  'admin',
  'agent'
);

create type public.ticket_status as enum (
  'open',
  'pending',
  'resolved'
);

create type public.conversation_priority as enum (
  'low',
  'normal',
  'high',
  'urgent'
);

create type public.conversation_channel as enum (
  'email',
  'chat'
);

create type public.message_sender_type as enum (
  'customer',
  'agent',
  'system'
);

create type public.message_visibility as enum (
  'public',
  'internal'
);


-- ------------------------------------------------------------
-- 3. PROFILES
-- Linked to Supabase Auth users.
-- ------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,

  email text unique,

  full_name text not null,

  avatar_url text,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now()
);


-- ------------------------------------------------------------
-- 4. PROFILE CREATION / EMAIL SYNC
-- ------------------------------------------------------------

create or replace function private.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    avatar_url
  )
  values (
    new.id,
    new.email,

    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Support user'
    ),

    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id)
  do update set
    email = excluded.email;

  return new;
end;
$$;

revoke all on function private.handle_new_user_profile()
from public, anon, authenticated;


-- Populate profiles for any users who already exist.
insert into public.profiles (
  id,
  email,
  full_name,
  avatar_url
)
select
  users.id,
  users.email,

  coalesce(
    nullif(btrim(users.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(users.email, ''), '@', 1), ''),
    'Support user'
  ),

  nullif(users.raw_user_meta_data ->> 'avatar_url', '')

from auth.users as users

on conflict (id)
do update set
  email = excluded.email;


create trigger supportflow_on_auth_user_synced
after insert or update of email on auth.users
for each row
execute function private.handle_new_user_profile();


-- ------------------------------------------------------------
-- 5. WORKSPACES
-- Each organization has its own isolated data.
-- ------------------------------------------------------------

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),

  name text not null,

  slug text not null unique,

  created_by uuid not null
    references public.profiles(id) on delete restrict,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  constraint workspaces_name_length
    check (char_length(btrim(name)) between 2 and 80),

  constraint workspaces_slug_format
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);


-- ------------------------------------------------------------
-- 6. WORKSPACE MEMBERS
-- Connects authenticated users to workspaces.
-- ------------------------------------------------------------

create table public.workspace_members (
  workspace_id uuid not null
    references public.workspaces(id) on delete cascade,

  user_id uuid not null
    references public.profiles(id) on delete cascade,

  role public.workspace_role not null default 'agent',

  joined_at timestamptz not null default now(),

  primary key (workspace_id, user_id)
);


-- ------------------------------------------------------------
-- 7. CUSTOMERS
-- Customer records belonging to a workspace.
-- ------------------------------------------------------------

create table public.customers (
  id uuid primary key default gen_random_uuid(),

  workspace_id uuid not null
    references public.workspaces(id) on delete cascade,

  name text not null,

  email text not null,

  company text,

  avatar_url text,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  constraint customers_name_length
    check (char_length(btrim(name)) > 0),

  constraint customers_email_length
    check (char_length(btrim(email)) > 0),

  unique (workspace_id, id)
);

-- Prevent duplicate customer emails within a workspace.
create unique index customers_workspace_email_unique
on public.customers (workspace_id, lower(email));


-- ------------------------------------------------------------
-- 8. CONVERSATIONS
-- Support tickets and customer conversations.
-- ------------------------------------------------------------

create table public.conversations (
  id uuid primary key default gen_random_uuid(),

  workspace_id uuid not null
    references public.workspaces(id) on delete cascade,

  customer_id uuid not null,

  assignee_id uuid
    references public.profiles(id) on delete set null,

  subject text not null,

  status public.ticket_status not null default 'open',

  priority public.conversation_priority not null default 'normal',

  channel public.conversation_channel not null default 'chat',

  tags text[] not null default '{}',

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  constraint conversations_subject_length
    check (char_length(btrim(subject)) > 0),

  constraint conversations_customer_workspace_fk
    foreign key (workspace_id, customer_id)
    references public.customers(workspace_id, id)
    on delete restrict,

  unique (workspace_id, id)
);

-- Conversation lookup and filtering.
create index conversations_workspace_updated_idx
on public.conversations (workspace_id, updated_at desc);

create index conversations_workspace_status_idx
on public.conversations (workspace_id, status, updated_at desc);

create index conversations_workspace_assignee_idx
on public.conversations (workspace_id, assignee_id, status);

create index conversations_workspace_priority_idx
on public.conversations (workspace_id, priority, updated_at desc);

create index conversations_tags_idx
on public.conversations using gin (tags);


-- ------------------------------------------------------------
-- 9. MESSAGES
-- Customer replies, agent replies and internal notes.
-- ------------------------------------------------------------

create table public.messages (
  id uuid primary key default gen_random_uuid(),

  workspace_id uuid not null,

  conversation_id uuid not null,

  sender_type public.message_sender_type not null,

  customer_id uuid,

  agent_id uuid,

  sender_name text not null,

  body text not null,

  visibility public.message_visibility not null default 'public',

  created_at timestamptz not null default now(),

  constraint messages_body_not_empty
    check (char_length(btrim(body)) > 0),

  constraint messages_sender_name_not_empty
    check (char_length(btrim(sender_name)) > 0),

  constraint messages_sender_reference_check
    check (
      (
        sender_type = 'customer'
        and customer_id is not null
        and agent_id is null
      )
      or
      (
        sender_type = 'agent'
        and agent_id is not null
        and customer_id is null
      )
      or
      (
        sender_type = 'system'
        and customer_id is null
        and agent_id is null
      )
    ),

  constraint messages_internal_note_check
    check (
      visibility <> 'internal'
      or sender_type = 'agent'
    ),

  constraint messages_conversation_workspace_fk
    foreign key (workspace_id, conversation_id)
    references public.conversations(workspace_id, id)
    on delete cascade,

  constraint messages_customer_workspace_fk
    foreign key (workspace_id, customer_id)
    references public.customers(workspace_id, id)
    on delete restrict,

  constraint messages_agent_membership_fk
    foreign key (workspace_id, agent_id)
    references public.workspace_members(workspace_id, user_id)
    on delete restrict,

  unique (workspace_id, id)
);

create index messages_conversation_created_idx
on public.messages (
  workspace_id,
  conversation_id,
  created_at
);


-- ------------------------------------------------------------
-- 10. MESSAGE ATTACHMENTS
-- Stores file metadata and future Storage object paths.
-- ------------------------------------------------------------

create table public.message_attachments (
  id uuid primary key default gen_random_uuid(),

  workspace_id uuid not null,

  message_id uuid not null,

  uploaded_by uuid not null
    references public.profiles(id) on delete restrict,

  file_name text not null,

  storage_path text not null,

  content_type text,

  size_bytes bigint not null default 0,

  created_at timestamptz not null default now(),

  constraint attachments_size_non_negative
    check (size_bytes >= 0),

  constraint attachments_file_name_not_empty
    check (char_length(btrim(file_name)) > 0),

  constraint attachments_message_workspace_fk
    foreign key (workspace_id, message_id)
    references public.messages(workspace_id, id)
    on delete cascade,

  unique (workspace_id, storage_path)
);

create index message_attachments_message_idx
on public.message_attachments (workspace_id, message_id);


-- ------------------------------------------------------------
-- 11. CONVERSATION READ STATES
-- Read tracking is separate for each support agent.
-- ------------------------------------------------------------

create table public.conversation_read_states (
  workspace_id uuid not null,

  conversation_id uuid not null,

  user_id uuid not null,

  last_read_at timestamptz not null default now(),

  primary key (conversation_id, user_id),

  constraint read_states_conversation_workspace_fk
    foreign key (workspace_id, conversation_id)
    references public.conversations(workspace_id, id)
    on delete cascade,

  constraint read_states_member_workspace_fk
    foreign key (workspace_id, user_id)
    references public.workspace_members(workspace_id, user_id)
    on delete cascade
);

create index conversation_read_states_user_idx
on public.conversation_read_states (
  workspace_id,
  user_id,
  conversation_id
);


-- ------------------------------------------------------------
-- 12. WORKSPACE MEMBERSHIP SECURITY FUNCTIONS
-- These functions avoid recursive membership RLS policies.
-- ------------------------------------------------------------

create or replace function private.is_workspace_member(
  p_workspace_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members as membership
    where membership.workspace_id = p_workspace_id
      and membership.user_id = (select auth.uid())
  );
$$;


create or replace function private.has_workspace_role(
  p_workspace_id uuid,
  p_roles public.workspace_role[]
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.workspace_members as membership
    where membership.workspace_id = p_workspace_id
      and membership.user_id = (select auth.uid())
      and membership.role = any (p_roles)
  );
$$;

revoke all on function private.is_workspace_member(uuid)
from public, anon;

revoke all on function private.has_workspace_role(
  uuid,
  public.workspace_role[]
)
from public, anon;

grant execute on function private.is_workspace_member(uuid)
to authenticated;

grant execute on function private.has_workspace_role(
  uuid,
  public.workspace_role[]
)
to authenticated;


-- ------------------------------------------------------------
-- 13. VALIDATE CONVERSATION ASSIGNMENTS
-- Assignees must belong to the same workspace.
-- ------------------------------------------------------------

create or replace function private.validate_conversation_assignee()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.assignee_id is not null
     and not exists (
       select 1
       from public.workspace_members as membership
       where membership.workspace_id = new.workspace_id
         and membership.user_id = new.assignee_id
     )
  then
    raise exception 'Assignee must be a member of this workspace.'
      using errcode = '23503';
  end if;

  return new;
end;
$$;

revoke all on function private.validate_conversation_assignee()
from public, anon, authenticated;

create trigger validate_conversation_assignee_trigger
before insert or update of workspace_id, assignee_id
on public.conversations
for each row
execute function private.validate_conversation_assignee();


-- ------------------------------------------------------------
-- 14. UPDATED_AT TRIGGER
-- ------------------------------------------------------------

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function private.set_updated_at()
from public, anon, authenticated;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function private.set_updated_at();

create trigger workspaces_updated_at
before update on public.workspaces
for each row execute function private.set_updated_at();

create trigger customers_updated_at
before update on public.customers
for each row execute function private.set_updated_at();

create trigger conversations_updated_at
before update on public.conversations
for each row execute function private.set_updated_at();


-- ------------------------------------------------------------
-- 15. CREATE WORKSPACE RPC
-- Creates a workspace and its initial owner atomically.
-- ------------------------------------------------------------

create or replace function public.create_workspace(
  p_name text,
  p_slug text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_workspace_id uuid;
  v_name text;
  v_slug text;
begin
  v_user_id := (select auth.uid());

  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  v_name := btrim(coalesce(p_name, ''));
  v_slug := lower(btrim(coalesce(p_slug, '')));

  if char_length(v_name) not between 2 and 80 then
    raise exception 'Workspace name must be between 2 and 80 characters.'
      using errcode = '22023';
  end if;

  if v_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
    raise exception 'Invalid workspace slug.'
      using errcode = '22023';
  end if;

  insert into public.workspaces (
    name,
    slug,
    created_by
  )
  values (
    v_name,
    v_slug,
    v_user_id
  )
  returning id into v_workspace_id;

  insert into public.workspace_members (
    workspace_id,
    user_id,
    role
  )
  values (
    v_workspace_id,
    v_user_id,
    'owner'
  );

  return v_workspace_id;
end;
$$;

revoke all on function public.create_workspace(text, text)
from public, anon;

grant execute on function public.create_workspace(text, text)
to authenticated;


-- ------------------------------------------------------------
-- 16. ENABLE ROW LEVEL SECURITY
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.customers enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.conversation_read_states enable row level security;


-- ------------------------------------------------------------
-- 17. PROFILES POLICIES
-- Users can see themselves and colleagues in shared workspaces.
-- Users can update their own editable profile fields.
-- ------------------------------------------------------------

create policy "profiles_select_self_and_colleagues"
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or exists (
    select 1
    from public.workspace_members as membership
    where membership.user_id = profiles.id
      and (select private.is_workspace_member(membership.workspace_id))
  )
);

create policy "profiles_update_self"
on public.profiles
for update
to authenticated
using (
  id = (select auth.uid())
)
with check (
  id = (select auth.uid())
);


-- ------------------------------------------------------------
-- 18. WORKSPACE POLICIES
-- ------------------------------------------------------------

create policy "workspaces_select_members"
on public.workspaces
for select
to authenticated
using (
  (select private.is_workspace_member(id))
);

create policy "workspaces_update_admins"
on public.workspaces
for update
to authenticated
using (
  (select private.has_workspace_role(
    id,
    array['owner', 'admin']::public.workspace_role[]
  ))
)
with check (
  (select private.has_workspace_role(
    id,
    array['owner', 'admin']::public.workspace_role[]
  ))
);


-- ------------------------------------------------------------
-- 19. WORKSPACE MEMBERSHIP POLICIES
-- Owners and admins manage membership.
-- Owners cannot be deleted through ordinary membership deletion.
-- ------------------------------------------------------------

create policy "workspace_members_select_members"
on public.workspace_members
for select
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);

create policy "workspace_members_insert_admins"
on public.workspace_members
for insert
to authenticated
with check (
  (
    role = 'agent'
    and (select private.has_workspace_role(
      workspace_id,
      array['owner', 'admin']::public.workspace_role[]
    ))
  )
  or
  (
    role = 'admin'
    and (select private.has_workspace_role(
      workspace_id,
      array['owner']::public.workspace_role[]
    ))
  )
);

create policy "workspace_members_delete_non_owners"
on public.workspace_members
for delete
to authenticated
using (
  role <> 'owner'
  and (
    (select private.has_workspace_role(
      workspace_id,
      array['owner']::public.workspace_role[]
    ))
    or
    (
      role = 'agent'
      and (select private.has_workspace_role(
        workspace_id,
        array['admin']::public.workspace_role[]
      ))
    )
  )
);


-- ------------------------------------------------------------
-- 20. CUSTOMER POLICIES
-- ------------------------------------------------------------

create policy "customers_select_workspace_members"
on public.customers
for select
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);

create policy "customers_insert_workspace_members"
on public.customers
for insert
to authenticated
with check (
  (select private.is_workspace_member(workspace_id))
);

create policy "customers_update_workspace_members"
on public.customers
for update
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
)
with check (
  (select private.is_workspace_member(workspace_id))
);

create policy "customers_delete_workspace_members"
on public.customers
for delete
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);


-- ------------------------------------------------------------
-- 21. CONVERSATION POLICIES
-- ------------------------------------------------------------

create policy "conversations_select_workspace_members"
on public.conversations
for select
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);

create policy "conversations_insert_workspace_members"
on public.conversations
for insert
to authenticated
with check (
  (select private.is_workspace_member(workspace_id))
);

create policy "conversations_update_workspace_members"
on public.conversations
for update
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
)
with check (
  (select private.is_workspace_member(workspace_id))
);

create policy "conversations_delete_workspace_members"
on public.conversations
for delete
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);


-- ------------------------------------------------------------
-- 22. MESSAGE POLICIES
-- Authenticated support agents can access workspace messages.
-- Agents can insert messages only as themselves.
-- ------------------------------------------------------------

create policy "messages_select_workspace_members"
on public.messages
for select
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);

create policy "messages_insert_as_current_agent"
on public.messages
for insert
to authenticated
with check (
  (select private.is_workspace_member(workspace_id))
  and sender_type = 'agent'
  and agent_id = (select auth.uid())
);


-- ------------------------------------------------------------
-- 23. MESSAGE ATTACHMENT POLICIES
-- These records contain Storage metadata.
-- Storage object authorization will be configured separately.
-- ------------------------------------------------------------

create policy "attachments_select_workspace_members"
on public.message_attachments
for select
to authenticated
using (
  (select private.is_workspace_member(workspace_id))
);

create policy "attachments_insert_own"
on public.message_attachments
for insert
to authenticated
with check (
  (select private.is_workspace_member(workspace_id))
  and uploaded_by = (select auth.uid())
);

create policy "attachments_delete_own_or_admin"
on public.message_attachments
for delete
to authenticated
using (
  uploaded_by = (select auth.uid())
  or (select private.has_workspace_role(
    workspace_id,
    array['owner', 'admin']::public.workspace_role[]
  ))
);


-- ------------------------------------------------------------
-- 24. CONVERSATION READ-STATE POLICIES
-- Each user can maintain their own read state.
-- ------------------------------------------------------------

create policy "read_states_select_own"
on public.conversation_read_states
for select
to authenticated
using (
  user_id = (select auth.uid())
  and (select private.is_workspace_member(workspace_id))
);

create policy "read_states_insert_own"
on public.conversation_read_states
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and (select private.is_workspace_member(workspace_id))
);

create policy "read_states_update_own"
on public.conversation_read_states
for update
to authenticated
using (
  user_id = (select auth.uid())
  and (select private.is_workspace_member(workspace_id))
)
with check (
  user_id = (select auth.uid())
  and (select private.is_workspace_member(workspace_id))
);

create policy "read_states_delete_own"
on public.conversation_read_states
for delete
to authenticated
using (
  user_id = (select auth.uid())
  and (select private.is_workspace_member(workspace_id))
);


-- ------------------------------------------------------------
-- 25. EXPLICIT TABLE PRIVILEGES
-- RLS policies still determine which rows are accessible.
-- ------------------------------------------------------------

revoke all on table
  public.profiles,
  public.workspaces,
  public.workspace_members,
  public.customers,
  public.conversations,
  public.messages,
  public.message_attachments,
  public.conversation_read_states
from anon, authenticated;


-- Profiles
grant select on public.profiles to authenticated;

grant update (full_name, avatar_url)
on public.profiles to authenticated;


-- Workspaces
grant select on public.workspaces to authenticated;

grant update (name, slug)
on public.workspaces to authenticated;


-- Memberships
grant select, insert, delete
on public.workspace_members to authenticated;


-- Customers
grant select, insert, update, delete
on public.customers to authenticated;


-- Conversations
grant select, insert, update, delete
on public.conversations to authenticated;


-- Messages: immutable history for normal client operations.
grant select, insert
on public.messages to authenticated;


-- Attachments
grant select, insert, delete
on public.message_attachments to authenticated;


-- Read states
grant select, insert, update, delete
on public.conversation_read_states to authenticated;


-- Allow authenticated clients to use our enum types.
grant usage on type
  public.workspace_role,
  public.ticket_status,
  public.conversation_priority,
  public.conversation_channel,
  public.message_sender_type,
  public.message_visibility
to authenticated;


-- ------------------------------------------------------------
-- 26. REALTIME PUBLICATION
-- Add conversations, messages and per-agent read states.
-- ------------------------------------------------------------

do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'conversations'
    ) then
      execute
        'alter publication supabase_realtime add table public.conversations';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'messages'
    ) then
      execute
        'alter publication supabase_realtime add table public.messages';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'conversation_read_states'
    ) then
      execute
        'alter publication supabase_realtime add table public.conversation_read_states';
    end if;

  end if;
end;
$$;


commit;

-- ============================================================
-- END OF SUPPORTFLOW AI CORE SCHEMA
-- ============================================================
49b5c710