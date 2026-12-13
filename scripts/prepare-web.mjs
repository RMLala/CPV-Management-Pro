import fs from 'node:fs';
import path from 'node:path';

const source = path.resolve('CPV Management Pro.html');
const targetDir = path.resolve('www');
fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, path.join(targetDir, 'index.html'));
const html = fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8');
if (!html.includes("CPV_PRODUCT='CPV-MANAGEMENT-PRO'")) throw new Error('CPV V3 product identifier missing');
if (!html.includes('cpvViewerRestoreSharedData')) throw new Error('Viewer read-only guard missing');
console.log('CPV standalone HTML copied to www/index.html');
