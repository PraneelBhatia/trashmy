"use client";

import AuthSessionProvider from "@/app/api/auth/session-provider";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return <AuthSessionProvider>{children}</AuthSessionProvider>;
}
