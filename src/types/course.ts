export interface CourseFileItem {
    id: string;
    name: string;
    size?: string;
    url?: string;
    content?: string;
}

export interface ExistingTest {
    id: string;
    title: string;
    dateCreated: string;
    createdBy?: string;
    isCompleted?: boolean;
    settings?: QuizSettings;
}

export interface QuizSettings {
    numberOfQuestions: number;
    timer: "Off" | "60 minutes" | "Custom";
    formats: string[];
    reviewMode: "Review in the end" | "Review after each question"
}