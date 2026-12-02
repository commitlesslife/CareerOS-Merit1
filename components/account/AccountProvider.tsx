"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useAuthSession } from "./useAuthSession";
import { useCloudSync } from "./useCloudSync";
import { usePortfolioSharing } from "./usePortfolioSharing";

function useAccountState() {
  const auth = useAuthSession();
  const sync = useCloudSync(auth.user);
  const portfolio = usePortfolioSharing(auth.user);
  return { auth, sync, portfolio };
}

export type AccountState = ReturnType<typeof useAccountState>;

const AccountContext = createContext<AccountState | null>(null);

/** Optional Google account: sign-in, cloud sync of the journey, and a public portfolio. */
export function AccountProvider({ children }: { children: ReactNode }) {
  return <AccountContext.Provider value={useAccountState()}>{children}</AccountContext.Provider>;
}

/** The account state, or null when rendered outside an AccountProvider (e.g. in isolation). */
export function useOptionalAccount(): AccountState | null {
  return useContext(AccountContext);
}

export function useAccount(): AccountState {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside an AccountProvider");
  return ctx;
}
