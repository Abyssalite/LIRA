const fs = require("fs");

const path = `${__dirname}/src`;

const folder = fs.readdirSync(path);
console.log(folder);
