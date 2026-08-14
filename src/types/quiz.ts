export interface Quiz {
    id: string;
    title: string;
    tags: string[];
    confidenceScore: number | null;
    lastUpdated: string;
    uploadedBy: string;
}