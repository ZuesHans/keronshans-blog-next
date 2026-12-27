import fs from 'node:fs';
const dir='design-demos/atlas-paper/';
const site=JSON.parse(fs.readFileSync('.content/site.json','utf8'));
const original=fs.readFileSync('public'+site.homepage.cover,'base64');
const page=fs.readFileSync('design-demos/summer/index.html','utf8')
.replace('function home(){',()=>fs.readFileSync(dir+'plates.js','utf8')+'\nfunction home(){')
.replace("$('.original').onclick", "mountAtlas();$('.original').onclick")
.replace(/const cover='data:image\/webp;base64,[^']+'/,()=>`const cover='data:image/png;base64,${original}'`)
.replace('</head>',()=>`<meta name="theme-color" content="#082b55"><style>${fs.readFileSync(dir+'paper.css','utf8')}</style></head>`)
.replace('fill="#4a5548"','fill="#f3f1de"').replace('fill="#8a9a7b"','fill="#a5d2e1"');
fs.writeFileSync(dir+'index.html',page);
