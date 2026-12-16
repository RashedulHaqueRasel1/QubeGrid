"use client";
import { useId } from "react";
import { useTheme } from "@/context/ThemeContext";
import { getIn } from "@/lib/path";
import type { FieldGroup, FieldSchema } from "@/lib/schema";
import type { FontChoice } from "@/types/theme.types";
import { ColorInput, Field, ImageInput, RangeInput, TextArea, TextInput, ToggleRow } from "@/components/ui/controls";
import { FontPicker } from "@/components/form/FontPicker";
import { ListEditor } from "@/components/form/ListEditor";
import { ProductPicker } from "@/components/form/ProductPicker";
import { SectionOrderEditor } from "@/components/form/SectionOrderEditor";

/** Renders a tab's schema into controls bound to the theme store. */
export function FormRenderer({ groups }: { groups: FieldGroup[] }) {
  const { settings } = useTheme();
  return (
    <div className="divide-y divide-line">
      {groups.map((group, i) => {
        const fields = group.fields.filter((f) => !f.visibleWhen || f.visibleWhen(settings));
        if (fields.length === 0) return null;
        return (
          <section key={group.title ?? i} className="space-y-4 px-5 py-5 first:pt-4">
            {(group.title || group.description) && (
              <header>
                {group.title && <h3 className="text-[13px] font-semibold text-ink">{group.title}</h3>}
                {group.description && <p className="mt-0.5 text-xs text-muted">{group.description}</p>}
              </header>
            )}
            {fields.map((field) => (
              <FieldRenderer key={field.path} field={field} />
            ))}
          </section>
        );
      })}
    </div>
  );
}

function FieldRenderer({ field }: { field: FieldSchema }) {
  const { settings, setValue } = useTheme();
  const id = useId();
  const value = getIn(settings, field.path);
  const set = (v: unknown) => setValue(field.path, v);

  switch (field.type) {
    case "text":
    case "url":
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <TextInput id={id} type={field.type === "url" ? "url" : "text"} inputMode={field.type === "url" ? "url" : undefined} placeholder={field.placeholder} value={String(value ?? "")} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case "textarea":
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <TextArea id={id} rows={field.rows ?? 3} value={String(value ?? "")} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case "color":
      return (
        <Field label={field.label} hint={field.hint}>
          <ColorInput label={field.label} value={String(value)} onChange={set} />
        </Field>
      );
    case "font":
      return (
        <Field label={field.label} hint={field.hint}>
          <FontPicker value={value as FontChoice} options={field.options} onChange={set} />
        </Field>
      );
    case "toggle":
      return <ToggleRow label={field.label} hint={field.hint} checked={Boolean(value)} onChange={set} />;
    case "range":
      return (
        <Field label={field.label} hint={field.hint}>
          <RangeInput label={field.label} min={field.min} max={field.max} value={Number(value)} onChange={set} />
        </Field>
      );
    case "image":
      return (
        <Field label={field.label} hint={field.hint}>
          <ImageInput label={field.label} value={String(value ?? "")} maxDimension={field.maxDimension} keepAlpha={field.keepAlpha} onChange={set} />
        </Field>
      );
    case "list":
      return (
        <Field label={field.label} hint={field.hint}>
          <ListEditor path={field.path} kind={field.kind} max={field.max} addLabel={field.addLabel} />
        </Field>
      );
    case "products":
      return <ProductPicker />;
    case "section-order":
      return <SectionOrderEditor />;
  }
}
