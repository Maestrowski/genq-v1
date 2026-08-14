import { describe, it, expect } from "vitest";
interface Course {
    id: string;
    title: string;
    description: string;
    tags: string[];
}
function filterCourses(courses: Course[], query: string, activeTag: string | null): Course[] {
    return courses.filter((course) => {
        const matchesQuery =
            !query ||
            course.title.toLowerCase().includes(query.toLowerCase()) ||
            course.description.toLowerCase().includes(query.toLowerCase());
        const matchesTag = !activeTag || activeTag === "All" || course.tags.includes(activeTag);
        return matchesQuery && matchesTag;
    });
}
describe("Quiz Search & Multi-Tag Filter Logic", () => {
    const mockCourses: Course[] = [
        { id: "1", title: "Biology 101", description: "Cellular notes", tags: ["Science", "Pre-Med", "Biology"] },
        { id: "2", title: "World History", description: "Revolution notes", tags: ["History", "Humanities"] },
        { id: "3", title: "Computer Science", description: "Data structures", tags: ["Tech", "AI", "Master"] },
    ];
    it("should filter courses by search query keyword", () => {
        const results = filterCourses(mockCourses, "Cellular", null);
        expect(results).toHaveLength(1);
        expect(results[0].title).toBe("Biology 101");
    });
    it("should filter courses by any tag present in multi-tag list", () => {
        const results = filterCourses(mockCourses, "", "AI");
        expect(results).toHaveLength(1);
        expect(results[0].title).toBe("Computer Science");
    });
    it("should return all courses when activeTag is 'All'", () => {
        const results = filterCourses(mockCourses, "", "All");
        expect(results).toHaveLength(3);
    });
});
