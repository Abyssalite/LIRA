import type { RequestHandler } from '@sveltejs/kit';
import { existsSync } from 'fs';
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

async function checkDirectory(jsonData: projects[]) {
	let removeID: string[] = [];
	await jsonData.forEach(project => {
		const directoryPath = path.resolve('static', 'Projects', project.ID);

		if(existsSync(directoryPath)){
			console.log("Directory " + project.ID + " exist");
		}
		else{
			console.error("Directory " + project.ID + " does not exist");
			removeID.push(project.ID);
		}
	});

	if(removeID.length > 0 )
		updateJson(jsonData, removeID);

  }

/**
 * To updates the JSON data by removing projects whose directories do not exist. It a backup of the original JSON data, 
 * then removes the specified projects from the data, and writes the updated data to a new JSON file.

 * @param jsonData An array of project objects where each object contains an ID and other properties.
 * @removeID An array of project IDs to be removed.
 */
function updateJson(jsonData: projects[], removeID: string[]) {
	const fileOld = path.resolve('static', 'Projects_bak.json');
	const fileNew = path.resolve('static', 'Projects.json');
	writeFileSync(fileOld, JSON.stringify(jsonData, null, 2));

	removeID.forEach(id => {
		console.log(id);
		const indexToRemove = jsonData.findIndex(obj => obj.ID === id);
		if (indexToRemove !== -1) {
			jsonData.splice(indexToRemove, 1);
			writeFileSync(fileNew, JSON.stringify(jsonData, null, 2));
		  }
	});

  } 

export const GET: RequestHandler = async () => {
  try {

    const filePath = path.resolve('static', 'Projects.json');
    const data = await fs.readFile(filePath, 'utf-8');
    const jsonData = JSON.parse(data);

	checkDirectory(jsonData);

	// the response Projects list from the server
    return new Response(JSON.stringify(jsonData), {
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
