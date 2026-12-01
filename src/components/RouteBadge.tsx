import { cn } from "@/lib/utils";
import type { Route } from "@/types/route";

interface RouteBadgeProps {
  route: Route;
  className?: string;
}

// Badge rute dengan warna resmi dari API (color & text_color berupa hex tanpa "#")
export function RouteBadge({ route, className }: RouteBadgeProps) {
  const text = route.shortName || route.longName || route.id;

  return (
    <span
      className={cn(
        "inline-flex max-w-32 items-center truncate rounded bg-muted px-1.5 py-0.5 text-[0.6875rem] font-semibold text-foreground",
        className,
      )}
      style={
        route.color
          ? {
              backgroundColor: `#${route.color}`,
              color: route.textColor ? `#${route.textColor}` : "#FFFFFF",
            }
          : undefined
      }
    >
      {text}
    </span>
  );
}
