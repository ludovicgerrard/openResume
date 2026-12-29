import { z } from "zod";

/**
 * The .cv.json file format (file-first MVP, DECISIONS.md D-011).
 * This single Zod schema is the only document schema in the app;
 * Rust treats the payload as opaque JSON and only checks schemaVersion.
 */

export interface TipTapNode {
  type: string;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
}

export const tipTapNodeSchema: z.ZodType<TipTapNode> = z.lazy(() =>
  z.object({
    type: z.string().min(1),
    text: z.string().optional(),
    marks: z.array(z.looseObject({ type: z.string().min(1) })).optional(),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(tipTapNodeSchema).optional(),
  }),
);

export const richTextBlockSchema = z.object({
  id: z.uuid(),
  type: z.literal("richText"),
  content: tipTapNodeSchema,
});

export const profileSchema = z.object({
  fullName: z.string().optional(),
  title: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  website: z.string().optional(),
  summary: richTextBlockSchema.optional(),
});

export const entrySchema = z.object({
  id: z.uuid(),
  heading: z.string(),
  subheading: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  body: richTextBlockSchema.optional(),
});

export const sectionTypeSchema = z.enum([
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
  "interests",
  "references",
  "custom",
]);

export const sectionSchema = z.object({
  id: z.uuid(),
  type: sectionTypeSchema,
  title: z.string(),
  entries: z.array(entrySchema),
});

export const settingsSchema = z.object({
  pageSize: z.enum(["A4", "Letter"]),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, "accent must be a #rrggbb colour"),
  spacing: z.enum(["compact", "normal", "airy"]),
});

export const cvDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  language: z.string().min(1),
  settings: settingsSchema,
  profile: profileSchema,
  sections: z.array(sectionSchema),
});

export type RichTextBlock = z.infer<typeof richTextBlockSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Entry = z.infer<typeof entrySchema>;
export type Section = z.infer<typeof sectionSchema>;
export type SectionType = z.infer<typeof sectionTypeSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type CvDocument = z.infer<typeof cvDocumentSchema>;
