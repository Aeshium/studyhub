export const SUBJECTS = [
  {
    id: "tin-hoc",
    label: "Tin học đại cương / văn phòng",
    shortLabel: "Tin học",
    icon: "💻",
    description: "Tin học đại cương và các công cụ văn phòng.",
  },
  {
    id: "ly-luan-chinh-tri",
    label: "Chính Trị",
    shortLabel: "Chính Trị",
    icon: "🏛️",
    description: "Ôn tập tổng hợp các nội dung chính trị.",
  },
  {
    id: "tieng-anh",
    label: "Tiếng Anh",
    shortLabel: "Tiếng Anh",
    icon: "🇬🇧",
    description: "Ôn tập tổng hợp tiếng Anh.",
  },
] as const;

export type SubjectId = (typeof SUBJECTS)[number]["id"];

export const ASSIGNMENT_SUBJECTS = [
  ...SUBJECTS,
  {
    id: "phap-luat",
    label: "Pháp Luật",
    shortLabel: "Pháp Luật",
    icon: "⚖️",
    description: "Bài học đề cương và bài tập tự luận Pháp Luật.",
  },
] as const;

export type AssignmentSubjectId = (typeof ASSIGNMENT_SUBJECTS)[number]["id"];

export type SubjectTopicLink = {
  id: string;
  label: string;
  href: string;
};

export const SUBJECT_TOPIC_LINKS: Record<SubjectId, readonly SubjectTopicLink[]> = {
  "tin-hoc": [
    { id: "phan-cung", label: "Phần cứng máy tính", href: "/luyen-thi/phan-cung" },
    { id: "he-dieu-hanh", label: "Hệ điều hành", href: "/luyen-thi/he-dieu-hanh" },
    { id: "mang-internet", label: "Mạng & Internet", href: "/luyen-thi/mang-internet" },
    { id: "word-soan-thao", label: "Microsoft Word", href: "/luyen-thi/word-soan-thao" },
    { id: "excel-bang-tinh", label: "Microsoft Excel", href: "/luyen-thi/excel-bang-tinh" },
    { id: "co-so-du-lieu", label: "Cơ sở dữ liệu", href: "/luyen-thi/co-so-du-lieu" },
  ],
  "ly-luan-chinh-tri": [
    { id: "political-general", label: "Chuyên đề Chính Trị", href: "/luyen-thi/ly-luan-chinh-tri" },
    { id: "political-essay", label: "Tự luận", href: "/bai-tap?subjectId=ly-luan-chinh-tri&questionType=essay" },
  ],
  "tieng-anh": [
    { id: "english-general", label: "Chuyên đề Tiếng Anh", href: "/luyen-thi/tieng-anh" },
    { id: "english-essay", label: "Tự luận", href: "/bai-tap?subjectId=tieng-anh&questionType=essay" },
  ],
};

export const ASSIGNMENT_SKILLS = [
  { id: "political-essay", subjectId: "ly-luan-chinh-tri", label: "Tự luận Chính Trị" },
  { id: "english-sentence-writing", subjectId: "tieng-anh", label: "Tiếng Anh · Viết câu" },
  { id: "english-question-formation", subjectId: "tieng-anh", label: "Tiếng Anh · Đặt câu hỏi" },
  { id: "english-translation", subjectId: "tieng-anh", label: "Tiếng Anh · Dịch Việt–Anh" },
  { id: "english-general-writing", subjectId: "tieng-anh", label: "Tiếng Anh · Tự luận khác" },
] as const;

export const ASSIGNMENT_SKILL_OPTIONS = [
  { id: "political-essay", subjectId: "ly-luan-chinh-tri", label: "Tự luận Chính Trị" },
  { id: "english-general-writing", subjectId: "tieng-anh", label: "Tự luận Tiếng Anh" },
] as const;

export type AssignmentSkillId = (typeof ASSIGNMENT_SKILLS)[number]["id"] | "";

export const SUBJECT_TOPIC_SEEDS = [
  {
    id: "political-philosophy",
    subjectId: "ly-luan-chinh-tri",
    name: "Triết học Mác - Lênin",
    tagline: "Các nguyên lý và phạm trù triết học · Câu 1–37",
    icon: "BookOpen",
    colorFrom: "#c5a45b",
    colorTo: "#8f6c2d",
    sortOrder: 100,
  },
  {
    id: "political-economy",
    subjectId: "ly-luan-chinh-tri",
    name: "Kinh tế chính trị",
    tagline: "Kinh tế thị trường định hướng xã hội chủ nghĩa · Câu 38–52",
    icon: "Landmark",
    colorFrom: "#e5a84b",
    colorTo: "#a45628",
    sortOrder: 101,
  },
  {
    id: "scientific-socialism",
    subjectId: "ly-luan-chinh-tri",
    name: "Chủ nghĩa xã hội khoa học",
    tagline: "Lý luận và con đường đi lên chủ nghĩa xã hội · Câu 53–67",
    icon: "UsersRound",
    colorFrom: "#d97757",
    colorTo: "#963d45",
    sortOrder: 102,
  },
  {
    id: "ho-chi-minh-thought",
    subjectId: "ly-luan-chinh-tri",
    name: "Tư tưởng Hồ Chí Minh",
    tagline: "Tư tưởng, đạo đức và phong cách Hồ Chí Minh · Câu 68–86",
    icon: "Lightbulb",
    colorFrom: "#d6b765",
    colorTo: "#9b7938",
    sortOrder: 103,
  },
  {
    id: "party-history",
    subjectId: "ly-luan-chinh-tri",
    name: "Lịch sử Đảng & Đường lối",
    tagline: "Đường lối cách mạng Việt Nam · Câu 87–100",
    icon: "Flag",
    colorFrom: "#bd5a55",
    colorTo: "#743642",
    sortOrder: 104,
  },
  {
    id: "english-pronunciation",
    subjectId: "tieng-anh",
    name: "Phát âm",
    tagline: "Nhận diện cách phát âm khác biệt · 10 câu",
    icon: "Languages",
    colorFrom: "#54a9a0",
    colorTo: "#28706e",
    sortOrder: 200,
  },
  {
    id: "english-grammar-vocabulary",
    subjectId: "tieng-anh",
    name: "Ngữ pháp & từ vựng",
    tagline: "Ngữ pháp, từ vựng, cấu trúc câu, đặt câu hỏi và dịch · 110 câu",
    icon: "BookOpen",
    colorFrom: "#627dc2",
    colorTo: "#454a91",
    sortOrder: 201,
  },
] as const;

export function getSubject(subjectId: string) {
  return SUBJECTS.find((subject) => subject.id === subjectId) ?? null;
}

export function getAssignmentSubject(subjectId: string) {
  return ASSIGNMENT_SUBJECTS.find((subject) => subject.id === subjectId) ?? null;
}

export function getAssignmentSkill(skillId: string) {
  return ASSIGNMENT_SKILLS.find((skill) => skill.id === skillId) ?? null;
}

export function getAssignmentSkillLabel(skillId: string) {
  const skill = getAssignmentSkill(skillId);
  if (skill?.subjectId === "tieng-anh") return "Tự luận Tiếng Anh";
  return skill?.label ?? null;
}

export function getAssignmentSkillOptionId(skillId: string) {
  const skill = getAssignmentSkill(skillId);
  if (skill?.subjectId === "tieng-anh") return "english-general-writing";
  return skill?.id ?? "";
}
