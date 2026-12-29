import type { RichTextBlock, TipTapNode } from "./schema";

/**
 * Minimal plain-text <-> TipTap JSON conversion (Phase 1 slice).
 * The Phase 2 TipTap editor will replace the textarea; the stored
 * format (RichTextBlock) does not change.
 */

function nodeText(node: TipTapNode): string {
  if (node.type === "text") return node.text ?? "";
  const own = node.type === "hardBreak" ? "\n" : "";
  return own + (node.content ?? []).map(nodeText).join("");
}

function blockText(node: TipTapNode): string {
  if (node.type === "bulletList" || node.type === "orderedList") {
    return (node.content ?? []).map((item) => `- ${nodeText(item).trim()}`).join("\n");
  }
  return nodeText(node).trim();
}

/** Flatten a TipTap doc to plain text, one block per line group. */
export function docToText(block: RichTextBlock | undefined): string {
  if (!block) return "";
  return (block.content.content ?? []).map(blockText).filter(Boolean).join("\n\n");
}

function paragraph(text: string): TipTapNode {
  return {
    type: "paragraph",
    content: text ? [{ type: "text", text }] : [],
  };
}

/** Build a RichTextBlock from plain textarea text ("\n\n" = paragraph, "- " = list). */
export function textToBlock(id: string, text: string): RichTextBlock {
  const nodes: TipTapNode[] = [];
  let listItems: TipTapNode[] = [];
  const flushList = () => {
    if (listItems.length > 0) {
      nodes.push({ type: "bulletList", content: listItems });
      listItems = [];
    }
  };
  for (const chunk of text.split(/\n{2,}/)) {
    for (const line of chunk.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("- ")) {
        listItems.push({
          type: "listItem",
          content: [paragraph(trimmed.slice(2))],
        });
      } else {
        flushList();
        nodes.push(paragraph(trimmed));
      }
    }
    flushList();
  }
  return {
    id,
    type: "richText",
    content: { type: "doc", content: nodes.length > 0 ? nodes : [paragraph("")] },
  };
}
