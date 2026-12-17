const fs = require('fs');
fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('public/appsettings.json', 'dist/appsettings.json');
fs.writeFileSync('dist/index.html', '<!doctype html><html><body><h1>ALM4Dataverse CMR 268 E2E</h1></body></html>');
