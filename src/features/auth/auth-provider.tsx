
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { PropsWithChildren } from "react";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;

  signIn: (
    email: string,
    password: string
  ) => Promise<string | null>;

  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{
    error: string | null;
    needsEmailConfirmation: boolean;
  }>;

  signOut: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen for initial sessions and future authentication changes.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Email/password login.
  async function signIn(
    email: string,
    password: string
  ): Promise<string | null> {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    return error?.message ?? null;
  }

  // Register a new account.
  async function signUp(
    fullName: string,
    email: string,
    password: string
  ) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,

      options: {
        data: {
          full_name: fullName.trim(),
        },

        emailRedirectTo: `${window.location.origin}/login?confirmed=1`,
      },
    });

    return {
      error: error?.message ?? null,
      needsEmailConfirmation: !error && !data.session,
    };
  }

  // Sign out the current user.
  async function signOut(): Promise<string | null> {
    const { error } = await supabase.auth.signOut();

    return error?.message ?? null;
  }

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    isLoading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Shared authentication hook.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}
