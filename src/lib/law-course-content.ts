import type { JSONContent } from "@tiptap/core";
import { serializeLessonContent } from "@/lib/lesson-content";

export const LAW_COURSE_TITLE = "Pháp Luật";
export const LAW_COURSE_DESCRIPTION =
  "Khóa học ôn tập Pháp Luật gồm đề cương bài học và 10 câu hỏi tự luận. Học viên cần được giáo viên ghi danh thủ công.";

export const LAW_QUESTIONS = [
  {
    prompt: "Phân biệt các thành tố cấu thành cấu trúc bên trong của hệ thống pháp luật (quy phạm pháp luật, chế định pháp luật và ngành luật). Nêu ví dụ.",
    outline: [
      "Quy phạm pháp luật gồm giả định, quy định và chế tài.",
      "Chế định pháp luật là nhóm quy phạm điều chỉnh một nhóm quan hệ xã hội có cùng tính chất.",
      "Ngành luật là hệ thống các quy phạm điều chỉnh một lĩnh vực quan hệ xã hội bằng phương pháp phù hợp.",
      "Nêu một ví dụ và chỉ ra mối liên hệ giữa quy phạm, chế định và ngành luật.",
    ],
  },
  {
    prompt: "Phân biệt nội dung của quyền sở hữu. Nêu ví dụ.",
    outline: [
      "Quyền sở hữu gồm quyền chiếm hữu, quyền sử dụng và quyền định đoạt.",
      "Giải thích nội dung từng quyền và minh họa bằng một tài sản cụ thể.",
    ],
  },
  {
    prompt: "Phân tích những nguyên tắc cơ bản của pháp luật lao động.",
    outline: [
      "Bảo vệ quyền và lợi ích hợp pháp của người lao động và người sử dụng lao động.",
      "Tôn trọng thỏa thuận hợp pháp, khuyến khích thỏa thuận có lợi hơn cho người lao động.",
      "Trả lương theo lao động và thực hiện bảo hiểm xã hội cho người lao động.",
    ],
  },
  {
    prompt: "Trình bày các quy định về thời gian làm việc và nghỉ ngơi trong pháp luật lao động.",
    outline: [
      "Thời gian làm việc tiêu chuẩn và thời gian làm thêm.",
      "Các thời gian nghỉ: giữa ca, hằng tuần, hằng năm, lễ tết, việc riêng và không hưởng lương.",
    ],
  },
  {
    prompt: "Trình bày sự hiểu biết và suy nghĩ của em về tệ nạn tham nhũng hiện nay ở nước ta.",
    outline: [
      "Nêu khái niệm tham nhũng và một số nguyên nhân khách quan, chủ quan.",
      "Phân tích hậu quả về chính trị, kinh tế và xã hội.",
      "Nêu nhận thức, trách nhiệm của bản thân và các giải pháp phòng, chống tham nhũng.",
    ],
  },
  {
    prompt: "Nêu khái niệm và vị trí của Luật Nhà nước (Luật Hiến pháp) trong hệ thống pháp luật Việt Nam.",
    outline: [
      "Hiến pháp quy định những vấn đề cơ bản về chủ quyền quốc gia, chế độ chính trị, tổ chức quyền lực nhà nước và quyền con người, quyền công dân.",
      "Hiến pháp là luật cơ bản, có hiệu lực pháp lý cao nhất; các văn bản pháp luật khác phải phù hợp với Hiến pháp.",
    ],
  },
  {
    prompt: "Nêu khái niệm vi phạm hành chính; nêu và phân tích một ví dụ.",
    outline: [
      "Vi phạm hành chính là hành vi có lỗi, vi phạm quy định quản lý nhà nước, không phải tội phạm và bị xử phạt theo quy định.",
      "Với ví dụ, phân tích khách thể, chủ thể, mặt khách quan và mặt chủ quan của hành vi.",
    ],
  },
  {
    prompt: "Nêu khái niệm tội phạm; nêu và phân tích một ví dụ.",
    outline: [
      "Tội phạm là hành vi nguy hiểm cho xã hội được quy định trong Bộ luật Hình sự và phải chịu trách nhiệm hình sự.",
      "Phân tích ví dụ theo khách thể, mặt khách quan, chủ thể và mặt chủ quan.",
    ],
  },
  {
    prompt: "Nêu những tác hại của tham nhũng và liên hệ thực tiễn.",
    outline: [
      "Phân tích tác hại về chính trị, kinh tế và xã hội.",
      "Liên hệ thực tiễn và nêu trách nhiệm của cá nhân trong phòng, chống tham nhũng.",
    ],
  },
  {
    prompt: "Nêu quyền và nghĩa vụ cơ bản của người tiêu dùng theo quy định của pháp luật.",
    outline: [
      "Quyền: được bảo đảm an toàn, cung cấp thông tin chính xác, lựa chọn hàng hóa, góp ý, yêu cầu bồi thường và khiếu nại khi quyền lợi bị xâm phạm.",
      "Nghĩa vụ: kiểm tra hàng hóa, lựa chọn sản phẩm an toàn và có nguồn gốc rõ ràng, sử dụng đúng hướng dẫn, thông báo khi phát hiện nguy cơ gây thiệt hại.",
    ],
  },
] as const;

export function createLawLessonContent() {
  const content: JSONContent[] = [
    { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Đề cương ôn tập Pháp Luật" }] },
    {
      type: "paragraph",
      content: [{ type: "text", text: "Dàn ý tham khảo cho 10 câu ôn tập. Hãy phát triển các ý thành bài trả lời đầy đủ theo yêu cầu của giảng viên." }],
    },
  ];

  LAW_QUESTIONS.forEach((question, index) => {
    content.push(
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: `Câu ${index + 1}. ${question.prompt}` }],
      },
      {
        type: "heading",
        attrs: { level: 3 },
        content: [{ type: "text", text: "Dàn ý tham khảo" }],
      },
      {
        type: "orderedList",
        content: question.outline.map((point) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text: point }] }],
        })),
      }
    );
  });

  return serializeLessonContent({ type: "doc", content });
}

export function getLawAssignmentQuestions() {
  return LAW_QUESTIONS.map(({ prompt }) => ({
    content: prompt,
    questionType: "essay" as const,
    options: [] as string[],
    correctAnswers: [] as number[],
    acceptedAnswers: [] as string[],
    difficulty: "basic" as const,
    explanation: "",
  }));
}
