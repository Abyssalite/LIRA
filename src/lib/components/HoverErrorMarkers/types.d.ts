export interface position {
    x: number;
    y: number;
}

export interface WordData {
    ID: string;
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
}

export interface comments {
    ID: number;
    Comment: string;
}
