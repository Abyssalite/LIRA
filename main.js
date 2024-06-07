
const fs = require('fs');
const url = "http://localhost:5173/src/test.json";
let data;

async function readJson(url) {
  try {
    // Fetch the JSON file
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(response.statusText);
    }

    const file =  await response.json();

    checkDirectory(file);

  } catch (error) {
    console.error('Error:', error);
  }
}

async function checkDirectory(file) {
  await file.forEach(element => {
    fs.access('Projects/' + element.ID , fs.constants.R_OK | 
                  fs.constants.W_OK, (err) => {

      if (err)
        console.error("director " + element.ID + " not existed ");
      else
        console.log("Directory " + element.ID + " can be read and written");
    });
  });

}





readJson(url);



