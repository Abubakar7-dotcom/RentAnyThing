const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

let count = 0;
walkDir('./src/app/api', (filePath) => {
  if (filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;
    
    // Fix params type
    content = content.replace(
      /\{ params \}: \{ params: \{ (id|listingId): string \} \}/g,
      '{ params }: { params: Promise<{ $1: string }> }'
    );
    
    // Fix params destructuring
    content = content.replace(
      /const \{ (id|listingId) \} = params;/g,
      'const { $1 } = await params;'
    );
    
    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      count++;
      console.log(`Fixed: ${filePath}`);
    }
  }
});

console.log(`\nFixed ${count} files`);
