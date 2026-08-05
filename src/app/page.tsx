import type { Quiz } from "@/src/types/quiz";
import { Header } from "@/src/components/dashboard/Header";
import { QuizSection } from "@/src/components/dashboard/QuizSection";

//Cards for the quiz list in the dashboard
// TO BE REPLACED WITH SUPABASE DATA FETCHING


//Main page layout

interface PageProps {
    searchParams: Promise<{
        loggedIn?: string;
        user?: string
    }>;
}

const myQuizzes: Quiz[] = [
    {
        id: "bayesian-networks",
        title: "Bayesian Networks",
        tag: "Computer Science",
        confidenceScore: 57,
        lastUpdated: "28/06/2026",
        uploadedBy: "Maks"
    },
    {
        id: "cybersecurity-principles",
        title: "Cybersecurity Principles",
        tag: "Cybersecurity",
        confidenceScore: 38,
        lastUpdated: "28/06/2026",
        uploadedBy: "Maks"
    },
];

const publicQuizzes: Quiz[] = [
    {
        id: "quantum-physics",
        title: "Quantum Physics",
        tag: "Physics",
        confidenceScore: null,
        lastUpdated: "28/06/2026",
        uploadedBy: "Robert"
    },
    {
        id: "globalisation",
        title: "Globalisation",
        tag: "Economics",
        confidenceScore: null,
        lastUpdated: "28/06/2026",
        uploadedBy: "John"
    },
    {
        id: "digital-health",
        title: "Digital Health",
        tag: "Computer Science",
        confidenceScore: null,
        lastUpdated: "28/06/2026",
        uploadedBy: "Adam"
    }
];

export default async function Dashboard({ searchParams }: PageProps) {
    const params = await searchParams;
    const isLoggedIn = params?.loggedIn === "true";
    const userName = params?.user || "User";

    return (
        <main className="min-h-screen bg-[#121212] px-4">
            <div className="mx-auto max-w-5xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <QuizSection myQuizzes={myQuizzes} publicQuizzes={publicQuizzes} />
            </div>
        </main>
    );
}