import type { CSSProperties } from "react";
import { docToText } from "../../domain/richText";
import type { CvDocument, Entry } from "../../domain/schema";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2022-01" -> "Jan 2022"; "" stays "". */
function formatMonth(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value.trim());
  if (!match) return value.trim();
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : value.trim();
}

function dateRange(entry: Entry): string {
  const start = formatMonth(entry.startDate);
  const end = entry.endDate.trim() ? formatMonth(entry.endDate) : "Present";
  if (!start) return entry.endDate.trim() ? end : "";
  return `${start} – ${end}`;
}

function BodyText({ text }: { text: string }) {
  const lines = text.split(/\n{2,}/).filter((line) => line.trim());
  if (lines.length === 0) return null;
  return (
    <div className="space-y-1.5">
      {lines.map((line, index) => (
        <p key={index} className="whitespace-pre-wrap text-sm leading-relaxed">
          {line}
        </p>
      ))}
    </div>
  );
}

/**
 * Read-only A4/Letter rendering of the document (Phase 1 slice:
 * single template). Fixed print colours + --cv-accent only — never
 * app-theme tokens, so preview/PDF are identical in light/dark app
 * themes. Later phases add templates/pagination rules; PDF export
 * will render this same structure to print CSS.
 */
export function CvPreview({ doc }: { doc: CvDocument }) {
  const { profile, settings } = doc;
  const contacts = [profile.email, profile.phone, profile.location, profile.website]
    .filter((value) => value && value.trim())
    .join("  ·  ");
  const gapClass = { compact: "space-y-4", normal: "space-y-6", airy: "space-y-9" }[
    settings.spacing
  ];
  const pageWidth = settings.pageSize === "A4" ? "210mm" : "216mm";
  const pageMinHeight = settings.pageSize === "A4" ? "297mm" : "279mm";

  return (
    <article
      aria-label="CV preview"
      className={`bg-white p-[15mm] text-neutral-900 shadow-xl ${gapClass}`}
      style={
        {
          width: pageWidth,
          minHeight: pageMinHeight,
          "--cv-accent": settings.accent,
        } as CSSProperties
      }
    >
      <header>
        <h1 className="text-3xl font-bold text-[var(--cv-accent)]">
          {profile.fullName || "Your Name"}
        </h1>
        {profile.title && <p className="mt-1 text-lg font-medium">{profile.title}</p>}
        {contacts && <p className="mt-1 text-sm text-neutral-600">{contacts}</p>}
      </header>

      {profile.summary && docToText(profile.summary) && (
        <section>
          <h2 className="text-xs font-bold tracking-widest text-[var(--cv-accent)] uppercase">
            Summary
          </h2>
          <BodyText text={docToText(profile.summary)} />
        </section>
      )}

      {doc.sections.map((section) => {
        const visible = section.entries.filter(
          (entry) => entry.heading.trim() || entry.subheading.trim() || entry.body,
        );
        if (visible.length === 0) return null;
        return (
          <section key={section.id}>
            <h2 className="text-xs font-bold tracking-widest text-[var(--cv-accent)] uppercase">
              {section.title}
            </h2>
            <hr className="mt-1 mb-3 border-[var(--cv-accent)]" />
            <div className={gapClass}>
              {visible.map((entry) => (
                <div key={entry.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-semibold">
                      {entry.heading}
                      {entry.subheading && (
                        <span className="font-normal text-neutral-600"> — {entry.subheading}</span>
                      )}
                    </h3>
                    <p className="shrink-0 text-sm text-neutral-600">
                      {dateRange(entry)}
                      {entry.location && ` · ${entry.location}`}
                    </p>
                  </div>
                  <BodyText text={docToText(entry.body)} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </article>
  );
}
