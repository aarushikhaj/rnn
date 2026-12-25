// Draws every piece of pencil art in two marker colours; art.py turns them into recolourable layers. Run: node design/art.mjs && python3 design/art.py
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const D=new URL('./',import.meta.url).pathname,O='/tmp/rnn-art/';fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch(),dims={};
for(const pass of ['a','b']){
 const p=await b.newPage({viewport:{width:400,height:240},deviceScaleFactor:3});p.on('pageerror',e=>{console.log(e.message);process.exitCode=1;});
 await p.setContent('<style>*{margin:0}body{background:none}canvas{display:block}</style><canvas id=c></canvas>');
 for(const f of ['pencil','girl','friends','animals','parts','ptsfont']){let s=fs.readFileSync(D+f+'.js','utf8');
  if(f=='pencil')s=s.replace("V='#3d2159',C='#a4532a'",pass=='a'?"V='#ff0000',C='#00ff00'":"V='#000000',C='#000000'");
  if(f=='parts'&&pass=='a')s=s.replace("Y='#e3a92b',O='#dd7f22'","Y='#0000ff',O='#0000ff'");await p.addScriptTag({content:s});}
 const names=await p.evaluate(async()=>{const f=new FontFace('PTS',`url(${PTSF})`);await f.load();document.fonts.add(f);
  Object.assign(G,{M:[.94,[[.12,1],[.13,0]],[[.15,.05],[.46,.7]],[[.46,.7],[.78,.05]],[[.8,0],[.82,1]]],U:[.76,[[.12,0],[.11,.6],[.2,.86],[.38,.94],[.56,.86],[.65,.6],[.64,0]]],W:[1.08,[[.08,0],[.28,.95]],[[.28,.95],[.52,.25]],[[.52,.25],[.77,.95]],[[.77,.95],[.98,0]]],I:[.28,[[.14,0],[.13,1]]]});
  const put=(x,y,s,f)=>{X.save();X.translate(x,y);X.scale(s,s);f();X.restore();};
  const A={header:[390,140,()=>{put(322-304*.37,52-150*.37,.37,pSun);word('RNN',18,24,104,21,V,{wide:.88,track:.62});put(347-414*.44,129-420*.44,.44,()=>pBook(28));put(299-336*.46,133-449*.46,.46,pCup);}],
   stamp:[46,46,()=>zig(3,3,40)],cup:[84,84,()=>{X.translate(12,30);X.scale(1,1);cup(0,0);}],
   rule:[366,10,()=>line([[4,5],[120,6],[250,4],[362,5.500]],V,2.1,3,1.4)],
   squiggle:[366,12,()=>{const q=[];for(let x=4;x<362;x+=6.5)q.push([x,6+((x/6.5|0)%2?2.6:-2.6)+j(.7)]);line(q,C,1.3,1);}],
   refresh:[30,30,()=>{line([[24,11],[19,5],[11,5],[6,12],[8,20],[16,23],[23,19]],V,1.9);line([[25,3],[25,12],[17,11]],V,1.9);}],
   back:[30,30,()=>{line([[25,15],[5,15.500]],V,2);line([[13,7],[5,15.500],[13,23]],V,2);}],
   done:[188,188,()=>{const l=8,r=180;for(const [a,b] of [[[l,l],[r,l]],[[r,l],[r,r]],[[r,r],[l,r]],[[l,r],[l,l]]])for(let i=0;i<14;i++){const f=u=>[a[0]+(b[0]-a[0])*u+j(.8),a[1]+(b[1]-a[1])*u+j(.8)];stroke(smooth([f(i/14+.012),f(i/14+.05)]),C,1.6,.9,.2);}}]};
  for(let i=1;i<5;i++)A['tile'+i]=[188,188,()=>box(8,8,172,172)];
  for(const d of ['TODAY','YESTERDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'])A[d.toLowerCase()]=[270,46,()=>word(d,4,7,31,8.2,C,{gap:.85,track:.42,wide:.95})];
  window.A=A;return Object.keys(A);});
 for(const n of names){const [w,h]=await p.evaluate(n=>{const [w,h,f]=A[n],c=document.getElementById('c');c.width=w*3;c.height=h*3;c.style.width=w+'px';X=c.getContext('2d');X.scale(3,3);sd=11+n.length*97+n.charCodeAt(n.length-1);f();return[w,h];},n);
  fs.writeFileSync(`${O}${n}-${pass}.png`,Buffer.from((await p.evaluate(()=>document.getElementById('c').toDataURL())).split(',')[1],'base64'));}
}
await b.close();
