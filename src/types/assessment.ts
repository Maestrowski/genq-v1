export type QuestionType = "single" | "multiple" | "blank" | "true_false" | "ranking";

export interface Choice {
    id: string;
    label: string;
    text: string;
}

export interface Question {
    id: number;
    type: QuestionType;
    questionText: string;
    choices?: Choice[];
    correctAnswers?: string | string[];
    rankingItems?: string[];
}

export interface QuizSummary {
    totalQuestions: number;
    correctAnswers: number;
    totalPoints: number;
    timeSpent: string;
    proficiencyScore: number;
}

