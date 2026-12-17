const fs = require('fs');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', '<!doctype html><html><body><h1>ALM4Dataverse CMR E2E</h1></body></html>');
