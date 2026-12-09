import "./load-development-environment";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { inArray, sql } from "drizzle-orm";
import { db, pool } from "./index";
import { questions, topics } from "./schema";
import { ENGLISH_WRITTEN_QUESTIONS } from "@/lib/english-written-question-bank";
import { SUBJECT_TOPIC_SEEDS } from "@/lib/subjects";

type ImportedQuestion = {
  sourceKey: string;
  subjectId: string;
  topicId: string;
  content: string;
  options: string[];
  correctIndex: number;
  difficulty: "basic" | "advanced";
  explanation: string;
};

async function main() {
  const dataPath = join(process.cwd(), "src", "db", "subject-question-bank-data.json");
  const sourceQuestions = JSON.parse(await readFile(dataPath, "utf8")) as ImportedQuestion[];
  const questionData: ImportedQuestion[] = [...sourceQuestions, ...ENGLISH_WRITTEN_QUESTIONS];
  const expectedCount = 220;
  const topicSubjects = new Map<string, string>(SUBJECT_TOPIC_SEEDS.map((topic) => [topic.id, topic.subjectId]));
  if (questionData.length !== expectedCount) {
    throw new Error(`Expected ${expectedCount} source questions, found ${questionData.length}.`);
  }
  for (const question of questionData) {
    if (
      !question.sourceKey ||
      !question.content.trim() ||
      question.options.length < 2 ||
      question.options.length > 4 ||
      !Number.isInteger(question.correctIndex) ||
      question.correctIndex < 0 ||
      question.correctIndex >= question.options.length ||
      topicSubjects.get(question.topicId) !== question.subjectId
    ) {
      throw new Error(`Invalid imported question: ${question.sourceKey || "(missing key)"}`);
    }
  }

  await db.insert(topics).values(SUBJECT_TOPIC_SEEDS.map((topic) => ({ ...topic }))).onConflictDoNothing();
  const inserted = await db
    .insert(questions)
    .values(questionData.map((question) => ({
      sourceKey: question.sourceKey,
      topicId: question.topicId,
      content: question.content,
      options: question.options,
      correctIndex: question.correctIndex,
      explanation: question.explanation,
      difficulty: question.difficulty,
    })))
    .onConflictDoNothing({ target: questions.sourceKey })
    .returning({ id: questions.id });

  const topicSummary = await db
    .select({
      topicId: topics.id,
      questionCount: sql<number>`cast(count(${questions.id}) as int)`,
    })
    .from(topics)
    .leftJoin(questions, sql`${questions.topicId} = ${topics.id} and ${questions.sourceKey} is not null`)
    .where(inArray(topics.id, SUBJECT_TOPIC_SEEDS.map((topic) => topic.id)))
    .groupBy(topics.id);
  const verifiedCount = topicSummary.reduce((total, topic) => total + topic.questionCount, 0);
  if (verifiedCount !== expectedCount) {
    throw new Error(`Imported topic count mismatch: expected ${expectedCount}, found ${verifiedCount}.`);
  }

  console.log(`Question bank ready: ${inserted.length} added, ${questionData.length - inserted.length} already present.`);
  console.log(`Verified ${verifiedCount} imported questions across ${topicSummary.length} topics.`);
}

main()
  .catch((error: unknown) => {
    console.error("Could not import subject question banks:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
