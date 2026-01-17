"use client";

import { useEffect, useState, createContext, useContext } from "react";
import { useSession } from "@/lib/auth-client";
import { getLocalTodos, clearLocalTodos, hasLocalTodos } from "@/lib/storage";
import { syncTodosAction } from "@/app/actions/todos";

interface SyncContextValue {
  isSyncing: boolean;
  syncResult: { synced: number; skipped: number } | null;
  error: string | null;
}

const SyncContext = createContext<SyncContextValue>({
  isSyncing: false,
  syncResult: null,
  error: null,
});

export function useSyncStatus() {
  return useContext(SyncContext);
}

interface SyncProviderProps {
  children: React.ReactNode;
}

export function SyncProvider({ children }: SyncProviderProps) {
  const { data: session, isPending } = useSession();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    synced: number;
    skipped: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSynced, setHasSynced] = useState(false);

  useEffect(() => {
    // Only run when:
    // 1. Session is loaded (not pending)
    // 2. User is authenticated
    // 3. Haven't synced yet this session
    // 4. There are local todos to sync
    if (isPending || !session?.user || hasSynced) {
      return;
    }

    // Check if there are local todos
    if (!hasLocalTodos()) {
      setHasSynced(true);
      return;
    }

    // Perform sync
    const performSync = async () => {
      setIsSyncing(true);
      setError(null);

      try {
        const localTodos = getLocalTodos();
        const result = await syncTodosAction(localTodos);

        if (result.errors.length > 0) {
          setError(result.errors.join(", "));
        } else {
          // Clear localStorage only on successful sync
          clearLocalTodos();
          setSyncResult({
            synced: result.synced,
            skipped: result.skipped,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Sync failed";
        setError(message);
      } finally {
        setIsSyncing(false);
        setHasSynced(true);
      }
    };

    performSync();
  }, [session, isPending, hasSynced]);

  return (
    <SyncContext.Provider value={{ isSyncing, syncResult, error }}>
      {children}
      {/* Optional: Sync notification toast */}
      {isSyncing && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-accent-yellow p-4 shadow-brutal">
          <p className="font-bold">Syncing your todos...</p>
        </div>
      )}
      {syncResult && syncResult.synced > 0 && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-secondary p-4 shadow-brutal">
          <p className="font-bold">
            Synced {syncResult.synced} todo{syncResult.synced !== 1 ? "s" : ""}!
          </p>
        </div>
      )}
      {error && (
        <div className="fixed bottom-4 right-4 z-50 border-3 border-foreground bg-primary p-4 shadow-brutal">
          <p className="font-bold text-background">Sync error: {error}</p>
        </div>
      )}
    </SyncContext.Provider>
  );
}
