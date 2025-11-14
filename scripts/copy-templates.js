const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', 'src', 'integrations', 'notifications', 'sendgrid', 'templates');
const destDir = path.join(__dirname, '..', 'dist', 'integrations', 'notifications', 'sendgrid', 'templates');

if (!fs.existsSync(sourceDir)) {
    console.error(`Source directory does not exist: ${sourceDir}`);
    process.exit(1);
}

if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

const files = fs.readdirSync(sourceDir);
const hbsFiles = files.filter(file => file.endsWith('.hbs'));

if (hbsFiles.length === 0) {
    console.warn('No .hbs files found in source directory');
    process.exit(0);
}

hbsFiles.forEach(file => {
    const sourceFile = path.join(sourceDir, file);
    const destFile = path.join(destDir, file);
    try {
        fs.copyFileSync(sourceFile, destFile);
    } catch (error) {
        console.error(`Failed to copy ${file}:`, error.message);
        process.exit(1);
    }
});

console.log(`Successfully copied ${hbsFiles.length} template(s)!`);
