import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '../public/icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

const svgTemplate = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#6366f1"/>
      <stop offset="100%" style="stop-color:#8b5cf6"/>
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="${size * 0.2}" fill="url(#sky)"/>
  <path d="M30 60 Q35 45 45 50 Q50 40 55 50 Q65 65 60 60" fill="#fbbf24" stroke="#f59e0b" stroke-width="2"/>
  <circle cx="50" cy="48" r="4" fill="#1f2937"/>
  <path d="M60 52 L70 50 L60 54 Z" fill="#ef4444"/>
  <circle cx="75" cy="25" r="12" fill="#fef3c7" opacity="0.9"/>
  <path d="M75 20 Q80 25 75 30 Q70 25 75 20" fill="#fde047" opacity="0.8"/>
</svg>
`;

console.log('Note: This script generates SVG placeholders. For production, convert to PNG using a tool like sharp or imagemagick.');
console.log('Icon sizes needed:', sizes.join(', '));

sizes.forEach(size => {
  const svgContent = svgTemplate(size);
  const svgPath = path.join(iconsDir, `icon-${size}.svg`);
  fs.writeFileSync(svgPath, svgContent);
  console.log(`Created ${svgPath}`);
});

console.log('\nTo convert SVG to PNG, run:');
console.log('npx @vscode/svg-preview # or use any SVG to PNG converter');
console.log('Or replace with actual PNG files later.');