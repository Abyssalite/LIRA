import fs from "fs";
import path from "path";

/**
 * Checks if the projects.json file exists.
 * @returns {boolean} Returns true if the projects.json
 *  file exists, otherwise false.
 */
export function projectsJsonExists() {
    const projectsFilePath = path.join(
        process.cwd(),
        "uploads",
        "projects.json"
    );
    return fs.existsSync(projectsFilePath);
}

/**
 * Checks if the project directory exists.
 *
 * @param projectName - The name of the project.
 * @returns A boolean indicating whether the project directory exists.
 */
export function checkForProjectDir(projectName: string) {
    const projectDir = path.join(process.cwd(), "uploads", projectName);
    return fs.existsSync(projectDir);
}

/**
 * Checks if a file exists in the project directory.
 * @param projectName - The name of the project.
 * @param fileName - The name of the file.
 * @returns A boolean indicating whether
 *  the file exists in the project directory.
 */
export function checkForFileInProjectDir(
    projectName: string,
    fileName: string
) {
    const filePath = path.join(process.cwd(), "uploads", projectName, fileName);
    return fs.existsSync(filePath);
}
/**
 * Initializes the logger by creating a log.txt file in the uploads directory.
 * @internal
 */
export function initLogger() {
    // Ensure the uploads directory exists before creating log.txt
    const uploadsDirPath = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadsDirPath)) {
        fs.mkdirSync(uploadsDirPath);
    }

    const logFilePath = path.join(uploadsDirPath, "log.txt");
    fs.writeFileSync(logFilePath, "", { flag: "a+" });
}
/**
 * simple logger function that logs a message
 *  to log.txt in the uploads directory
 * @internal
 * @param message - The message to log.
 */
export function log(message: string) {
    //only log in dev environment
    if (process.env.NODE_ENV !== "development") return;
    const logDirectory = path.join(process.cwd(), "uploads");
    const logFilePath = path.join(logDirectory, "log.txt");
    const maxLogSize = 25 * 1024 * 1024; // 25MB in bytes
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;

    // Ensure the log directory exists
    if (!fs.existsSync(logDirectory)) {
        fs.mkdirSync(logDirectory, { recursive: true });
    }

    // Check if log file exceeds the max size
    if (
        fs.existsSync(logFilePath) &&
        fs.statSync(logFilePath).size >= maxLogSize
    ) {
        // Rotate the log file
        const rotatedLogFilePath = path.join(
            logDirectory,
            `log_${timestamp}.txt`
        );
        fs.renameSync(logFilePath, rotatedLogFilePath);
    }

    // Append to the log file (this will create a new file if it doesn't exist)
    fs.appendFileSync(logFilePath, logMessage, { flag: "a+" });
}
