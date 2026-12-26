import { useSyncExternalStore } from "react";
import { onMenuStateChange, getMenuState } from "../game/ui-bridge";
import { LoadingMenu } from "../menus/loading";
import { GameMenu } from "../menus/game";
import { MainMenu } from "../menus/main-menu";

export const menus = {
  loading: LoadingMenu,
  "main-menu": MainMenu,
  game: GameMenu,
};

export function useMenu() {
  return useSyncExternalStore((cb) => {
    onMenuStateChange.addListener(cb);
    return () => onMenuStateChange.removeListener(cb);
  }, getMenuState);
}
