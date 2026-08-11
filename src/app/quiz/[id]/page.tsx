"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftIcon, TrashIcon } from "@heroicons/react/24/outline";
import { Header } from "@/src/components/dashboard/Header";
import { Sidebar } from "@/src/components/quiz/Sidebar";
import { GenerateTestCard } from "@/src/components/quiz/GenerateTestCard";
import { QuickTestCard } from "@/src/components/quiz/QuickTestCard";
import { ExistingTestCard } from "@/src/components/quiz/ExistingTestCard";
import { TestSettingsForm } from "@/src/components/quiz/TestSettingsForm";
import { DeleteConfirmModal } from "@/src/components/quiz/DeleteConfirmModal";
import { AttemptHistoryModal } from "@/src/components/quiz/AttemptHistoryModal";
import { CourseFilePreviewModal } from "@/src/components/quiz/CourseFilePreviewModal";
import type { CourseFileItem, ExistingTest, QuizSettings } from "@/src/types/course";
import { useUser } from "@/src/hooks/useUser";
import { createClient } from "@/src/lib/supabase/client";

interface QuizPageProps {
    params: Promise<{ id: string; }>;
}

export default function CourseQuizPage({ params }: QuizPageProps) {
    const router = useRouter();
    const supabase = createClient();

    //Check if user is logged in
    const { isLoggedIn, userName } = useUser();

    const resolvedParams = use(params);
    const courseId = resolvedParams.id;

    const [isGenerating, setIsGenerating] = useState(false);
    const [courseFiles, setCourseFiles] = useState<CourseFileItem[]>([]);
    const [existingTests, setExistingTests] = useState<ExistingTest[]>([]);
    const [displayTitle, setDisplayTitle] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [courseOwnerId, setCourseOwnerId] = useState<string | null>(null);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [selectedHistoryTestId, setSelectedHistoryTestId] = useState<string | null>(null);

    const [previewFile, setPreviewFile] = useState<CourseFileItem | null>(null);

    //Load quiz data from local storage
    useEffect(() => {
        const fetchCourseData = async () => {
            setLoading(true);
            //Fetch user ID
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setCurrentUserId(user.id);
            }
            //Fetch Course Title
            const { data: course } = await supabase
                .from("courses")
                .select("*")
                .eq("id", courseId)
                .single();

            if (course) {
                setDisplayTitle(course.title);
                setCourseOwnerId(course.user_id);
            }
            //Fetch Course Files
            const { data: files } = await supabase
                .from("course_files")
                .select("*")
                .eq("course_id", courseId);

            if (files) {
                const filesWithUrls = await Promise.all(
                    files.map(async (f) => {
                        const { data: signedData } = await supabase.storage
                            .from("course-files")
                            .createSignedUrl(f.file_path, 3600);

                        return {
                            id: f.id,
                            name: f.name,
                            size: f.size,
                            url: signedData?.signedUrl || "",
                        };
                    })
                );
                setCourseFiles(filesWithUrls);
            }

            //Fetch Generated Quizzes
            const { data: quizzes } = await supabase
                .from("quizzes")
                .select("*")
                .eq("course_id", courseId)
                .order("created_at", { ascending: true });

            if (quizzes) {
                setExistingTests(
                    quizzes.map((q) => ({
                        id: q.id,
                        title: q.title,
                        dateCreated: new Date(q.created_at).toLocaleDateString("en-GB"),
                        isCompleted: q.is_completed,
                        settings: q.settings,
                    }))
                );
            }
            setLoading(false);
        };
        if (courseId) {
            fetchCourseData();
        }
    }, [courseId]);

    const isOwner = Boolean(currentUserId && courseOwnerId && currentUserId === courseOwnerId);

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

    //Event for deleting the file
    const handleDeleteFile = async (fileId: string) => {
        await supabase.from("course_files").delete().eq("id", fileId);
        setCourseFiles((prev) => prev.filter((f) => f.id !== fileId));
    };

    //Event for deleting the course
    const handleDeleteCourse = async () => {
        setIsDeleting(true);
        await supabase.from("courses").delete().eq("id", courseId);
        setIsDeleting(false);
        setShowDeleteModal(false);
        router.push("/");
    };

    //Course title that appears on the top.
    const courseTitle = displayTitle || "Course";


    //Event handler for custom test form submission.
    const handleFormSubmit = async (settings: QuizSettings) => {
        const testTitle = `Test ${existingTests.length + 1}`;

        //Insert new Quiz into quizzes table
        const { data: newQuiz, error } = await supabase
            .from("quizzes")
            .insert({
                course_id: courseId,
                title: testTitle,
                is_completed: false,
                settings: settings,
            })
            .select()
            .single();
        if (error) {
            console.error("Error creating quiz:", error);
            alert("Failed to generate test.");
            return;
        }
        setIsGenerating(false);
        router.push(`/quiz/${courseId}/test/${newQuiz.id}`);
    };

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
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs text-[#EDD1B0] hover:text-[#F8F9FA] transition-colors">
                        <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
                        <span className="ml-2">Back to dashboard</span>
                    </Link>
                    {/*Delete Button*/}
                    {isOwner && (
                        <button
                            type="button"
                            onClick={() => setShowDeleteModal(true)}
                            className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20">
                            <TrashIcon className="h-4 w-4" />
                            <span>Delete Course</span>
                        </button>
                    )}
                    {showDeleteModal && (
                        <DeleteConfirmModal
                            title={courseTitle}
                            onConfirm={handleDeleteCourse}
                            onClose={() => setShowDeleteModal(false)}
                            isDeleting={isDeleting} />
                    )}
                </div>
                <div className="flex flex-col lg:flex-row gap-8 mt-6">
                    {isOwner && (
                        <Sidebar
                            files={courseFiles}
                            onRemoveFile={handleDeleteFile}
                            onAddFiles={handleAddFiles}
                            onPreviewFile={setPreviewFile} />
                    )}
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
                                            onViewHistory={(testId) =>
                                                setSelectedHistoryTestId(testId)}
                                            onRetake={(testId) =>
                                                router.push(`/quiz/${courseId}/test/${testId}?loggedIn=${isLoggedIn}&user=${userName}`)} />
                                    ))}
                                </div>
                                {/* Attempt History Modal */}
                                {selectedHistoryTestId && (
                                    <AttemptHistoryModal
                                        courseId={courseId}
                                        testId={selectedHistoryTestId}
                                        testTitle={existingTests.find((t) => t.id === selectedHistoryTestId)?.title || "Test"}
                                        onClose={() => setSelectedHistoryTestId(null)} />
                                )}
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