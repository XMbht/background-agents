import type { ConnectionOwner } from "../db/connection-owner";
import { ModelProviderAccountStore } from "../db/model-provider-accounts";
import type { SqlDatabase } from "../db/sql-database";
import { personalConnectionOwner } from "../db/user-model-providers";
import type { SessionModelProviderAuthInput } from "./provider-auth-contracts";

/**
 * The parent's provider pins that a child session may keep. A child can belong to another user than
 * its parent (the author of the spawning prompt), who may not use the parent owner's personal
 * connections: those pins are dropped, and the provider resolves to the child's default.
 */
export async function inheritProviderAuth(
  db: SqlDatabase,
  parentAuth: SessionModelProviderAuthInput[],
  childUserId: ConnectionOwner
): Promise<SessionModelProviderAuthInput[]> {
  const accounts = new ModelProviderAccountStore(db);
  const kept = await Promise.all(
    parentAuth.map(async (auth) => {
      const connectionId =
        auth.authMode === "provider_account"
          ? auth.providerAccountId
          : auth.authMode === "api_key"
            ? auth.apiKeyAccountId
            : null;
      if (!connectionId) return true;
      const owner = await accounts.findOwner(connectionId);
      return owner === null || owner === (await personalConnectionOwner(db, childUserId));
    })
  );
  return parentAuth.filter((_auth, index) => kept[index]);
}
