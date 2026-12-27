import fs from 'node:fs';
import sharp from 'sharp';
const dir='design-demos/atlas/';
const site=JSON.parse(fs.readFileSync('.content/site.json','utf8'));
const {data,info}=await sharp('public'+site.homepage.cover).removeAlpha().greyscale().normalise().raw().toBuffer({resolveWithObject:true});
const colors=[[8,43,85],[8,62,120],[36,100,153],[92,157,191],[165,210,225],[214,233,232],[243,241,222]];
const rgb=Buffer.alloc(data.length*3);
for(let i=0;i<data.length;i++){
 const t=(data[i]/255)**1.17*6, k=Math.min(5,Math.floor(t));
 for(let j=0;j<3;j++)rgb[3*i+j]=Math.round(colors[k][j]+(colors[k+1][j]-colors[k][j])*(t-k));
}
const cyan=await sharp(rgb,{raw:{width:info.width,height:info.height,channels:3}}).webp({quality:93}).toBuffer();
const html=fs.readFileSync('design-demos/summer/index.html','utf8')
.replace('</head>',()=>`<meta name="theme-color" content="#082b55"><style>${fs.readFileSync(dir+'atlas.css','utf8')}</style></head>`)
.replace("opening.querySelector('img').src=cover",()=>`opening.querySelector('img').src='data:image/webp;base64,${cyan.toString('base64')}'`)
.replace('alt="夏至"','alt="夏至 · 蓝晒"').replace('fill="#4a5548"','fill="#f3f1de"').replace('fill="#8a9a7b"','fill="#a5d2e1"');
fs.writeFileSync(dir+'index.html',html);
