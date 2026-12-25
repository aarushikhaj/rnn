// Everything is built from many thin, uneven pencil strokes.
let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,j=a=>(R()-.5)*2*a;
const V='#3d2159',C='#a4532a';
let X;
const smooth=p=>{if(p.length<3){const[a,b]=p,n=Math.max(2,Math.hypot(b[0]-a[0],b[1]-a[1])/4|0);return Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);}
 const o=[],g=i=>p[Math.max(0,Math.min(p.length-1,i))];for(let i=0;i<p.length-1;i++)for(let t=0;t<1;t+=.1){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];o.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));}o.push(p.at(-1));return o;};
// one pencil stroke: slow drift, small shake, pressure that swells and lifts at the ends
function stroke(p,c,w=1.4,al=.9,drift=1){const f1=R()*9,f2=R()*9,k1=.018+R()*.02,k2=.07+R()*.06;let L=0,tot=0;for(let i=1;i<p.length;i++)tot+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
 const q=p.map((a,i)=>{if(i)L+=Math.hypot(a[0]-p[i-1][0],a[1]-p[i-1][1]);return[a[0]+drift*(Math.sin(L*k1+f1)*.9+Math.sin(L*k2+f2)*.32)+j(.13),a[1]+drift*(Math.cos(L*k1+f2)*.9+Math.cos(L*k2+f1)*.32)+j(.13),L];});
 X.strokeStyle=c;X.lineCap='round';for(let i=1;i<q.length;i++){const e=Math.min(1,.45+Math.min(q[i][2],tot-q[i][2])/9),pr=(.78+.3*Math.sin(q[i][2]*.045+f1)+.12*Math.sin(q[i][2]*.21+f2))*e;X.globalAlpha=Math.min(1,al*(.62+.4*pr));X.lineWidth=Math.max(.45,w*(.62+.45*pr));X.beginPath();X.moveTo(q[i-1][0],q[i-1][1]);X.lineTo(q[i][0],q[i][1]);X.stroke();}X.globalAlpha=1;}
const line=(p,c=V,w=1.5,n=2,sp=.7,d=1)=>{const s=smooth(p);for(let i=0;i<n;i++)stroke(s.map(a=>[a[0]+(i?j(sp)*.5:0)+(i?sp*.5:0),a[1]+(i?sp*.4:0)]),c,i?w*.72:w,i?.62:.92,d);};
// four separate sides that overshoot at the corners, gone over a second time
function box(x,y,w,h,c=V,wt=1.6){const o=()=>1+R()*3.5,t=()=>j(1.6);for(let k=0;k<2;k++){const W=k?wt*.65:wt,A=k?.55:.92,e=k?1.6:0,s=(a,b)=>stroke(smooth([a,b]),c,W,A,.95);
 s([x-o(),y+t()+e],[x+w+o(),y+t()+e]);s([x+w+t()-e,y-o()],[x+w+t()-e,y+h+o()]);s([x+w+o(),y+h+t()-e],[x-o(),y+h+t()-e]);s([x+t()+e,y+h+o()],[x+t()+e,y-o()]);}}
function zig(x,y,s){const n=7,g=s/n;for(const [a,b,dx,dy,nx,ny] of [[x,y,1,0,0,1],[x+s,y,0,1,-1,0],[x+s,y+s,-1,0,0,-1],[x,y+s,0,-1,1,0]]){const p=[];for(let i=0;i<=n;i++){p.push([a+dx*g*i+j(.4),b+dy*g*i+j(.4)]);if(i<n)p.push([a+dx*g*(i+.5)+nx*3.2+j(.5),b+dy*g*(i+.5)+ny*3.2+j(.5)]);}stroke(p.flatMap((q,i)=>i?[[(q[0]+p[i-1][0])/2,(q[1]+p[i-1][1])/2],q]:[q]),V,1.25,.95,.3);}}
// a fat letter stroke, coloured in by going back and forth along it
function fat(sk,w,c,o={}){const p=smooth(sk),N=p.map((a,i)=>{const b=p[Math.min(p.length-1,i+1)],z=p[Math.max(0,i-1)],dx=b[0]-z[0],dy=b[1]-z[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l];});
 const off=(d,a=0,b=p.length)=>p.slice(a,b).map((q,i)=>[q[0]+N[i+a][0]*d,q[1]+N[i+a][1]*d]);
 X.save();X.globalAlpha=.9;X.fillStyle=c;const a=off(w/2-.6),b=off(-w/2+.6).reverse();X.beginPath();[...a,...b].forEach((q,i)=>X[i?'lineTo':'moveTo'](q[0]+j(.25),q[1]+j(.25)));X.fill();X.restore();
 const n=Math.round(w/(o.gap||1.05));for(let r=0;r<2;r++)for(let i=0;i<=n;i++){if(R()<.07)continue;const d=-w/2+w*i/n+j(.5),m=p.length;let s=R()<.6?0:(R()*m*.35|0),e=R()<.6?m:m-(R()*m*.35|0);if(e-s<3)continue;const q=off(d,s,e);
  const f=q[0],g=q[1],l=Math.hypot(g[0]-f[0],g[1]-f[1])||1,k=R()*1.6;if(!s)q.unshift([f[0]-(g[0]-f[0])/l*k,f[1]-(g[1]-f[1])/l*k]);stroke(q,c,.9+R()*1.1,.35+R()*.5,.42);}
 stroke(off(w/2),c,1.3,.85,.45);stroke(off(-w/2),c,1.3,.85,.45);}
const G={R:[.74,[[.12,0],[.1,1]],[[.1,.1],[.42,.08],[.66,.17],[.66,.38],[.42,.52],[.12,.54]],[[.34,.54],[.72,1]]],N:[.8,[[.11,1],[.1,0]],[[.13,.04],[.68,.96]],[[.71,1],[.7,0]]],T:[.7,[[0,.1],[.7,.08]],[[.36,.1],[.34,1]]],O:[.76,[[.4,.08],[.14,.2],[.1,.55],[.2,.86],[.4,.93],[.62,.82],[.68,.5],[.6,.18],[.38,.08]]],D:[.76,[[.12,0],[.12,1]],[[.1,.1],[.42,.12],[.64,.32],[.64,.68],[.42,.88],[.1,.91]]],A:[.78,[[.38,0],[.09,1]],[[.4,0],[.7,1]],[[.2,.68],[.6,.67]]],Y:[.74,[[.06,0],[.37,.52]],[[.69,0],[.36,.52]],[[.37,.45],[.36,1]]],E:[.6,[[.12,0],[.12,1]],[[.1,.1],[.58,.08]],[[.1,.5],[.5,.49]],[[.1,.91],[.6,.9]]],S:[.64,[[.6,.14],[.38,.07],[.14,.16],[.14,.37],[.36,.49],[.56,.62],[.54,.84],[.3,.94],[.04,.84]]]};
function word(t,x,y,h,w,c,o={}){for(const ch of t){const[a,...ss]=G[ch],dy=j(h*.025),r=j(.025),z=h*(1+j(.03));for(const s of ss)fat(s.map(([u,v])=>{const px=u*z*(o.wide||1),py=v*z;return[x+px-py*r,y+dy+py+px*r];}),w*(1+j(.06)),c,o);x+=a*z*(o.wide||1)+w*(o.track??.34);}return x;}
const hatch=(pts,c,n,dx,dy,w=1.1,al=.6)=>{const[a,b]=pts;for(let i=0;i<n;i++){const t=(i+R()*.6)/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,k=.75+R()*.45;stroke(smooth([[x,y],[x+dx*k,y+dy*k]]),c,w,al,.4);}};
function roo(x,y,s){X.save();X.translate(x,y);X.scale(s,s);const l=(p,c,w=1.6,n=2)=>line(p,c,w,n,.8,.55);
 // ears, one flopped a little
 l([[41,45],[29,34],[22,17],[25,3],[36,9],[46,22],[51,39]]);l([[62,39],[66,22],[78,9],[92,8],[93,20],[85,34],[73,46]]);
 hatch([[27,9],[40,38]],C,13,7,4,1.5,.75);hatch([[89,13],[69,40]],C,13,-6,2,1.5,.75);
 // head
 l([[50,38],[39,43],[33,55],[35,67],[43,78],[48,89],[57,93],[66,88],[71,77],[79,66],[80,53],[73,43],[61,38],[49,38]]);
 for(const [a,b] of [[43,42],[48,40],[53,39],[58,39],[63,40],[68,42]])stroke(smooth([[a,b],[a+j(2),b+6+R()*3]]),V,1,.6,.4);
 hatch([[71,58],[66,82]],V,12,7,-5,.9,.38);
 l([[41,62],[44,65],[48,65],[50,62]],V,1.7);l([[64,62],[67,65],[71,64],[73,61]],V,1.7);
 l([[40,60],[38.500,58]],V,1.1,1);l([[74,59],[76,57.500]],V,1.1,1);
 for(let i=0;i<9;i++)line([[52+i*.3,78+i*.75],[62-i*.35,78+i*.75]],V,1.3,1,.2,.3);
 l([[57,84],[57,87],[53,89],[50,87]],V,1.1,1);l([[57,87],[61,89],[64,87]],V,1.1,1);
 hatch([[37,69],[43,72]],C,5,3,-4,1.2,.75);hatch([[69,72],[75,68]],C,5,3,-4,1.2,.75);
 // newspaper with its fold and paws; clear the paper first
 X.save();X.globalCompositeOperation='destination-out';X.beginPath();[[7,97],[30,92],[57,99],[84,91],[107,96],[109,131],[84,128],[57,134],[30,129],[6,132]].forEach((q,i)=>X[i?'lineTo':'moveTo'](...q));X.fill();X.restore();
 l([[7,97],[30,92],[57,99],[84,91],[107,96]]);l([[7,97],[6,132]]);l([[107,96],[109,131]]);l([[6,132],[30,128],[57,135],[84,128],[109,131]]);l([[57,99],[57,134]],V,1.2);l([[4,99],[3,135],[30,131],[57,138],[86,131],[112,134]],V,.9,1);
 for(let i=0;i<5;i++){l([[14,105+i*5],[22,103.500+i*5],[31,103+i*5],[41,105+i*5],[i==4?38:50,107+i*5]],V,.9,1);if(i<2)l([[64,107+i*5],[76,103+i*5],[88,101.500+i*5],[100,103.500+i*5]],V,.9,1);}
 line([[66,115],[84,111],[101,113]],C,1.2,1);line([[101,113],[101,126]],C,1.2,1);line([[66,115],[66,128]],C,1.2,1);line([[66,128],[84,124],[101,126]],C,1.2,1);hatch([[67,125],[96,122]],C,17,5,-10,1.2,.7);
 for(const u of [18,86]){X.save();X.globalCompositeOperation='destination-out';X.beginPath();X.ellipse(u+5,97,7,5.500,0,0,7);X.fill();X.restore();l([[u-1,99],[u,93],[u+5,91],[u+11,93],[u+12,98],[u+9,101],[u+4,102],[u-1,99]],V,1.4);l([[u+4,97],[u+4,101]],V,1,1);l([[u+8,97],[u+8,101]],V,1,1);}
 X.restore();}
function cup(x,y){line([[x,y],[x+2,y+18],[x+10,y+31],[x+22,y+35],[x+34,y+31],[x+42,y+18],[x+44,y]],C,1.7);line([[x,y],[x+12,y+3],[x+32,y+3],[x+44,y],[x+32,y-3],[x+12,y-3],[x,y]],C,1.3);hatch([[x+6,y+6],[x+36,y+6]],C,17,-1,20,1.3,.6);line([[x+44,y+6],[x+55,y+5],[x+56,y+17],[x+40,y+21]],C,1.7);line([[x-9,y+38],[x+22,y+41],[x+54,y+37]],C,1.5);for(const u of [11,22,33])line([[x+u,y-9],[x+u-3,y-14],[x+u+2,y-18],[x+u-1,y-24]],V,1.3,1);}
Object.assign(G,{H:[.76,[[.12,0],[.11,1]],[[.64,0],[.65,1]],[[.12,.51],[.64,.49]]],L:[.58,[[.12,0],[.12,1]],[[.1,.91],[.56,.9]]],F:[.58,[[.12,0],[.12,1]],[[.1,.1],[.56,.08]],[[.1,.52],[.48,.5]]],"'":[.2,[[.12,-.02],[.08,.26]]],'!':[.26,[[.14,0],[.12,.62]],[[.12,.86],[.12,1.02]]],' ':[.22]});
const wide=(t,h,w,o={})=>[...t].reduce((s,c)=>s+G[c][0]*h*(o.wide||1)+w*(o.track??.34),0)-w*(o.track??.34);
// lower case, same pencil
Object.assign(G,{t:[.5,[[.24,.1],[.23,.78],[.31,.93],[.46,.9]],[[.04,.42],[.45,.4]]],h:[.64,[[.12,0],[.12,1]],[[.13,.64],[.25,.47],[.41,.45],[.51,.6],[.52,1]]],a:[.65,[[.5,.5],[.34,.42],[.17,.5],[.11,.68],[.17,.86],[.33,.94],[.5,.84]],[[.53,.38],[.54,1]]],s:[.52,[[.45,.49],[.3,.41],[.14,.47],[.15,.6],[.3,.68],[.44,.77],[.4,.91],[.23,.96],[.06,.89]]],l:[.26,[[.13,0],[.13,1]]],f:[.47,[[.45,.09],[.31,.04],[.21,.17],[.2,1]],[[.02,.44],[.42,.42]]],o:[.63,[[.31,.42],[.15,.5],[.1,.68],[.16,.87],[.31,.94],[.47,.86],[.53,.68],[.46,.5],[.3,.42]]],r:[.47,[[.12,.4],[.12,1]],[[.13,.64],[.24,.48],[.42,.45]]],d:[.65,[[.5,.5],[.34,.42],[.17,.5],[.11,.68],[.17,.86],[.33,.94],[.5,.84]],[[.53,0],[.54,1]]],y:[.6,[[.08,.4],[.31,.92]],[[.54,.4],[.33,.96],[.21,1.25],[.05,1.3]]]});
