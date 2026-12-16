"use client";
import { useId } from "react";
import { useTheme } from "@/context/ThemeContext";
import { getIn } from "@/lib/path";
import type { FieldGroup, FieldSchema } from "@/lib/schema";
import type { FontChoice } from "@/types/theme.types";
import { Choice, ColorInput, Field, ImageInput, NumberInput, RangeInput, SelectInput, TextArea, TextInput, ToggleRow } from "@/components/ui/controls";
import { FontPicker } from "@/components/form/FontPicker";
import { LINK_SUGGESTIONS_ID, LinkSuggestions } from "@/components/form/LinkSuggestions";
import { ListEditor } from "@/components/form/ListEditor";
import { PresetPicker } from "@/components/form/PresetPicker";
import { ProductPicker } from "@/components/form/ProductPicker";
import { Repeater } from "@/components/form/Repeater";
import { SectionOrderEditor } from "@/components/form/SectionOrderEditor";

/** Renders a tab's schema into controls bound to the theme store. */
export function FormRenderer({ groups }: { groups: FieldGroup[] }) {
  const { settings } = useTheme();
  return (
    <div className="divide-y divide-line">
      <LinkSuggestions />
      {groups.map((group, i) => {
        const fields = group.fields.filter((f) => !f.visibleWhen || f.visibleWhen(settings));
        if (fields.length === 0) return null;
        return (
          <section key={group.title ?? i} className="space-y-4 px-5 py-5 first-of-type:pt-4">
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

export function FieldRenderer({ field }: { field: FieldSchema }) {
  const { settings, setValue } = useTheme();
  const id = useId();
  const value = getIn(settings, field.path);
  const set = (v: unknown) => setValue(field.path, v);
  /** For typing and dragging: a burst of changes is one undo step. */
  const merge = (v: unknown) => setValue(field.path, v, true);

  switch (field.type) {
    case "text":
    case "link":
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <TextInput id={id} list={field.type === "link" ? LINK_SUGGESTIONS_ID : undefined} placeholder={field.placeholder ?? (field.type === "link" ? "/shop or https://…" : undefined)} value={String(value ?? "")} onChange={(e) => merge(e.target.value)} />
        </Field>
      );
    case "textarea":
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <TextArea id={id} rows={field.rows ?? 3} value={String(value ?? "")} onChange={(e) => merge(e.target.value)} />
        </Field>
      );
    case "number":
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <NumberInput id={id} value={Number(value)} min={field.min ?? 0} max={field.max} step={field.step} onChange={merge} />
        </Field>
      );
    case "color":
      return (
        <Field label={field.label} hint={field.hint}>
          <ColorInput label={field.label} value={String(value)} onChange={merge} />
        </Field>
      );
    case "font":
      return (
        <Field label={field.label} hint={field.hint}>
          <FontPicker label={field.label} value={value as FontChoice} options={field.options} onChange={set} />
        </Field>
      );
    case "choice":
      return (
        <Field label={field.label} hint={field.hint}>
          <Choice label={field.label} value={String(value)} options={field.options} onChange={set} />
        </Field>
      );
    case "select":
    case "collection": {
      const options = field.type === "select" ? field.options : settings.collections.map((c) => ({ value: c.id, label: c.name || "Untitled" }));
      const known = options.some((o) => o.value === value);
      return (
        <Field label={field.label} hint={field.hint} htmlFor={id}>
          <SelectInput id={id} value={known ? String(value) : ""} onChange={(e) => set(e.target.value)}>
            {(!known || field.type === "collection") && <option value="">No collection</option>}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectInput>
        </Field>
      );
    }
    case "toggle":
      return <ToggleRow label={field.label} hint={field.hint} checked={Boolean(value)} onChange={set} />;
    case "range":
      return (
        <Field label={field.label} hint={field.hint}>
          <RangeInput label={field.label} min={field.min} max={field.max} value={Number(value)} onChange={merge} />
        </Field>
      );
    case "image":
      return (
        <Field label={field.label} hint={field.hint}>
          <ImageInput label={field.label} value={String(value ?? "")} maxDimension={field.maxDimension} keepAlpha={field.keepAlpha} onChange={set} onType={merge} />
        </Field>
      );
    case "list":
      return (
        <Field label={field.label} hint={field.hint}>
          <ListEditor path={field.path} kind={field.kind} max={field.max} addLabel={field.addLabel} />
        </Field>
      );
    case "repeater":
      return <Repeater field={field} />;
    case "products":
      return <ProductPicker />;
    case "section-order":
      return <SectionOrderEditor />;
    case "presets":
      return <PresetPicker />;
  }
}
