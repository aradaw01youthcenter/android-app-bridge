import { describe, expect, it } from "vitest";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { QUESTION_BANK } from "@/data/questions";
import {
  buildExam, countCorrect, examDurationSec, isPass, isUnitUnlocked,
  MINI_QUIZ_SIZE, needsPremium, pickMiniQuiz, PREMIUM_PRICE_ETB, questionsByIds,
  scorePct, gradeExam,
} from "@/components/prep/logic";

describe("uploaded competency rules", () => {
  it("requires more than 70%; 3 of 4 passes and 2 of 4 fails", () => {
    expect(isPass(70)).toBe(false);
    expect(isPass(scorePct(3, 4))).toBe(true);
    expect(isPass(scorePct(2, 4))).toBe(false);
  });
  it("unlocks the next unit only when the preceding unit is complete", () => {
    const first = FRAMEWORK_UNITS[0];
    if (!first) throw new Error("Missing first unit");
    expect(isUnitUnlocked(FRAMEWORK_UNITS, [], true, 0)).toBe(true);
    expect(isUnitUnlocked(FRAMEWORK_UNITS, [], true, 1)).toBe(false);
    expect(isUnitUnlocked(FRAMEWORK_UNITS, [first.id], true, 1)).toBe(true);
    expect(isUnitUnlocked(FRAMEWORK_UNITS, [], false, 1)).toBe(true);
  });
  it("keeps 10 and 20 question exams free; 50, 100 and 200 require premium", () => {
    expect(needsPremium(10)).toBe(false);
    expect(needsPremium(20)).toBe(false);
    for (const count of [50, 100, 200]) expect(needsPremium(count)).toBe(true);
  });
  it("preserves the uploaded 149 ETB pass price", () => {
    expect(PREMIUM_PRICE_ETB).toBe(149);
  });
  it("selects four unique questions starting with the unit itself", () => {
    expect(MINI_QUIZ_SIZE).toBe(4);
    const quiz = pickMiniQuiz(QUESTION_BANK, "c1-u1");
    expect(quiz).toHaveLength(4);
    expect(new Set(quiz.map(q => q.id)).size).toBe(4);
    expect(quiz[0]?.unitId).toBe("c1-u1");
    expect(quiz.every(q => q.cluster === "Work (ሥራ)")).toBe(true);
  });
  it("uses the selected job tier plus general questions and reaches the requested count", () => {
    const exam = buildExam(QUESTION_BANK, "Leadership", 20);
    expect(exam).toHaveLength(20);
    expect(exam.every(q => q.tier === "Leadership" || q.tier === "All")).toBe(true);
    expect(questionsByIds(QUESTION_BANK, exam.map(q => q.id))).toEqual(exam);
  });
  it("gives one minute per question with a five-minute minimum", () => {
    expect(examDurationSec(10)).toBe(600);
    expect(examDurationSec(20)).toBe(1200);
    expect(examDurationSec(4)).toBe(300);
  });
  it("grades concrete choices and cluster results including unanswered questions", () => {
    const exam = questionsByIds(QUESTION_BANK, ["q1", "q2", "q3", "q4"]);
    expect(exam).toHaveLength(4);
    expect(countCorrect(exam, { 0: 1, 1: 1 })).toBe(2);
    const result = gradeExam(exam, { 0: 1, 1: 1 }, "Professional");
    expect(result.scorePct).toBe(50);
    expect(result.clusterStats["Foundations"]).toEqual({ right: 1, total: 1 });
    expect(result.clusterStats["Work (ሥራ)"]).toEqual({ right: 1, total: 3 });
  });
});
