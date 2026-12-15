/*
 * 文件名：embed_real.js
 * 姓名：bzh  学号：24002120107  时间：2026-01-08  大模型：Trae
 * 功能：将 AI 生成的真实产品图(base64)嵌入带扫光动效的 SVG，文件名不变
 */
const fs = require('fs');
const path = require('path');
const SRC = path.resolve(__dirname, 'genimg');
const OUT = path.resolve(__dirname, '../frontend/images/products');
let n = 0;
for (let i = 1; i <= 21; i++) {
  const jpg = path.join(SRC, `p${i}.jpg`);
  if (!fs.existsSync(jpg)) continue;
  const b64 = fs.readFileSync(jpg).toString('base64');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs><clipPath id="cp"><rect width="400" height="400"/></clipPath></defs>
  <image href="data:image/jpeg;base64,${b64}" x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid slice"/>
  <g clip-path="url(#cp)"><g transform="rotate(25 200 200)"><rect x="-400" y="-400" width="110" height="1200" fill="#ffffff" opacity="0.15"><animate attributeName="x" values="-400;520" dur="4.5s" repeatCount="indefinite"/></rect></g></g>
</svg>`;
  fs.writeFileSync(path.join(OUT, `p${i}.svg`), svg, 'utf8');
  console.log(`p${i}.svg <- 真实图 (${Math.round(b64.length / 1024)}KB)`);
  n++;
}
console.log(`共嵌入 ${n} 张真实产品图`);
