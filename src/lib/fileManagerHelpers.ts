import fs from 'fs';
import path from 'path';

/**
 * Checks if the projects.json file exists.
 * @returns {boolean} Returns true if the projects.json file exists, otherwise false.
 */
export function projectsJsonExists() {
    const projectsFilePath = path.join(process.cwd(), 'uploads', 'projects.json');
    return fs.existsSync(projectsFilePath);
}

/**
 * Checks if the project directory exists.
 * 
 * @param projectName - The name of the project.
 * @returns A boolean indicating whether the project directory exists.
 */
export function checkForProjectDir(projectName: string) {
    const projectDir = path.join(process.cwd(), 'uploads', projectName);
    return fs.existsSync(projectDir);
}

/**
 * Checks if a file exists in the project directory.
 * @param projectName - The name of the project.
 * @param fileName - The name of the file.
 * @returns A boolean indicating whether the file exists in the project directory.
 */
export function checkForFileInProjectDir(projectName: string, fileName: string) {
    const filePath = path.join(process.cwd(), 'uploads', projectName, fileName);
    return fs.existsSync(filePath);
}
