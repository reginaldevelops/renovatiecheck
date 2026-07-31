"use client";

import { motion } from "framer-motion";

interface OptionChipProps {
  selected: boolean;
  onClick: () => void;
  label: string;
  description?: string;
  disabled?: boolean;
}

export function OptionChip({
  selected,
  onClick,
  label,
  description,
  disabled = false,
}: OptionChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative w-full rounded-xl border px-3.5 py-3 text-left transition-colors ${
        disabled
          ? "cursor-not-allowed border-[var(--rc-border)] bg-[var(--rc-surface)]/40 opacity-45"
          : selected
            ? "border-[var(--rc-accent)] bg-[var(--rc-accent-soft)]"
            : "border-[var(--rc-border)] bg-white hover:border-[var(--rc-border-strong)] hover:bg-[var(--rc-surface)]"
      }`}
    >
      {selected && (
        <motion.span
          className="absolute inset-0 rounded-xl border-2 border-[var(--rc-accent)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
        />
      )}
      <span className="relative block text-sm font-semibold text-[var(--rc-ink)]">
        {label}
      </span>
      {description && (
        <span className="relative mt-0.5 block text-xs text-[var(--rc-muted)]">
          {description}
        </span>
      )}
    </button>
  );
}

interface ToggleRowProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({ label, checked, onChange }: ToggleRowProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-xl border border-[var(--rc-border)] bg-white px-3.5 py-3 text-left"
    >
      <span className="text-sm font-medium text-[var(--rc-ink)]">{label}</span>
      <span
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? "bg-[var(--rc-accent)]" : "bg-[#d5dde5]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  );
}
