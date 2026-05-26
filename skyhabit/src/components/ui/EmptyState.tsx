import { Icon } from "./Icon";

export function EmptyState({
  icon = "inbox",
  title,
  description,
}: {
  icon?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="surface-card-muted flex flex-col items-center px-4 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="text-sm font-semibold text-on-surface">{title}</h3>
      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-on-surface-variant">
          {description}
        </p>
      )}
    </div>
  );
}
