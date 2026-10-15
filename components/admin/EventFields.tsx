import { eventKindLabels } from "@/lib/admin/extras";
import { DateField, Select, TimeField } from "./fields";
import s from "./admin.module.css";

export interface EventValues {
  title?: string;
  kind?: string;
  starts_on?: string;
  start_time?: string | null;
  ends_on?: string | null;
  location?: string | null;
  description?: string | null;
  capacity?: number | null;
  signup_deadline?: string | null;
}

export function EventFields({ e = {} }: { e?: EventValues }) {
  return (
    <>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Título</span>
          <input name="title" defaultValue={e.title} className={s.input} placeholder="Subida a La Maroma…" required />
        </label>
        <label className={s.field}>
          <span>Tipo</span>
          <Select
            name="kind"
            defaultValue={e.kind ?? "outing"}
            options={Object.entries(eventKindLabels).map(([k, v]) => ({ value: k, label: v }))}
          />
        </label>
      </div>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Fecha</span>
          <DateField name="starts_on" defaultValue={e.starts_on} required />
        </label>
        <label className={s.field}>
          <span>Hora (opcional)</span>
          <TimeField name="start_time" defaultValue={e.start_time?.slice(0, 5)} />
        </label>
        <label className={s.field}>
          <span>Hasta (si dura varios días)</span>
          <DateField name="ends_on" defaultValue={e.ends_on} placeholder="Solo ese día" />
        </label>
      </div>
      <div className={s.fieldRow}>
        <label className={s.field}>
          <span>Lugar o punto de encuentro</span>
          <input name="location" defaultValue={e.location ?? ""} className={s.input} />
        </label>
        <label className={s.field}>
          <span>Plazas (vacío = sin límite)</span>
          <input name="capacity" type="number" min={1} defaultValue={e.capacity ?? ""} className={s.input} />
        </label>
        <label className={s.field}>
          <span>Inscripción hasta</span>
          <DateField name="signup_deadline" defaultValue={e.signup_deadline} placeholder="Sin fecha límite" />
        </label>
      </div>
      <label className={s.field}>
        <span>Descripción</span>
        <textarea name="description" defaultValue={e.description ?? ""} rows={3} className={s.textarea} />
      </label>
    </>
  );
}
