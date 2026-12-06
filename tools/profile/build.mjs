import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import opentype from 'opentype.js';

const config = JSON.parse(await readFile(new URL('./profile.json', import.meta.url), 'utf8'));
const output = new URL('../../assets/terminal/', import.meta.url);
const readme = new URL('../../README.md', import.meta.url);
const W = 880;
const edge = 12;
const inset = 38;
const palette = {
  ground: '#0f1511', rule: '#3e5040', faint: '#29362c', corner: '#768d6a',
  ink: '#e7ede0', dim: '#aebca8', mint: '#bcd997',
  neon: ['#b5f07f', '#ffcb81', '#8ee3c1'],
};
const fonts = {};
for (const [name, filename] of Object.entries({
  mono: 'IBMPlexMono-Regular.otf', medium: 'IBMPlexMono-Medium.otf',
  sans: 'IBMPlexSans-SemiBold.otf',
})) {
  const bytes = await readFile(new URL(`./fonts/${filename}`, import.meta.url));
  fonts[name] = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

const escape = (value) => String(value).replace(/[&<>"']/g, (symbol) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[symbol]);
const rect = (x, y, width, height, fill) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;
const path = (d, stroke, fill = 'none', width = 1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const arrow = (x, y, color) => `<path d="M0 10L10 0M3 0H10V7" transform="translate(${x} ${y})" fill="none" stroke="${color}" stroke-width="1.5"/>`;
const pathCoordinates = {
  M: ['x', 'y'], L: ['x', 'y'], Q: ['x1', 'y1', 'x', 'y'],
  C: ['x1', 'y1', 'x2', 'y2', 'x', 'y'], Z: [],
};

function text(label, x, baseline, { size = 18, font = 'mono', color = palette.ink, max = Infinity } = {}) {
  const face = fonts[font];
  const advance = face.getAdvanceWidth(label, size);
  const scale = Math.min(size, size * max / advance);
  const outline = face.getPath(label, x, baseline, scale).commands.map(({ type, ...point }) =>
    type + pathCoordinates[type].map(key => Number(point[key].toFixed(2))).join(' ')).join('');
  return `<path fill="${color}" d="${outline}"/>`;
}

function wrap(label, width, size) {
  const lines = [];
  let line = '';
  for (const word of label.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && fonts.mono.getAdvanceWidth(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function frame(width, height, first = true, last = true, top = 0, bottom = height) {
  const left = first ? edge : 0;
  const right = width - (last ? edge : 0);
  const rails = `${first ? `M${left} ${top}V${bottom}` : ''}${last ? `M${right} ${top}V${bottom}` : ''}`;
  return rect(left, top, right - left, bottom - top, palette.ground) + path(rails, palette.rule);
}

function slice(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">\n<title id="title">${escape(title)}</title>\n${body}\n</svg>\n`;
}

function image(name, width, alt) {
  return `<img src="./assets/terminal/${name}" width="${Math.floor(width / W * 10000) / 100}%" align="top" alt="${escape(alt)}">`;
}

async function asset(name, width, height, alt, body, url) {
  await writeFile(new URL(name, output), slice(width, height, alt, body));
  const img = image(name, width, alt);
  return url ? `<a href="${escape(url)}">${img}</a>` : img;
}

function section(id, name) {
  const height = 57;
  return asset(`secao-${id}.svg`, W, height, name, frame(W, height) +
    path(`M${inset} 9H${W - inset}`, palette.rule) +
    text(`~/${id}`, inset, 46, { size: 25, font: 'medium', color: palette.mint }));
}

const neonFilter = '<defs><filter id="neon" x="-50%" y="-70%" width="200%" height="240%"><feGaussianBlur stdDeviation="4"/></filter></defs>';
function outline(d, color, glow) {
  return `${neonFilter}<path d="${d}" fill="none" stroke="${color}" stroke-width="${glow}" opacity=".78" filter="url(#neon)"/>${path(d, color, 'none', 1.45)}`;
}

function chamfer(x, right, y, bottom, cut) {
  return `M${x} ${y}H${right - cut}L${right} ${y + cut}V${bottom}H${x + cut}L${x} ${bottom - cut}Z`;
}

function linkButton(item, box) {
  const { width, first, last, index } = box;
  const height = 70;
  const x = first ? inset : 8;
  const right = width - (last ? inset : 8);
  const color = palette.neon[index % palette.neon.length];
  const d = chamfer(x, right, 10, 58, 9);
  const body = frame(width, height, first, last) + path(d, 'none', '#18271e') +
    outline(d, color, 5) + arrow(right - 29, 28, color) +
    text(item.label, x + 15, 40, { size: 17, font: 'medium', color, max: right - x - 52 });
  return asset(`link-${item.id}.svg`, width, height, item.label, body, item.url);
}

function projectCard(item, box) {
  const { width, first, last, index } = box;
  const height = 174;
  const x = first ? inset : 11;
  const right = width - (last ? inset : 11);
  const color = palette.neon[index % palette.neon.length];
  const d = chamfer(x, right, 7, 158, 13);
  const inner = right - x - 36;
  const lines = wrap(item.description, inner, 17);
  if (lines.length > 2) throw new Error(`Encurte a descrição do projeto ${item.id} para caber no card.`);
  const methods = item.methods.join(' · ');
  const body = frame(width, height, first, last) + path(d, 'none', index % 2 ? '#211e17' : '#172319') +
    outline(d, color, 2) + arrow(right - 35, 29, color) +
    text(item.title, x + 19, 47, { size: 29, font: 'sans', color, max: inner - 23 }) +
    lines.map((line, row) => text(line, x + 19, 79 + row * 23, { size: 17, max: inner })).join('') +
    path(`M${x + 17} 116H${right - 17}`, palette.rule) +
    text(methods, x + 19, 141, { size: 15, color: palette.dim, max: inner });
  return asset(`${item.id}.svg`, width, height, `${item.title}. ${item.description} ${methods}.`, body, item.url);
}

async function rows(entries, columns, render) {
  const result = [];
  for (let start = 0; start < entries.length; start += columns) {
    const row = entries.slice(start, start + columns);
    const panels = await Promise.all(row.map((item, index) => render(item, {
      width: Math.floor(W / row.length), first: index === 0, last: index === row.length - 1, index: start + index,
    })));
    result.push(panels.join(''));
  }
  return result;
}

function toolPanel() {
  const bottom = 69 + 32 * config.tools.length;
  const height = bottom + edge;
  const label = `Ferramentas. ${config.tools.map(group => `${group.label}: ${group.items.join(', ')}`).join('. ')}.`;
  const body = frame(W, height, true, true, 0, bottom) +
    path(`M${inset} 5H${W - inset}M${edge} ${bottom}H${W - edge}`, palette.rule) +
    path(`M6 ${bottom - 19}V${bottom + 6}H31M849 ${bottom + 6}H874V${bottom - 19}`, palette.corner) +
    path(`M224 60V${bottom - 21}`, palette.faint) +
    text('~/ferramentas', inset, 43, { size: 25, font: 'medium', color: palette.mint }) +
    config.tools.map((group, index) => {
      const y = 78 + index * 32;
      return text(group.label, inset, y, { size: 17, color: palette.dim, max: 170 }) +
        text(group.items.join('  /  '), 248, y, { size: 19, font: 'medium', max: 594 }) +
        (index < config.tools.length - 1 ? path(`M${inset} ${y + 9}H${W - inset}`, palette.faint) : '');
    }).join('');
  return asset('ferramentas.svg', W, height, label, body);
}

const reserved = new Set(['cabecalho', 'secao-links', 'secao-projetos', 'ferramentas']);
for (const [prefix, entries] of [['link-', config.links], ['', config.projects]]) {
  for (const { id, url } of entries) {
    const filename = `${prefix}${id}`;
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || reserved.has(filename) || new URL(url).protocol !== 'https:') {
      throw new Error(`ID duplicado ou link inválido: ${id}`);
    }
    reserved.add(filename);
  }
}

await mkdir(output, { recursive: true });
const header = 'cabecalho-contornos.svg';
await access(new URL(header, output));
const panels = [image(header, W, `${config.name}. ${config.role}. ${config.focus}. ${config.figure.description}`)];
if (config.links.length) panels.push(await section('links', 'Links'), ...await rows(config.links, 3, linkButton));
if (config.projects.length) panels.push(await section('projetos', 'Projetos em destaque'), ...await rows(config.projects, 2, projectCard));
panels.push(await toolPanel());
await writeFile(readme, `<p align="center">\n${panels.join('\n')}\n</p>\n`);
