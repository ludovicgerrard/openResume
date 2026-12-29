import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App shell (Phase 0)", () => {
  it("renders the SDD §3.1 navigation and the diagnostics panel", () => {
    render(<App />);

    expect(screen.getByText("CV Studio")).not.toBeNull();
    for (const label of [
      "Home / Projects",
      "CV Editor",
      "Layout / Design",
      "Languages / Translation",
      "Version History / Compare",
      "Templates",
      "Settings",
      "About / Diagnostics",
    ]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole("button", { name: "Check Rust backend" })).not.toBeNull();
  });
});
