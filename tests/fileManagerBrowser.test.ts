// File name MUST be of format *.test.ts and file must be located in `tests` directory

import { expect, test } from "vitest";
import * as fm from "../src/lib/fileManagerBrowser";
import fs from "fs";
import path from "path";
import { beforeEach } from "node:test";
// Import the functions etc you wish to test here
// import { <...> } from <file/module>
const uploadsDirPath = path.join(__dirname, "..", "uploads");

beforeEach(async () => {
    await fm.init();
});

test("init-test", async () => {
    expect(fm).toBeDefined();

    await fm.init();
    const projectsJsonPath = path.join(uploadsDirPath, "projects.json");
    expect(fs.existsSync(uploadsDirPath)).toBe(true);
    expect(fs.existsSync(projectsJsonPath)).toBe(true);
});

test("projectHandling", async () => {
    await fm.createProject("testProject");
    const projectFolder = path.join(uploadsDirPath, "testProject");
    expect(fs.existsSync(projectFolder)).toBe(true);
    await fm.renameProject("testProject", "testProject2");
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject2"))).toBe(true);
    await fm.deleteProject("testProject2");
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject2"))).toBe(false);
});

test("file-addition-test", async () => {
    await fm.createProject("testProject");
    await fm.addFile("testProject", "testSession", new File(["test"], "test.wav"));
    const projectFolder = path.join(uploadsDirPath, "testProject", "testSession");
    expect(fs.existsSync(projectFolder)).toBe(true);
    await fm.deleteProject("testProject");
});

test("jsonContentTest", async () => {
    await fm.createProject("testProject");
    const projectsJsonPath = path.join(uploadsDirPath, "projects.json");
    const data: string = fs.readFileSync(projectsJsonPath).toString();
    const projects = JSON.parse(data);
    expect(projects).toHaveProperty("projects");

    expect(projects.projects.testProject.name).toBe("testProject");
    await fm.deleteProject("testProject");
});

test("list-files", async () => {
    await fm.createProject("testProject");
    await fm.addFile("testProject", "testSession", new File(["test"], "test.wav"));
    await fm.addFile("testProject", "testSession2", new File(["test"], "test.wav"));
    const files = await fm.listFiles("testProject");
    expect(Object.keys(files)).toHaveLength(2);
    expect(files.testSession).toBeDefined();
    expect(files.testSession2).toBeDefined();
    expect(files.testSession[0]).toBe("test.wav");
    expect(files.testSession2[0]).toBe("test.wav");
    await fm.deleteProject("testProject");
});

test("getProject", async () => {
    await fm.createProject("testProject");
    const project = await fm.getProject("testProject");
    expect(project).toBeDefined();
    expect(project.name).toBe("testProject");
    expect(project.id).toBeDefined();
    expect(project.files).toBeDefined();
    expect(project.files).toEqual({});
    expect(project.metadata).toBeDefined();
    await fm.deleteProject("testProject");
});

test("list-files-by-ending", async () => {
    await fm.createProject("testProject");
    await fm.addFile("testProject", "testSession", new File(["test"], "test.wav"));
    await fm.addFile("testProject", "testSession2", new File(["test"], "test.wav"));
    await fm.addFile("testProject", "testSession3", new File(["test"], "test.wav"));
    await fm.addFile("testProject", "testSession4", new File(["test"], "test.mp3"));

    const wavfiles = await fm.getFilesByEnding("testProject", "wav");
    const mp3files = await fm.getFilesByEnding("testProject", "mp3");
    expect(wavfiles).toHaveLength(3);
    expect(mp3files).toHaveLength(1);
    await fm.deleteProject("testProject");
});

test("metadata-handling", async () => {
    await fm.createProject("testProject");
    await fm.addMetaData("testProject", "testKey", "testValue");
    expect((await fm.getProject("testProject")).metadata.testKey).toBe("testValue");
    await fm.deleteMetaData("testProject", "testKey");
    expect((await fm.getProject("testProject")).metadata.testKey).toBeUndefined();
    await fm.deleteProject("testProject");
});

test("name-so-nice-they-did-it-twice", async () => {
    await fm.createProject("testProject");
    await fm.createProject("testProject");
    await fm.createProject("testProject");
    await fm.createProject("testProject");
    await fm.createProject("testProject");
    await fm.createProject("testProject");
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject"))).toBe(true);
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject (1)"))).toBe(true);
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject (2)"))).toBe(true);
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject (3)"))).toBe(true);
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject (4)"))).toBe(true);
    expect(fs.existsSync(path.join(uploadsDirPath, "testProject (5)"))).toBe(true);
    await fm.deleteProject("testProject");
    await fm.deleteProject("testProject (1)");
    await fm.deleteProject("testProject (2)");
    await fm.deleteProject("testProject (3)");
    await fm.deleteProject("testProject (4)");
    await fm.deleteProject("testProject (5)");
});

test("renameSession", async () => {
    await fm.createProject("testProject");
    await fm.addFile("testProject", "testSession", new File(["test"], "test.wav"));
    await fm.renameSession("testProject", "testSession", "newTestSession");

    const sessionPath = path.join(uploadsDirPath, "testProject", "newTestSession");
    expect(fs.existsSync(sessionPath)).toBe(true);

    const oldSessionPath = path.join(uploadsDirPath, "testProject", "testSession");
    expect(fs.existsSync(oldSessionPath)).toBe(false);

    await fm.deleteProject("testProject");
});

test("deleteSession", async () => {
    await fm.createProject("testProject");
    await fm.addFile("testProject", "testSession", new File(["test"], "test.wav"));
    await fm.deleteSession("testProject", "testSession");

    const sessionPath = path.join(uploadsDirPath, "testProject", "testSession");
    expect(fs.existsSync(sessionPath)).toBe(false);

    await fm.deleteProject("testProject");
});

test("deleteNonexistentProject", async () => {
    const result = await fm.deleteProject("nonexistentProject");
    expect(result).toBe(false);
});
