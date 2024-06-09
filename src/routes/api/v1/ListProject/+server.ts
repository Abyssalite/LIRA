import type { RequestHandler } from '@sveltejs/kit';
import { accessSync } from 'fs';
import { readdirSync } from 'fs';
import { writeFileSync } from 'fs';
import { promises as fs } from 'fs';
import path from 'path';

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

 /**
 * To checks if directories specified in a JSON array exist in the file system. 
 * And also check for new and removed directories

 * @param jsonData: An array of project objects where each object contains an ID and other properties.
 * @returns An object containing three arrays of removeID, existedID, and newID
 */
function checkDirectory(jsonData: projects[]) {
	let removeID: string[] = [];
	let existedID: string[] = [];
	let newID: string[] = [];

	const directoryPath = path.resolve('static', 'Projects');

	jsonData.forEach(project => {
		const projectPath = path.resolve(directoryPath, project.ID);
		try {
			accessSync(projectPath, fs.constants.R_OK | fs.constants.W_OK);
			existedID.push(project.ID);
		}
		catch {
			removeID.push(project.ID);
		}
	});

	try {
		newID = readdirSync(directoryPath).filter(element => !existedID.includes(element));
	}
	catch {
		console.error("Cannot read directory");
	}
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
	const fileOld = path.resolve('static', 'Projects_bak.json');
	writeFileSync(fileOld, JSON.stringify(jsonData, null, 2));
}

/**
 * To updates the jsonData based on the result object. It modifies jsonData to 
 * remove, add, and update projects as necessary and creates a backup if changes are made.

 * @param jsonData; An array of project objects that need to be updated.
 * @param result: An object containing the result of the checkDirectory function.
 * @returns The updated array of project objects.
 */
function updateJson(jsonData: projects[], result: result) {
	console.log(result);
	const fileNew = path.resolve('static', 'Projects.json');
	const oldJson = JSON.parse(JSON.stringify(jsonData));
	let hasChange: boolean = false;

	if(result.removeID.length > 0) {
		hasChange = true;
		result.removeID.forEach(id => {
			const indexToRemove = jsonData.findIndex(obj => obj.ID === id);
			if(indexToRemove !== -1) {
				jsonData.splice(indexToRemove, 1);
			}
		});	
	}

	if(result.newID.length > 0) {
		hasChange = true;
		result.newID.forEach(id => {
			jsonData.push({
				ID: id,
				Name:""
			})
		});
	}

	jsonData.forEach(project => {
		const projectName = path.resolve('static', 'Projects', project.ID)
		if(project.Name != readdirSync(projectName)[0]) {
			hasChange = true;
			project.Name = readdirSync(projectName)[0]
		}
	});

	if(hasChange)
		backupson(oldJson);

	writeFileSync(fileNew, JSON.stringify(jsonData, null, 2));
	return jsonData;
} 

export const GET: RequestHandler = async () => {
  	try {
    	const filePath = path.resolve('static', 'Projects.json');
    	const data = await fs.readFile(filePath, 'utf-8');
    	const jsonData = JSON.parse(data);

		const result = checkDirectory(jsonData);
		const updatedJson = updateJson(jsonData,result);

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
