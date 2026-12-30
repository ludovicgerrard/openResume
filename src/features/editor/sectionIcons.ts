import {
  Award,
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  Heart,
  Languages,
  LayoutList,
  type LucideIcon,
  Users,
  Wrench,
} from "lucide-react";
import type { SectionType } from "../../domain/schema";

export const SECTION_ICONS: Record<SectionType, LucideIcon> = {
  summary: FileText,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  projects: FolderKanban,
  certifications: Award,
  languages: Languages,
  interests: Heart,
  references: Users,
  custom: LayoutList,
};
