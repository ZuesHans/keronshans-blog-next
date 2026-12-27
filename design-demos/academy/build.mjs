import fs from 'node:fs';
const dir='design-demos/academy/',read=p=>fs.readFileSync(p,'utf8'),temp=process.env.TEMP;
const css=read(dir+'skin.css').replace('EBFONT',fs.readFileSync(temp+'/kero-eb.woff2','base64'));
const seal='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#2d4a3e" stroke="#ab895d" stroke-width="2"/><circle cx="24" cy="24" r="18.5" fill="none" stroke="#b08f60" stroke-width=".8"/><text x="24" y="32" font-size="25" fill="#e4c28a" text-anchor="middle">K</text></svg>';
const html=read('design-demos/sand/index.html').replace('</head>',()=>`<style>${css}</style></head>`).replace(/(<a class="logo" href="#\/">)<svg.*?<\/svg>/,'$1'+seal).replace(/function stone\([\s\S]*?(?=const link=p=>)/,()=>read(dir+'study.tpl')).replace("['环纹','平行纹','曲纹']","['月夜','听雨','星光']").replace(/\['M2 12a10.*?\]\[i\]/,"['M15 3a9 9 0 1 0 6 13A10 10 0 0 1 15 3Z','M7 4L2 15M14 4L7 20M21 4L14 20','M12 1L14 10L22 12L14 14L12 23L10 14L2 12L10 10Z'][i]").replace('静观庭园','静观书房').replace('</body>',()=>`<!-- ${read(temp+'/kero-eb-ofl.txt')} --></body>`);
fs.writeFileSync(dir+'index.html',html);
