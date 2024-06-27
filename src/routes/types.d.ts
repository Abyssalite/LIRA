export interface ProjectDetails {
    name: string;
    files: Record<string, string[]>;
    id: string;
    metadata: {
        created: string;
        sprecher: string;
        beschreibung: string;
        [key: string]: string;
    };
}
