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
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon name={icon} className="mb-3 text-5xl text-primary/40" />
      <h3 className="font-semibold text-on-surface">{title}</h3>
      {description && (
        <p className="mt-1 max-w-xs text-sm text-on-surface-variant">
          {description}
        </p>
      )}
    </div>
  );
}
