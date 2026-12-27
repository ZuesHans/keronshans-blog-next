import fs from 'node:fs';
import sharp from 'sharp';
const site=JSON.parse(fs.readFileSync('.content/site.json','utf8'));
const cover=(await sharp('public'+site.homepage.cover).webp({quality:93}).toBuffer()).toString('base64');
const avatar=fs.readFileSync('public'+site.author.avatar,'base64');
const styles=`
.intro{padding-block:32px;grid-template-columns:40% 60%}
.cover{display:block;width:100%;cursor:zoom-in;min-height:0}
.cover img{display:block;width:100%;height:auto;mask-image:linear-gradient(to right,transparent,#000 20%,#000 94%,transparent),linear-gradient(to bottom,transparent,#000 12%,#000 86%,transparent);mask-composite:intersect}
.profile{display:grid;grid-template-columns:minmax(0,1fr) 108px;align-items:center;gap:32px}
.profile img{width:100%;aspect-ratio:1;object-fit:cover;padding:4px;border:var(--line)}
dialog img{width:min(100%,200vh);max-height:80vh;object-fit:contain}
@media(max-width:720px){.intro{padding:32px 0 24px}.cover{margin-top:20px}.cover img{mask-image:linear-gradient(to bottom,transparent,#000 10%,#000 90%,transparent)}.profile{grid-template-columns:1fr 76px;gap:12px}.profile>div{display:contents}.profile .label,.profile h1{grid-column:1}.profile h1{margin:0}.profile img{grid-column:2;grid-row:1/3}.profile p{grid-column:1/-1}}
`;
const html=fs.readFileSync('design-demos/sand/index.html','utf8')
.replace('</head>',`<style>${styles}</style></head>`)
.replace(/let seed=38,[\s\S]*?(?=const link=p=>)/,()=>`const cover='data:image/webp;base64,${cover}',avatar='data:image/jpeg;base64,${avatar}';\n`)
.replace(/\$\{garden\(\)\}[\s\S]*?(?=<section class="band">)/,()=>'<button class="cover" aria-label="放大查看首页封面" aria-haspopup="dialog"><img src="${cover}" alt="夏至" width="2520" height="1080"></button></section>')
.replace(/ document\.querySelectorAll\('\[data-i\]'\)[\s\S]*?(?=function about\(\))/,()=>` $('.cover').onclick=()=>{dialog.querySelector('img').src=cover;dialog.showModal()};}
dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>$('.cover')?.focus({preventScroll:true});\n`)
.replace('静观庭园','首页封面').replace('</button></dialog>','</button><img alt="夏至封面原图"></dialog>')
.replace('<section class="lead"><div class="label">About','<section class="lead profile"><div><div class="label">About')
.replace('</p></section><div class="band"><div><span class="label">Author','</p></div><img src="${avatar}" alt="Keronshans 的头像" width="108"></section><div class="band"><div><span class="label">Author');
fs.writeFileSync('design-demos/sand-cover/index.html',html);
