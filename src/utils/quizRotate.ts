export interface ChapterQuizQuestion {
  id: string;
  question: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** Stable rotation avoids making the first option the answer to every question. */
export function rotateQuizQuestion(question: ChapterQuizQuestion, seed: number): ChapterQuizQuestion {
  const shift = seed % question.options.length;
  return {
    ...question,
    options: [...question.options.slice(shift), ...question.options.slice(0, shift)],
    correctIndex: (question.correctIndex - shift + question.options.length) % question.options.length,
  };
}
