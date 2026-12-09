import { describe, expect, it } from "vitest";
import { getSubjectTopicLinks } from "@/lib/subjects";

describe("subject topic navigation", () => {
  it("keeps Pháp Luật as a subject with an empty multiple-choice submenu", () => {
    expect(getSubjectTopicLinks("phap-luat", [])).toEqual([]);
    expect(
      getSubjectTopicLinks("phap-luat", [
        { id: "law-outline", subjectId: "phap-luat", name: "Đề cương", questionCount: 0 },
      ]),
    ).toEqual([]);
  });

  it("automatically links a Pháp Luật topic when objective questions are added", () => {
    expect(
      getSubjectTopicLinks("phap-luat", [
        { id: "law-civil", subjectId: "phap-luat", name: "Luật dân sự", questionCount: 12 },
      ]),
    ).toEqual([
      { id: "law-civil", label: "Luật dân sự", href: "/luyen-thi/law-civil" },
    ]);
  });

  it("shows grouped subjects only when they have objective questions", () => {
    expect(
      getSubjectTopicLinks("ly-luan-chinh-tri", [
        { id: "politics-essay", subjectId: "ly-luan-chinh-tri", name: "Tự luận", questionCount: 0 },
      ]),
    ).toEqual([]);
    expect(
      getSubjectTopicLinks("ly-luan-chinh-tri", [
        { id: "political-economy", subjectId: "ly-luan-chinh-tri", name: "Kinh tế chính trị", questionCount: 100 },
      ]),
    ).toEqual([
      {
        id: "ly-luan-chinh-tri",
        label: "Chuyên đề Chính Trị",
        href: "/luyen-thi/ly-luan-chinh-tri",
      },
    ]);
  });
});
