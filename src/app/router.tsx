
import { Navigate, createBrowserRouter } from "react-router";

import App from "@/App";

import { ProtectedRoute } from "@/features/auth/components/protected-route";

export const router = createBrowserRouter([
  // Public routes
  {
    path: "/login",
    lazy: async () => {
      const { LoginPage } = await import(
        "@/features/auth/pages/login-page"
      );

      return {
        Component: LoginPage,
      };
    },
  },

  {
    path: "/signup",
    lazy: async () => {
      const { SignupPage } = await import(
        "@/features/auth/pages/signup-page"
      );

      return {
        Component: SignupPage,
      };
    },
  },

  // Protected application
  {
    element: <ProtectedRoute />,

    children: [
      {
        path: "/",
        element: <App />,

        children: [
          {
            index: true,
            element: <Navigate to="/inbox" replace />,
          },

          {
            path: "inbox",
            lazy: async () => {
              const { InboxPage } = await import(
                "@/features/inbox/pages/inbox-page"
              );

              return {
                Component: InboxPage,
              };
            },
          },

          {
            path: "ai",
            lazy: async () => {
              const { PlaceholderPage } = await import(
                "@/app/placeholder-page"
              );

              return {
                Component: () => (
                  <PlaceholderPage
                    title="AI Assistant"
                    description="AI-powered response suggestions, conversation summaries, and intelligent support tools will live here."
                  />
                ),
              };
            },
          },

          {
            path: "customers",
            lazy: async () => {
              const { PlaceholderPage } = await import(
                "@/app/placeholder-page"
              );

              return {
                Component: () => (
                  <PlaceholderPage
                    title="Customer Management"
                    description="Manage customer profiles, interaction history, and customer information."
                  />
                ),
              };
            },
          },

          {
            path: "analytics",
            lazy: async () => {
              const { PlaceholderPage } = await import(
                "@/app/placeholder-page"
              );

              return {
                Component: () => (
                  <PlaceholderPage
                    title="Analytics"
                    description="Monitor support performance, response times, resolution rates, and customer satisfaction."
                  />
                ),
              };
            },
          },

          {
            path: "settings",
            lazy: async () => {
              const { SettingsPage } = await import(
                "@/features/settings/pages/settings-page"
              );

              return {
                Component: SettingsPage,
              };
            },
          },
        ],
      },
    ],
  },
]);
