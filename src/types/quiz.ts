export interface Quiz {
    id: string;
    title: string;
    tag?: string;
    files?: { id: string, name: string, size: string }[];
    confidenceScore: number | null;
    lastUpdated: string;
    uploadedBy: string;
}