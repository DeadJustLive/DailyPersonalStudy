import fs from 'fs';
import path from 'path';

const dir = '../EstudioOracleSQL/Apuntes';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
const docs = files.map(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf-8');
  return {
    id: file.replace('.md', '').toLowerCase(),
    title: file.replace('.md', ''),
    content: content,
    tags: ['opl', 'oracle', 'sql', 'importado'],
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString()
  };
});
fs.writeFileSync('src/data/initialVault.json', JSON.stringify(docs, null, 2));
console.log('Vault generated');
