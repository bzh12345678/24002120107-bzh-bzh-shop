/*
 * 文件名：gen_animated_images.js
 * 姓名：bzh  学号：24002120107  时间：2026-01-08  大模型：Trae
 * 功能：重新生成全部本地图片为带 SMIL 动画的动图 SVG（渐变流动/扫光/浮动/旋转/脉冲）
 */
const fs = require('fs');
const path = require('path');
const IMG = path.resolve(__dirname, '../frontend/images');
const ensure = d => fs.mkdirSync(d, { recursive: true });
const save = (rel, svg) => { const fp = path.join(IMG, rel); ensure(path.dirname(fp)); fs.writeFileSync(fp, svg, 'utf8'); };

const PALETTES = [
  ['#667eea', '#764ba2'], ['#f093fb', '#f5576c'], ['#4facfe', '#00f2fe'],
  ['#43e97b', '#38f9d7'], ['#fa709a', '#fee140'], ['#30cfd0', '#330867'],
  ['#a8edea', '#fed6e3'], ['#ff9a9e', '#fecfef'], ['#ffecd2', '#fcb69f'],
  ['#ff6a00', '#ee0979'], ['#2193b0', '#6dd5ed'], ['#ee9ca7', '#ffdde1'],
  ['#c471f5', '#fa71cd'], ['#48c6ef', '#6f86d6'], ['#fe8c00', '#f83600'],
  ['#06beb6', '#48b1bf'], ['#eb3349', '#f45c43'], ['#dd2476', '#ff512f'],
  ['#7f7fd5', '#91eae4'], ['#f7971e', '#ffd200'], ['#56ab2f', '#a8e063'],
];

// 渐变定义（双色互相流动）
function grad(id, c1, c2, dur = 8) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${c1}"><animate attributeName="stop-color" values="${c1};${c2};${c1}" dur="${dur}s" repeatCount="indefinite"/></stop>
    <stop offset="1" stop-color="${c2}"><animate attributeName="stop-color" values="${c2};${c1};${c2}" dur="${dur}s" repeatCount="indefinite"/></stop>
  </linearGradient>`;
}
// 浮动装饰圆
function floatCircles(list) {
  return list.map(([cx, cy, r, op, dur, dy]) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity="${op}"><animate attributeName="cy" values="${cy};${cy + dy};${cy}" dur="${dur}s" repeatCount="indefinite"/></circle>`
  ).join('');
}
// 闪烁星点
function sparkles(list) {
  return list.map(([cx, cy, r, dur]) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"><animate attributeName="opacity" values="0;0.9;0" dur="${dur}s" repeatCount="indefinite"/></circle>`
  ).join('');
}
// 斜向扫光
function sweep(w, h, dur = 5) {
  return `<g transform="rotate(25 ${w / 2} ${h / 2})"><rect x="${-w}" y="${-h}" width="${w * 0.28}" height="${h * 3}" fill="#fff" opacity="0.12"><animate attributeName="x" values="${-w};${w * 1.3}" dur="${dur}s" repeatCount="indefinite"/></rect></g>`;
}

/* ---------- 商品图（400x400，装饰动图） ---------- */
function product(i) {
  const [c1, c2] = PALETTES[i % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>${grad('g', c1, c2)}<clipPath id="cp"><rect width="400" height="400"/></clipPath></defs>
  <rect width="400" height="400" fill="url(#g)"/>
  <g clip-path="url(#cp)">
    ${floatCircles([[80, 80, 46, 0.10, 5, 26], [320, 110, 60, 0.10, 6, -30], [90, 320, 70, 0.10, 7, 24], [330, 320, 50, 0.10, 5.5, -22]])}
    <g><circle cx="200" cy="200" r="105" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 16" opacity="0.45"/><animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="14s" repeatCount="indefinite"/></g>
    <circle cx="200" cy="200" r="72" fill="#fff" opacity="0.85"><animate attributeName="r" values="72;82;72" dur="3s" repeatCount="indefinite"/></circle>
    <circle cx="200" cy="200" r="46" fill="${c2}" opacity="0.5"><animate attributeName="r" values="46;50;46" dur="3s" repeatCount="indefinite"/></circle>
    ${sweep(400, 400, 5)}
    ${sparkles([[120, 150, 3, 2.4], [300, 250, 3, 3], [200, 90, 2.5, 2], [260, 330, 2.5, 2.8]])}
  </g>
</svg>`;
}

/* ---------- Banner（1200x360） ---------- */
function banner(i) {
  const [c1, c2] = PALETTES[(i * 5 + 9) % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 360" width="1200" height="360">
  <defs>${grad('bg', c1, c2, 10)}<clipPath id="bc"><rect width="1200" height="360"/></clipPath></defs>
  <rect width="1200" height="360" fill="url(#bg)"/>
  <g clip-path="url(#bc)">
    ${floatCircles([[150, 90, 70, 0.10, 7, 30], [420, 240, 100, 0.08, 9, -36], [700, 120, 60, 0.10, 6, 26], [980, 260, 120, 0.08, 10, -30], [1120, 80, 50, 0.12, 5, 20]])}
    <g><circle cx="950" cy="180" r="150" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 18" opacity="0.3"/><animateTransform attributeName="transform" type="rotate" from="0 950 180" to="360 950 180" dur="20s" repeatCount="indefinite"/></g>
    ${sweep(1200, 360, 6)}
    ${sparkles([[200, 80, 3, 2.2], [520, 300, 3, 2.8], [820, 60, 3, 2], [1080, 200, 3, 3.2]])}
  </g>
</svg>`;
}

/* ---------- 分类图标（400x400，白色图标 + 动画） ---------- */
function catIcon(idx, c) {
  const icons = [
    `<rect x="165" y="120" width="70" height="150" rx="12" fill="#fff"/><rect x="178" y="142" width="44" height="98" rx="4" fill="${c}" opacity="0.3"/><circle cx="200" cy="256" r="6" fill="${c}" opacity="0.4"/>`,
    `<rect x="130" y="140" width="140" height="95" rx="8" fill="#fff"/><rect x="180" y="235" width="40" height="14" fill="#fff"/><rect x="150" y="249" width="100" height="12" rx="6" fill="#fff"/>`,
    `<path d="M140 212 a60 60 0 0 1 120 0" stroke="#fff" stroke-width="14" fill="none"/><rect x="126" y="206" width="26" height="52" rx="12" fill="#fff"/><rect x="248" y="206" width="26" height="52" rx="12" fill="#fff"/>`,
    `<rect x="155" y="115" width="90" height="170" rx="10" fill="#fff"/><line x1="155" y1="180" x2="245" y2="180" stroke="${c}" stroke-width="4" opacity="0.4"/><rect x="226" y="135" width="8" height="30" rx="4" fill="${c}" opacity="0.5"/>`,
    `<path d="M170 130 L150 150 L168 168 L168 270 L232 270 L232 168 L250 150 L230 130 L212 142 Q200 152 188 142 Z" fill="#fff"/>`,
    `<circle cx="200" cy="212" r="62" fill="#fff"/><path d="M200 150 q6 -22 26 -24" stroke="#fff" stroke-width="8" fill="none"/><ellipse cx="224" cy="132" rx="14" ry="8" fill="#fff" transform="rotate(-30 224 132)"/>`,
    `<rect x="182" y="200" width="36" height="80" rx="6" fill="#fff"/><rect x="186" y="150" width="28" height="52" fill="#fff"/><path d="M186 150 L214 138 L214 150 Z" fill="#fff"/>`,
    `<circle cx="200" cy="200" r="66" fill="#fff"/><path d="M134 200 h132 M200 134 v132 M158 158 q84 84 84 84 M242 158 q-84 84 -84 84" stroke="${c}" stroke-width="4" fill="none" opacity="0.4"/>`,
  ];
  return icons[idx % icons.length];
}
function category(i) {
  const [c1, c2] = PALETTES[(i * 3 + 1) % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>${grad('cg', c1, c2, 7)}<clipPath id="cc"><circle cx="200" cy="200" r="150"/></clipPath></defs>
  <circle cx="200" cy="200" r="150" fill="url(#cg)"><animate attributeName="r" values="150;156;150" dur="4s" repeatCount="indefinite"/></circle>
  <g clip-path="url(#cc)">
    ${sweep(400, 400, 4.5)}
    <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="3s" repeatCount="indefinite"/>${catIcon(i, c2)}</g>
  </g>
</svg>`;
}

/* ---------- 头像（400x400，人形 + 渐变流动） ---------- */
function avatar(i) {
  const [c1, c2] = PALETTES[(i * 4 + 3) % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>${grad('ag', c1, c2, 9)}<clipPath id="ac"><rect width="400" height="400"/></clipPath></defs>
  <rect width="400" height="400" fill="url(#ag)"/>
  <g clip-path="url(#ac)">
    ${sweep(400, 400, 6)}
    <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="4s" repeatCount="indefinite"/>
      <circle cx="200" cy="165" r="70" fill="#fff" opacity="0.92"/>
      <path d="M80 360 Q200 250 320 360 Z" fill="#fff" opacity="0.92"/>
    </g>
    ${sparkles([[90, 90, 3, 2.5], [320, 120, 3, 3]])}
  </g>
</svg>`;
}

/* ---------- Logo（120x120，渐变流动 + 优字） ---------- */
function logo() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>${grad('lg', '#ff6a00', '#ee0979', 6)}</defs>
  <rect width="120" height="120" rx="24" fill="url(#lg)"/>
  <g transform="rotate(25 60 60)"><rect x="-120" y="-120" width="34" height="360" fill="#fff" opacity="0.18"><animate attributeName="x" values="-120;160" dur="4s" repeatCount="indefinite"/></rect></g>
  <text x="60" y="82" font-size="64" fill="#fff" text-anchor="middle" font-family="Microsoft YaHei,sans-serif" font-weight="bold">优</text>
</svg>`;
}

/* ---------- 生成全部 ---------- */
for (let i = 1; i <= 21; i++) save(`products/p${i}.svg`, product(i - 1));
for (let i = 1; i <= 3; i++) save(`banner/b${i}.svg`, banner(i - 1));
for (let i = 1; i <= 8; i++) save(`category/c${i}.svg`, category(i - 1));
['admin', 'bzh', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8'].forEach((n, i) => save(`avatar/${n}.svg`, avatar(i)));
save('logo.svg', logo());
console.log('动图生成完成：21 商品 + 3 banner + 8 分类 + 8 头像 + 1 logo');
