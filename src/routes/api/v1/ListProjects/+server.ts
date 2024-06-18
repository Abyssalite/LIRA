import type { RequestHandler } from '@sveltejs/kit';
import { writeFileSync } from 'fs';
import { promises as fs } from 'fs';
import path from 'path';
const regex = /^ID_\d+$/;


// Define the format of the Json's elements
interface projects {
	ID: string;
	Name: string;
}

// Defines the structure of the result object returned by the checkDirectory function.
interface result {
	removeID: string[],
	existedID: string[],
	newID: string[]
}

/*
 /**
 * To checks if directories specified in a JSON array exist in the file system. 
 * And also check for new and removed directories

 * @param jsonData: An array of project objects where each object contains an ID and other properties.
 * @returns An object containing three arrays of removeID, existedID, and newID
 */
async function checkDirectory(jsonData: projects[]): Promise<result> {
	let removeID: string[] = [];
	let existedID: string[] = [];
	let newID: string[] = [];
	const directoryPath = path.resolve(process.cwd(), 'uploads', 'Projects');

	const promises = jsonData.map(async (project) => {
		const projectPath = path.resolve(directoryPath, project.ID);
		try {
			await fs.access(projectPath, fs.constants.R_OK | fs.constants.W_OK);
			existedID.push(project.ID);
		}
		catch {
			removeID.push(project.ID);
		}
	});

	try {
		const data = await fs.readdir(directoryPath);

		newID = data.filter(element => {
			return regex.test(element) && !existedID.includes(element);
		});
	}
	catch {
		console.error("Cannot read directory");
	}

	await Promise.all(promises);
	return {
		"removeID": removeID,
		"existedID": existedID,
		"newID": newID
	}
}

/**
 * To creates a backup of the provided jsonData by writing it to a JSON file in the static directory.

 * @param jsonData: An array of project objects to be backed up.
 */
function backupson(jsonData: projects[]) {
	const fileOld = path.resolve(process.cwd(), 'uploads', 'Projects_bak.json');
	writeFileSync(fileOld, JSON.stringify(jsonData, null, 2));
}

/**
 * To updates the jsonData based on the result object. It modifies jsonData to 
 * remove, add, and update projects as necessary and creates a backup if changes are made.

 * @param jsonData; An array of project objects that need to be updated.
 * @param result: An object containing the result of the checkDirectory function.
 * @returns The updated array of project objects.
 */
async function updateJson(jsonData: projects[], result: result): Promise<projects[]> {
	const fileNew = path.resolve(process.cwd(), 'uploads', 'Projects.json');
	const oldJson = JSON.parse(JSON.stringify(jsonData));
	let hasChange: boolean = false;

	if (result.removeID.length > 0) {
		hasChange = true;
		result.removeID.forEach(id => {
			const indexToRemove = jsonData.findIndex(obj => obj.ID === id);
			if (indexToRemove !== -1) {
				jsonData.splice(indexToRemove, 1);
			}
		});
	}

	if (result.newID.length > 0) {
		hasChange = true;
		result.newID.forEach(id => {
			jsonData.push({
				ID: id,
				Name: ""
			})
		});
	}

	const promises = jsonData.map(async (project) => {
		const projectName = path.resolve(process.cwd(), 'uploads', 'Projects', project.ID)
		const data = await fs.readdir(projectName)
		if (project.Name !== data[0] && data[0] !== undefined) {
			hasChange = true;
			project.Name = data[0]
		}
	});

	await Promise.all(promises);
	if (hasChange)
		backupson(oldJson);

	writeFileSync(fileNew, JSON.stringify(jsonData, null, 2));
	return jsonData;
}

export const GET: RequestHandler = async () => {
	try {
		const filePath = path.resolve(process.cwd(), 'uploads', 'Projects.json');
		const data = await fs.readFile(filePath, 'utf-8');
		const jsonData = JSON.parse(data);

		const result = await checkDirectory(jsonData);
		const updatedJson = await updateJson(jsonData, result);
		console.log(updatedJson);

		// the response Projects list from the server
		return new Response(JSON.stringify(updatedJson), {
			status: 200,
			headers: {
				'Content-Type': 'application/json'
			}
		});

	} catch {
		// Handle errors (e.g., file not found, JSON parsing error)
		return new Response(JSON.stringify({ error: 'Could not read data' }), {
			status: 500,
			headers: {
				'Content-Type': 'application/json'
			}
		});
	}
};
