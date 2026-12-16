import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

function formatShare(value: number): string {
  return String(Number(value.toFixed(1)));
}

function parseDraft(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!normalized || normalized === "." || normalized.endsWith(".")) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function ShareInput({
  value,
  onChange,
  label,
  max = 100,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  max?: number;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatShare(value));

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatShare(value));
    }
  }, [value, isFocused]);

  const commitIfValid = (raw: string) => {
    const parsed = parseDraft(raw);
    if (parsed !== null) {
      onChange(Math.min(max, Math.max(0, parsed)));
    }
  };

  return (
    <div className="relative ml-auto w-20 sm:w-[6.75rem] shrink-0">
      <Input
        type="text"
        inputMode="decimal"
        value={isFocused ? draft : formatShare(value)}
        onFocus={(event) => {
          setIsFocused(true);
          setDraft(formatShare(value));
          event.currentTarget.select();
        }}
        onChange={(event) => {
          const raw = event.target.value;
          if (!/^\d*([.,]\d*)?$/.test(raw)) return;
          setDraft(raw);
          commitIfValid(raw);
        }}
        onBlur={() => {
          const normalized = draft.trim().replace(",", ".");
          if (normalized.endsWith(".") && normalized.length > 1) {
            const parsed = Number(normalized.slice(0, -1));
            if (Number.isFinite(parsed)) {
              onChange(Math.min(max, Math.max(0, parsed)));
            }
          }
          setIsFocused(false);
          setDraft(formatShare(value));
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          }
        }}
        aria-label={label}
        className="num h-9 sm:h-10 pr-5 sm:pr-6 text-right font-bold text-xs sm:text-sm"
      />
      <span className="pointer-events-none absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 text-[11px] sm:text-xs font-semibold text-muted-foreground">%</span>
    </div>
  );
}