// The look of every window, menu and bar. The pictures sit in img/ui.png (made by tools/icons.py, uiart.py, packui.py), uiart.js says where.
// One unit here is one pixel of the map art. Everything is blown up to whole pixels first and then fitted to the screen, so pixels stay even.
const FACE_="Galmuri11, 'MS Gothic', monospace",GOLD_='#ffe08a',PALE='#b8ccff',DIM='#8490c4',BAD='#ff9a86',GOOD='#b8f58a';
let UIM=0,UIS=null;const SKIN=new Map();
function uiFit(){const m=clamp(Math.ceil(u.getTransform().a-.03),1,4),s=ART.ui;if(!s||!s.naturalWidth)return;if(m==UIM&&UIS)return;UIM=m;SKIN.clear();const[c,q]=canvas(s.width*m,s.height*m);q.drawImage(s,0,0,c.width,c.height);UIS=c}
function fit(cv,sx,sy,sw,sh,x,y,w,h){u.imageSmoothingEnabled=true;u.imageSmoothingQuality='medium';u.drawImage(cv,sx,sy,sw,sh,x,y,w,h);u.imageSmoothingEnabled=false}
// one picture from the sheet; s is the size, 1 = as drawn
function spr(n,x,y,s=1){const a=UIA[n];if(!a||!UIS)return;fit(UIS,a[0]*UIM,a[1]*UIM,a[2]*UIM,a[3]*UIM,x,y,a[2]*s,a[3]*s)}
function sprC(n,x,y,s=1){const a=UIA[n];if(a)spr(n,x-a[2]*s/2,y-a[3]*s/2,s)}
// ---------- skins: a window of any size is painted once and kept
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const GLASS=[['Blue','#4a6ed6','#2a4298','#151a4c'],['Plum','#8a4a9c','#542a72','#22103c'],['Forest','#3c8a70','#1f5654','#0e2434'],['Slate','#5c6a8c','#363f60','#171a32'],['Ember','#b0584c','#6c2c44','#281030']];
function mixh(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),C=p(b);return A.map((v,i)=>v+(C[i]-v)*t)}
// a soft run of colours, in steps with a dither between them
function wash(q,x,y,w,h,cs,steps=14,f){const im=q.createImageData(w,h),d=im.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){let t=f?f(i/w,j/h,i,j):j/h;t=clamp((Math.floor(clamp(t,0,1)*steps+(BAYER[(j&3)*4+(i&3)]+.5)/16*.9)/steps),0,1)*(cs.length-1);const a=Math.min(cs.length-2,Math.floor(t)),c=mixh(cs[a],cs[a+1],t-a),o=(j*w+i)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}const[c,p]=canvas(w,h);p.putImageData(im,0,0);q.drawImage(c,x,y)}
function tile(q,n,x,y,w,h){const a=UIA[n];q.save();q.beginPath();q.rect(x,y,w,h);q.clip();for(let j=0;j<h;j+=a[3])for(let i=0;i<w;i+=a[2])q.drawImage(ART.ui,a[0],a[1],a[2],a[3],x+i,y+j,a[2],a[3]);q.restore()}
// corners stay as they are, the sides are stretched (or repeated when rep is set)
function nine(q,n,x,y,w,h,rep){const[X,Y,W_,H_,s]=UIA[n],sh=Math.min(s,Math.floor(h/2)),sw=Math.min(s,Math.floor(w/2)),d=(a,b,c,e,f,g_,i,j)=>{if(i>0&&j>0)q.drawImage(ART.ui,X+a,Y+b,c,e,x+f,y+g_,i,j)};const mw=W_-2*s,mh=H_-2*s;
 const row=(sy,sh_,dy,dh)=>{if(rep){for(let i=0;i<w-2*s;i+=mw){const k=Math.min(mw,w-2*s-i);d(s,sy,k,sh_,s+i,dy,k,dh)}}else d(s,sy,mw,sh_,sw,dy,w-2*sw,dh);d(0,sy,sw,sh_,0,dy,sw,dh);d(W_-sw,sy,sw,sh_,w-sw,dy,sw,dh)};
 if(H_==h)return row(0,H_,0,h);row(0,sh,0,sh);row(H_-sh,sh,h-sh,sh);if(mh>0)row(s,mh,sh,h-2*sh)}
const glass=(q,w,h,i)=>{const c=GLASS[OPT.col||0]||GLASS[0];wash(q,i,i,w-2*i,h-2*i,c.slice(1),Math.max(8,Math.round(h/12)));tile(q,'pattern',i,i,w-2*i,h-2*i);q.fillStyle='rgba(6,6,34,.42)';q.fillRect(i,i,w-2*i,3);q.fillRect(i,i,2,h-2*i);q.fillStyle='rgba(6,6,34,.2)';q.fillRect(i,i+3,w-2*i,2)};
const WARM={marthe:['#6a3038','#d88a4c'],fenn:['#3c2838','#b8643c'],greet:['#3c2450','#a8689c'],lise:['#3a4a3c','#a8b06c'],ansel:['#34304c','#8c84a4'],sela:['#1c4058','#6cb0b0'],jory:['#1c3458','#6c94bc'],kate:['#4c2c48','#cc7c88'],host:['#2c1438','#8a4470'],hilde:['#3c3048','#b09490'],tobin:['#2c2c48','#8c8ca8'],ivo:['#2a2e44','#7c88a4'],odo:['#1c4440','#6cb07c'],hat:['#24304c','#7c9c8c'],pim:['#1c2c6c','#6c9ce4']};
const SK={
 win(q,w,h){glass(q,w,h,5);nine(q,'win',0,0,w,h)},
 small(q,w,h){glass(q,w,h,3);nine(q,'small',0,0,w,h)},
 plate(q,w,h){nine(q,'plate',0,0,w,h)},
 sign(q,w,h){nine(q,'sign',0,0,w,h,1)},
 slot(q,w,h){wash(q,2,2,w-4,h-4,['#0c0e30','#1c2460','#2c3c88'],8);q.fillStyle='rgba(4,4,24,.5)';q.fillRect(3,3,w-6,3);q.fillRect(3,3,2,h-6);nine(q,'slot',0,0,w,h)},
 gauge(q,w,h){nine(q,'gauge',0,0,w,h)},
 rim(q,w,h){nine(q,'slot',0,0,w,h)},
 tag(q,w,h){tag_(q,w,h,'#f0f4ff','#8ca4e8',['#3a4c9c','#1a2058'])},
 hot(q,w,h){tag_(q,w,h,'#ffe08a','#e0784c',['#b03450','#561440'])},
 // the letters: paper that has been carried around for years
 paper(q,w,h){const im=q.createImageData(w,h),d=im.data,C=[[255,248,224],[250,238,206],[242,224,182],[228,200,148],[204,166,112],[150,108,76]];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=2+noise(y/6,1,3)*3,r=w-3-noise(y/6,9,3)*3,t=2+noise(x/7,5,4)*3,b=h-3-noise(x/7,7,4)*3;if(x<l||x>r||y<t||y>b)continue;const e=Math.min(x-l,r-x,y-t,b-y);let v=e<1.2?5:clamp(2.6-e/7,0,2.6)+(noise(x/23,y/23,6)-.45)*1.5+(Math.abs(y-Math.round(h*.52))<1?.9:0);v=Math.floor(v+(BAYER[(y&3)*4+(x&3)]/16-.3)*.8);const c=C[clamp(v,0,5)],o=(y*w+x)*4;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}q.putImageData(im,0,0);
  for(const Y of[9,h-16])for(let i=14;i<w-26;i+=24)for(let k=0;k<7;k++){q.fillStyle=(i-14)%48?'#4060ac':'#cc4848';q.fillRect(i+6-k,Y+k,13,1)}}};
function tag_(q,w,h,a,b,c){const H=h-7;q.fillStyle='#0c0a26';q.fillRect(2,0,w-4,H);q.fillRect(0,2,w,H-4);q.fillRect(1,1,w-2,H-2);q.fillStyle=a;q.fillRect(3,1,w-6,H-2);q.fillRect(1,3,w-2,H-6);q.fillRect(2,2,w-4,H-4);q.fillStyle=b;q.fillRect(3,H-2,w-6,1);q.fillRect(w-2,4,1,H-7);wash(q,3,3,w-6,H-6,c,6);const m=w>>1;for(let i=0;i<7;i++){q.fillStyle='#0c0a26';q.fillRect(m-7+i,H-1+i,14-2*i,1);if(i<5){q.fillStyle=i<1?c[1]:a;q.fillRect(m-5+i,H-2+i,10-2*i,1)}}for(let i=0;i<4;i++){q.fillStyle=c[1];q.fillRect(m-4+i,H-3+i,8-2*i,1)}}
function skin(k,w,h){w=Math.round(w);h=Math.round(h);const K=k+w+'x'+h+(k=='win'||k=='small'?OPT.col||0:'');let c=SKIN.get(K);if(c)return c;const[b,q]=canvas(w,h);if(k.startsWith('of_')){const p=WARM[k.slice(3)]||['#1c2c6c','#6c9ce4'];wash(q,0,0,w,h,[p[0],p[1]],9,(x,y)=>clamp(1.02-Math.hypot(x-.5,(y-.42)*.9)*1.5,0,1));q.globalAlpha=.9;tile(q,'pattern',0,0,w,h);q.globalAlpha=1;q.fillStyle='rgba(8,6,30,.35)';q.fillRect(0,0,w,3);q.fillRect(0,0,3,h)}else SK[k](q,w,h);
 const[d,p]=canvas(w*UIM,h*UIM);p.drawImage(b,0,0,w*UIM,h*UIM);SKIN.set(K,d);if(SKIN.size>60)SKIN.delete(SKIN.keys().next().value);return d}
function pane(k,x,y,w,h,ky=1){if(!UIS)return;const c=skin(k,w,h);if(ky<1)fit(c,0,0,c.width,c.height,x,y+h*(1-ky)/2,w,h*ky);else fit(c,0,0,c.width,c.height,x,y,w,h)}
// a window. o: 0..1 while it is still unfolding
function win(x,y,w,h,o=1){u.fillStyle='rgba(6,6,24,.28)';if(o>=1){u.fillRect(x+6,y+h-1,w-8,4)}pane(w>=120&&h>=64?'win':'small',x,y,w,h,o)}
const unfold=t=>OPT.calm?1:clamp((T0-t)/.11,.08,1);
// ---------- words
const FS=()=>OPT.big?24:18,LH=()=>OPT.big?34:29;
function font(s,thin){u.font=(thin?'400 ':'700 ')+(s||FS())+'px '+FACE_;u.textBaseline='alphabetic'}
function txt(s,x,y,c='#ffffff',sz,al){font(sz);u.textAlign=al||'left';const o=Math.max(1.5,(sz||FS())/12);u.fillStyle='rgba(8,8,38,.9)';u.fillText(s,x+o,y+o);u.fillText(s,x,y+o);u.fillStyle=c;u.fillText(s,x,y);u.textAlign='left'}
const wide=(s,z)=>{font(z);return u.measureText(s).width};
// numbers and titles that stand on the picture itself: a dark line all around
function loud(s,x,y,c='#ffffff',sz=36,al='center',edge='#1c0c34'){font(sz);u.textAlign=al;const o=sz/12;u.fillStyle=edge;for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1],[0,2],[1,2],[-1,2]])u.fillText(s,x+a*o,y+b*o);u.fillStyle=c;u.fillText(s,x,y);u.textAlign='left'}
function wrap(s,w,sz,thin){font(sz,thin);const out=[];for(const para of String(s).split('\n')){let l='';for(const wd of para.split(' ')){const t=l?l+' '+wd:wd;if(u.measureText(t).width>w&&l){out.push(l);l=wd}else l=t}out.push(l)}return out}
function img(im,x,y,s=2){u.drawImage(im,x,y,im.width*s,im.height*s)}
function plate(s,x,y,c=GOLD_){const w=Math.round(wide(s,18))+48;pane('plate',x,y,w,34);txt(s,x+w/2,y+23,c,18,'center');return w}
// the bar of light behind the chosen line, and the glove that points at it
function hi(x,y,w,h,hand=1){const a=OPT.calm?1:.84+.16*Math.sin(T0*5),G=(c,r)=>{const g=u.createLinearGradient(x,0,x+w,0);g.addColorStop(0,`rgba(${c},${r*a})`);g.addColorStop(.6,`rgba(${c},${r*a*.6})`);g.addColorStop(1,`rgba(${c},${r*a*.16})`);return g};u.fillStyle=G('146,190,255',.55);u.fillRect(x,y+2,w,h-4);u.fillStyle=G('255,226,140',1);u.fillRect(x+1,y+1,w-2,1.5);u.fillRect(x+1,y+h-2.5,w-2,1.5);if(hand)glove(x-19,y+h/2-13)}
function glove(x,y){spr('i_hand',x+(OPT.calm?0:Math.round(Math.sin(T0*7)*1.6)),y)}
// ---------- bars. key: a name for this bar, then it runs to its new value instead of jumping there
const GA={hp:['#ecffc4','#b0f484','#62d062','#3aa85a','#2a804c','#1c5644'],low:['#fff0b8','#ffbc64','#f48440','#d0503a','#9c3240','#641e3c'],mp:['#dcf6ff','#98d4ff','#5aa4f8','#4078e0','#3256b4','#263c84'],foe:['#ffd8c8','#ff9a8a','#ec5060','#c83450','#942248','#5c163c'],xp:['#fffbd8','#ffe88c','#f8c04c','#dc943c','#a86434','#6c3c30']},GV={};
function gauge(x,y,w,k,kind,key){k=clamp(k||0,0,1);let v=k,t=k;if(key){const g=GV[key]||(GV[key]={v:k,t:k,at:T0}),dt=T0-g.at;if(dt>.6||dt<0){g.v=g.t=k}else{g.v+=(k-g.v)*Math.min(1,dt*12);g.t=g.t>g.v?Math.max(g.v,g.t-dt*.55):g.v}g.at=T0;v=g.v;t=g.t}
 const X=x+5,L=w-10,f=Math.round(L*v),l=Math.round(L*t);u.fillStyle='#0a0822';u.fillRect(x+3,y+3,w-6,8);if(l>f){u.fillStyle='#fff4d8';u.fillRect(X+f,y+4,l-f,6)}const c=GA[kind=='hp'&&k<.3?'low':kind];[1,1,1,1,1,1].reduce((o,hh,i)=>{u.fillStyle=c[i];u.fillRect(X,y+4+o,f,hh+.3);return o+hh},0);if(f>2){u.fillStyle=c[0];u.fillRect(X+f-1,y+4,1,6);u.fillStyle='rgba(10,8,34,.22)';for(let i=12;i<f-1;i+=12)u.fillRect(X+i,y+4,1,6)}pane('gauge',x,y,w,14)}
// ---------- a friend: face, name, HP and MP. Used in the menu, the bag and the fights
function faceBox(p,x,y,s,mood,dim,shake_=0){pane('of_'+p,x+2,y+2,s-4,s-4);u.save();u.beginPath();u.rect(x+2,y+2,s-4,s-4);u.clip();if(dim)u.globalAlpha=.4;const f=face(p,mood,1,lids(p)),k=(s-4)/64*(p=='hat'?.94:1);img(f,x+2+((s-4)-f.width*k)/2+shake_,y+2+(p=='hat'?(s-4)*.04:(s-4)-f.height*k),k);u.restore();pane('rim',x,y,s,s)}
const mood_=p=>{const r=S.hp[p]/stat(p).hp;return S.hp[p]<=0?'shut':r<.3?'sad':''};
// three sizes: tall (main menu), line (bag), tile (fights, and the bag on a phone)
function card(p,x,y,w,h,kind,o={}){const s=stat(p),hp=S.hp[p],low=hp<s.hp*.3,K=(o.key||'m')+p,nm=p=='hat'&&(kind!='tall'||OPT.big)?'Hat':NAME[p];
 if(kind=='tall'){const b=w<240?64:86,f=y+(h-b)/2,X=x+b+16,W_=w-b-16;faceBox(p,x,f,b,o.mood??mood_(p));txt(nm,X,f+(h<92?14:17),GOLD_);const lv='Level '+S.lvl;if(w>330){txt(lv,x+w,f+(h<92?14:17),'#ffffff',18,'right')}else txt(''+S.lvl,x+w,f+(h<92?14:17),'#ffffff',18,'right');
  const n=wide('888/888',18)+4,row=(ic,yy,v,m,k)=>{spr(ic,X-1,yy-1);gauge(X+20,yy,W_-n-28,v/Math.max(1,m),k,K+k);txt(v+'/'+m,x+w,yy+13,k=='hp'&&low?BAD:'#ffffff',18,'right')},st=h<92?20:22,y2=f+(h<92?24:27);row('t_heart',y2,hp,s.hp,'hp');row('t_drop',y2+st,S.mp[p],s.mp,'mp');row('t_star',y2+st*2,Math.round(S.xp),need(S.lvl),'xp');return}
 const b=kind=='line'?h-8:60,X=x+b+8,sh=(o.shake||0);faceBox(p,x+2,y+4,b,o.mood??mood_(p),hp<=0,sh);
 if(kind=='line'){txt(nm,X+4,y+20,GOLD_);const r=(ic,yy,v,m,k)=>{spr(ic,X+2,yy-1);gauge(X+21,yy,x+w-X-64,v/Math.max(1,m),k,K+k);txt(v,x+w-2,yy+13,k=='hp'&&low?BAD:'#ffffff',18,'right')};r('t_heart',y+h-38,hp,s.hp,'hp');r('t_drop',y+h-19,S.mp[p],s.mp,'mp');return}
 txt(nm,X+2,y+22,GOLD_);if(o.state){spr(o.state[0],X,y+32);txt(o.state[1],X+19,y+46,o.state[2],18)}
 const r=(ic,yy,v,m,k)=>{spr(ic,x+2,yy-1);gauge(x+20,yy,w-62,v/Math.max(1,m),k,K+k);txt(v,x+w-3,yy+13,k=='hp'&&low?BAD:'#ffffff',18,'right')};r('t_heart',y+h-44,hp,s.hp,'hp');r('t_drop',y+h-22,S.mp[p],s.mp,'mp')}
// ---------- a short message that goes away by itself
let toast_=null;function toast(t,ic){toast_={t,ic,at:T0}}
function drawToast(){if(!toast_)return;const k=T0-toast_.at;if(k>1.7||k<0){toast_=null;return}const s=OPT.calm?1:k<.16?k/.16:k>1.5?(1.7-k)/.2:1,w=wide(toast_.t,18)+74,x=(UW-w)/2,y=Math.round(UH*.5)-22;u.globalAlpha=s;pane('small',x,y,w,44);spr(toast_.ic,x+14,y+10);txt(toast_.t,x+48,y+28);u.globalAlpha=1}
// ---------- the name of a place, on a wooden sign that comes down on two chains
function signboard(t,s,sw=0){const w=Math.round(wide(t,24))+84,x=(UW-w)/2,y=-52+70*s;u.save();u.translate(UW/2,-10);u.rotate(sw);u.translate(-UW/2,10);for(const cx of[x+20,x+w-28])for(let yy=y-10;yy>-16;yy-=12)spr('chain',cx,yy);pane('sign',x,y,w,44);font(24);u.textAlign='center';u.fillStyle='#4a2030';u.fillText(t,UW/2,y+32);u.fillText(t,UW/2+2,y+32);u.fillStyle='#fff0c4';u.fillText(t,UW/2,y+30);u.textAlign='left';u.restore()}
// a picture of its own (the logo), in even pixels
const LOGO={};function logo(n,x,y){const s=ART[n];if(!s||!s.naturalWidth)return;let c=LOGO[n];if(!c||c.m!=UIM){const[d,q]=canvas(s.width*UIM,s.height*UIM);q.drawImage(s,0,0,d.width,d.height);c=LOGO[n]={cv:d,m:UIM}}fit(c.cv,0,0,c.cv.width,c.cv.height,x,y,s.width,s.height)}
function glint(x,y,k){const r=Math.sin(k*Math.PI)*7;u.fillStyle='#ffffff';u.fillRect(x-r,y-.75,2*r,1.5);u.fillRect(x-.75,y-r,1.5,2*r);u.fillRect(x-1.5,y-1.5,3,3)}
