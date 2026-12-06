type WrittenExercise = {
  content: string;
  answer: string;
};

function makeQuestions(section: string, exercises: WrittenExercise[]) {
  return exercises.map((exercise, index) => {
    const distractors: string[] = [];

    for (let offset = 1; offset < exercises.length && distractors.length < 3; offset += 1) {
      const candidate = exercises[(index + offset) % exercises.length].answer;
      if (candidate !== exercise.answer && !distractors.includes(candidate)) {
        distractors.push(candidate);
      }
    }

    if (distractors.length !== 3) {
      throw new Error(`Not enough distinct English answer choices in section ${section}.`);
    }

    const correctIndex = index % 4;
    const options = distractors;
    options.splice(correctIndex, 0, exercise.answer);

    return {
      sourceKey: `english-supplement-${section}-${String(index + 1).padStart(2, "0")}`,
      subjectId: "tieng-anh",
      topicId: "english-grammar-vocabulary",
      content: exercise.content,
      options,
      correctIndex,
      difficulty: "basic" as const,
      explanation: "Đáp án tham khảo theo đề cương ôn tập tiếng Anh.",
    };
  });
}

const sentenceExercises: WrittenExercise[] = [
  {
    content: "Sắp xếp từ thành câu hoàn chỉnh: I / like / coffee / but / I / do not / like / tea.",
    answer: "I like coffee, but I don't like tea.",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: Where / you / born?",
    answer: "Where were you born?",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: What / you / do?",
    answer: "What do you do?",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: You / like / your job?",
    answer: "Do you like your job?",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: They / have / any children?",
    answer: "Do they have any children?",
  },
  {
    content: "Sắp xếp từ thành câu hoàn chỉnh: I / prefer / coffee / to / tea.",
    answer: "I prefer coffee to tea.",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: You / born / in Haiphong?",
    answer: "Were you born in Haiphong?",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: What / you / often / do / at weekends?",
    answer: "What do you often do at weekends?",
  },
  {
    content: "Sắp xếp từ thành câu hoàn chỉnh: There / two men / in / the room.",
    answer: "There are two men in the room.",
  },
  {
    content: "Sắp xếp từ thành câu hỏi hoàn chỉnh: She / have / any children?",
    answer: "Does she have any children?",
  },
];

const questionFormationExercises: WrittenExercise[] = [
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: I usually go to school [at 7 o'clock] in the morning.",
    answer: "What time do you usually go to school in the morning?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: Lan is [an accountant].",
    answer: "What is Lan's job?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: He was born [in Hai Duong].",
    answer: "Where was he born?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: It is [sunny] today.",
    answer: "What is the weather like today?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: [Lan] is an accountant.",
    answer: "Who is an accountant?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: Bin and Jane work [in Hai Phong].",
    answer: "Where do Bin and Jane work?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: [Kim and Tina] are in the garden.",
    answer: "Who is in the garden?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: They usually go to school [at 3.00 p.m.] every day.",
    answer: "What time do they usually go to school every day?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: There are [thirty-four] students in my class.",
    answer: "How many students are there in your class?",
  },
  {
    content: "Đặt câu hỏi cho phần trong ngoặc vuông: That hat is [20 dollars].",
    answer: "How much is that hat?",
  },
];

const translationExercises: WrittenExercise[] = [
  {
    content: "Dịch sang tiếng Anh: Mẹ bạn làm nghề gì? Mẹ tớ là kiến trúc sư.",
    answer: "What's your mother's job? My mother is an architect.",
  },
  {
    content: "Dịch sang tiếng Anh: Bạn thích làm gì vào thời gian rảnh? Tớ thích nghe nhạc.",
    answer: "What do you like to do in your free time? I like listening to music.",
  },
  {
    content: "Dịch sang tiếng Anh: Món ăn ưa thích của bạn là gì? Tớ thích các món ăn Việt Nam.",
    answer: "What is your favorite food? I like Vietnamese food.",
  },
  {
    content: "Dịch sang tiếng Anh: Môn học ưa thích của bạn là gì? Tớ thích học tiếng Anh.",
    answer: "What is your favorite subject? I like studying English.",
  },
  {
    content: "Dịch sang tiếng Anh: Chúng ta đi picnic cùng nhau nhé.",
    answer: "Let's go on a picnic together.",
  },
  {
    content: "Dịch sang tiếng Anh: Tôi sống ở miền quê.",
    answer: "I live in the countryside.",
  },
  {
    content: "Dịch sang tiếng Anh: Anh ấy thích bơi và nghe nhạc.",
    answer: "He likes swimming and listening to music.",
  },
  {
    content: "Dịch sang tiếng Anh: Anh ấy luôn đến trường đúng giờ.",
    answer: "He always arrives at school on time.",
  },
  {
    content: "Dịch sang tiếng Anh: Bạn có thể hát những bài hát tiếng Anh không?",
    answer: "Can you sing English songs?",
  },
  {
    content: "Dịch sang tiếng Anh: Chúng tôi không được phép hút thuốc ở nơi công cộng.",
    answer: "We aren't allowed to smoke in public places.",
  },
];

export const ENGLISH_WRITTEN_QUESTIONS = [
  ...makeQuestions("sentences", sentenceExercises),
  ...makeQuestions("questions", questionFormationExercises),
  ...makeQuestions("translations", translationExercises),
];
