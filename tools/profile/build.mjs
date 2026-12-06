import { readFile, writeFile } from 'node:fs/promises';

const settings = new URL('./profile.json', import.meta.url);
const readme = new URL('../../README.md', import.meta.url);
const { name, intro, projects, tools } = JSON.parse(await readFile(settings, 'utf8'));
const projectLines = projects.map(({ title, url, description }) => `- [${title}](${url}) — ${description}`);

await writeFile(readme, [
  `# ${name}`,
  intro,
  `## 🧮 Projetos\n\n${projectLines.join('\n')}`,
  `## 🛠️ Ferramentas\n\n${tools.join(' · ')}`,
].join('\n\n') + '\n');
