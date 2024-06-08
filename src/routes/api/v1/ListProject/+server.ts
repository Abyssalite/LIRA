import type { RequestHandler } from '@sveltejs/kit';
import { existsSync } from 'fs';
import { promises as fs } from 'fs';

import path from 'path';

async function checkDirectory(file: []) {
	await file.forEach((project: { ID: string; }) => {
		const directoryPath = path.resolve('static', 'Projects', project.ID);

		if(existsSync(directoryPath)){
			console.error("Directory " + project.ID + " exist");
		}
		else{
			console.error("Directory " + project.ID + " does not exist");

		}
	});
  
  }

export const GET: RequestHandler = async () => {
  try {
    // Construct the file path
    const filePath = path.resolve('static', 'Projects.json');

    // Read the JSON file
    const data = await fs.readFile(filePath, 'utf-8');

    // Parse the JSON data
    const jsonData = JSON.parse(data);

	checkDirectory(jsonData);


    // Return the JSON data with the appropriate structure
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
