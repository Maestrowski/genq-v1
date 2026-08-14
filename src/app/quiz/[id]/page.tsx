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
import { ShareQuizButton } from "@/src/components/quiz/ShareQuizButton";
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
    const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState<string>("Loading Quiz...");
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
    const [courseSummary, setCourseSummary] = useState<string | null>(null);
    const [taxonomy, setTaxonomy] = useState<{ topic: string; subtopics: string[] }[]>([]);
    const [isSummarising, setIsSummarising] = useState<boolean>(false);
    const [showSummary, setShowSummary] = useState<boolean>(false);
    const [showSubtopics, setShowSubtopics] = useState<boolean>(false);
    const [isPublic, setIsPublic] = useState<boolean>(false);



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
                setIsPublic(course.is_public ?? false);
                setCourseOwnerId(course.user_id);
                fetchOrGenerateSummary(course);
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

            // Fetch Generated Quizzes
            const { data: quizzes } = await supabase
                .from("quizzes")
                .select("*")
                .eq("course_id", courseId)
                .order("created_at", { ascending: true });
            // Fetch current user's completed quiz attempts
            let userCompletedQuizIds = new Set<string>();
            if (user) {
                const { data: results } = await supabase
                    .from("user_quiz_results")
                    .select("quiz_id")
                    .eq("user_id", user.id);
                if (results) {
                    userCompletedQuizIds = new Set(results.map((r: any) => r.quiz_id));
                }
            }
            if (quizzes) {
                setExistingTests(
                    quizzes.map((q) => ({
                        id: q.id,
                        title: q.title,
                        dateCreated: new Date(q.created_at).toLocaleDateString("en-GB"),
                        createdBy: q.created_by || userName || "Community", // <--- Add this
                        isCompleted: userCompletedQuizIds.has(q.id),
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
    };

    //Event for adding files
    const handleAddFiles = async (selectedFiles: FileList) => {
        const allowedExtensions = [".pdf", ".docx", ".txt", ".md"];
        const filesToUpload = Array.from(selectedFiles).filter((file) => {
            const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
            return allowedExtensions.includes(ext);
        });
        if (filesToUpload.length === 0) {
            alert("Only .pdf, .docx, .txt, or .md files are supported.");
            return;
        }
        const formatFileSize = (bytes: number) => {
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
            return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        };
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            alert("You must be logged in to upload files.");
            return;
        }
        // Show Full Screen "Uploading files & updating course..." Spinner
        setLoadingMessage("Uploading files & updating course...");
        setIsLoadingQuiz(true);
        try {
            const newUploadedItems: CourseFileItem[] = [];
            //Upload each new file to Supabase
            for (const file of filesToUpload) {
                const filePath = `${user.id}/${courseId}/${file.name}`;
                const { error: uploadError } = await supabase.storage
                    .from("course-files")
                    .upload(filePath, file, {
                        upsert: true,
                        contentType: file.type || "application/pdf",
                    });
                if (uploadError) console.error("Storage upload error:", uploadError);
                const { data: insertedFile, error: insertError } = await supabase
                    .from("course_files")
                    .insert({
                        course_id: courseId,
                        name: file.name,
                        size: formatFileSize(file.size),
                        file_path: filePath,
                    })
                    .select()
                    .single();
                if (!insertError && insertedFile) {
                    const { data: signedData } = await supabase.storage
                        .from("course-files")
                        .createSignedUrl(filePath, 3600);
                    newUploadedItems.push({
                        id: insertedFile.id,
                        name: insertedFile.name,
                        size: insertedFile.size,
                        url: signedData?.signedUrl || "",
                    });
                }
            }
            //AI updates the course summary and adds new topics/subtopics to the taxonomy
            const summaryRes = await fetch("/api/ai/summarise-course", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ courseId }),
            });
            const summaryData = await summaryRes.json();
            if (summaryData.summary) {
                setCourseSummary(summaryData.summary);
                setTaxonomy(summaryData.taxonomy || []);
            }
            //Update sidebar with newly added files
            setCourseFiles((prev) => [...prev, ...newUploadedItems]);
        } catch (error) {
            console.error("Error adding files:", error);
            alert("Failed to upload files. Please try again.");
        } finally {
            setIsLoadingQuiz(false);
        }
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
        setIsGenerating(false);
        setLoadingMessage("Loading Quiz...");
        setIsLoadingQuiz(true);
        const testTitle = `Test ${existingTests.length + 1}`;

        //Insert new Quiz into quizzes table
        try {
            const { data: newQuiz, error } = await supabase
                .from("quizzes")
                .insert({
                    course_id: courseId,
                    title: testTitle,
                    created_by: userName || "Community",
                    is_completed: false,
                    settings: settings,
                })
                .select()
                .single();
            if (error || !newQuiz) {
                console.error("Error creating quiz:", error);
                alert("Failed to generate test.");
                setIsLoadingQuiz(false);
                return;
            }
            //Call AI RAG Quiz Generator to create questions
            const aiRes = await fetch("/api/ai/generate-test", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    courseId,
                    testId: newQuiz.id,
                    settings,
                })
            })
            const aiData = await aiRes.json();

            if (aiData.error) {
                console.error("AI Quiz generation error:", aiData.error);

            }
            setIsGenerating(false);
            router.push(`/quiz/${courseId}/test/${newQuiz.id}`);
        } catch (err: any) {
            console.error("Error generating test:", err);
            alert("Failed to generate test. Please try again.");
            setIsLoadingQuiz(false);
            setIsGenerating(false);
        }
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

    const fetchOrGenerateSummary = async (course: any) => {
        if (course?.summary) {
            setCourseSummary(course.summary);
            setTaxonomy(course.taxonomy || []);
        } else {
            setIsSummarising(true);
            try {
                const res = await fetch("/api/ai/summarise-course", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ courseId: course.id }),
                });
                const data = await res.json();
                if (data.summary) {
                    setCourseSummary(data.summary);
                    setTaxonomy(data.taxonomy || []);
                }
            } catch (err) {
                console.error("Error generating summary:", err);
            } finally {
                setIsSummarising(false);
            }
        }
    };

    if (isLoadingQuiz) {
        return (
            <main className="min-h-screen bg-[#121212] flex flex-col items-center justify-center">
                <div className="relative w-24 h-24 mb-6">
                    <div
                        className="absolute inset-0 rounded-full animate-spin"
                        style={{
                            background: "conic-gradient(from 0deg, transparent 0%, #EDD1B0 40%, #EDD1B0 60%, transparent 100%)",
                            mask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
                            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 6px), #000 calc(100% - 6px))",
                            animationDuration: "1.2s",
                        }}
                    />
                </div>
                <p className="text-[#EDD1B0] text-lg font-semibold tracking-wide">
                    {loadingMessage}
                </p>
            </main>
        );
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
                                    {/* Course Title and Share Button*/}
                                    <div className="flex items-center gap-4 mb-4">
                                        <h1 className="text-3xl font-bold text-[#F8F9FA]">{courseTitle}</h1>
                                        <ShareQuizButton courseId={courseId} isPublic={isPublic} />
                                    </div>
                                    {/* Quick Test & Custom Test */}
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
                                        <QuickTestCard onClick={handleQuickTest} />
                                        <GenerateTestCard onClick={() => setIsGenerating(true)} />
                                    </div>
                                    {/* Course Summary Dropdown */}
                                    <div className="mb-4 rounded-xl border border-[#2A2A2A] bg-[#181818]">
                                        <button
                                            onClick={() => setShowSummary(!showSummary)}
                                            className="w-full flex items-center justify-between p-4 text-left font-semibold text-[#EDD1B0]">
                                            <span>Course AI Summary & Topics</span>
                                            <span className="text-xs text-neutral-400">{showSummary ? "Hide" : "Read Summary"}</span>
                                        </button>
                                        {showSummary && (
                                            <div className="p-4 pt-0 text-sm text-neutral-300 border-t border-[#2A2A2A]">
                                                <p className="mt-4 whitespace-pre-line leading-relaxed">
                                                    {courseSummary}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {/* Subtopic Coverage Dropdown */}
                                    <div className="mb-8 rounded-xl border border-[#2A2A2A] bg-[#181818]">
                                        <button
                                            onClick={() => setShowSubtopics(!showSubtopics)}
                                            className="w-full flex items-center justify-between p-4 text-left font-semibold text-[#EDD1B0]">
                                            <span> Topic Coverage
                                                ({taxonomy.reduce((acc, t) => acc + t.subtopics.length, 0)} Subtopics)
                                            </span>
                                            <span className="text-xs text-neutral-400">
                                                {showSubtopics ? "Hide" : "View Topics"}
                                            </span>
                                        </button>
                                        {showSubtopics && (
                                            <div className="p-4 pt-0 border-t border-[#2A2A2A] space-y-3">
                                                {taxonomy.map((item, idx) => (
                                                    <div key={idx} className="mt-3">
                                                        <span className="text-xs font-semibold text-[#EDD1B0]">
                                                            {item.topic}
                                                        </span>
                                                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                            {item.subtopics.map((sub, sIdx) => (
                                                                <span
                                                                    key={sIdx}
                                                                    className="px-2.5 py-1 text-xs rounded-full bg-[#2A2A2A] text-neutral-300 border border-[#3A3A3A]">
                                                                    {sub}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {existingTests.map((test) => (
                                        <ExistingTestCard
                                            key={test.id}
                                            test={test}
                                            courseId={courseId}
                                            isPublic={isPublic}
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