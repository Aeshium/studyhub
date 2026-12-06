export type QuestionBankTopicOption = {
  id: string;
  name: string;
  subjectId: string;
};

export type QuestionBankFilter = {
  id: string;
  name: string;
};

const GROUPED_SUBJECT_FILTERS: QuestionBankFilter[] = [
  { id: "subject:ly-luan-chinh-tri", name: "Chính Trị" },
  { id: "subject:tieng-anh", name: "Tiếng Anh" },
  { id: "subject:phap-luat", name: "Pháp Luật" },
];

export function getQuestionBankFilters(topics: QuestionBankTopicOption[]): QuestionBankFilter[] {
  return [
    { id: "", name: "Tất cả" },
    ...topics
      .filter((topic) => topic.subjectId === "tin-hoc")
      .map(({ id, name }) => ({ id, name })),
    ...GROUPED_SUBJECT_FILTERS,
  ];
}
