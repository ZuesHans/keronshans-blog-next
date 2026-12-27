import fs from 'node:fs';
const dir='design-demos/summer/';
const css=`
body{padding:0}header:focus{outline:none}header,main,footer{width:min(1120px,88%);max-width:none}
body:has(.reader) :is(header,main,footer),body:has(.profile) :is(header,main,footer){max-width:880px}
#opening{position:relative;isolation:isolate;width:100%;height:100vh;height:100dvh;overflow:hidden;background:var(--sand)}
#opening[hidden]{display:none}#opening button{position:absolute;inset:0;width:100%;height:100%;display:grid;place-items:center;min-height:0;cursor:s-resize}
#opening button:focus-visible{outline:2px solid #fff;outline-offset:-8px}#opening img,#opening button:after{position:absolute;inset:0;display:block;width:100%;height:100%}
#opening img{object-fit:cover;object-position:50% 50%;animation:landscape 2.8s cubic-bezier(.16,.68,.26,1) both}
#opening button:after{content:'';background:radial-gradient(ellipse at center,rgba(23,39,32,.32),transparent 64%),linear-gradient(180deg,#27392b0a,#1e342818 45%,#15251c3d);animation:reveal 1.6s ease both}
#opening h1{position:relative;z-index:1;margin:0;color:#fffcf1;font:400 clamp(50px,7vw,128px)/1.16 Georgia,'Times New Roman',serif;letter-spacing:.085em;text-indent:.085em;text-shadow:0 2px 28px #14271ead,0 1px 5px #14271e55;animation:signature 1.65s .28s cubic-bezier(.24,.68,.28,1) both}
@keyframes landscape{from{opacity:0;transform:scale(1.075)}to{opacity:1;transform:scale(1)}}@keyframes reveal{from{opacity:0}to{opacity:1}}@keyframes signature{from{opacity:0;transform:translateY(15px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
.welcome{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:30px 0;color:var(--rock);font-size:16px;letter-spacing:.08em}.welcome button{font-size:14px;gap:8px;flex-shrink:0}.welcome svg{width:17px}
.recent{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(32px,5vw,80px)}.recent .row{min-width:0;gap:14px;min-height:108px}.recent time{white-space:nowrap}.recent h3{line-height:1.55}.recent .row p{margin-top:7px}.line{margin:48px 0 12px}.band{padding-block:30px}.band>*{padding-inline:32px}.band>:first-child{padding-left:0}.band>:last-child{padding-right:0}.band strong{font-size:22px}.band small{font-size:15px}.prose{max-width:38em}.reader .prose{max-width:36em}.reader .band strong{font-size:17px}
@media(max-width:960px){.recent .row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-content:center}.recent .row div{grid-column:1/-1}.recent .row svg{display:none}.recent .row:before{top:calc(50% - 23px)}.band>*{padding-inline:15px}}
@media(max-width:720px){header,main,footer{width:calc(100% - 40px)}#opening h1{font-size:13.6vw;letter-spacing:.04em}#opening img{object-position:50% center}.recent{grid-template-columns:1fr}.recent .row{display:flex;min-height:92px;gap:12px}.welcome{font-size:14px;padding:16px 0;letter-spacing:0}.welcome button{font-size:13px}.band{padding-block:20px}.band>*{padding-inline:9px}.band strong,.reader .band strong{font-size:16px}.band small{font-size:13px}.line{margin:32px 0 8px}}
@media(max-width:380px){.band>*{padding-inline:6px}.band strong,.reader .band strong{font-size:14px}.band small{font-size:12px}.welcome{font-size:13px}.welcome svg{display:none}}
@media(prefers-reduced-motion:reduce){#opening img,#opening h1,#opening button:after{animation:none}}
`;
const html=fs.readFileSync('design-demos/sand-cover/index.html','utf8')
.replace('</head>',()=>`<style>${css}</style></head>`)
.replace('<body><header>',`<body><section id="opening" hidden><button aria-label="向下浏览博客"><img alt="夏至" fetchpriority="high"><h1>Keronshans</h1></button></section><header tabindex="-1">`)
.replace(/<section class="intro">[\s\S]*?(?=<section class="band">)/,()=>`<div class="welcome"><p>\${esc(site.homepage.heroDescription)}</p><button class="original" aria-haspopup="dialog">查看原图 \${icon('M4 10V4H10 M14 4H20V10 M20 14V20H14 M10 20H4V14')}</button></div>`)
.replace('${rows(posts.slice(0,site.homepage.recentLimit))}',()=>'<div class="recent">${rows(posts.slice(0,site.homepage.recentLimit))}</div>')
.replaceAll("$('.cover')","$('.original')")
.replace('function route(){',()=>`const opening=$('#opening');
opening.querySelector('button').onclick=()=>{const h=$('header');h.focus({preventScroll:true});h.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
for(const a of document.querySelectorAll('header a[href="#/"]'))a.onclick=e=>{if(!opening.hidden){e.preventDefault();scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}};
function route(){`)
.replace('main.focus({preventScroll:true});scrollTo(0,0);',()=>`opening.hidden=path!=='/';if(!opening.hidden){if(!opening.querySelector('img').src)opening.querySelector('img').src=cover;}else main.focus({preventScroll:true});scrollTo(0,0);`);
fs.writeFileSync(dir+'index.html',html);
