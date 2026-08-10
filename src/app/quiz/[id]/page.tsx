"use client";

import { useState, useEffect, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Header } from "@/src/components/dashboard/Header";
import { Sidebar } from "@/src/components/quiz/Sidebar";
import { GenerateTestCard } from "@/src/components/quiz/GenerateTestCard";
import { QuickTestCard } from "@/src/components/quiz/QuickTestCard";
import { ExistingTestCard } from "@/src/components/quiz/ExistingTestCard";
import { TestSettingsForm } from "@/src/components/quiz/TestSettingsForm";
import { CourseFilePreviewModal } from "@/src/components/quiz/CourseFilePreviewModal";
import type { CourseFileItem, ExistingTest, QuizSettings } from "@/src/types/course";

interface QuizPageProps {
    params: Promise<{ id: string; }>;
}

export default function CourseQuizPage({ params }: QuizPageProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    //Check if user is logged in
    const isLoggedIn = searchParams?.get("loggedIn") === "true";
    const userName = searchParams?.get("user") || "user";

    const resolvedParams = use(params);
    const courseId = resolvedParams.id;

    const [isGenerating, setIsGenerating] = useState(false);
    const [courseFiles, setCourseFiles] = useState<CourseFileItem[]>([
        {
            id: "abc-123",
            name: "Dummy Test",
            size: "1.2 MB",
        },
    ]);
    const [existingTests, setExistingTests] = useState<ExistingTest[]>([
        {
            id: "test-1",
            title: "Test 1",
            dateCreated: new Date().toLocaleDateString("en-GB"),
            isCompleted: true,
        }
    ]);
    const [displayTitle, setDisplayTitle] = useState<string | null>(null);

    const [previewFile, setPreviewFile] = useState<CourseFileItem | null>(null);

    //Load quiz data from local storage
    useEffect(() => {
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const course = parsed.find(
                    (q: any) =>
                        q.id === courseId ||
                        q.title.toLowerCase().replace(/\s+/g, "-") === courseId
                );
                if (course) {
                    if (course.files) setCourseFiles(course.files);
                    if (course.title) setDisplayTitle(course.title);
                    if (course.tests && course.tests.length > 0) {
                        setExistingTests(course.tests);
                    } else {
                        const defaultTest: ExistingTest[] = [{
                            id: "test-1",
                            title: "Test 1",
                            dateCreated: new Date().toLocaleDateString("en-GB"),
                            isCompleted: true,
                        }];
                        setExistingTests(defaultTest);
                    }
                }
            } catch (e) {
                console.error("Failed to parse saved quizzes", e);
            }
        }
    }, [courseId]);

    //Save tests to local storage
    //TODO: Will be replaced with Supabase
    const saveTestsToLocalStorage = (updatedTests: ExistingTest[]) => {
        setExistingTests(updatedTests);
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const updated = parsed.map((q: any) => {
                    if (q.id === courseId || q.title.toLowerCase().replace(/\s+/g, "-") === courseId) {
                        return { ...q, tests: updatedTests };
                    }
                    return q;
                });
                localStorage.setItem("gen_quiz", JSON.stringify(updated));
            } catch (e) {
                console.error("Failed to save tests", e);
            }
        }
    }

    //Sync file updates
    const updateCourseFiles = (updatedFiles: CourseFileItem[]) => {
        setCourseFiles(updatedFiles);
        const saved = localStorage.getItem("gen_quiz");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const updated = parsed.map((q: any) => {
                    if (q.id === courseId || q.title.toLowerCase().replace(/\s+/g, "-") === courseId) {
                        return { ...q, files: updatedFiles };
                    }
                    return q;
                });
                localStorage.setItem("gen_quiz", JSON.stringify(updated));
            } catch (e) {
                console.error("Failed to save quiz updates", e);
            }
        }
    };

    //Event for adding files
    const handleAddFiles = async (selectedFiles: FileList) => {
        const formatFileSize = (bytes: number) => {
            if (bytes < 1024) return bytes + " g";
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
            return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        };

        const newItems: CourseFileItem[] = await Promise.all(
            Array.from(selectedFiles).map((file) => {
                return new Promise<CourseFileItem>((resolve) => {
                    const reader = new FileReader();
                    const isText = file.name.endsWith(".txt") ||
                        file.name.endsWith(".md") ||
                        file.type == "text/plain";

                    if (isText) {
                        reader.onload = (e) => {
                            resolve({
                                id: Math.random().toString(36).substring(2, 9),
                                name: file.name,
                                size: formatFileSize(file.size),
                                content: e.target?.result as string,
                            });
                        };
                        reader.readAsText(file);
                    } else {
                        reader.onload = (e) => {
                            resolve({
                                id: Math.random().toString(36).substring(2, 9),
                                name: file.name,
                                size: formatFileSize(file.size),
                                url: e.target?.result as string,
                            });
                        };
                        reader.readAsDataURL(file);
                    }
                });
            })
        );

        updateCourseFiles([...courseFiles, ...newItems]);
    };

    //Event for deleting the course
    const handleDeleteCourse = () => {
        if (confirm(`Are you sure you want to delete "${courseTitle}"`)) {
            const saved = localStorage.getItem("gen_quiz");
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    const updated = parsed.filter(
                        (q: any) =>
                            q.id !== courseId &&
                            q.title.toLowerCase().replace(/\s+/g, "-") !== courseId
                    );
                    localStorage.setItem("gen_quiz", JSON.stringify(updated));
                    router.push(`/?loggedIn=${isLoggedIn}&user=${userName}`);
                } catch (e) {
                    console.error("Failed to delete course", e);
                }
            }
        }
    };

    //Course title that appears on the top.
    const courseTitle = displayTitle || courseId
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");


    //Event handler for custom test form submission.
    const handleFormSubmit = (settings: QuizSettings) => {
        const testNumber = existingTests.length + 1;
        const newTest: ExistingTest = {
            id: Math.random().toString(36).substring(2, 9),
            title: `Test ${testNumber}`,
            dateCreated: new Date().toLocaleDateString("en-GB"),
            isCompleted: false,
            settings,
        };
        const updated = [...existingTests, newTest];
        saveTestsToLocalStorage(updated);
        setIsGenerating(false);
    }

    //Event handler for quick test generation
    const handleQuickTest = () => {
        const defaultSettings: QuizSettings = {
            numberOfQuestions: 10,
            timer: "Off",
            formats: ["Single choice"],
            reviewMode: "Review after each question",
        };
        handleFormSubmit(defaultSettings);
    }

    return (
        <main className="min-h-screen bg-[#121212] px-4 sm:px-6 lg:px-8 pb-12">
            <div className="mx-auto max-w-6xl">
                <Header userName={userName} isLoggedIn={isLoggedIn} />
                <div className="mt-4 mb-6 flex items-center justify-between">
                    <Link
                        href={`/?loggedIn=${isLoggedIn}&user=${userName}`}
                        className="flex items-center text-[#EDD1B0] hover:text-[#F8F9FA] transition-colors"
                        aria-label="Back to dashboard">
                        <ArrowLeft size={20} />
                        <span className="ml-2">Back to dashboard</span>
                    </Link>
                    {/*Delete Button*/}
                    <button
                        type="button"
                        onClick={handleDeleteCourse}
                        className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20">
                        <Trash2 size={15} />
                        <span>Delete Course</span>
                    </button>
                </div>
                <div className="flex flex-col lg:flex-row gap-8 mt-6">
                    <Sidebar
                        files={courseFiles}
                        onAddFiles={handleAddFiles}
                        onPreviewFile={setPreviewFile} />
                    {/*Course Page Content*/}
                    <div className="flex-1">
                        {isGenerating ? (
                            <div className="pt-0">
                                <TestSettingsForm
                                    onGenerate={handleFormSubmit}
                                    onCancel={() => setIsGenerating(false)} />
                            </div>
                        ) : (
                            <div>
                                <div className="mb-8">
                                    <h1 className="text-3xl font-bold text-[#F8F9FA]">
                                        {courseTitle}
                                    </h1>
                                    <p className="mt-2 text-sm text-neutral-400">
                                        Here is the summary for the course above
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    <QuickTestCard onClick={handleQuickTest} />
                                    <GenerateTestCard onClick={() => setIsGenerating(true)} />
                                </div>
                                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {existingTests.map((test) => (
                                        <ExistingTestCard
                                            key={test.id}
                                            test={test}
                                            onStartQuiz={(testId) =>
                                                router.push(`/quiz/${courseId}/test/${testId}?loggedIn=${isLoggedIn}&user=${userName}`)}
                                            onViewLastQuiz={(testId) =>
                                                router.push(`/quiz/${courseId}/review/${testId}?loggedIn=${isLoggedIn}&user=${userName}`)}
                                            onRetake={(testId) =>
                                                router.push(`/quiz/${courseId}/test/${testId}?loggedIn=${isLoggedIn}&user=${userName}`)} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                {previewFile && (
                    <CourseFilePreviewModal
                        file={previewFile}
                        onClose={() => setPreviewFile(null)} />
                )}
            </div>
        </main>
    );
}