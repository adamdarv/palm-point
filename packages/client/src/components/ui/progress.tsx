import { cn } from "cn";
import loadingStripe from "../../assets/loading_stripe.webp";
import styles from "./progress.module.css";

export function Progress({
  progress,
  className,
}: {
  progress: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-70 bg-secondary rounded-md h-8 overflow-hidden",
        className,
      )}
    >
      <div
        className={`bg-primary h-full depth-primary relative ${styles.stripes}`}
        style={{
          width: `${progress * 100}%`,
          backgroundImage: `url(${loadingStripe})`,
        }}
      ></div>
    </div>
  );
}
