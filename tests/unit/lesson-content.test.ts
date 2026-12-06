import { describe, expect, it } from "vitest";
import { getLessonHeadings, parseLessonContent } from "@/lib/lesson-content";

describe("lesson content conversion", () => {
  it("preserves legacy plain-text lessons as paragraphs", () => {
    expect(parseLessonContent("Dòng một\nDòng hai")).toMatchObject({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Dòng một" }] },
        { type: "paragraph", content: [{ type: "text", text: "Dòng hai" }] },
      ],
    });
  });

  it("drops unsafe links and generates stable heading identifiers", () => {
    const stored = `otdoc:${JSON.stringify({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "Nội dung" }],
        },
        {
          type: "paragraph",
          content: [{
            type: "text",
            text: "liên kết",
            marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }],
          }],
        },
      ],
    })}`;

    const parsed = parseLessonContent(stored);
    expect(parsed.content?.[0]?.attrs?.id).toBe("lesson-heading-1");
    expect(parsed.content?.[1]?.content?.[0]?.marks).toBeUndefined();
    expect(getLessonHeadings(stored)).toEqual([
      { id: "lesson-heading-1", level: 2, title: "Nội dung" },
    ]);
  });
});
