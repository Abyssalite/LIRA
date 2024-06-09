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

 /**
 * To checks if directories specified in a JSON array exist in the file system. If a directory does not exist, 
 * After checking all directories, it calls updateJson to update the JSON data by removing the non-existent directories.

 * @param jsonData An array of project objects where each object contains an ID and other properties.
 */
function checkDirectory(jsonData: projects[]) {
	let removeID: string[] = [];
	let existedID: string[] = [];
	const directoryPath = path.resolve('static', 'Projects');

	jsonData.forEach(project => {
		const projectPath = path.resolve(directoryPath, project.ID);
		try{
			accessSync(projectPath, fs.constants.R_OK | fs.constants.W_OK);
			console.log("Directory " + project.ID + " exist");
		}
		catch{
			console.error("Directory " + project.ID + " does not exist");
			removeID.push(project.ID);
		}
	});

	try{
		existedID = readdirSync(directoryPath)
	}
	catch{
		console.error("Cannot read directory");
	}

	return {
		"removeID": removeID,
		"existedID": existedID
	}
}

/**
 * To updates the JSON data by removing projects whose directories do not exist. It a backup of the original JSON data, 
 * then removes the specified projects from the data, and writes the updated data to a new JSON file.

 * @param jsonData An array of project objects where each object contains an ID and other properties.
 * @removeID An array of project IDs to be removed.
 */
function updateJson(jsonData: projects[], result: {removeID: string[], existedID: string[]}) {
	const fileOld = path.resolve('static', 'Projects_bak.json');
	const fileNew = path.resolve('static', 'Projects.json');
	let newJson: projects[] = [];

	if(result.removeID.length > 0){
		writeFileSync(fileOld, JSON.stringify(jsonData, null, 2));
	}


	result.existedID.forEach(id => {
		const projectName = path.resolve('static', 'Projects', id);
		newJson.push({
			ID: id,
			Name:readdirSync(projectName)[0]
		})
	});

	writeFileSync(fileNew, JSON.stringify(newJson, null, 2));
	return newJson;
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

  	} catch (error) {
    	// Handle errors (e.g., file not found, JSON parsing error)
    	return new Response(JSON.stringify({ error: 'Could not read data' }), {
      		status: 500,
      		headers: {
        		'Content-Type': 'application/json'
      		}
    	});
  	}
};
