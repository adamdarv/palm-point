import { useSyncExternalStore } from "react";
import { onLoadingStateChange, getLoadingState } from "../game/ui-bridge";

export function useLoading() {
  return useSyncExternalStore((cb) => {
    onLoadingStateChange.addListener(cb);
    return () => onLoadingStateChange.removeListener(cb);
  }, getLoadingState);
}
