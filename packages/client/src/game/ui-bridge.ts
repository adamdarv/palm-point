import { EventHandler } from "@palm-point/core";
import type { menus } from "../hooks/use-menu";

export interface LoadingState {
  loaded: number;
  total: number;
  text: string;
  assetDownloadFraction: number;
}

export type MenuState = keyof typeof menus;

let loading: LoadingState = {
  loaded: 0,
  total: 1,
  text: "Loading game...",
  assetDownloadFraction: 0,
}; // Loaded: 1, since when the UI appears part of the website must have already loaded
export const onLoadingStateChange = new EventHandler<LoadingState>();

export const getLoadingState = () => loading;
export function setLoadingState(newLoading: LoadingState) {
  loading = newLoading;
  onLoadingStateChange.fire(newLoading);
}

let menu: MenuState = "loading";

export const onMenuStateChange = new EventHandler<MenuState>();
export const getMenuState = () => menu;
export function setMenuState(newMenu: MenuState) {
  menu = newMenu;
  onMenuStateChange.fire(newMenu);
}
