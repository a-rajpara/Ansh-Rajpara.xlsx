
const fs = require('fs');
const path = require('path');

const htmlPath = path.join(__dirname, 'index.html');
const imageDir = path.join(__dirname, 'assets', 'images');
const backupPath = path.join(__dirname, 'index-before-my-photos.html');

const photos = [
  'Headshot.png',
  'Full.jpg',
  'Half 1.jpg',
  'Half 2.jpg',
  'Seating.jpg',
  'Nova Scotia.jpg',
  'New York.jpg'
];

if (!fs.existsSync(htmlPath)) {
  throw new Error('index.html was not found.');
}

if (!fs.existsSync(imageDir)) {
  throw new Error('assets/images folder was not found.');
}

let html = fs.readFileSync(htmlPath, 'utf8');

const start = html.indexOf('const PHOTOS=');
if (start === -1) {
  throw new Error('Could not find const PHOTOS= in index.html.');
}

const end = html.indexOf('];', start);
if (end === -1) {
  throw new Error('Could not find the end of the PHOTOS array.');
}

const entries = photos.map((filename) => {
  const filePath = path.join(imageDir, filename);

  if (!fs.existsSync(filePath)) {
    throw new Error('Missing photo: ' + filename);
  }

  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png'
  };

  const mime = mimeTypes[ext];
  if (!mime) {
    throw new Error('Unsupported image format: ' + filename);
  }

  const base64 = fs.readFileSync(filePath).toString('base64');
  return '{"s":"data:' + mime + ';base64,' + base64 + '"}';
});

const newArray = 'const PHOTOS=[' + entries.join(',') + ']';
const updatedHtml =
  html.slice(0, start) + newArray + html.slice(end + 1);

if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(htmlPath, backupPath);
}

fs.writeFileSync(htmlPath, updatedHtml, 'utf8');

console.log('Success! Your 7 photos are now embedded in index.html.');
console.log('Backup saved as index-before-my-photos.html');
