
import type { ReactNode } from "react";
import { Headset, MessageSquare, Sparkles } from "lucide-react";
import { Link } from "react-router";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">

      {/* Brand panel */}
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">

        <div className="absolute -right-40 -top-40 size-[500px] rounded-full bg-indigo-600/20 blur-[100px]" />

        <div className="absolute -bottom-48 -left-40 size-[500px] rounded-full bg-violet-600/15 blur-[110px]" />

        <Link to="/login" className="relative z-10 inline-flex w-fit items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500">
            <Headset size={21} />
          </div>

          <div>
            <p className="text-base font-bold tracking-tight">
              SupportFlow
            </p>

            <p className="text-[10px] font-medium tracking-[0.18em] text-slate-400">
              AI WORKSPACE
            </p>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-indigo-200">
            <Sparkles size={14} />
            Smarter customer support starts here
          </div>

          <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Every conversation.
            <span className="block text-indigo-400">
              Smarter responses.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-relaxed text-slate-400">
            Bring your customer conversations, support team,
            and AI-powered assistance together in one workspace.
          </p>

          <div className="mt-12 flex items-center gap-3 border-t border-white/10 pt-6">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/5">
              <MessageSquare size={19} className="text-indigo-300" />
            </div>

            <div>
              <p className="text-xs font-semibold text-white">
                One unified workspace
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                Built for modern support teams.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-slate-500">
          © {new Date().getFullYear()} SupportFlow AI
        </p>
      </section>

      {/* Form panel */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-[400px]">

          {/* Mobile branding */}
          <Link
            to="/login"
            className="mb-12 inline-flex items-center gap-3 lg:hidden"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Headset size={21} />
            </div>

            <span className="text-base font-bold tracking-tight text-slate-900">
              SupportFlow AI
            </span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {description}
            </p>
          </div>

          {children}

          <div className="mt-8 border-t border-slate-100 pt-6 text-center">
            {footer}
          </div>
        </div>
      </section>
    </main>
  );
}
