// Movement: what attacks look like in a fight, and the small life on the maps.
// Everything is drawn in whole pixels, like the rest of the game.
let hold=0;const dot=(x,y,c,w=1,h=w)=>{g.fillStyle=c;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)};
const ease=k=>1-(1-k)*(1-k),PI=Math.PI;
const prop=k=>SPR['p'+k]||(SPR['p'+k]=(([x,y,w,h])=>pic(ART.team,x,y,w,h,1))(TEAM['p_'+k]));
const stampAt=(k,x,y,a=0,s=1)=>{const im=prop(k);g.save();g.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(a)g.rotate(Math.round(a/(PI/16))*PI/16);if(s!=1)g.scale(s,s);g.drawImage(im,-(im.width>>1),-(im.height>>1));g.restore()};
// ---------- effects in a fight
function fx(d,fn){if(B)(B.fx??=[]).push({t:T0,d,fn})}
function drawFx(){if(!B.fx)return;B.fx=B.fx.filter(f=>T0-f.t<f.d);for(const f of B.fx)f.fn(clamp((T0-f.t)/f.d,0,1))}
const fpos=f=>({x:f.x,y:GY()-f.im.height*.48});
// where everyone stands: Pim in front, the hat behind, Ivo nearest to you
const SPOT={pim:[-113,148,-62,76],hat:[-33,138,1,84],ivo:[-69,166,60,80]};
function ppos(p){const s=SPOT[p]||SPOT.pim;return PORT?{x:W/2+s[2],y:GY()+s[3]}:{x:W+s[0],y:Math.min(s[1],Math.floor(PY()/2)-6)}}
const pmid=p=>{const q=ppos(p);return{x:q.x,y:q.y-(p=='hat'?20:27)}};
// a crescent, thick in the middle, that sweeps round
function slash(x,y,r,c='#ffffff',c2='#9cb9e3',flip=1,a0=-2.5,d=.24){fx(d,k=>{const h=k*1.7;for(let i=0;i<46;i++){const q=i/46;if(q>h||q<h-.75)continue;const a=a0+q*3.1,th=7*Math.sin(PI*q)*(1-k*.6);for(let j=0;j<th;j++)dot(x+Math.cos(a)*(r-j)*flip,y+Math.sin(a)*(r-j)*.8,j<th*.55?c:c2,2)}})}
function spark(x,y,n=9,cs=['#ffffff','#ffe59a','#eb9a45'],r=26){const s=rnd(99);fx(.32,k=>{const e=ease(k);if(k<.45){const l=(1-k*2)*14;dot(x-l,y-1,'#ffffff',l*2,2);dot(x-1,y-l,'#ffffff',2,l*2);dot(x-3,y-3,'#ffffff',6)}for(let i=0;i<n;i++){const a=i/n*6.28+hash(i,s),d=e*r*(.6+hash(i,s,2)*.6);dot(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,cs[i%cs.length],k<.5?3:k<.8?2:1)}})}
function dirt(x,y,n=16,cs=['#855a4c','#623d43','#b98556'],up=34,w=46){const s=rnd(99);fx(.6,k=>{for(let i=0;i<n;i++){const vx=(hash(i,s)-.5)*w*2,v=up*(1.4+hash(i,s,3)*1.8);dot(x+vx*k,Math.min(y+3,y-v*k*1.6+v*2.6*k*k),cs[i%cs.length],hash(i,s,5)>.5?3:2)}})}
function dust(x,y,w=30){fx(.45,k=>{for(const s of[-1,1])for(let i=0;i<4;i++){const r=(1-k)*(6-i);g.fillStyle='rgba(236,222,200,.85)';g.beginPath();g.arc(Math.round(x+s*(w*.4+ease(k)*(14+i*8))),Math.round(y-k*6*i*.5),Math.max(.1,r),0,7);g.fill()}})}
function rise(x,y,cs=['#b8f07a','#ffffff','#7cc4b0'],w=26,n=14){const s=rnd(99);fx(.9,k=>{for(let i=0;i<n;i++){const q=(k*1.5-hash(i,s)*.5);if(q<0||q>1)continue;const X=x+(hash(i,s,1)-.5)*w+Math.sin(q*6+i)*2,Y=y+10-q*40,c=cs[i%cs.length],z=q<.7?1:0;dot(X,Y-1-z,c,1,3+2*z);dot(X-1-z,Y,c,3+2*z,1)}})}
function fly(k,a,b,d=.32,arc=22,spin=0,s=1){fx(d,t=>stampAt(k,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-Math.sin(t*PI)*arc,spin*t,s));return sleep(d*1000)}
function motes(a,b,cs,d=.7,n=14){const s=rnd(99);fx(d,k=>{for(let i=0;i<n;i++){const q=clamp(k*1.5-hash(i,s)*.5,0,1);if(q<=0||q>=1)continue;const e=q*q;dot(a.x+(b.x-a.x)*e+Math.sin(q*PI)*(hash(i,s,2)-.5)*46,a.y+(b.y-a.y)*e+Math.sin(q*PI)*(hash(i,s,4)-.5)*40,cs[i%cs.length],2)}})}
function rings(x,y,c='255,229,154',r=90,d=.8){fx(d,k=>{for(const q of[.35,.7,1]){const R_=r*q*ease(k);for(let i=0;i<40;i++){const a=i/40*6.28;dot(x+Math.cos(a)*R_,y+Math.sin(a)*R_*.62,`rgba(${c},${1-k})`,2)}}})}
// a star where a blow lands
function star(x,y,r=20,c='#ffffff',c2='#ffd866',n=7){const s=rnd(99);fx(.2,k=>{const q=k<.35?.6+k*1.15:1-(k-.35)*.5,a0=hash(s,1)*6;for(const[R_,c_]of[[r*q,c2],[r*q*.66,k<.6?c:c2]]){const P_=[];for(let i=0;i<n*2;i++){const a=a0+i*PI/n,d=i%2?R_*(k<.5?.42:.2):R_*(.75+hash(i,s)*.45);P_.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.9])}fillPoly(P_,c_)}})}
// a filled shape in whole pixels
function fillPoly(P_,c){let a=1e9,b=-1e9;for(const p of P_){a=Math.min(a,p[1]);b=Math.max(b,p[1])}g.fillStyle=c;for(let y=Math.floor(a);y<=b;y++){const X=[];for(let i=0;i<P_.length;i++){const[x0,y0]=P_[i],[x1,y1]=P_[(i+1)%P_.length];if(y0<=y+.5!=y1<=y+.5)X.push(x0+(y+.5-y0)/(y1-y0)*(x1-x0))}X.sort((p,q)=>p-q);for(let i=0;i+1<X.length;i+=2){const l=Math.round(X[i]),w=Math.round(X[i+1])-l;if(w>0)g.fillRect(l,y,w,1)}}}
// the trace of a swing: a wide sickle of three tones that sweeps round and thins out. a0 to a1 is where it runs, sx mirrors it
function sweep(x,y,r,a0,a1,cs=['#ffffff','#c8dcff','#6f8fd8'],th=15,d=.26){fx(d,k=>{const h=Math.min(1,ease(Math.min(1,k*2))),tl=clamp((k-.3)/.7,0,1),n=18;for(let j=2;j>=0;j--){const o=[],i_=[];for(let i=0;i<=n;i++){const q=tl+(h-tl)*i/n,a=a0+(a1-a0)*q,w=th*Math.sin(PI*Math.pow(i/n,1.7))*(1-k*.55)*[.42,.72,1][j];o.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.82]);i_.unshift([x+Math.cos(a)*(r-w),y+Math.sin(a)*(r-w)*.82])}fillPoly(o.concat(i_),cs[j])}})}
// pages that fly out of the bag
function pages(x,y,n=5){const s=rnd(99);fx(.8,k=>{for(let i=0;i<n;i++){const vx=(hash(i,s)-.5)*110,X=x+vx*ease(k),Y=y-(18+hash(i,s,2)*26)*Math.sin(Math.min(1,k*1.6)*PI*.5)+k*k*(46+hash(i,s,3)*20)+Math.sin(k*9+i*2)*3;if(k<.85||i%2)stampAt(Math.floor(k*9+i)%2?'sheet0':'sheet1',X,Y)}})}
// a friend runs up to the enemy, hits, and hops back
const dash=(p,f,d=.8)=>{B.st[p].go={t:T0,d,f}},pose=(p,seq,d)=>{B.st[p].an={t:T0,d,seq}};
async function swing(p,f,heavy){const t=fpos(f),d=heavy?.98:.82;dash(p,f,d);await sleep(d*300);Snd.sfx('miss');await sleep(d*90);
 if(p=='ivo'){PORT?sweep(t.x+4,t.y+8,heavy?54:46,-.3,-2.9,['#ffffff','#d4dcf4','#7c88b8'],heavy?20:16):sweep(t.x+34,t.y+4,heavy?62:54,-1.35,-4.1,['#ffffff','#d4dcf4','#7c88b8'],heavy?20:16);if(heavy){dirt(t.x,GY()-2,26,undefined,40,54);star(t.x-4,t.y+8,34,'#ffffff','#ffb05a',9)}else star(t.x-4,t.y+4,24)}
 else if(p=='hat'){sweep(t.x,t.y,36,-.4,-5.6,['#ffffff','#dff29a','#3f9a58'],12,.32);star(t.x,t.y,20,'#ffffff','#ff8a5a',6)}
 else{PORT?sweep(t.x,t.y+6,42,-.2,-3,['#ffffff','#ffe0a8','#c8823c'],15):sweep(t.x+32,t.y+6,50,-1.35,-4.1,['#ffffff','#ffe0a8','#c8823c'],15);star(t.x+2,t.y+2,22);pages(t.x+8,t.y,5)}await sleep(50)}
async function ringBell(f){const q=ppos('pim'),x=PORT?q.x+18:q.x-22,y=q.y-(PORT?40:42);pose('pim',['cast0','cast1','cast0','cast1','cast0','cast1','cast0'],.98);for(let i=0;i<3;i++)fx(.5+i*.22,k=>{const e=(k*(.5+i*.22)-i*.22)/.5;if(e<0)return;const R_=(PORT?120:160)*ease(e);for(let j=0;j<56;j++){const a=j/56*6.28;dot(x+Math.cos(a)*R_,y+Math.sin(a)*R_*.62,`rgba(${i%2?'255,255,255':'255,214,110'},${1-e})`,e<.5?3:2)}});
 fx(.95,k=>{for(let i=0;i<5;i++){const e=clamp(k*1.35-i*.08,0,1);if(e>0&&e<1)stampAt('note',x+(fpos(f).x-x)*e,y+(fpos(f).y-y)*e+Math.sin(e*9+i*1.3)*13)}});await sleep(560)}
async function outOfHat(n,f){const t=fpos(f),h=pmid('hat');pose('hat',['cast0','cast1','cast0','cast1'],.9);h.y-=8;star(h.x,h.y,16,'#ffffff','#b8f07a',6);if(n==0){fx(.42,k=>{const y=-30+(t.y+22)*k*k+20*k;if(k>.3)for(const s of[-12,0,12])dot(t.x+s,y-46,'rgba(255,255,255,.7)',2,24);stampAt('anvil',t.x,y)});await sleep(410);shake(.4);star(t.x,t.y-4,36,'#ffffff','#ffb05a',9);dust(t.x,GY(),60);fx(.34,k=>stampAt('anvil',t.x+k*14,t.y-8-Math.sin(k*PI)*12+k*k*26,k*.5))}
 else if(n==1){fx(.62,k=>{const a=Math.atan2(t.y-h.y,t.x-h.x);stampAt(['pigeon','pigeon2','pigeon3','pigeon2'][Math.floor(k*13)%4],h.x+(t.x-h.x)*k,h.y+(t.y-h.y)*k-Math.sin(k*PI)*30,PORT?.35*(k<.5?1:-.4):0)});await sleep(590);fx(.9,k=>{for(let i=0;i<9;i++){const X=t.x+(hash(i,4)-.5)*70*ease(k)+Math.sin(k*8+i)*4,Y=t.y-10+k*(30+hash(i,5)*26);dot(X,Y,i%3?'#ffffff':'#a4a8c4',4,2);dot(X+1,Y-1,i%3?'#d4d8ec':'#6a6e98',2,1)}});fx(.5,k=>stampAt(['pigeon','pigeon2','pigeon3','pigeon2'][Math.floor(k*12)%4],t.x-k*120,t.y-k*k*90))}
 else if(n==2){await fly('tinyhat',h,t,.46,40,-PI*4);star(t.x,t.y,16,'#ffffff','#c88cf0',6)}else if(n==3){for(let i=0;i<12;i++)setTimeout(()=>{if(!B)return;const b={x:t.x+(hash(i,8)-.5)*44,y:t.y+(hash(i,9)-.5)*40};fx(.34,k=>stampAt('coin'+Math.floor(k*16+i)%4,h.x+(b.x-h.x)*k,h.y+(b.y-h.y)*k-Math.sin(k*PI)*(26+i*3)));fx(.72,k=>{const e=(k*.72-.34)/.38;if(e>0)stampAt('coin'+Math.floor(k*20+i)%4,b.x+(hash(i,6)-.5)*50*e,b.y-Math.sin(e*PI*.7)*16+e*e*40)})},i*36/DBG.speed);await sleep(430)}
 else if(n==4){fx(.72,k=>{const q=k<.85?k/.85:1;stampAt(Math.floor(k*30)%2?'wasp':'wasp2',h.x+(t.x-h.x)*q+Math.sin(k*17)*16*(1-k),h.y+(t.y-h.y)*q+Math.cos(k*13)*14*(1-k))});await sleep(640);star(t.x-6,t.y,18,'#ffffff','#ffe14a',5)}else{await fly('sandwich',h,t,.5,38,-PI*2);fx(.5,k=>{for(let i=0;i<12;i++)dot(t.x+(hash(i,3)-.5)*64*ease(k),t.y-Math.sin(k*PI)*16*hash(i,2)+k*k*26,i%3?'#8cc8f0':'#6ab84c',k<.6?3:2)})}}
async function stampDown(){const x=PORT?W/2+50:W-60,y=PORT?GY()+40:96;fx(.9,k=>{const q=Math.min(1,k*4);if(k<.55)stampAt('stamp',x,y-34+30*q*q);if(k>.22){g.strokeStyle=`rgba(207,63,63,${k>.7?(1-k)/.3:1})`;g.lineWidth=2;g.strokeRect(x-44.5,y+4.5,88,22);g.strokeRect(x-41.5,y+7.5,82,16)}});await sleep(240);shake(.15)}
async function envelope(f){const q=ppos('pim'),t=fpos(f),a=PORT?{x:q.x+14,y:q.y-38}:{x:q.x-20,y:q.y-28};pose('pim',['read0'],.62);await sleep(560);pose('pim',['throw0'],.7);motes(a,t,['#ffe59a','#ffffff'],.8,16);await fly('letter',a,t,.6,34,-PI*2)}
async function throwLetter(f,i){const q=ppos('pim'),t=fpos(f),a=PORT?{x:q.x+14,y:q.y-38}:{x:q.x-22,y:q.y-30};pose('pim',['atk1','throw0','throw0'],.36);await sleep(70);for(let j=1;j<4;j++)fx(.2+j*.03,k=>{const e=k-j*.07;if(e>0)dot(a.x+(t.x-a.x)*e,a.y+(t.y-a.y)*e,'rgba(255,240,200,.6)',5-j,2)});await fly('letter',a,t,.2,i?-8:8,-PI*2);star(t.x,t.y,16)}
// ---------- the party in a fight
const teamPic=k=>SPR['t'+k]||(SPR['t'+k]=(([x,y,w,h,ax,ay])=>Object.assign(pic(ART.team,x,y,w,h,1),{ax,ay}))(TEAM[k]));
function drawParty(){const L=S.party.map((p,i)=>({p,i,...ppos(p)}));for(const o of L){const{p,i}=o,s=B.st[p];o.dn=S.hp[p]<=0;o.f='idle'+(Math.floor(T0*1.35+i*.43)%2);o.z=p=='hat'&&!o.dn?4+Math.round(Math.sin(T0*2.6)*2):0;o.key=o.y;const hk=o.hk=clamp(1-(T0-(s.hit||-9))/.42,0,1);
  if(s.an&&T0-s.an.t>=s.an.d)s.an=0;
  if(o.dn)o.f='down0';else if(s.sleep)o.f='sleep0';else if(s.guard||s.front)o.f='guard0';else if(B.won)o.f='cheer'+(Math.floor(T0*3+i*.5)%2);else if(B.act==p&&stack.length&&!B.log){o.f='ready0';const q=Math.round(4+Math.sin(T0*5)*1.4);if(PORT)o.y-=q;else o.x-=q}
  if(s.front&&!s.go){if(PORT)o.y-=18;else o.x-=22}
  if(s.an)o.f=s.an.seq[Math.min(s.an.seq.length-1,Math.floor((T0-s.an.t)/s.an.d*s.an.seq.length))];
  if(s.go){const k=(T0-s.go.t)/s.go.d;if(k>=1)s.go=0;else{const t=s.go.f,tx=PORT?t.x-6:t.x+t.im.width*.3+(p=='hat'?16:26),ty=PORT?GY()+30:GY()+9,e=k<.26?k/.26:k<.66?1:1-ease((k-.66)/.34);o.x+=(tx-o.x)*e;o.y+=(ty-o.y)*e;o.key=e>.5?GY()+40:o.y;o.z+=k<.26?Math.abs(Math.sin(k/.26*PI*2))*5:k>.66?Math.sin((k-.66)/.34*PI)*16:0;o.f=k<.26?'run'+Math.floor(k/.26*6)%(p=='hat'?2:4):k<.34?'atk0':k<.39?'atk1':k<.5?'atk2':k<.66?'atk3':'ready0';o.go=k}}
  if(hk>0&&!o.dn){o.f=hk>.25?'hurt0':o.f;if(PORT)o.y+=hk*9;else o.x+=hk*12;o.x+=Math.sin(T0*60)*hk*2}
 }
 L.sort((a,b)=>a.key-b.key);for(const o of L){const{p,i,f,hk,dn}=o,s=B.st[p],im=teamPic(p+(PORT?'B':'')+'_'+f),X=Math.round(o.x-im.ax),Y=Math.round(o.y-im.ay-o.z);let{x,y}=o;sh(x,y-1,(p=='hat'?15:14)-o.z*.25);
  if(o.go!==undefined&&o.go<.26){g.globalAlpha=.25;g.drawImage(im,X+(PORT?0:12),Y+(PORT?10:0));g.globalAlpha=1;if(Math.floor(o.go*40)%3==0)dot(x+8,y-2,'#e8dccb',4,2)}
  g.save();g.drawImage(im,X,Y);if(hk>.6&&!dn){g.globalCompositeOperation='lighter';g.globalAlpha=.7;g.drawImage(im,X,Y);g.drawImage(im,X,Y)}g.restore();
  const top=p=='hat'?34:58;
  // a shield of light in front of whoever guards
  if(!dn&&(s.guard||s.front)){const cx=x-(PORT?0:-4),cy=y-top*.48,rx=PORT?24:28,ry=PORT?top*.62:top*.6,a0=PORT?-PI*.93:PI*.62,a1=PORT?-PI*.07:PI*1.38,sh_=(d,c)=>{const o=[],i_=[];for(let j=0;j<=14;j++){const q=j/14,a=a0+(a1-a0)*q,w=d*Math.sin(PI*q);o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);i_.unshift([cx+Math.cos(a)*(rx-w),cy+Math.sin(a)*(ry-w)])}fillPoly(o.concat(i_),c)};const gl=.5+.5*Math.sin(T0*4);g.globalAlpha=.34+gl*.1;sh_(9,'#8fb4ff');g.globalAlpha=.75;sh_(4,'#b4d0ff');g.globalAlpha=1;sh_(1.8,'#ffffff')}
  if(!dn&&s.sleep)for(let j=0;j<3;j++){const k=(T0*.5+j/3)%1;zed(x+8+k*12,y-top-k*18,k)}
  if(B.ret&&!dn){const k=(T0*.9+i*.3)%1;g.strokeStyle=`rgba(232,72,72,${.9-k*.6})`;g.lineWidth=2;g.strokeRect(Math.round(x-18)+.5,Math.round(y-top-6)+.5,36,top+6)}}}
const zed=(x,y,k)=>{const c=k>.7?'#9cb9e3':'#ffffff',z=k<.3?1:1.5;for(const[a,b,w]of[[0,0,5],[3,1,1],[2,2,1],[1,3,1],[0,4,5]])dot(x+a*z,y+b*z,c,w*z,z)};
// how an enemy moves while it acts
function foeMove(f){let x=0,y=0,sx=1,sy=1;const m=f.mv,k=m?(T0-m.t)/m.d:2;
 if(f.charged){x+=Math.round(Math.sin(T0*50));sy=1.05+Math.sin(T0*6)*.03;sx=.97}if(f.shut){sx=.86;sy=.95}
 if(k<1){const q=m.to||{x:f.x,y:GY()},dx=(q.x-f.x),dy=(q.y-GY());if(m.k=='hit'){const e=k<.2?-k:k<.42?-.2+(k-.2)/.22*.8:.6*(1-ease((k-.42)/.58));x+=dx*e;y+=dy*e*.7;if(k>.2&&k<.42){sx*=1.06;sy*=.94}}
  else if(m.k=='big'){if(k<.45){y-=ease(k/.45)*46;x+=dx*.55*k/.45;sy*=1.06}else if(k<.55){const e=(k-.45)/.1;y+=-46+e*(46+dy*.5);x+=dx*(.55+.1*e)}else{const e=1-ease((k-.55)/.45);x+=dx*.65*e;y+=dy*.5*e;if(k<.68){sx*=1.14;sy*=.84}}}
  else if(m.k=='all'){x+=Math.sin(k*PI*2)*26;y+=Math.sin(k*PI)*10}
  else if(m.k=='hop'){y-=Math.abs(Math.sin(k*PI*2))*8}else if(m.k=='sway'){x+=Math.sin(k*PI*4)*5}}
 return{x,y,sx,sy}}
// enemies move first, then the damage lands
async function foeFx(f,i,t){const to=ppos(t),a=fpos(f),q=pmid(t);f.mv={k:{hit:'hit',big:'big',all:'all',sleep:'sway',idle:'sway',sap:'sway',buff:'hop',mend:'hop'}[i]||'',t:T0,d:i=='big'?.95:.62,to};
 if(i=='hit'){await sleep(220);sweep(q.x-4,q.y,32,-1.4,1.5,['#ffffff','#ffb49a','#e0483c'],12,.22);star(q.x,q.y,18,'#ffffff','#f2715a',6)}
 if(i=='big'){Snd.sfx('miss');await sleep(500);spark(q.x,q.y,12,['#ffffff','#ffe59a','#f2715a'],38);star(q.x,q.y,34,'#ffffff','#f2715a',9);dust(q.x,to.y,40)}
 if(i=='all'){await sleep(160);PORT?sweep(W/2,GY()+10,88,2.9,.2,['#ffffff','#ffb49a','#e0483c'],22,.36):sweep(W-170,118,112,-.95,.85,['#ffffff','#ffb49a','#e0483c'],24,.36);await sleep(130);for(const q of up()){const z=pmid(q);star(z.x,z.y,16,'#ffffff','#f2715a',6)}await sleep(110)}
 if(i=='wind'){const s=rnd(99);fx(.8,k=>{for(let j=0;j<18;j++){const A=hash(j,s)*6.28,d=(1-k)*(60+hash(j,s,2)*30);dot(a.x+Math.cos(A)*d,a.y+Math.sin(A)*d*.8,j%2?'#ffb05a':'#f2715a',k>.6?2:3)}})}
 if(i=='shut'){fx(.5,k=>{const w=f.im.width*.6*(1-k*.2);for(let j=0;j<5;j++){const X=a.x-w+k*w*2+j*3;dot(X,a.y-34+j*2,'rgba(255,255,255,.85)',2,60-j*4)}})}
 if(i=='sleep'){fx(.8,k=>{for(let j=0;j<4;j++){const e=clamp(k*1.3-j*.1,0,1);if(e>0&&e<1)stampAt('note',a.x+(q.x-a.x)*e,a.y+(q.y-a.y)*e+Math.sin(e*12+j)*9)}});await sleep(520)}
 if(i=='sap'){motes(q,a,['#9ad8ff','#ffffff','#5a78bd'],.75);await sleep(420)}
 if(i=='mend')rise(a.x,a.y+16,undefined,f.im.width*.8,20);if(i=='buff')for(const o of live())rise(fpos(o).x,GY()-20,['#ffb05a','#f2715a','#ffe59a'],o.im.width*.7)}
// ---------- skies
function cloud(i){const k='cl'+i;if(SPR[k])return SPR[k];const p=new Hi(90,32,2);for(let n=0;n<11;n++){const x=12+n*6.4,r=5+hash(n,i)*8*(1-Math.abs(n-5)/8);p.ell(x,24-r*.5,r*1.2,r,'#ffffff')}for(let Y=0;Y<64;Y++)for(let X=0;X<180;X++){const o=Y*180+X;if(p.d[o]){const t=(Y-26)/30+(noise(X/11,Y/7,i)-.5)*.7;p.d[o]=Y>46?null:t>.62?'#cfcbe6':t>.3?'#e6e2f2':t>.1?'#f6f3fb':'#ffffff'}}return SPR[k]=p.cv()}
const SKY=()=>['wood','pass','marl','road'].includes(B.back);
function battleSky(o){if(!SKY())return;g.globalAlpha=B.back=='road'?.16:.5;for(let i=0;i<5;i++){const c=cloud(i),x=((hash(i,3)*600+T0*(3+i))%(W+120))-100;g.drawImage(c,Math.round(x),Math.round(2+hash(i,5)*20+Math.max(0,o)*hash(i,7)))}g.globalAlpha=1}
// ---------- life on the maps
const life=[];let banner=null,lastArea='';
function showArea(id){const n=AREA[id];if(n&&n!=lastArea){lastArea=n;banner={n,t:T0}}}
function drawBanner(){if(!banner)return;const k=T0-banner.t-.35;if(k>2.6){banner=null;return}if(k<0||mode!='map')return;const s=k<.3?ease(k/.3):k>2.2?1-(k-2.2)/.4:1;signboard(banner.n,s,OPT.calm?0:Math.sin(k*4)*.02*Math.max(0,1-k/2.4))}
const puff=(x,y,c,v=8,k='')=>{if(life.length<90)life.push({x,y,c,v,k,d:S.dir,t:T0,s:rnd(99)})};
// what your feet kick up. It lies on the floor where you stepped, so it is drawn in the same order as the people: behind you when you walk down
const DUST=['#f0e4d4','#d3bfac','#a88f80'];
function footDust(q,ox,oy){for(let i=life.length-1;i>=0;i--){const p=life[i],L=p.k=='dust'?.55:.38,k=(T0-p.t)/L;if(k>1||k<0){life.splice(i,1);continue}q.push([p.y+.6,()=>{const[dx,dy]=D[p.d],v=dx==0,e=ease(k),x=p.x-dx*(3+e*6)+ox,y=p.y-(dy>0?3+e*3:dy<0?-e*2:0)+oy;
 if(p.k=='dust'){g.globalAlpha=.9-k*.4;for(let j=0;j<5;j++){const h=hash(j,p.s),s=(j-2)*(v?3.6:2.4)*(1+e*.7),r=(1-Math.abs(j-2)*.16)*(k<.25?1.4+k*5.6:2.8*(1-(k-.25)/.75))*(.8+h*.4);if(r<.5)continue;dustBall(x+s-dx*h*4,y-r*.6-e*(3+h*4)*(v?1:.8),r)}g.globalAlpha=1}
 for(let j=0;j<(p.k?4:3);j++)dot(x+(j-(p.k?1.5:1))*(2+k*p.v)*(v?1.25:1)-dx*k*5*hash(j,p.s,3),y-Math.sin(k*PI)*(2+j%2*3),p.c,k<.6?1.5:1)}])}}
// a small cloud of dust: light on top, darker under it, in whole pixels
const dustBall=(x,y,r)=>{for(let v=-r;v<=r;v+=.5){const w=Math.sqrt(Math.max(0,r*r-v*v));if(w<.3)continue;g.fillStyle=DUST[v<-r*.25?0:v<r*.45?1:2];g.fillRect(Math.round((x-w)*2)/2,Math.round((y+v)*2)/2,Math.round(w*4)/2,.5)}};
// the shade of a cloud, one piece with a loose edge
function shadeCloud(){if(SPR.shade)return SPR.shade;const w=280,h=160,[c,q]=canvas(w,h),d=q.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w*2-1,v=y/h*2-1,e=1-Math.pow(u*u,.9)-Math.pow(v*v,.9)+(noise(x/34,y/24,7)-.5)*1.1+(noise(x/11,y/8,8)-.5)*.35,a=e>.34||e>.16&&(x+y)%2==0?34:0,o=(y*w+x)*4;d.data[o]=24;d.data[o+1]=22;d.data[o+2]=84;d.data[o+3]=a}q.putImageData(d,0,0);return SPR.shade=pic(c,0,0,w,h,1)}
// small pictures of animals and leaves; k is the kind, c the colour, f the step of the movement
const tiny=(k,c,f,x,y,flip)=>{const im=thing(k+c+'_',f);x=Math.round(x*2)/2;y=Math.round(y*2)/2;if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,-im.width/2,y-im.height);g.restore()}else g.drawImage(im,x-im.width/2,y-im.height)};
// on the ground, under everyone
function mapUnder(ox,oy){
 // slow cloud shadows on the ground
 if(['leaf','salt','snow'].includes(cur.weather)){const c=shadeCloud();for(let i=0;i<2;i++){const X=((i*470+T0*9+ox)%940+940)%940-300,Y=((i*330+T0*3+oy)%720+720)%720-180;if(X<W&&Y<H)g.drawImage(c,Math.round(X),Math.round(Y))}}
 const pr=cur.prints??=[];cur.prints=pr.filter(p=>T0-p.t<9);for(const p of cur.prints){const a=Math.min(1,(9-(T0-p.t))/4);g.fillStyle=cur.base=='snow'?`rgba(120,140,190,${.55*a})`:`rgba(150,130,160,${.4*a})`;const v=p.d=='u'||p.d=='d';if(v){g.fillRect(p.x*16+4+ox,p.y*16+8+oy,3,4);g.fillRect(p.x*16+9+ox,p.y*16+12+oy,3,4)}else{g.fillRect(p.x*16+3+ox,p.y*16+10+oy,4,3);g.fillRect(p.x*16+10+ox,p.y*16+13+oy,4,3)}}}
function stepped(x,y){if(!cur||cur.inside)return;if(cur.base=='snow'||cur.base=='salt'){if(cur.at(x,y)=='.')(cur.prints??=[]).push({x,y,d:S.dir,t:T0})}else if(running()&&cur.weather!='rain')(c=>puff(x*16+8,y*16+14,c?'#a87c58':'#8cc667',5,c?'dust':''))(cur.at(x,y)==',');if(cur.weather=='rain')puff(x*16+8,y*16+14,'#9cb9e3',6)}
function critters(){if(cur.crit)return cur.crit;const c=cur.crit=[];if(cur.inside||cur.weather=='rain')return c;const grass=cur.base=='grass'||cur.base=='moss',n=cur.w*cur.h/60;for(let i=0;i<n;i++){const x=Math.floor(hash(i,31)*cur.w),y=Math.floor(hash(i,32)*cur.h);if(cur.solid(x,y)||cur.at(x,y)=='=')continue;const k=grass?i%3?'fly':'bird':i%3==0?'bird':0;if(k)c.push({k,x:x*16+8,y:y*16+8,i,a:0})}return c}
function mapOver(ox,oy,dt=1/60){
 for(const c of critters()){if(c.k=='fly'){const t=T0*.5+c.i*9,X=c.x+Math.sin(t)*22+Math.sin(t*2.7)*7+ox,Y=c.y-10+Math.cos(t*1.3)*12+oy;if(X<0||Y<0||X>W||Y>H)continue;tiny('fly',c.i%4,Math.floor(T0*9+c.i)%2,X,Y+3,Math.cos(t)>0)}
  else{if(!c.a&&Math.hypot(c.x-P.px-8,c.y-P.py-8)<38){c.a=T0;c.d=c.x>P.px?1:-1}const k=c.a?T0-c.a:0;if(k>3){if(k>16&&Math.hypot(c.x-P.px,c.y-P.py)>200)c.a=0;continue}const X=c.x+k*70*(c.d||1)+ox,Y=c.y-k*52+oy;if(X<-8||Y<-8||X>W+8||Y>H+8)continue;const b=cur.base=='salt'||cur.base=='snow'?1:0;if(!c.a){const pk=Math.floor(T0*3+c.i*1.7)%5==0?1:0;g.fillStyle='rgba(30,20,60,.25)';g.fillRect(X-3|0,Y+3|0,7,1.5);tiny('bird',b,pk,X,Y+4,c.i%2)}else tiny('bird',b,2+Math.floor(T0*12)%2,X,Y+3,c.d>0)}}
 if(!cur.inside&&!cur.tint)for(const t of cur.th)if(t.k=='house'&&t.lit){if(!t.im.smoke)continue;const X=t.x*16+(t.w*16-t.im.width)/2+t.im.smoke[0]+ox,Y=t.y*16+16-t.im.height+t.im.smoke[1]+oy;if(X<-20||X>W+20||Y<-30||Y>H+20)continue;for(let i=0;i<5;i++){const k=(T0*.28+i/5)%1,r=2+k*4.5;g.fillStyle=`rgba(232,228,240,${.62*(1-k)})`;g.beginPath();g.arc(Math.round(X+Math.sin(k*4+i)*3+k*12),Math.round(Y-k*30),r,0,7);g.fill()}}
 for(const e of cur.ev){if(e.spr&&e.act&&e.spr!='hat'&&!busy){const near=Math.abs(e.x-S.x)+Math.abs(e.y-S.y)==1&&!P.moving&&S.x+D[S.dir][0]==e.x&&S.y+D[S.dir][1]==e.y;if(near)balloon(e.x*16+8+ox,e.y*16-18+oy,'...')}
  if(e.foe&&!e.boss&&!e.nap){const d=Math.abs(e.x-S.x)+Math.abs(e.y-S.y);if(d<6){if(!e.saw){e.saw=T0;if(!busy)Snd.sfx('ok')}}else if(d>9)e.saw=0;if(e.saw&&T0-e.saw<.9)balloon(e.px+8+ox,e.py-14+oy-Math.max(0,1-(T0-e.saw)*6)*6,'!')}}}
function balloon(x,y,k){g.drawImage(balIm(k=='!'?'!':'.'),Math.round(x)-7,Math.round(y)-7+(OPT.calm?0:Math.round(Math.sin(T0*4))),14,16)}
// people look about, and turn to whoever comes close
function lookDir(e){if(e.still||e.walk||!e.act||busy)return e.dir||'d';const dx=S.x-e.x,dy=S.y-e.y,d=Math.abs(dx)+Math.abs(dy);if(d<=2)return Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u');const h=hash(e.x,e.y,Math.floor(T0/2.4+e.x));return h<.62?e.dir||'d':h<.8?'l':h<.96?'r':'d'}
