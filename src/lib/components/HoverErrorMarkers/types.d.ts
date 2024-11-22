export interface position {
    x: number;
    y: number;
}

export interface WordData {
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
}
