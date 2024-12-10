// interface for Project object
export interface ProjectDetails {
    name: string;
    id: string;
    files: Record<string, string[]>;

    metadata: {
        created: string;
        sprecher: string;
        beschreibung: string;
        [key: string]: string;
    };

    exists: boolean;
}
