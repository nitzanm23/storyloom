/**
 * Storyloom: offline and updates.
 *
 * Registers the service worker that keeps Storyloom working offline (production builds only). When
 * a new version has downloaded, it asks before reloading, because a reload ends the current
 * playthrough. The story itself is always saved. The note that the app works offline closes itself.
 */

import { RefreshCw, X } from "lucide-react";
import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export function OfflineStatus() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });

  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const timer = setTimeout(() => setOfflineReady(false), 6000);
    return () => clearTimeout(timer);
  }, [offlineReady, needRefresh, setOfflineReady]);

  if (!needRefresh && !offlineReady) return null;
  const close = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  return (
    <div className="update-card" role="status">
      <p>
        {needRefresh
          ? "A new version of Storyloom is ready. Updating restarts the current playthrough; your story stays saved."
          : "Storyloom is ready to use offline."}
      </p>
      <div>
        {needRefresh && (
          <button
            type="button"
            className="solid-button"
            onClick={() => void updateServiceWorker()}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Update now
          </button>
        )}
        <button
          type="button"
          className="icon-button"
          aria-label="Dismiss"
          onClick={close}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
