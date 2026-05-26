"use client";

import { CategoryItem } from "@/lib/api-client";

export function CategorySelect({
  categories,
  value,
  onChange,
  allowCustom = true,
  placeholder = "Select category",
}: {
  categories: CategoryItem[];
  value: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <select
        value={categories.some((c) => c.name === value) ? value : ""}
        onChange={(e) => {
          if (e.target.value === "__custom__") return;
          onChange(e.target.value);
        }}
        className="w-full rounded-xl bg-surface-container-low px-4 py-3 outline-none focus:ring-2 focus:ring-primary/30"
        aria-label={placeholder}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.name}>
            {c.name}
          </option>
        ))}
      </select>
      {allowCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or type a custom category"
          className="w-full rounded-xl bg-surface-container-low px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"
          maxLength={50}
        />
      )}
    </div>
  );
}
