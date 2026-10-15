"use client";

// Club-styled replacements for the browser's select, date, month and time pickers.
// Each one submits through a hidden input with the same name and value format as the
// native control (yyyy-mm-dd, yyyy-mm, hh:mm), so Server Actions and GET forms are
// unchanged. A hidden proxy keeps `required` working with the form's own validation.

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { SelectOption } from "./fieldOptions";
import s from "./admin.module.css";

// ---------------------------------------------------------------------------
// Shared plumbing
// ---------------------------------------------------------------------------

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MONTHS_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
const WEEKDAYS = ["L", "M", "X", "J", "V", "S", "D"];
const WEEKDAYS_LONG = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

const pad = (n: number) => String(n).padStart(2, "0");

function todayParts() {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  return parseDate(iso)!;
}

type Ymd = { y: number; m: number; d: number }; // m: 0-11

function parseDate(v: string | null | undefined): Ymd | null {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v ?? "");
  return r ? { y: +r[1], m: +r[2] - 1, d: +r[3] } : null;
}
const isoDate = ({ y, m, d }: Ymd) => `${y}-${pad(m + 1)}-${pad(d)}`;
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
// Monday = 0
const weekday = (y: number, m: number, d: number) => (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7;
function addDays({ y, m, d }: Ymd, n: number): Ymd {
  const t = new Date(Date.UTC(y, m, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
}
function addMonths({ y, m, d }: Ymd, n: number): Ymd {
  const t = new Date(Date.UTC(y, m + n, 1));
  const ny = t.getUTCFullYear();
  const nm = t.getUTCMonth();
  return { y: ny, m: nm, d: Math.min(d, daysIn(ny, nm)) };
}

// Restores the field when the form resets (React resets forms after a successful action).
function useFormReset(ref: React.RefObject<HTMLElement | null>, onReset: () => void) {
  const cb = useRef(onReset);
  useEffect(() => {
    cb.current = onReset;
  });
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const handler = () => cb.current();
    form.addEventListener("reset", handler);
    return () => form.removeEventListener("reset", handler);
  }, [ref]);
}

// Open/close state, outside-click and Escape handling, and fixed positioning so the
// panel is never clipped by tables or scroll containers.
function usePopover(matchWidth = false) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const t = triggerRef.current;
    const p = panelRef.current;
    if (!t || !p) return;
    const r = t.getBoundingClientRect();
    const w = p.offsetWidth;
    const h = p.offsetHeight;
    const below = window.innerHeight - r.bottom;
    const top = below < h + 12 && r.top > below ? r.top - h - 6 : r.bottom + 6;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    p.style.top = `${Math.max(8, top)}px`;
    p.style.left = `${left}px`;
    if (matchWidth) p.style.minWidth = `${Math.min(r.width, window.innerWidth - 16)}px`;
  }, [matchWidth]);

  useLayoutEffect(() => {
    if (open) place();
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  const close = useCallback((focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }, []);

  return { open, setOpen, close, wrapRef, triggerRef, panelRef };
}

// Keeps the browser's `required` check: an unnamed, invisible input mirrors the value.
function RequiredProxy({ value, required, onInvalid }: { value: string; required?: boolean; onInvalid: () => void }) {
  if (!required) return null;
  return (
    <input
      className={s.pickerProxy}
      tabIndex={-1}
      aria-hidden="true"
      required
      value={value}
      onChange={() => {}}
      onInvalid={(e) => {
        e.preventDefault();
        onInvalid();
      }}
    />
  );
}

function Chevron() {
  return (
    <svg className={s.pickerIcon} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className={s.pickerIcon} viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className={s.pickerIcon} viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
      <circle cx="8" cy="8" r="5.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 4.8V8l2.2 1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Arrow({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d={dir === "prev" ? "M10 3.5L5.5 8l4.5 4.5" : "M6 3.5L10.5 8 6 12.5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
    </svg>
  );
}

interface TriggerProps {
  id?: string;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

// ---------------------------------------------------------------------------
// Select
// ---------------------------------------------------------------------------


export function Select({
  name,
  options,
  defaultValue = "",
  placeholder = "Elige…",
  id,
  label,
  required,
  disabled,
  className,
}: TriggerProps & { name: string; options: SelectOption[]; defaultValue?: string; placeholder?: string }) {
  const listId = useId();
  const { open, setOpen, close, wrapRef, triggerRef, panelRef } = usePopover(true);
  const [value, setValue] = useState(defaultValue);
  const [active, setActive] = useState(-1);
  const [invalid, setInvalid] = useState(false);
  const typed = useRef({ text: "", at: 0 });
  useFormReset(wrapRef, () => setValue(defaultValue));

  const selected = options.find((o) => o.value === value);
  const enabled = (i: number) => i >= 0 && i < options.length && !options[i].disabled;

  function openList() {
    const i = options.findIndex((o) => o.value === value);
    setActive(i >= 0 ? i : options.findIndex((o) => !o.disabled));
    setOpen(true);
  }
  function choose(i: number) {
    if (!enabled(i)) return;
    setValue(options[i].value);
    setInvalid(false);
    close();
  }
  function move(from: number, step: number) {
    let i = from;
    do i += step;
    while (i >= 0 && i < options.length && options[i].disabled);
    if (enabled(i)) setActive(i);
  }

  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  function onKeyDown(e: React.KeyboardEvent) {
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (k === "ArrowDown") move(active, 1);
    else if (k === "ArrowUp") move(active, -1);
    else if (k === "Home") move(-1, 1);
    else if (k === "End") move(options.length, -1);
    else if (k === "Enter" || k === " ") choose(active);
    else if (k === "Escape") close();
    else if (k === "Tab") return setOpen(false);
    else if (k.length === 1) {
      // Type-ahead: jump to the first option starting with what was typed.
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + k.toLowerCase(), at: now };
      const i = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(typed.current.text));
      if (i >= 0) setActive(i);
    } else return;
    e.preventDefault();
  }

  let lastGroup: string | undefined;
  return (
    <span ref={wrapRef} className={`${s.picker} ${className ?? ""}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={s.pickerTrigger}
        data-placeholder={selected ? undefined : ""}
        onClick={() => (open ? close(false) : openList())}
        onKeyDown={onKeyDown}
      >
        <span className={s.pickerValue}>{selected ? selected.label : placeholder}</span>
        <Chevron />
      </button>
      <input type="hidden" name={name} value={value} />
      <RequiredProxy value={value} required={required} onInvalid={() => { setInvalid(true); triggerRef.current?.focus(); }} />
      {invalid && <span className={s.pickerError}>Elige una opción.</span>}
      {open && (
        <div ref={panelRef} className={s.pickerPanel} onClick={(e) => e.preventDefault()}>
          <ul id={listId} role="listbox" className={s.pickerList} aria-label={label}>
            {options.map((o, i) => {
              const header = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              return (
                <li key={`${o.group ?? ""}-${o.value}`} role="presentation">
                  {header && <span className={s.pickerGroup} role="presentation">{header}</span>}
                  <span
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={o.value === value}
                    aria-disabled={o.disabled || undefined}
                    className={s.pickerOption}
                    data-active={i === active ? "" : undefined}
                    data-indent={o.group ? "" : undefined}
                    onPointerEnter={() => enabled(i) && setActive(i)}
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => choose(i)}
                  >
                    {o.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </span>
  );
}


// ---------------------------------------------------------------------------
// Date
// ---------------------------------------------------------------------------

type View = "days" | "months" | "years";

export function DateField({
  name,
  defaultValue,
  min,
  max,
  placeholder = "Elige una fecha",
  id,
  label,
  required,
  disabled,
  className,
}: TriggerProps & { name: string; defaultValue?: string | null; min?: string; max?: string; placeholder?: string }) {
  const initial = parseDate(defaultValue) ? defaultValue! : "";
  const { open, setOpen, close, wrapRef, triggerRef, panelRef } = usePopover();
  const [value, setValue] = useState(initial);
  const [cursor, setCursor] = useState<Ymd>(() => parseDate(initial) ?? todayParts());
  const [view, setView] = useState<View>("days");
  const [invalid, setInvalid] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  useFormReset(wrapRef, () => setValue(initial));

  const sel = parseDate(value);
  const today = todayParts();
  const lo = parseDate(min);
  const hi = parseDate(max);
  const outOfRange = (p: Ymd) => (lo !== null && isoDate(p) < isoDate(lo)) || (hi !== null && isoDate(p) > isoDate(hi));

  function openCal() {
    setCursor(sel ?? today);
    setView("days");
    setOpen(true);
  }
  function choose(p: Ymd) {
    if (outOfRange(p)) return;
    setValue(isoDate(p));
    setInvalid(false);
    close();
  }

  // Move keyboard focus to the cursor day whenever it changes in the day view.
  useEffect(() => {
    if (open && view === "days") gridRef.current?.querySelector<HTMLButtonElement>('[data-cursor=""]')?.focus();
  }, [open, view, cursor]);

  function onGridKey(e: React.KeyboardEvent) {
    const k = e.key;
    let next: Ymd | null = null;
    if (k === "ArrowLeft") next = addDays(cursor, -1);
    else if (k === "ArrowRight") next = addDays(cursor, 1);
    else if (k === "ArrowUp") next = addDays(cursor, -7);
    else if (k === "ArrowDown") next = addDays(cursor, 7);
    else if (k === "PageUp") next = addMonths(cursor, e.shiftKey ? -12 : -1);
    else if (k === "PageDown") next = addMonths(cursor, e.shiftKey ? 12 : 1);
    else if (k === "Home") next = addDays(cursor, -weekday(cursor.y, cursor.m, cursor.d));
    else if (k === "End") next = addDays(cursor, 6 - weekday(cursor.y, cursor.m, cursor.d));
    else if (k === "Escape") return close();
    else return;
    e.preventDefault();
    setCursor(next);
  }

  const label_ = sel
    ? new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(sel.y, sel.m, sel.d, 12)))
    : placeholder;

  // 6-week grid starting on the Monday on or before the 1st.
  const first = { y: cursor.y, m: cursor.m, d: 1 };
  const start = addDays(first, -weekday(cursor.y, cursor.m, 1));
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const yearPage = Math.floor(cursor.y / 12) * 12;

  return (
    <span ref={wrapRef} className={`${s.picker} ${className ?? ""}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={invalid ? "" : undefined}
        disabled={disabled}
        className={s.pickerTrigger}
        data-placeholder={sel ? undefined : ""}
        onClick={() => (open ? close(false) : openCal())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            openCal();
          }
        }}
      >
        <CalendarIcon />
        <span className={s.pickerValue}>{label_}</span>
      </button>
      <input type="hidden" name={name} value={value} />
      <RequiredProxy value={value} required={required} onInvalid={() => { setInvalid(true); triggerRef.current?.focus(); }} />
      {invalid && <span className={s.pickerError}>Elige una fecha.</span>}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={label ?? "Elegir fecha"}
          className={`${s.pickerPanel} ${s.calendar}`}
          onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
        >
          <div className={s.calHead}>
            <button
              type="button"
              className={s.calNav}
              aria-label={view === "days" ? "Mes anterior" : view === "months" ? "Año anterior" : "Años anteriores"}
              onClick={() => setCursor(view === "days" ? addMonths(cursor, -1) : addMonths(cursor, view === "months" ? -12 : -144))}
            >
              <Arrow dir="prev" />
            </button>
            <button
              type="button"
              className={s.calTitle}
              aria-label={view === "days" ? "Elegir mes y año" : view === "months" ? "Elegir año" : undefined}
              onClick={() => setView(view === "days" ? "months" : "years")}
              disabled={view === "years"}
            >
              {view === "days" && `${MONTHS[cursor.m]} ${cursor.y}`}
              {view === "months" && cursor.y}
              {view === "years" && `${yearPage} – ${yearPage + 11}`}
            </button>
            <button
              type="button"
              className={s.calNav}
              aria-label={view === "days" ? "Mes siguiente" : view === "months" ? "Año siguiente" : "Años siguientes"}
              onClick={() => setCursor(view === "days" ? addMonths(cursor, 1) : addMonths(cursor, view === "months" ? 12 : 144))}
            >
              <Arrow dir="next" />
            </button>
          </div>

          {view === "days" && (
            <div ref={gridRef} role="grid" className={s.calGrid} onKeyDown={onGridKey}>
              {WEEKDAYS.map((w, i) => (
                <span key={w} role="columnheader" className={s.calWeekday} aria-label={WEEKDAYS_LONG[i]}>
                  {w}
                </span>
              ))}
              {cells.map((c) => {
                const iso = isoDate(c);
                const isCursor = iso === isoDate(cursor);
                return (
                  <button
                    key={iso}
                    type="button"
                    role="gridcell"
                    tabIndex={isCursor ? 0 : -1}
                    className={s.calDay}
                    data-outside={c.m !== cursor.m ? "" : undefined}
                    data-today={iso === isoDate(today) ? "" : undefined}
                    data-cursor={isCursor ? "" : undefined}
                    aria-selected={sel !== null && iso === isoDate(sel)}
                    aria-label={new Intl.DateTimeFormat("es-ES", { dateStyle: "full", timeZone: "UTC" }).format(new Date(Date.UTC(c.y, c.m, c.d, 12)))}
                    disabled={outOfRange(c)}
                    onClick={() => choose(c)}
                  >
                    {c.d}
                  </button>
                );
              })}
            </div>
          )}

          {view === "months" && (
            <div className={s.calMonths}>
              {MONTHS_SHORT.map((m, i) => (
                <button
                  key={m}
                  type="button"
                  className={s.calCell}
                  aria-pressed={sel?.y === cursor.y && sel?.m === i}
                  data-today={today.y === cursor.y && today.m === i ? "" : undefined}
                  onClick={() => {
                    setCursor({ y: cursor.y, m: i, d: Math.min(cursor.d, daysIn(cursor.y, i)) });
                    setView("days");
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {view === "years" && (
            <div className={s.calMonths}>
              {Array.from({ length: 12 }, (_, i) => yearPage + i).map((y) => (
                <button
                  key={y}
                  type="button"
                  className={s.calCell}
                  aria-pressed={sel?.y === y}
                  data-today={today.y === y ? "" : undefined}
                  onClick={() => {
                    setCursor({ y, m: cursor.m, d: Math.min(cursor.d, daysIn(y, cursor.m)) });
                    setView("months");
                  }}
                >
                  {y}
                </button>
              ))}
            </div>
          )}

          <div className={s.calFoot}>
            <button type="button" className={s.linkButton} onClick={() => choose(today)} disabled={outOfRange(today)}>
              Hoy
            </button>
            {!required && value && (
              <button
                type="button"
                className={s.linkButton}
                onClick={() => {
                  setValue("");
                  close();
                }}
              >
                Borrar
              </button>
            )}
          </div>
        </div>
      )}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Month (yyyy-mm)
// ---------------------------------------------------------------------------

export function MonthField({
  name,
  defaultValue,
  min,
  max,
  placeholder = "Elige un mes",
  id,
  label,
  required,
  disabled,
  className,
}: TriggerProps & { name: string; defaultValue?: string | null; min?: string; max?: string; placeholder?: string }) {
  const valid = (v?: string | null) => /^\d{4}-\d{2}$/.test(v ?? "");
  const initial = valid(defaultValue) ? defaultValue! : "";
  const { open, setOpen, close, wrapRef, triggerRef, panelRef } = usePopover();
  const [value, setValue] = useState(initial);
  const [year, setYear] = useState(() => Number((initial || todayParts().y.toString()).slice(0, 4)));
  const [invalid, setInvalid] = useState(false);
  useFormReset(wrapRef, () => setValue(initial));

  const today = todayParts();
  const key = (y: number, m: number) => `${y}-${pad(m + 1)}`;
  const outOfRange = (k: string) => (valid(min) && k < min!) || (valid(max) && k > max!);

  function openPanel() {
    setYear(value ? Number(value.slice(0, 4)) : today.y);
    setOpen(true);
  }
  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"], [data-today=""]')?.focus();
  }, [open, panelRef]);

  const text = value ? `${MONTHS[Number(value.slice(5)) - 1]} de ${value.slice(0, 4)}` : placeholder;

  return (
    <span ref={wrapRef} className={`${s.picker} ${className ?? ""}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={invalid ? "" : undefined}
        disabled={disabled}
        className={s.pickerTrigger}
        data-placeholder={value ? undefined : ""}
        onClick={() => (open ? close(false) : openPanel())}
      >
        <CalendarIcon />
        <span className={`${s.pickerValue} ${s.pickerCapital}`}>{text}</span>
      </button>
      <input type="hidden" name={name} value={value} />
      <RequiredProxy value={value} required={required} onInvalid={() => { setInvalid(true); triggerRef.current?.focus(); }} />
      {invalid && <span className={s.pickerError}>Elige un mes.</span>}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={label ?? "Elegir mes"}
          className={`${s.pickerPanel} ${s.calendar}`}
          onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
        >
          <div className={s.calHead}>
            <button type="button" className={s.calNav} aria-label="Año anterior" onClick={() => setYear(year - 1)}>
              <Arrow dir="prev" />
            </button>
            <span className={s.calTitle}>{year}</span>
            <button type="button" className={s.calNav} aria-label="Año siguiente" onClick={() => setYear(year + 1)} disabled={valid(max) && year >= Number(max!.slice(0, 4))}>
              <Arrow dir="next" />
            </button>
          </div>
          <div className={s.calMonths}>
            {MONTHS_SHORT.map((m, i) => {
              const k = key(year, i);
              return (
                <button
                  key={m}
                  type="button"
                  className={s.calCell}
                  aria-label={`${MONTHS[i]} de ${year}`}
                  aria-pressed={k === value}
                  data-today={today.y === year && today.m === i ? "" : undefined}
                  disabled={outOfRange(k)}
                  onClick={() => {
                    setValue(k);
                    setInvalid(false);
                    close();
                  }}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Time (hh:mm, 5-minute steps)
// ---------------------------------------------------------------------------

const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));

export function TimeField({
  name,
  defaultValue,
  placeholder = "Sin hora",
  id,
  label,
  required,
  disabled,
  className,
}: TriggerProps & { name: string; defaultValue?: string | null; placeholder?: string }) {
  const initial = /^\d{2}:\d{2}$/.test(defaultValue ?? "") ? defaultValue! : "";
  const { open, setOpen, close, wrapRef, triggerRef, panelRef } = usePopover();
  const [value, setValue] = useState(initial);
  const [invalid, setInvalid] = useState(false);
  useFormReset(wrapRef, () => setValue(initial));

  const [h, m] = value ? value.split(":") : ["", ""];
  useEffect(() => {
    if (!open) return;
    // Scroll each column to its chosen value; with nothing chosen, hours start at the
    // morning, when most outings begin.
    panelRef.current?.querySelectorAll<HTMLElement>("[data-time-col]").forEach((col) => {
      const target = col.querySelector<HTMLElement>('[aria-selected="true"]') ?? col.querySelector<HTMLElement>('[data-hour="07"]');
      if (target) col.scrollTop = target.offsetTop - col.offsetTop - 30;
    });
    const hour = panelRef.current?.querySelector<HTMLButtonElement>('[aria-label="Hora"] [aria-selected="true"], [data-hour="07"]');
    hour?.focus({ preventScroll: true });
  }, [open, panelRef]);

  function set(nh: string, nm: string) {
    setValue(`${nh}:${nm}`);
    setInvalid(false);
  }

  return (
    <span ref={wrapRef} className={`${s.picker} ${className ?? ""}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={invalid ? "" : undefined}
        disabled={disabled}
        className={s.pickerTrigger}
        data-placeholder={value ? undefined : ""}
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        <ClockIcon />
        <span className={s.pickerValue}>{value || placeholder}</span>
      </button>
      <input type="hidden" name={name} value={value} />
      <RequiredProxy value={value} required={required} onInvalid={() => { setInvalid(true); triggerRef.current?.focus(); }} />
      {invalid && <span className={s.pickerError}>Elige una hora.</span>}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={label ?? "Elegir hora"}
          className={`${s.pickerPanel} ${s.timePanel}`}
          onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              close();
            }
          }}
        >
          <div className={s.timeCols}>
            <div className={s.timeCol} role="listbox" aria-label="Hora" data-time-col="">
              <span className={s.timeHead}>Hora</span>
              {HOURS.map((x) => (
                <button key={x} type="button" role="option" aria-selected={x === h} data-hour={x} className={s.timeCell} onClick={() => set(x, m || "00")}>
                  {x}
                </button>
              ))}
            </div>
            <div className={s.timeCol} role="listbox" aria-label="Minutos" data-time-col="">
              <span className={s.timeHead}>Min</span>
              {MINUTES.map((x) => (
                <button key={x} type="button" role="option" aria-selected={x === m} className={s.timeCell} onClick={() => set(h || "09", x)}>
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className={s.calFoot}>
            {!required && value && (
              <button
                type="button"
                className={s.linkButton}
                onClick={() => {
                  setValue("");
                  close();
                }}
              >
                Sin hora
              </button>
            )}
            <button type="button" className={s.ghostButton} onClick={() => close()}>
              Listo
            </button>
          </div>
        </div>
      )}
    </span>
  );
}
