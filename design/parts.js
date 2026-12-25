const HT=6.4,fillp=(q,c,a)=>{X.save();X.globalAlpha=a;X.fillStyle=c;X.beginPath();q.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath();X.fill();X.restore();};

function pSun(){const T=HT;
 // sun, rising behind on the right
 const sx=304,sy=150,Y='#e3a92b',O='#dd7f22';for(let i=0;i<16;i++){const a=i*.3927-.12,r=i%2?116:128;l([[sx+Math.cos(a)*90,sy+Math.sin(a)*90],[sx+Math.cos(a)*r,sy+Math.sin(a)*r]],O,8,3);}
 const d=circ(sx,sy,73,73,20);clear(d);flat(d,Y,.8);shade(d,O,7,-.8,3.4,.6);shape0(d,T);
}
function pBook(o=0){const T=HT;
 // notebook standing up, behind the cup
 X.save();X.translate(414,322);X.rotate(.045);const side=[[42,-80+o],[55,-72+o],[55,92],[42,100]];clear(side,false);poly(side,V,5);for(const x of [46.5,51])l([[x,-72+o],[x,92]],V,2.4,1);
 const nb=[[-48,-82+o],[42,-80+o],[42,100],[-48,98]];clear(nb,false);fillp(nb,V,.42);shade(nb,V,5,1.2,3,.7,false);poly(nb,V,T);
 const lb=[[-18,-55+o],[24,-54+o],[24,-19+o],[-18,-20+o]];clear(lb,false);poly(lb,V,4.4);l([[-9,-42+o],[15,-41+o]],V,3.6,2);l([[-9,-32+o],[8,-31+o]],V,3.6,2);
 const el=[[27.5,-80+o],[35,-80+o],[35,99],[27.500,99]];clear(el,false);fillp(el,C,.95);l([[27.5,-79+o],[27.5,98]],V,3,1);l([[35,-79+o],[35,98]],V,3,1);X.restore();
}
function pPaper(){const T=HT;
 // newspaper folded in half: wide top half, pages wrapping round the fold at the bottom
 const L=62,Rr=350,t=176,b=388;for(let k=3;k>0;k--){const q=[[L-k*10,t+4+k*7],[L-2-k*10,280],[L-3-k*10,b-42],[L+4-k*7,b-8+k*5],[L+26-k*3,b+7+k*7],[180,b+8+k*7],[Rr-14,b-3+k*7],[Rr+4,b-14+k*4],[Rr+4,290],[Rr,t]];clear([...q.slice(0,8),[Rr-4,290],[Rr-6,t]],false);l(q.slice(0,8),V,T);l([q[0],[L-(k-1)*10,t+3+(k-1)*6]],V,T);}
 clear([[L,t+2],[Rr,t-10],[Rr+6,b-18],[Rr-14,b-4],[L+28,b+8],[L+4,b-6],[L-3,b-38]],false);
 l([[L,t+2],[206,t-3],[Rr,t-10]],V,T);l([[L,t+2],[L-2,280],[L-3,b-40],[L+6,b-6],[L+28,b+8],[200,b+4],[Rr-14,b-4],[Rr+4,b-18],[Rr+4,290],[Rr,t-10]],V,T);
 at2(201,t+12,-.04,1,()=>word('RNN',-wide('RNN',70,14.5,{wide:1.3,track:.85})/2,0,70,14.5,V,{wide:1.3,track:.85}));
 l([[L+14,t+104],[206,t+99],[Rr-14,t+92]],C,8,3);
 const zz=(x,y,w)=>l(Array.from({length:Math.round(w/8)+1},(_,i)=>[x+i*8,y-i*.35+(i%2?-5:4)+j(1.5)]),V,4.6,2),row=(x,y,w,n)=>{for(let i=0;i<n;i++)l([[x,y+i*15],[x+w/2,y+i*15-2+j(1.2)],[x+w,y+i*15-3]],V,4.8,2);};
 zz(L+16,t+131,72);row(L+16,t+151,74,4);
 const p=[[L+106,t+124],[L+196,t+120],[L+198,t+198],[L+107,t+201]];clear(p,false);l([[L+108,t+199],[L+130,t+158],[L+147,t+180],[L+167,t+154],[L+197,t+196]],C,6,3);l(circ(L+177,t+140,8,8,10),C,4.6,2);poly(p,V,5.2);
 zz(L+212,t+122,56);row(L+212,t+142,60,3);
}
function pCup(){const T=HT;
 // to-go cup, in front
 X.save();X.translate(336,365);X.rotate(.02);X.scale(.94,.94);const cup=[[-45,-64],[-33,86],[33,86],[45,-64]];clear(cup,false);l([[-45,-62],[-39,20],[-33,84]],V,T);l([[45,-62],[39,20],[33,84]],V,T);l([[-33,84],[0,90],[33,84]],V,T);
 const sl=[[-47,-38],[-39,42],[39,42],[47,-38]];clear(sl,false);fillp(sl,C,.5);shade(sl,C,5,1.5,3,.6,false);poly(sl,V,5.6);
 X.font='700 47px PTS';X.textAlign='center';X.fillStyle=V;X.fillText('AC',0,18);X.strokeStyle=V;X.lineWidth=1.2;X.strokeText('AC',0,18);
 const h=[[-55,-62],[-52,-80],[-43,-84],[-39,-101],[39,-101],[43,-84],[52,-80],[55,-62]];clear(h,false);poly(h,V,T);l([[-44,-82],[0,-79],[44,-82]],V,4.6,2);X.restore();
}
function half(){pSun();pBook();pPaper();pCup();}
