import { textToBlock } from "./richText";
import type { CvDocument, Entry, Section, SectionType } from "./schema";

export function newId(): string {
  return crypto.randomUUID();
}

export const SECTION_TITLES: Record<SectionType, string> = {
  summary: "Summary",
  experience: "Professional Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
  interests: "Interests",
  references: "References",
  custom: "Section",
};

export function createEmptyDocument(language = "en"): CvDocument {
  return {
    schemaVersion: 1,
    language,
    settings: { pageSize: "A4", accent: "#1565c0", spacing: "normal" },
    profile: { fullName: "", title: "", email: "", phone: "", location: "", website: "" },
    sections: [createSection("experience"), createSection("education"), createSection("skills")],
  };
}

export function createSection(type: SectionType): Section {
  return { id: newId(), type, title: SECTION_TITLES[type], entries: [] };
}

export function createEntry(): Entry {
  return {
    id: newId(),
    heading: "",
    subheading: "",
    location: "",
    startDate: "",
    endDate: "",
    body: textToBlock(newId(), ""),
  };
}
