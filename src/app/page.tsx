import type { Quiz } from "@/src/types/quiz";
import { Header } from "@/src/components/dashboard/Header";
import { QuizRow } from "@/src/components/dashboard/QuizRow";

//Cards for the quiz list in the dashboard
// TO BE REPLACED WITH SUPABASE DATA FETCHING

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
        confidenceScore: 57,
        lastUpdated: "28/06/2026",
        uploadedBy: "Maks"
    },
    {
        id: "cybersecurity-principles",
        title: "Cybersecurity Principles",
        confidenceScore: 38,
        lastUpdated: "28/06/2026",
        uploadedBy: "Maks"
    },
];

const featuredQuizzes: Quiz[] = [
    {
        id: "quantum-physics",
        title: "Quantum Physics",
        confidenceScore: null,
        lastUpdated: "28/06/2026",
        uploadedBy: "Robert"
    },
    {
        id: "globalisation",
        title: "Globalisation",
        confidenceScore: null,
        lastUpdated: "28/06/2026",
        uploadedBy: "John"
    },
    {
        id: "digital-health",
        title: "Digital Health",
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
                <QuizRow title="My Quizzes" quizzes={myQuizzes} showCreateCard />
                <QuizRow title="Featured Quizzes" quizzes={featuredQuizzes} />
            </div>
        </main>
    );
}