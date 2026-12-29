import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createEmptyDocument } from "../domain/factory";
import { cvDocumentSchema } from "../domain/schema";
import { textToBlock, docToText } from "../domain/richText";
import App from "./App";

describe("App shell (file-first editor)", () => {
  it("renders the editor with New/Open/Save actions and profile form", () => {
    render(<App />);

    expect(screen.getByText("Resume Studio")).not.toBeNull();
    expect(screen.getByText("Untitled CV")).not.toBeNull();
    expect(screen.getAllByRole("button", { name: /save/i }).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/full name/i)).not.toBeNull();
    expect(screen.getAllByText(/add entry/i).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/cv preview/i)).not.toBeNull();
  });
});

describe("document schema + rich text helpers", () => {
  it("accepts a factory document and round-trips plain text blocks", () => {
    const doc = createEmptyDocument();
    expect(cvDocumentSchema.safeParse(doc).success).toBe(true);

    const block = textToBlock(
      doc.sections[0].id,
      "First line\nsecond line\n\n- bullet one\n- bullet two",
    );
    expect(block.content.type).toBe("doc");
    expect(docToText(block)).toContain("First line");
    expect(docToText(block)).toContain("- bullet one");
    expect(cvDocumentSchema.safeParse({ ...doc, schemaVersion: 2 }).success).toBe(false);
  });
});
