const flat=(q,c,a)=>{X.save();X.globalAlpha=a;X.fillStyle=c;path(q);X.fill();X.restore();};
const circ=(x,y,r,ry=r,n=12)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*6.283),y+ry*Math.sin(i/n*6.283)]);
const TONE=[0,.16,.34,.55];
const blob=(q,t)=>{clear(q);if(t)flat(q,C,TONE[t]);shape0(q);};
const shape0=(q,w=W)=>l([...q,q[0],q[1]],V,w);
const hairy=(q,c=V,a=1.4)=>{clear(q);flat(q,c,.55);shade(q,c,3.4,a,2.8,.9);l([...q,q[0],q[1]],c,3.4);};
function arm(p,w,t,cl){const c=smooth(p),n=c.map((a,i)=>{const b=c[Math.min(c.length-1,i+1)],z=c[Math.max(0,i-1)],d=Math.hypot(b[0]-z[0],b[1]-z[1])||1;return[-(b[1]-z[1])/d,(b[0]-z[0])/d];}),of=d=>c.map((a,i)=>[a[0]+n[i][0]*d,a[1]+n[i][1]*d]),a=of(w/2),b=of(-w/2),q=[...a,...b.slice().reverse()];
 clear(q,false);X.save();X.beginPath();q.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();X.clip();if(cl)wear(q,cl);else if(t){X.globalAlpha=TONE[t];X.fillStyle=C;X.fill();}X.restore();for(const k of [a,b]){stroke(k,V,W,.95,.7);stroke(k,V,2.4,.6,.8);}}
function wear(q,k){const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(k=='stripe')for(let y=y0+8;y<y1;y+=15)l([[x0-4,y],[(x0+x1)/2,y+3],[x1+4,y]],C,5,2);
 if(k=='purple'){X.globalAlpha=.4;X.fillStyle=V;X.fillRect(x0,y0,x1-x0,y1-y0);X.globalAlpha=1;for(let x=x0-40;x<x1+40;x+=6)l([[x,y0],[x+14,y1]],V,2.6,1);}
 if(k=='copper'){X.globalAlpha=.45;X.fillStyle=C;X.fillRect(x0,y0,x1-x0,y1-y0);X.globalAlpha=1;for(let x=x0-40;x<x1+40;x+=7)l([[x+12,y0],[x,y1]],C,2.8,1);}
 if(k=='flower'){let r=0;for(let y=y0+12;y<y1+8;y+=22,r++)for(let x=x0+(r%2?6:19);x<x1;x+=27)flower(x,y,1);}}
function torso(w,h,cl,t){const n=[[-12,18],[-12,48],[0,56],[12,48],[12,18]];
 const q=[[-w/2-4,h],[-w/2,82],[-w/2+15,60],[-16,49],[0,57],[16,49],[w/2-15,60],[w/2,82],[w/2+4,h]];clear(q);X.save();path(q);X.clip();wear(q,cl);X.restore();l(q);clear(n);if(t)flat(n,C,TONE[t]);l([[-12,30],[-13,46],[-17,50]],V,3.2);l([[12,30],[13,46],[17,50]],V,3.2);l([[-17,49],[0,58],[17,49]],V,3.4);}
function face(o){const [lx,ly]=o.look||[0,0],t=o.tone||0,f=[[-30,-14],[-30,8],[-23,28],[-10,41],[0,43],[10,41],[23,28],[30,8],[30,-14],[22,-38],[0,-45],[-22,-38]];
 for(const sd of [-1,1])blob(circ(sd*31,1,6,8,8),t);blob(f,t);
 if(o.beard){const b=[[-30,4],[-24,28],[-10,42],[0,44],[10,42],[24,28],[30,4],[23,13],[13,12],[0,10],[-13,12],[-23,13]];flat(b,V,.4);shade(b,V,3.4,1.4,2.2,.75);}
 for(const sd of [-1,1]){const x=sd*12+lx,y=-4+ly;if(o.happy)l([[x-5,y+2],[x,y-4],[x+5,y+2]],V,3.4,2);else{const g=(o.gaze||[0,0]).map(v=>v*.6);for(let k=0;k<3;k++)stroke(Array.from({length:14},(_,i)=>[x+g[0]+Math.cos(i*.8)*(2.7-i*.12),y+g[1]+Math.sin(i*.8)*(3.9-i*.17)]),V,2.5,1,.1);}
  l([[x-6,y-13],[x+sd,y-17],[x+6,y-13]],V,3.2,2);if(!o.beard)for(let i=0;i<3;i++)l([[sd*20+lx*.6+i*4-5,13+ly*.5],[sd*20+lx*.6+i*4-2,8+ly*.5]],C,2.4,1);
  if(o.specs)l(circ(x,y,10.500,10.500,14).concat([[x+10.5,y]]),V,3);}
 if(o.specs)l([[lx-2,-5+ly],[lx+2,-5+ly]],V,3,2);
 const s=lx<0?-1:1;l([[lx*1.3,1+ly],[lx*1.3+5*s,9+ly],[lx*1.3,11+ly]],V,2.8,1);
 const mx=lx*.65,my=ly*.4+1;if(o.mouth=='oh'){const m=circ(mx,my+24,6,8);clear(m);flat(m,V,.95);shape0(m,2.6);}else{const m=[[-11,16],[0,18.5],[11,16],[8,25],[0,29],[-8,25]].map(([a,b])=>[a+mx,b+my]);clear(m);flat(m,V,.9);const q=[[-9,17.500],[0,19.5],[9,17.500],[7.500,22],[0,24],[-7.500,22]].map(([a,b])=>[a+mx,b+my]);clear(q);shape0(m,2.3);}}
const HB={long:()=>hairy([[-28,-50],[-43,-20],[-46,20],[-56,52],[-46,86],[-30,90],[30,90],[46,86],[56,52],[46,20],[43,-20],[28,-50],[0,-59]]),bob:()=>hairy([[-26,-52],[-43,-26],[-47,14],[-44,40],[-20,42],[20,42],[44,40],[47,14],[43,-26],[26,-52],[0,-60]]),
 curly:()=>{for(let i=0;i<13;i++){const a=2.75+i*.316,x=Math.cos(a)*40,y=-14+Math.sin(a)*40;hairy(circ(x,y,17,17,9),V,a);}hairy(circ(0,-26,40,36));},bun:()=>hairy(circ(3,-69,18,16)),short:()=>{},beanie:()=>{}};
const HF={long:()=>{hairy([[6,-57],[-20,-54],[-40,-26],[-44,12],[-40,30],[-31,12],[-28,-14],[-10,-34],[6,-42]]);hairy([[6,-57],[26,-51],[41,-26],[44,12],[40,30],[31,12],[28,-14],[18,-32],[6,-42]]);},
 bob:()=>hairy([[-41,18],[-43,-26],[-24,-54],[0,-60],[24,-54],[43,-26],[41,18],[32,10],[30,-16],[14,-20],[0,-18],[-14,-20],[-30,-16],[-32,10]]),
 curly:()=>{for(const [x,y] of [[-31,-22],[-20,-36],[-5,-42],[11,-40],[25,-32],[33,-18]]){hairy(circ(x,y,10,9,8));}for(let i=0;i<16;i++){const a=2.7+i*.27,r=22+R()*26,x=Math.cos(a)*r,y=-24+Math.sin(a)*r*.8;if(y<-36)l([[x-4,y+2],[x-2,y-3],[x+3,y-3],[x+5,y+1]],'#f5ecd9',1.8,1);}},
 bun:()=>hairy([[-33,0],[-36,-30],[-20,-53],[0,-58],[20,-53],[36,-30],[33,0],[27,-24],[0,-37],[-27,-24]]),
 short:()=>hairy([[-33,-2],[-37,-32],[-31,-55],[-8,-67],[20,-65],[38,-48],[36,-20],[33,-2],[28,-25],[14,-34],[-10,-30],[-27,-24]],V,.6),
 beanie:()=>{hairy([[-34,4],[-35,-18],[-28,-20],[-29,-4]]);hairy([[34,4],[35,-18],[28,-20],[29,-4]]);const d=[[-36,-24],[-32,-52],[-12,-68],[12,-68],[32,-52],[36,-24]];clear(d);flat(d,C,.45);shade(d,C,4,1.5,2.8,.9);shape0(d);const c=[[-39,-34],[0,-41],[39,-34],[39,-19],[0,-26],[-39,-19]];clear(c,false);poly(c);for(let x=-32;x<36;x+=9)l([[x,-36-3*(1-Math.abs(x)/39)],[x,-22-4*(1-Math.abs(x)/39)]],C,2.6,1);}};
function person(x,y,s,o){X.save();X.translate(x,y);X.scale(s,s);const t=f=>{X.save();X.rotate(o.tilt||0);f();X.restore();};t(HB[o.hair]);torso(o.w||104,o.h||150,o.wear,o.tone);t(()=>{face(o);HF[o.hair]();if(o.hoop)for(const sd of [-1,1])l(circ(sd*33,15,5,6,10).concat([[sd*33+5,15]]),C,3,2);});X.restore();}
const hold=(x,y,sd,s,t)=>{for(let i=0;i<4;i++){const q=y+i*11.5*s,w=(i==3?16:21)*s;blob([[0,0],[w,-1],[w+4*s,4.5*s],[w,10*s],[0,10*s],[-3.5*s,4.5*s]].map(([a,b])=>[x+sd*(a-5*s),q+b]),t);}};
function point(x,y,a,s,t,fl=1){X.save();X.translate(x,y);X.rotate(a);X.scale(s,s*fl);blob([[-6,-10],[12,-12],[20,-8],[40,-7],[44,-3],[40,1],[22,3],[21,10],[8,13],[-6,10]],t);l([[10,4],[21,3]],V,2.8,1);l([[4,-3],[13,-2],[18,4]],V,2.6,1);X.restore();}
function wave(x,y,a,s,t){X.save();X.translate(x,y);X.rotate(a);X.scale(s,s);for(const [k,n] of [[-.42,26],[-.14,31],[.14,31],[.42,26]]){X.save();X.rotate(k);blob([[-4.5,-8],[-4.5,-n],[0,-n-5],[4.5,-n],[4.5,-8]],t);X.restore();}X.save();X.translate(9,-2);X.rotate(1.05);blob([[-4.5,0],[-4.5,-14],[0,-19],[4.5,-14],[4.5,0]],t);X.restore();const p=[[-11,8],[-13,-6],[-8,-14],[8,-14],[13,-6],[11,8]];clear(p);if(t)flat(p,C,TONE[t]);l([[-10,9],[-13,-6],[-11,-12]],V,3.2);l([[10,9],[13,1]],V,3.2);X.restore();}
const burst=(x,y,a,s=1)=>{for(const d of [-.5,0,.5])l([[x+Math.cos(a+d)*10*s,y+Math.sin(a+d)*10*s],[x+Math.cos(a+d)*25*s,y+Math.sin(a+d)*25*s]],C,4.6,3);};
function mug2(x,y,s){X.save();X.translate(x,y);X.scale(s,s);l([[14,-10],[28,-10],[28,8],[12,10]],V,3.6);const m=[[-16,-18],[-14,14],[0,19],[14,14],[16,-18]];clear(m);l(m);const e=circ(0,-18,16,5,14);clear(e);flat(e,C,.7);shape0(e,3.2);for(const u of [-7,5])l([[u,-30],[u-5,-39],[u+4,-48],[u-2,-57]],C,3.2,2);X.restore();}
function sheet(g,big){clear(g,false);poly(g,V,4.4);}
const cast={a:{hair:'long',tone:1,wear:'flower'},b:{hair:'curly',tone:3,wear:'stripe',hoop:1},c:{hair:'short',tone:2,wear:'purple',beard:1},d:{hair:'bun',tone:2,wear:'copper',specs:1},e:{hair:'beanie',tone:0,wear:'stripe'},f:{hair:'bob',tone:0,wear:'purple',specs:1}};
const P2=(k,o)=>({...cast[k],...o});
function say(x,y,w,h,dx,k){const q=circ(x,y,w,h,16);clear(q);shape0(q,3.6);const b=[[x+dx*.35-6,y+h*.85],[x+dx,y+h+17],[x+dx*.35+8,y+h*.8]];clear(b,false);l([b[0],b[1]],V,3.4);l([b[1],b[2]],V,3.4);
 if(k=='!')for(const e of [-7,7]){l([[x+e+1,y-h*.55],[x+e,y+h*.12]],C,6,3);l([[x+e,y+h*.45],[x+e,y+h*.5]],C,6.5,3);}
 else if(k=='ha'){for(const e of [-.45,.05,.5])l([[x+w*e,y-3],[x+w*e+2,y+3]],C,7,3);}
 else for(const e of [-.28,.28])l([[x-w*.55,y+h*e],[x-w*.2,y+h*e-3],[x+w*.15,y+h*e+2],[x+w*.55,y+h*e-1]],C,3.8,2);}
const groups=[
 ()=>{ // huddle
  person(112,190,1.22,P2('a',{look:[7,8],gaze:[2.5,3.5],tilt:.16}));person(390,192,1.22,P2('c',{look:[-9,2],gaze:[-3.5,-.5],tilt:-.1}));person(250,150,1.28,P2('b',{look:[7,5],gaze:[3.5,1.5],tilt:.05}));
  
  say(76,64,42,27,14,'~');say(418,62,34,28,-12,'!');
  const g=[[34,302],[250,312],[466,300],[482,540],[18,540]];sheet(g);rnn(250,336,104,22);l([[66,460],[434,456]],C,5,3);lines(66,480,170,3,15);lines(266,480,170,3,15);
  hold(32,352,1,1.5,1);hold(468,352,-1,1.5,2);},
 ()=>{ // sofa
  const b=[[52,400],[48,232],[66,196],[250,188],[434,196],[452,232],[448,400]];clear(b);flat(b,C,.22);shade(b,C,7,1.5,2.6,.6);l(b);
  person(142,152,.9,P2('d',{look:[8,8],gaze:[2.5,3.5],tilt:.15,w:112,h:260}));person(360,154,.9,P2('e',{look:[-8,3],gaze:[-3.5,0],tilt:-.1,w:112,h:260}));person(250,140,.92,P2('f',{look:[7,6],gaze:[3.2,2],w:104,h:270}));
  const seat=[[70,352],[430,352],[430,420],[70,420]];clear(seat,false);X.save();X.globalAlpha=.22;X.fillStyle=C;X.fillRect(70,352,360,68);X.restore();poly(seat);
  for(const [x,c] of [[128,0],[166,0],[232,1],[270,1],[336,0],[374,0]]){arm([[x,362],[x+2,400],[x,446]],30,0,c?'':'purple');const d=x<250?-1:1,h=[[x-13,440],[x+13,440],[x+14+(d>0?16:0),456],[x+14+(d>0?17:0),466],[x-14-(d<0?17:0),466],[x-14-(d<0?16:0),456]];blob(h,c?3:0);}
  for(const m of [1,-1]){const q=[[30,300],[52,280],[78,290],[84,320],[82,432],[32,432]].map(([x,y])=>[m>0?x:500-x,y]);clear(q);flat(q,C,.22);shade(q,C,7,1.5,2.6,.6);shape0(q);}
  arm([[412,250],[440,214],[430,168]],24,0,'stripe');wave(428,158,.15,1.05,0);say(92,62,40,25,16,'~');say(334,50,31,26,10,'!');
  const g=[[122,262],[250,272],[378,260],[386,384],[250,396],[114,386]];sheet(g);rnn(250,284,54,11);l([[136,350],[364,346]],C,4,2);lines(138,362,100,2,12);lines(262,362,100,2,12);
  hold(120,296,1,1.05,2);hold(380,296,-1,1.05,0);},
 ()=>{ // cafe table
  person(104,170,1.08,P2('e',{look:[8,9],gaze:[2.5,3.8],tilt:.16,w:116}));person(396,170,1.08,P2('a',{look:[-9,3],gaze:[-3.6,-.5],tilt:-.12,w:116}));person(250,128,1.1,P2('c',{look:[-6,9],gaze:[-2,3.8],w:120,h:200}));
  const t=circ(250,414,238,94,30);clear(t);const r=circ(250,426,238,94,30).filter(p=>p[1]>426);l(r,V,W);shape0(t);
  const g=[[142,346],[358,346],[402,462],[98,462]];sheet(g);l([[250,347],[250,461]],V,2.6);rnn(250,358,40,8);l([[126,408],[374,408]],C,4,2);lines(122,420,112,3,13);lines(264,420,116,3,13);
  arm([[62,268],[52,330],[116,372]],28,0,'stripe');point(122,374,.22,1.15,0);arm([[438,268],[450,330],[386,366]],28,0,'flower');point(380,368,2.95,1.15,1,-1);
  say(150,46,42,26,-12,'~');say(356,48,33,27,12,'!');mug2(64,424,.95);mug2(426,434,.95);},
 ()=>{ // from behind
  const g=[[48,44],[250,56],[452,42],[458,300],[250,312],[42,302]];sheet(g);l([[250,57],[250,311]],V,3);rnn(150,76,60,12);l([[66,150],[234,154]],C,4.6,3);lines(68,170,76,8,15);lines(158,172,76,8,15);const q=[[272,76],[430,70],[432,158],[274,164]];poly(q,C,3.4);shade(q,C,5,-.9,2.4,.8,false);lines(274,182,72,7,15,-1);lines(360,180,72,7,15,-1);
  const prof=(x,y,s,d,o)=>{X.save();X.translate(x,y);X.scale(s*d,s);const b=[[-62,150],[-58,84],[-40,62],[-10,54],[22,62],[44,84],[50,150]];clear(b);X.save();path(b);X.clip();wear(b,o.wear);X.restore();l(b);
   const f=[[-20,56],[-22,20],[-30,-10],[-20,-42],[10,-48],[27,-36],[30,-18],[29,-10],[40,4],[31,9],[31,14],[20,20],[29,28],[27,38],[14,42],[4,38],[8,58]];clear(f,false);X.save();X.beginPath();f.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.globalAlpha=TONE[o.tone];X.fillStyle=C;X.fill();X.restore();l([[10,-48],[27,-36],[30,-18],[29,-9]],V,W);l([[29,-9],[40,4],[31,9]],V,W);l([[31,9],[32,14],[19,20],[29,28],[27,38],[14,42],[4,38]],V,W);l([[5,38],[7,56]],V,3.2);
   const m=[[31,14],[19,20],[29,28],[14,22]];flat(m,V,.9);for(let k=0;k<3;k++)stroke(Array.from({length:12},(_,i)=>[19+Math.cos(i*.8)*2.2,-8+Math.sin(i*.8)*3.6]),V,2.4,1,.1);l([[13,-20],[20,-24],[27,-20]],V,3.2,2);o.h();X.restore();};
  arm([[372,490],[346,400],[328,302]],30,0,'copper');point(330,302,-1.9,1.2,2);
  prof(100,366,1.14,1,{tone:3,wear:'stripe',h:()=>{for(let i=0;i<9;i++){const a=2.2+i*.36;hairy(circ(-12+Math.cos(a)*34,-16+Math.sin(a)*36,16,16,9),V,a);}hairy(circ(-18,-18,30,34));for(let i=0;i<12;i++){const x=-18+j(26),y=-22+j(28);l([[x-4,y+2],[x-2,y-3],[x+3,y-3],[x+5,y+1]],'#f5ecd9',1.8,1);}}});
  prof(402,366,1.14,-1,{tone:2,wear:'copper',h:()=>{hairy(circ(-36,-52,17,15));hairy([[22,-40],[8,-56],[-18,-54],[-38,-30],[-38,2],[-26,22],[-14,10],[-10,-14],[6,-28]]);blob(circ(-6,-2,5,8,8),2);}});
  const bk=[[172,540],[178,462],[206,436],[250,428],[294,436],[322,462],[328,540]];clear(bk);X.save();path(bk);X.clip();wear(bk,'purple');X.restore();l(bk);hairy([[214,352],[250,336],[286,352],[302,392],[306,440],[314,486],[290,508],[250,512],[210,508],[186,486],[194,440],[198,392]]);for(const x of [222,240,262,280])l([[250+(x-250)*.5,356],[x,400],[x-2,450],[x+(x-250)*.1,496]],'#f5ecd9',1.8,1);
  },
];
