import fs from 'fs';
import path from 'path';

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      arrayOfFiles.push(path.join(dirPath, "/", file));
    }
  });

  return arrayOfFiles;
}

const homedir = process.env.HOME || process.env.USERPROFILE;
const oplKnowledgeDir = path.join(homedir, '.opl', 'knowledge');

if (!fs.existsSync(oplKnowledgeDir)) {
    console.warn(`Directorio ${oplKnowledgeDir} no encontrado. Creando initialVault.json vacío.`);
    fs.writeFileSync('src/data/initialVault.json', JSON.stringify([], null, 2));
    process.exit(0);
}

const allFiles = getAllFiles(oplKnowledgeDir);
const mdFiles = allFiles.filter(f => f.endsWith('.md'));

const docs = mdFiles.map(file => {
  const content = fs.readFileSync(file, 'utf-8');
  const relativePath = file.replace(oplKnowledgeDir + '/', '');
  const title = path.basename(file, '.md');
  const folder = path.dirname(relativePath);
  
  return {
    id: `opl-${relativePath.replace(/\//g, '-').replace('.md', '')}`.toLowerCase(),
    title: `${folder !== '.' ? folder + ' - ' : ''}${title}`,
    content: content,
    tags: ['opl', 'global', folder !== '.' ? folder : 'root'],
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString()
  };
});

fs.writeFileSync('src/data/initialVault.json', JSON.stringify(docs, null, 2));
console.log(`Generado src/data/initialVault.json con ${docs.length} documentos.`);
