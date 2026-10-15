import { euroInput } from "@/lib/admin/money";
import { currentSeason } from "@/lib/admin/format";
import { yearOptions } from "./fieldOptions";
import { DateField, Select } from "./fields";
import s from "./admin.module.css";

export interface GrantValues {
  year?: number;
  name?: string;
  awarding_body?: string | null;
  call_url?: string | null;
  requested_cents?: number | null;
  awarded_cents?: number | null;
  application_deadline?: string | null;
  justification_deadline?: string | null;
  notes?: string | null;
}

export function GrantFields({ v = {}, showAwarded = false }: { v?: GrantValues; showAwarded?: boolean }) {
  const now = currentSeason();
  const year = v.year ?? now;
  return (
    <>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Nombre</span>
          <input name="name" defaultValue={v.name} className={s.input} placeholder="Ayudas a clubes deportivos" required />
        </label>
        <label className={s.field}>
          <span>Año</span>
          <Select name="year" defaultValue={String(year)} options={yearOptions(Math.min(now - 3, year), Math.max(now + 3, year))} />
        </label>
      </div>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Organismo</span>
          <input name="awarding_body" defaultValue={v.awarding_body ?? ""} className={s.input} placeholder="Diputación de Málaga, Ayto. Rincón…" />
        </label>
        <label className={s.field}>
          <span>Enlace a la convocatoria</span>
          <input name="call_url" type="url" defaultValue={v.call_url ?? ""} className={s.input} placeholder="https://…" />
        </label>
      </div>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Importe solicitado (€)</span>
          <input name="requested" inputMode="decimal" defaultValue={euroInput(v.requested_cents)} className={s.input} />
        </label>
        {showAwarded && (
          <label className={s.field}>
            <span>Importe concedido (€)</span>
            <input name="awarded" inputMode="decimal" defaultValue={euroInput(v.awarded_cents)} className={s.input} />
          </label>
        )}
      </div>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Plazo de solicitud</span>
          <DateField name="application_deadline" defaultValue={v.application_deadline} placeholder="Sin plazo" />
        </label>
        <label className={s.field}>
          <span>Plazo de justificación</span>
          <DateField name="justification_deadline" defaultValue={v.justification_deadline} placeholder="Sin plazo" />
        </label>
      </div>
      <label className={s.field}>
        <span>Notas</span>
        <textarea name="notes" rows={3} defaultValue={v.notes ?? ""} className={s.textarea} />
      </label>
    </>
  );
}
