import fs from 'node:fs';
const dir='design-demos/welcome/';
const css=`
#landing[hidden],body.landing>header,body.landing>main,body.landing>footer{display:none}
#landing{height:100vh;height:100dvh;position:relative;display:grid;align-items:end;isolation:isolate;color:#fff;background:#151816;overflow:auto}
#landing>img,#landing:before{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
#landing:before{content:'';z-index:-1;background:linear-gradient(0deg,rgba(13,16,15,.94),rgba(13,16,15,.67) 24%,transparent 55%)}
.identity{width:min(78%,1380px);margin:0 auto;padding:32px 0 clamp(40px,11vh,144px)}
.identity img,.logo img{border-radius:50%;object-fit:cover;display:block}.identity img{width:clamp(68px,6.6vw,108px);height:auto;aspect-ratio:1;border:2px solid #fff9}
.identity h1{font:400 clamp(44px,5vw,84px)/1.12 Georgia,serif;letter-spacing:-.025em;margin:16px 0 24px;color:white}
.identity a{display:inline-flex;align-items:center;gap:24px;color:white;border-bottom:1px solid #fffc;min-height:44px;font-size:16px;letter-spacing:.15em}.identity a:hover{color:var(--atlas-veil)}.identity a:focus-visible{outline-color:white}.identity svg{width:24px}.logo img{width:38px;height:38px}.logo{gap:10px}
body.landing #landing,.identity,body:not(.landing)>main{animation:appear .65s ease-out both}.identity{animation-duration:.95s}
@keyframes appear{from{opacity:0}to{opacity:1}}
@media(max-width:720px){.identity{width:86%;padding-bottom:10vh}.logo img{width:30px;height:30px}.logo{gap:6px}.identity h1{font-size:clamp(40px,12vw,60px)}}
@media(max-height:500px){.identity{padding-block:14px}.identity h1{font-size:38px;margin:6px 0}.identity img{width:56px}#landing:before{background:linear-gradient(0deg,#101310dc,transparent 90%)}}
@media(prefers-reduced-motion:reduce){body.landing #landing,.identity,body:not(.landing)>main{animation:none}}
body:not(.landing){display:flow-root;min-height:100vh;background:var(--atlas-paper)}
body:not(.landing){background-image:linear-gradient(to bottom,var(--atlas-wash),var(--atlas-veil) 43%,var(--atlas-paper));background-size:100% 100vh;background-size:100% 100svh;background-repeat:no-repeat;background-attachment:scroll}
header:before,body:has(.recent) header:before{content:none}
header,.welcome,.welcome button,.welcome+.band,.welcome+.band a:hover{color:var(--atlas-ink)}
header a:hover,nav a[aria-current],.welcome button:hover,.welcome+.band .label{color:var(--atlas-blue)}
header :focus-visible,.welcome :focus-visible{outline-color:var(--atlas-blue)}
header,.welcome+.band,.welcome+.band>*+*{border-color:rgb(8 62 120 / 22%)}
.welcome+.band,.band,.reader .band{background:transparent;border-inline:0}
.welcome+.band small{color:var(--rock)}.welcome+.band a:hover,.welcome button:hover{background:#f3f1de40}
`;
const page=fs.readFileSync('design-demos/atlas-paper/index.html','utf8')
.replace(/const specimens=[\s\S]*?(?=function home\(\))/,'').replace('mountAtlas();','')
.replace(/\.atlas\{margin-top:64px[\s\S]*?(?=@media\(prefers-reduced-motion:reduce\)\{a,button)/,'')
.replace('</head>',()=>`<style>${css}</style></head>`)
.replace(/<body><section id="opening"[\s\S]*?<header tabindex="-1"><a class="logo" href="#\/">[\s\S]*?<\/a>/,`<body class="landing"><section id="landing" aria-label="欢迎页"><img alt="夏至" fetchpriority="high"><div class="identity"><img alt="Keronshans 的头像" width="96" height="96"><h1>Keronshans</h1><a href="#/" id="enter">进入首页<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" aria-hidden="true"><path d="M2 12h19m-7-7 7 7-7 7"/></svg></a></div></section><header tabindex="-1"><a class="logo" href="#/welcome" aria-label="返回欢迎页"><img alt="" width="38" height="38">Keronshans</a>`)
.replace(/const opening=\$\('#opening'\);[\s\S]*?(?=function route\(\))/,()=>`const landing=$('#landing');$('.identity img').src=$('.logo img').src=avatar;
if(!location.hash)history.replaceState(null,'','#/welcome');
`)
.replace(/opening.hidden=path[\s\S]*?(?=scrollTo\(0,0\);if\(path===)/,()=>`const welcome=path==='/welcome';document.body.classList.toggle('landing',welcome);landing.hidden=!welcome;
if(welcome){document.title='Keronshans';if(!$('#landing>img').src)$('#landing>img').src=cover;main.replaceChildren();scrollTo(0,0);return}main.focus({preventScroll:true});`)
.replace(/#opening[^{}]*\{[^{}]*\}/g,'').replace(/@keyframes (landscape|reveal|signature)\{from\{[^}]*\}to\{[^}]*\}\}/g,'');
fs.writeFileSync(dir+'index.html',page);
