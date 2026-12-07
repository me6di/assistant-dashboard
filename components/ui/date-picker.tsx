"use client";

import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import { forwardRef, useId, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

type DatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  className?: string;
};

const monthLabel = new Intl.DateTimeFormat("fa-IR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const dayLabel = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const weekdayLabel = new Intl.DateTimeFormat("fa-IR", {
  weekday: "short",
  timeZone: "UTC",
});

const dayNumber = new Intl.NumberFormat("fa-IR");

const weekdayHeaders = Array.from({ length: 7 }, (_, index) =>
  weekdayLabel.format(new Date(Date.UTC(2024, 0, 6 + index))),
);

function parseIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function toIso(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthDays(cursor: Date) {
  const year = cursor.getUTCFullYear();
  const month = cursor.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const leading = (first.getUTCDay() + 1) % 7;
  const start = new Date(Date.UTC(year, month, 1 - leading));
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    return date;
  });
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  {
    value,
    onChange,
    disabled,
    id,
    className,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
  },
  ref,
) {
  const panelId = useId();
  const selected = parseIso(value);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => selected ?? new Date());
  const days = useMemo(() => monthDays(cursor), [cursor]);
  const visibleMonth = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), 1));

  function shiftMonth(delta: number) {
    setCursor(
      (current) => new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + delta, 1)),
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-controls={panelId}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-expanded={open}
        onClick={() => {
          if (selected) setCursor(selected);
          setOpen((current) => !current);
        }}
        className="flex h-(--control-height) w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={selected ? undefined : "text-muted-foreground"}>
          {selected ? dayLabel.format(selected) : "انتخاب تاریخ"}
        </span>
        <CalendarDaysIcon className="size-4 text-muted-foreground" />
      </button>
      {open ? (
        <div
          id={panelId}
          role="dialog"
          className="rounded-lg border border-border bg-card p-3 text-card-foreground shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-muted hover:text-foreground"
              onClick={() => shiftMonth(-1)}
            >
              ماه قبل
            </button>
            <p className="text-sm font-medium">{monthLabel.format(visibleMonth)}</p>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-muted hover:text-foreground"
              onClick={() => shiftMonth(1)}
            >
              ماه بعد
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium leading-label text-muted-foreground">
            {weekdayHeaders.map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {days.map((date) => {
              const iso = toIso(date);
              const inMonth = date.getUTCMonth() === cursor.getUTCMonth();
              const isSelected = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(iso);
                    setCursor(date);
                    setOpen(false);
                  }}
                  className={cn(
                    "h-8 rounded-md text-sm tabular-nums transition-colors duration-(--duration-fast) ease-standard hover:bg-muted",
                    !inMonth && "text-muted-foreground/60",
                    isSelected && "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  {dayNumber.format(date.getUTCDate())}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
});
