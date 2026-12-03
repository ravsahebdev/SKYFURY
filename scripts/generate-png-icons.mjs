import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createCanvas } from 'canvas';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '../public/icons');

async function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  const gradient = ctx.createLinearGradient(0, 0, 0, size);
  gradient.addColorStop(0, '#6366f1');
  gradient.addColorStop(1, '#8b5cf6');
  
  const radius = size * 0.2;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, radius);
  ctx.fillStyle = gradient;
  ctx.fill();
  
  const birdScale = size / 100;
  ctx.save();
  ctx.scale(birdScale, birdScale);
  ctx.translate(50, 50);
  
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 10);
  ctx.quadraticCurveTo(-15, -5, -5, 0);
  ctx.quadraticCurveTo(0, -10, 5, 0);
  ctx.quadraticCurveTo(15, -15, 10, -10);
  ctx.quadraticCurveTo(25, 5, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(0, -2, 4, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(10, -8);
  ctx.lineTo(20, -10);
  ctx.lineTo(10, -6);
  ctx.closePath();
  ctx.fill();
  
  ctx.fillStyle = '#fef3c7';
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(25, -25, 12, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#fde047';
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(25, -30);
  ctx.quadraticCurveTo(30, -25, 25, -20);
  ctx.quadraticCurveTo(20, -25, 25, -30);
  ctx.closePath();
  ctx.fill();
  
  ctx.restore();
  
  const buffer = canvas.toBuffer('image/png');
  const pngPath = path.join(iconsDir, `icon-${size}.png`);
  fs.writeFileSync(pngPath, buffer);
  console.log(`Created ${pngPath}`);
}

async function main() {
  for (const size of sizes) {
    await generateIcon(size);
  }
  console.log('All PNG icons generated!');
}

main().catch(console.error);