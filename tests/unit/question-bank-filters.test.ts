import { describe, expect, it } from "vitest";
import { getQuestionBankFilters } from "@/lib/question-bank-filters";

describe("question bank subject filters", () => {
  it("keeps Tin học topics separate and groups Politics, English, and empty Law", () => {
    expect(getQuestionBankFilters([
      { id: "phan-cung", name: "Phần cứng máy tính", subjectId: "tin-hoc" },
      { id: "political-economy", name: "Kinh tế chính trị", subjectId: "ly-luan-chinh-tri" },
      { id: "english-grammar-vocabulary", name: "Ngữ pháp & từ vựng", subjectId: "tieng-anh" },
    ])).toEqual([
      { id: "", name: "Tất cả" },
      { id: "phan-cung", name: "Phần cứng máy tính" },
      { id: "subject:ly-luan-chinh-tri", name: "Chính Trị" },
      { id: "subject:tieng-anh", name: "Tiếng Anh" },
      { id: "subject:phap-luat", name: "Pháp Luật" },
    ]);
  });
});
