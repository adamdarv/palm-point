import { EventHandler } from "@palm-point/core";

export interface LoadingState {
  loaded: number;
  total: number;
  text: string;
  assetDownloadFraction: number;
}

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
