"use client";

import { useModelProviderSettings } from "@/hooks/use-model-provider-settings";
import { useModelProviders } from "@/hooks/use-model-providers";
import { useProviderAccounts } from "@/hooks/use-provider-accounts";

/**
 * The signed-in user's own connections, as far as their sessions may use them: empty while the
 * workspace disallows them, and without reading anything when `enabled` is false.
 */
export function usePersonalConnections({ enabled }: { enabled: boolean }) {
  const { userProvidersEnabled } = useModelProviderSettings({ enabled });
  const active = enabled && userProvidersEnabled === true;
  const accounts = useProviderAccounts({ scope: "personal", enabled: active });
  const providers = useModelProviders({ scope: "personal", enabled: active });

  return {
    accounts: active ? accounts.accounts : [],
    defaults: active ? accounts.defaults : [],
    defaultsKnown: accounts.defaultsKnown,
    accountsKnown: accounts.accountsKnown,
    statuses: active ? providers.providers : [],
    loading: active && (accounts.loading || providers.loading),
  };
}
