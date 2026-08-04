export interface Quiz {
    id: string;
    title: string;
    confidenceScore: number | null;
    lastUpdated: string;
    uploadedBy: string;
}