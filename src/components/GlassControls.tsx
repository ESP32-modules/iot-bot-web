import { useEffect, useRef, useState } from "react";
import { translate } from "../lib/i18n";
import { CalendarIcon, ChevronDownIcon } from "./Icons";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  options: Option[];
  onChange?: (value: string) => void;
  placeholder?: string;
}

export function GlassSelect({ id, name, value, defaultValue, options, onChange, placeholder }: SelectProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value !== undefined ? value : internal;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  const label = options.find((o) => o.value === current)?.label || placeholder || options[0]?.label || "";

  return (
    <div className={`glass-select${open ? " is-open" : ""}`} ref={root}>
      <input type="hidden" id={id} name={name} value={current} />
      <button
        type="button"
        className="glass-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{label}</span>
        <ChevronDownIcon size={16} className="glass-select-caret" />
      </button>
      {open && (
        <ul className="glass-select-menu" role="listbox">
          {options.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === current}
                className={o.value === current ? "is-selected" : ""}
                onClick={() => {
                  setInternal(o.value);
                  onChange?.(o.value);
                  setOpen(false);
                }}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
}

export function GlassDatePicker({ value, onChange }: DatePickerProps) {
  const today = new Date();
  const initial = parseDate(value) || today;
  const [view, setView] = useState({ y: initial.getFullYear(), m: initial.getMonth() });
  const [sel, setSel] = useState(value);

  const first = new Date(view.y, view.m, 1).getDay();
  const days = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];

  const shift = (delta: number) => {
    const d = new Date(view.y, view.m + delta, 1);
    setView({ y: d.getFullYear(), m: d.getMonth() });
  };

  const pick = (d: number) => {
    const next = isoDate(view.y, view.m, d);
    setSel(next);
    onChange(next);
  };

  return (
    <div className="glass-datepicker">
      <div className="glass-dp-head">
        <button type="button" className="glass-dp-nav" aria-label="Previous month" onClick={() => shift(-1)}>
          <ChevronDownIcon size={16} />
        </button>
        <strong>{MONTHS[view.m]} {view.y}</strong>
        <button type="button" className="glass-dp-nav" aria-label="Next month" onClick={() => shift(1)}>
          <ChevronDownIcon size={16} className="flip" />
        </button>
      </div>
      <div className="glass-dp-grid">
        {DOW.map((d) => <span key={d} className="glass-dp-dow">{d}</span>)}
        {cells.map((d, i) => d === null ? (
          <span key={`e${i}`} />
        ) : (
          <button
            key={d}
            type="button"
            className={`glass-dp-day${sel === isoDate(view.y, view.m, d) ? " is-selected" : ""}`}
            onClick={() => pick(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="glass-dp-foot">
        <button type="button" className="glass-dp-today" onClick={() => {
          const t = new Date();
          setView({ y: t.getFullYear(), m: t.getMonth() });
          pick(t.getDate());
        }}>Today</button>
      </div>
    </div>
  );
}

interface DateTimeFieldProps {
  id?: string;
  name: string;
  mode: "datetime" | "time";
  lang: "vi" | "en";
  onChange?: (value: string) => void;
}

export function DateTimeField({ id, name, mode, lang, onChange }: DateTimeFieldProps) {
  const now = new Date();
  const [date, setDate] = useState(isoDate(now.getFullYear(), now.getMonth(), now.getDate()));
  const [hour, setHour] = useState("07");
  const [minute, setMinute] = useState("00");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  const time = `${hour}:${minute}`;
  const value = mode === "datetime" ? `${date}T${time}` : time;
  const display = mode === "datetime"
    ? `${date} · ${time}`
    : time;

  const emit = (d: string, h: string, mi: string) => {
    onChange?.(mode === "datetime" ? `${d}T${h}:${mi}` : `${h}:${mi}`);
  };

  return (
    <div className={`glass-field${open ? " is-open" : ""}`} ref={root}>
      <input type="hidden" id={id} name={name} value={value} />
      <button type="button" className="glass-field-trigger" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{display}</span>
        <CalendarIcon size={17} className="glass-field-icon" />
      </button>
      {open && (
        <div className="glass-popover">
          {mode === "datetime" && (
            <GlassDatePicker
              value={date}
              onChange={(d) => { setDate(d); emit(d, hour, minute); }}
            />
          )}
          <div className="glass-time-row">
            <div className="glass-time-col">
              <span className="glass-time-label">{translate(lang, "time.hour")}</span>
              <div className="glass-time-list">
                {Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")).map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={h === hour ? "is-selected" : ""}
                    onClick={() => { setHour(h); emit(date, h, minute); }}
                  >{h}</button>
                ))}
              </div>
            </div>
            <span className="glass-time-sep">:</span>
            <div className="glass-time-col">
              <span className="glass-time-label">{translate(lang, "time.minute")}</span>
              <div className="glass-time-list">
                {Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={m === minute ? "is-selected" : ""}
                    onClick={() => { setMinute(m); emit(date, hour, m); }}
                  >{m}</button>
                ))}
              </div>
            </div>
          </div>
          <button type="button" className="glass-popover-done" onClick={() => setOpen(false)}>
            {translate(lang, "time.done")}
          </button>
        </div>
      )}
    </div>
  );
}
