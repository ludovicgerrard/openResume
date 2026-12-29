import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Field,
  Input,
  Select,
  Textarea,
} from "../../components/ui";
import { createEntry, createSection, SECTION_TITLES } from "../../domain/factory";
import { docToText, textToBlock } from "../../domain/richText";
import type { Entry, Profile, SectionType } from "../../domain/schema";
import { useEditorStore } from "./store";

function swap<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function IconBtn({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={danger ? "text-destructive hover:bg-destructive/10" : undefined}
    >
      {children}
    </Button>
  );
}

function DocumentSettings() {
  const doc = useEditorStore((state) => state.doc);
  const update = useEditorStore((state) => state.update);
  const { settings } = doc;

  return (
    <Card>
      <CardHeader title="Document" />
      <CardBody>
        <p className="-mt-1 text-xs text-muted-foreground">Language, page and styling</p>
        <Field label="Language (BCP 47)">
          <Input
            value={doc.language}
            onChange={(e) => update((d) => (d.language = e.target.value))}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Page size">
            <Select
              value={settings.pageSize}
              onChange={(e) =>
                update((d) => (d.settings.pageSize = e.target.value as typeof d.settings.pageSize))
              }
            >
              <option value="A4">A4</option>
              <option value="Letter">US Letter</option>
            </Select>
          </Field>
          <Field label="Spacing">
            <Select
              value={settings.spacing}
              onChange={(e) =>
                update((d) => (d.settings.spacing = e.target.value as typeof d.settings.spacing))
              }
            >
              <option value="compact">Compact</option>
              <option value="normal">Normal</option>
              <option value="airy">Airy</option>
            </Select>
          </Field>
        </div>
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Field label="Accent colour" hint="#rrggbb — affects the CV preview only">
              <Input
                value={settings.accent}
                onChange={(e) => update((d) => (d.settings.accent = e.target.value))}
              />
            </Field>
          </div>
          <div
            aria-hidden
            className="mb-1 h-9 w-9 shrink-0 rounded-md border border-border"
            style={{
              backgroundColor: /^#[0-9a-fA-F]{6}$/.test(settings.accent)
                ? settings.accent
                : "transparent",
            }}
          />
        </div>
      </CardBody>
    </Card>
  );
}

function ProfileEditor() {
  const profile = useEditorStore((state) => state.doc.profile);
  const update = useEditorStore((state) => state.update);

  const setField = (field: keyof Omit<Profile, "summary">, value: string) =>
    update((d) => (d.profile[field] = value));

  const fields: [keyof Omit<Profile, "summary">, string][] = [
    ["fullName", "Full name"],
    ["title", "Professional title"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["location", "Location"],
    ["website", "Website"],
  ];

  return (
    <Card>
      <CardHeader title="Profile" />
      <CardBody>
        <p className="-mt-1 text-xs text-muted-foreground">Header shown on every page</p>
        {fields.map(([field, label]) => (
          <Field key={field} label={label}>
            <Input value={profile[field] ?? ""} onChange={(e) => setField(field, e.target.value)} />
          </Field>
        ))}
        <Field label="Summary (blank line = new paragraph, lines starting with '- ' become a list)">
          <Textarea
            rows={3}
            value={docToText(profile.summary)}
            onChange={(e) =>
              update(
                (d) =>
                  (d.profile.summary = textToBlock(
                    d.profile.summary?.id ?? crypto.randomUUID(),
                    e.target.value,
                  )),
              )
            }
          />
        </Field>
      </CardBody>
    </Card>
  );
}

function EntryEditor({
  sectionId,
  entry,
  index,
  count,
}: {
  sectionId: string;
  entry: Entry;
  index: number;
  count: number;
}) {
  const update = useEditorStore((state) => state.update);

  const patch = (field: keyof Omit<Entry, "id" | "body">, value: string) =>
    update((d) => {
      const section = d.sections.find((s) => s.id === sectionId);
      const target = section?.entries.find((e) => e.id === entry.id);
      if (target) target[field] = value;
    });

  const move = (direction: -1 | 1) =>
    update((d) => {
      const section = d.sections.find((s) => s.id === sectionId);
      if (section) section.entries = swap(section.entries, index, direction);
    });

  const remove = () =>
    update((d) => {
      const section = d.sections.find((s) => s.id === sectionId);
      if (section) section.entries = section.entries.filter((e) => e.id !== entry.id);
    });

  return (
    <div className="space-y-3 rounded-md border border-border bg-background p-3">
      <Field label="Heading (role / qualification / name)">
        <Input value={entry.heading} onChange={(e) => patch("heading", e.target.value)} />
      </Field>
      <Field label="Subheading (organisation / issuer)">
        <Input value={entry.subheading} onChange={(e) => patch("subheading", e.target.value)} />
      </Field>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Location">
          <Input value={entry.location} onChange={(e) => patch("location", e.target.value)} />
        </Field>
        <Field label="Start (YYYY-MM)">
          <Input value={entry.startDate} onChange={(e) => patch("startDate", e.target.value)} />
        </Field>
        <Field label="End (blank = Present)">
          <Input value={entry.endDate} onChange={(e) => patch("endDate", e.target.value)} />
        </Field>
      </div>
      <Field label="Body (blank line = new paragraph, '- ' = list item)">
        <Textarea
          rows={3}
          value={docToText(entry.body)}
          onChange={(e) =>
            update((d) => {
              const target = d.sections
                .find((s) => s.id === sectionId)
                ?.entries.find((en) => en.id === entry.id);
              if (target)
                target.body = textToBlock(target.body?.id ?? crypto.randomUUID(), e.target.value);
            })
          }
        />
      </Field>
      <div className="flex justify-end gap-1">
        <IconBtn label="Move entry up" disabled={index === 0} onClick={() => move(-1)}>
          <ArrowUp />
        </IconBtn>
        <IconBtn label="Move entry down" disabled={index === count - 1} onClick={() => move(1)}>
          <ArrowDown />
        </IconBtn>
        <IconBtn label="Delete entry" danger onClick={remove}>
          <Trash2 />
        </IconBtn>
      </div>
    </div>
  );
}

export function CvEditor() {
  const sections = useEditorStore((state) => state.doc.sections);
  const update = useEditorStore((state) => state.update);
  const [newSectionType, setNewSectionType] = useState<SectionType>("experience");

  const addSection = () =>
    update((d) => {
      d.sections.push(createSection(newSectionType));
    });

  const moveSection = (sectionId: string, direction: -1 | 1) =>
    update((d) => {
      const index = d.sections.findIndex((s) => s.id === sectionId);
      if (index >= 0) d.sections = swap(d.sections, index, direction);
    });

  const removeSection = (sectionId: string, title: string) => {
    if (!window.confirm(`Delete section "${title}" and all its entries?`)) return;
    update((d) => (d.sections = d.sections.filter((s) => s.id !== sectionId)));
  };

  return (
    <div className="space-y-4">
      <DocumentSettings />
      <ProfileEditor />

      {sections.map((section, sectionIndex) => (
        <Card key={section.id}>
          <CardHeader
            title={
              <input
                aria-label="Section title"
                className="w-56 border-b border-transparent bg-transparent text-sm font-semibold focus:border-border focus:outline-none"
                value={section.title}
                onChange={(e) =>
                  update((d) => {
                    const target = d.sections.find((s) => s.id === section.id);
                    if (target) target.title = e.target.value;
                  })
                }
              />
            }
            action={
              <div className="flex gap-1">
                <IconBtn
                  label="Move section up"
                  disabled={sectionIndex === 0}
                  onClick={() => moveSection(section.id, -1)}
                >
                  <ArrowUp />
                </IconBtn>
                <IconBtn
                  label="Move section down"
                  disabled={sectionIndex === sections.length - 1}
                  onClick={() => moveSection(section.id, 1)}
                >
                  <ArrowDown />
                </IconBtn>
                <IconBtn
                  label="Delete section"
                  danger
                  onClick={() => removeSection(section.id, section.title)}
                >
                  <Trash2 />
                </IconBtn>
              </div>
            }
          />
          <CardBody>
            {section.entries.map((entry, entryIndex) => (
              <EntryEditor
                key={entry.id}
                sectionId={section.id}
                entry={entry}
                index={entryIndex}
                count={section.entries.length}
              />
            ))}
            {section.entries.length === 0 && (
              <p className="text-sm text-muted-foreground">No entries yet.</p>
            )}
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  update((d) => {
                    const target = d.sections.find((s) => s.id === section.id);
                    target?.entries.push(createEntry());
                  })
                }
              >
                <Plus /> Add entry
              </Button>
            </div>
          </CardBody>
        </Card>
      ))}

      <Card>
        <CardBody>
          <div className="flex flex-wrap items-end gap-3">
            <Field label="New section type">
              <Select
                value={newSectionType}
                onChange={(e) => setNewSectionType(e.target.value as SectionType)}
                className="w-52"
              >
                {(Object.keys(SECTION_TITLES) as SectionType[]).map((type) => (
                  <option key={type} value={type}>
                    {SECTION_TITLES[type]}
                  </option>
                ))}
              </Select>
            </Field>
            <Button onClick={addSection}>
              <Plus /> Add section
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
