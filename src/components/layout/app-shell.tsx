
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";

import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

const pageTitles: Record<string, string> = {
  "/inbox": "Inbox",
  "/ai": "AI Assistant",
  "/customers": "Customers",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] ?? "Inbox";

  // Close the mobile sidebar whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Handle Escape and prevent background scrolling.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-indigo-700 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <AppSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          title={pageTitle}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main
          id="main-content"
          className="min-h-0 min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}