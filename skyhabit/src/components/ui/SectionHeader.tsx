import Link from "next/link";

export function SectionHeader({
  title,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-title text-on-surface">{title}</h2>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="text-xs font-semibold text-primary hover:underline"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionHref && (
        <button
          type="button"
          onClick={onAction}
          className="text-xs font-semibold text-primary"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
