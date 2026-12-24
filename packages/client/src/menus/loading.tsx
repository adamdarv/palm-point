import { Logo } from "@/components/ui/logo";
import { Progress } from "@/components/ui/progress";
import { useLoading } from "@/hooks/use-loading";

export function LoadingMenu() {
  const { assetDownloadFraction, loaded, total, text } = useLoading();

  return (
    <div className="size-full bg-background pointer-events-auto flex flex-col items-center">
      <div className="flex justify-center items-center flex-col gap-4 flex-1 w-full">
        <Logo />
        <Progress
          progress={assetDownloadFraction * 0.9 + (loaded / total) * 0.1}
          className="w-107.5 shadow-md"
        />
      </div>
      <span className="text-xs text-muted-foreground py-1">
        {assetDownloadFraction < 1 && assetDownloadFraction > 0
          ? `Downloading assets... ${Math.round(assetDownloadFraction * 100)}%`
          : text}
      </span>
    </div>
  );
}
