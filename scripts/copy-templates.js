const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', 'src', 'integrations', 'notifications', 'sendgrid', 'templates');
const destDir = path.join(__dirname, '..', 'dist', 'src', 'integrations', 'notifications', 'sendgrid', 'templates');

// Create destination directory if it doesn't exist
if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

// Copy all .hbs files
fs.readdirSync(sourceDir).forEach(file => {
    if (file.endsWith('.hbs')) {
        const sourceFile = path.join(sourceDir, file);
        const destFile = path.join(destDir, file);
        fs.copyFileSync(sourceFile, destFile);
    }
});

console.log('Templates copied successfully!');
