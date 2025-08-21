const fs = require('fs');

const createSVGIcon = (size) => `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size/8}"/>
  <text x="50%" y="50%" font-family="Arial" font-size="${size*0.6}" fill="white" text-anchor="middle" dominant-baseline="central">🤖</text>
</svg>`;

const createSimpleIcon = (size) => `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#grad)" rx="${size/8}"/>
  <circle cx="${size/2}" cy="${size*0.4}" r="${size*0.1}" fill="white"/>
  <circle cx="${size*0.4}" cy="${size*0.4}" r="${size*0.05}" fill="white"/>
  <circle cx="${size*0.6}" cy="${size*0.4}" r="${size*0.05}" fill="white"/>
  <rect x="${size*0.3}" y="${size*0.6}" width="${size*0.4}" height="${size*0.1}" fill="white" rx="${size*0.02}"/>
</svg>`;

console.log('Creating icon files...');
console.log('Note: These are SVG files. You\'ll need to convert them to PNG manually or use an online converter.');

fs.writeFileSync('icons/icon16.svg', createSimpleIcon(16));
fs.writeFileSync('icons/icon48.svg', createSimpleIcon(48));
fs.writeFileSync('icons/icon128.svg', createSimpleIcon(128));

console.log('SVG icons created. Please convert them to PNG format.');