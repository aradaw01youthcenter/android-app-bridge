import { describe, expect, it } from "vitest";
import { FRAMEWORK_UNITS } from "@/data/framework";
import { QUESTION_BANK } from "@/data/questions";
import {
  availableQuestionCount, buildExam, countCorrect, examDurationSec, isPass, isUnitUnlocked,
  MINI_QUIZ_SIZE, needsPremium, PACKAGES, packageFor, pickMiniQuiz, pricePerQuestion,
  questionsByIds, scorePct, gradeExam,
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
  it("keeps 10 and 20 question exams free; larger exams need a pack that is big enough", () => {
    expect(needsPremium(10)).toBe(false);
    expect(needsPremium(20)).toBe(false);
    for (const count of [50, 100, 150, 200]) expect(needsPremium(count)).toBe(true);
    expect(needsPremium(50, 100)).toBe(false);
    expect(needsPremium(100, 100)).toBe(false);
    expect(needsPremium(150, 100)).toBe(true);
  });
  it("prices 50/100/150/200 question packs fairly, with 200 questions at 100 ETB", () => {
    expect(PACKAGES.map((p) => p.count)).toEqual([50, 100, 150, 200]);
    expect(PACKAGES.at(-1)?.priceEtb).toBe(100);
    PACKAGES.forEach((p, i) => {
      const next = PACKAGES[i + 1];
      if (!next) return;
      expect(next.priceEtb).toBeGreaterThan(p.priceEtb);
      expect(pricePerQuestion(next)).toBeLessThan(pricePerQuestion(p));
    });
    expect(packageFor(120)?.count).toBe(150);
    expect(packageFor(10)?.count).toBe(50);
  });
  it("gives every unit at least a full quiz of its own questions", () => {
    for (const unit of FRAMEWORK_UNITS) {
      const own = QUESTION_BANK.filter((q) => q.unitId === unit.id);
      expect(own.length, unit.id).toBeGreaterThanOrEqual(MINI_QUIZ_SIZE);
    }
  });
  it("builds each unit quiz only from that unit's own questions", () => {
    for (const unit of FRAMEWORK_UNITS) {
      const quiz = pickMiniQuiz(QUESTION_BANK, unit.id);
      expect(quiz).toHaveLength(MINI_QUIZ_SIZE);
      expect(new Set(quiz.map((q) => q.id)).size).toBe(MINI_QUIZ_SIZE);
      expect(quiz.every((q) => q.unitId === unit.id), unit.id).toBe(true);
    }
    const a = pickMiniQuiz(QUESTION_BANK, "c1-u1").map((q) => q.id).sort();
    const b = pickMiniQuiz(QUESTION_BANK, "c2-u1").map((q) => q.id).sort();
    expect(a).not.toEqual(b);
  });
  it("uses the selected job tier plus general questions and never repeats a question", () => {
    const exam = buildExam(QUESTION_BANK, "Leadership", 20);
    expect(exam.length).toBeLessThanOrEqual(20);
    expect(new Set(exam.map((q) => q.id)).size).toBe(exam.length);
    expect(exam.every(q => q.tier === "Leadership" || q.tier === "All")).toBe(true);
    expect(questionsByIds(QUESTION_BANK, exam.map(q => q.id))).toEqual(exam);
    expect(buildExam(QUESTION_BANK, "All", 10)).toHaveLength(10);
    expect(availableQuestionCount(QUESTION_BANK, "All")).toBe(QUESTION_BANK.length);
  });
  it("has well-formed bilingual questions", () => {
    const ids = new Set<string>();
    for (const q of QUESTION_BANK) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      for (const text of [q.en, q.am]) {
        expect(text.options).toHaveLength(4);
        expect(text.answer).toBeGreaterThanOrEqual(0);
        expect(text.answer).toBeLessThan(4);
        expect(new Set(text.options).size).toBe(4);
      }
      expect(q.en.answer).toBe(q.am.answer);
    }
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
