"use client";

export function SortSelect({ value, options, label }: { value: string; label: string; options: { key: string; label: string }[] }) {
  return (
    <select name="sort" aria-label={label} defaultValue={value} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
    </select>
  );
}
