import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import matter from 'gray-matter';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import Markdown from 'react-markdown';
import math from 'remark-math';
import gfm from 'remark-gfm';
import katex from 'rehype-katex';
const read=p=>fs.readFileSync(p,'utf8'), dir='design-demos/sand/', root='.content/', site=JSON.parse(read(root+'site.json')), registry=JSON.parse(read(root+'content-registry.json')).entries;
const url=p=>'data:'+(p.endsWith('png')?'image/png':'font/woff2')+';base64,'+fs.readFileSync(p,'base64');
function normalizeMath(){return function visit(node){
 if(node.type==='element'&&node.tagName==='code'&&node.properties.className?.includes('language-math')){
  for(const text of node.children)if(text.type==='text')text.value=text.value.replaceAll('&#95;','_').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('$$','\\quad ');
 }else node.children?.forEach(visit);
}}
const posts=fs.readdirSync(root+'posts').flatMap(n=>{
 const {data:p,content}=matter.read(root+'posts/'+n), entry=registry.find(r=>r.id===p.id&&r.state==='active');if(!entry||p.status!=='ready')return [];
 const html=renderToStaticMarkup(React.createElement(Markdown,{remarkPlugins:[gfm,math],rehypePlugins:[normalizeMath,[katex,{strict:false}]],components:{img:({src,alt})=>React.createElement('img',{src:/^\/assets\/[\w/-]+\.png$/.test(src)?url(root+src):src,alt,loading:'lazy'})}},content));
 if(html.includes('katex-error'))console.warn('公式异常',n);
 const count=(content.match(/[\u4e00-\u9fff]/g)||[]).length+content.replace(/[\u4e00-\u9fff]/g,' ').trim().split(/\s+/).length;
 return [{title:p.title,date:p.date,id:p.slug||p.id,aliases:[entry.canonicalPath,...entry.aliases,'/posts/'+p.id],cat:p.category,tags:p.tags||[],desc:p.description||'',mins:Math.max(1,Math.ceil(count/450)),html:gzipSync(html).toString('base64')}];
}).sort((a,b)=>b.date.localeCompare(a.date));
const css=read('node_modules/katex/dist/katex.min.css').replace(/src:url\(fonts\/([^)]+\.woff2)\)[^}]+/g,(_,name)=>`src:url(${url('node_modules/katex/dist/fonts/'+name)}) format('woff2')`);
const page=read(dir+'page.tpl').replace('/*MATH*/',()=>css).replace('/*CONTENT*/',()=>JSON.stringify({site,posts}).replaceAll('<','\\u003c')).replace('</body>',()=>`<!-- KaTeX license: ${read('node_modules/katex/LICENSE')} --></body>`);
fs.writeFileSync(dir+'index.html',page);console.log(posts.length,new Set(posts.map(p=>p.id)).size,page.length);
