// Engine: two canvases. #w is the pixel world, #u is the window layer at twice that size, drawn at screen resolution.
// Upright phones get a 240 px wide, tall world with the windows stacked. Wide screens get up to 430x240.
let W=320,H=240,UW=640,UH=480,PORT=false,OX=0;const $=i=>document.getElementById(i),wc=$('w'),uc=$('u'),g=wc.getContext('2d'),u=uc.getContext('2d');
const DBG={speed:1};
const OPT=Object.assign({vol:7,text:2,big:0,calm:0,run:1},(()=>{try{return JSON.parse(localStorage.innOpt||'{}')}catch(e){return{}}})());
const runLabel=()=>{const b=document.querySelector('[data-k=run]');if(b)(b.querySelector('span')||b).textContent=OPT.run?'Walk':'Run'};const saveOpt=()=>{runLabel();helpLine();try{localStorage.innOpt=JSON.stringify(OPT)}catch(e){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms/DBG.speed));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
let S=null,cur=null,mode='title',busy=0,T0=0,fadeV=1,flash=0,shakeT=0,cam={x:0,y:0};
const stack=[]; // windows on screen, the last one gets the keys
const keys={};
// ---------- sizing
function size(){const box=$('game').getBoundingClientRect(),d=window.devicePixelRatio||1,r=box.width/Math.max(1,box.height);PORT=r<1;if(PORT){UW=480;UH=clamp(Math.round(240/r)*2,600,880)}else{UH=480;UW=clamp(Math.round(240*r)*2,640,860)}W=UW/2;H=UH/2;OX=(UW-640)/2;if(wc.width!=W*2||wc.height!=H*2){wc.width=W*2;wc.height=H*2;g.setTransform(2,0,0,2,0,0);g.imageSmoothingEnabled=false;titleBg=null;if(cur)snap()}
 const k=Math.min(box.width/UW,box.height/UH);uc.style.width=wc.style.width=UW*k+'px';uc.style.height=wc.style.height=UH*k+'px';uc.width=Math.round(UW*k*d);uc.height=Math.round(UH*k*d);u.setTransform(k*d,0,0,k*d,0,0);uiFit()}
addEventListener('resize',size);runLabel();
// ---------- windows (how they look: ui.js)
const push=w=>{stack.push(w);return w},drop=w=>{const i=stack.indexOf(w);if(i>=0)stack.splice(i,1)};
const NAME={pim:'Pim',hat:'Odo’s Hat',ivo:'Ivo',odo:'Odo',host:'The Hostess',marthe:'Marthe',fenn:'Fenn',greet:'Mayor Greet',lise:'Lise',ansel:'Brother Ansel',sela:'Sela',jory:'Jory',kate:'Kate',tobin:'The Hero',hilde:'Hilde'};
// the box at the bottom: bx,by,bw,bh, where the text starts and how wide it is
const NLINES=()=>PORT?6:4;function sayBox(f,n=9){const bw=Math.min(UW-12,736),bh=Math.max(f?170:96,48+Math.min(n,NLINES())*LH());return{x:(UW-bw)/2,y:UH-bh-6,w:bw,h:bh,tx:f?180:26,tw:bw-(f?180:26)-24}}
let sayT=-9; // when a text box was last on the screen, so that it only unfolds the first time
function sayDraw(b,who,name,act,ky){win(b.x,b.y,b.w,b.h,ky);if(ky<1)return;if(act){pane('of_'+who,b.x+13,b.y+13,144,144);portrait(act,b.x+13,b.y+13);pane('rim',b.x+11,b.y+11,148,148)}if(who)plate(name||NAME[who],b.x+(act?166:16),b.y-21)}
const line1=(b,n)=>Math.round(b.y+(b.h-Math.max(n,2)*LH())/2+LH()*.5+FS()/3);
// say('marthe','text|next page') — who may be null for narration
// A mood in brackets changes the face from there on: say('marthe','[happy]Good morning! [sad]Your friend?'). [calm] is the normal face.
function say(who,text,o={}){return new Promise(async res=>{const f=who&&!o.noface,A={};let mood=o.mood||'';
 for(const raw of text.split('|')){const{s:page,marks}=moods(raw);let seen=0,mk=0;const NL=NLINES(),all=wrap(page,sayBox(f).tw);for(let i=0;i<all.length;i+=NL){const ls=all.slice(i,i+NL),all_=ls.join(''),tot=all_.length;
  // where in this box the moods change
  const turns=[];for(let c=0;c<=tot;c++){while(mk<marks.length&&marks[mk].at<=seen&&(c<tot||i+NL>=all.length))turns.push({at:c,...marks[mk++]});if(c<tot&&all_[c].trim())seen++}
  await new Promise(r=>{let n=0,t=T0,blip=0;const t0=T0-sayT<.25?-9:T0,w=push({
   draw(){const b=sayBox(f,all.length),ky=unfold(t0);sayT=T0;if(ky<1){t=T0;return sayDraw(b,who,o.name,f&&acting(A,who,mood,null),ky)}
    if(n<tot){n+=(T0-t)*[18,34,60,999][OPT.text];t=T0;if(n-blip>3){blip=n;if(OPT.text<3)Snd.blip(who)}}
    while(turns.length&&turns[0].at<=n){const q=turns.shift();if(q.m!==null)mood=q.m;if(q.b)emote(who,q.b)}
    const on=n<tot&&OPT.text<3;sayDraw(b,who,o.name,f&&acting(A,who,mood,on?/[\p{L}\d]/u.test(all_[Math.floor(n)]||'')&&Math.floor(n/4)%2==0:null),1);
    let left=n,yy=line1(b,ls.length);for(const l of ls){if(left<=0)break;txt(l.slice(0,Math.ceil(left)),b.x+b.tx,yy,o.col||'#ffffff');left-=l.length;yy+=LH()}
    if(n>=tot)spr('next',b.x+b.w-38,b.y+b.h-27+(OPT.calm?0:Math.round(Math.abs(Math.sin(T0*4))*4)))},
   key(k){if(k=='ok'||k=='no'){if(n<tot)n=tot;else{for(const q of turns)if(q.m!==null)mood=q.m;drop(w);r()}}}})})}}
 res()})}
const note=(t,o)=>say(null,t,o);
// a list to choose from. items: text or {t, r, dis, ic, bar}. ic: an icon from ui.png, r: text on the right, bar: 0..1 as blocks. resolves the index, or -1 when cancelled
// o: x,y,w, lh (height of a line), rows, cols, at, h (fixed height), title, mp (a drop after the number), cancel, move, key, extra(i), cell(item,i,x,y,w,h,on)
const ROWH=()=>PORT?42:32,PAD_=14;
function list(items,o={}){return new Promise(res=>{items=items.map(i=>typeof i=='string'?{t:i}:i);const cols=o.cols||1,lh=o.lh||ROWH(),ico=items.some(i=>i.ic),big=ico&&lh>=36&&!o.small,is=big?32:24,pre=ico?is+10:0,fs=o.fs||18;
 const w=o.w||Math.max(...items.map(i=>wide(i.t,FS())+(i.r?wide(i.r,FS())+26:0)))+pre+68,tr=Math.ceil(items.length/cols),rows=Math.min(o.rows||Math.max(3,Math.floor((UH-60)/lh)),tr),h=o.h||rows*lh+2*PAD_,X0=o.x??(UW-10-w),Y0=o.y??(sayBox(o.face,o.face?9:o.nl||9).y-h-(o.face?PORT?30:8:6)),t0=o.still?-9:T0;let x=X0,y=Y0,i=clamp(o.at||0,0,items.length-1),top=0;const cw=(w-2*PAD_)/cols,tz=items.every(i=>wide(i.t,FS())+(i.bar?150:i.r!==undefined&&i.r!==''?wide(i.r,FS())+(o.tail?40:20):6)+14+pre<=cw)?FS():18;
 const fin=v=>{drop(me);res(v)},go_=n=>{if(n==i||n<0||n>=items.length)return;i=n;Snd.sfx('move');o.move&&o.move(i)},mv=d=>{let n=i+d*cols;if(cols==1)n=(n+items.length)%items.length;else if(n>=items.length&&Math.floor(i/cols)<tr-1)n=items.length-1;go_(n)},inset=r=>o.mid&&r==tr-1?(tr*cols-items.length)*cw/2:0;o.move&&o.move(i);
 const me=push({draw(){x=clamp(X0,2,Math.max(2,UW-w-2));y=clamp(Y0,2,Math.max(2,UH-h-2));const ky=unfold(t0),r0=Math.floor(i/cols);if(r0<top)top=r0;if(r0>=top+rows)top=r0-rows+1;if(!o.bare)win(x,y,w,h,ky);if(ky<1)return;if(o.title)plate(o.title,x+14,y-21);
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const n=(top+r)*cols+c,it=items[n];if(!it)break;const X=x+PAD_+inset(top+r)+c*cw,yy=y+PAD_+r*lh,on=n==i,m=yy+lh/2;if(o.cell){o.cell(it,n,X,yy,cw,lh,on);continue}
    if(on)hi(X-2,yy,cw+(tr>rows&&cols==1?-8:4),lh);if(it.ic){if(it.dis)u.globalAlpha=.4;spr((big?'j_':'i_')+it.ic,X+12,m-is/2);u.globalAlpha=1}txt(it.t,X+14+pre,m+tz/3,it.dis?DIM:on?'#ffffff':'#e8eeff',tz);
    const R=X+cw-(tr>rows?16:8);if(it.bar)for(let k=0;k<10;k++){const on_=k<Math.round(it.bar()*10),bx=R-140+k*14,bh=6+k*1.1;u.fillStyle='#0a0822';u.fillRect(bx-1,m+7-bh-1,12,bh+2);u.fillStyle=on_?'#f8c04c':'#34408c';u.fillRect(bx,m+7-bh,10,bh);u.fillStyle=on_?'#fff0b0':'#4858a8';u.fillRect(bx,m+7-bh,10,2)}
    else if(it.r!==undefined&&it.r!==''){let q=R;if(o.tail){spr('t_'+o.tail,R-16,m-8);q-=20}txt(it.r,q,m+tz/3,it.dis?DIM:it.rc||GOLD_,tz,'right')}}
   if(tr>rows){const H_=h-2*PAD_,a=H_*rows/tr,b=y+PAD_+(H_-a)*top/Math.max(1,tr-rows);u.fillStyle='#0a0822';u.fillRect(x+w-18,y+PAD_,5,H_);u.fillStyle='#dc943c';u.fillRect(x+w-17,b,3,a);u.fillStyle='#ffe88c';u.fillRect(x+w-17,b,3,3);if(top>0){u.save();u.translate(x+w/2,y+9);u.scale(1,-1);sprC('next',0,0);u.restore()}if(top+rows<tr)sprC('next',x+w/2,y+h-9)}o.extra&&o.extra(i)},
  key(k){if(k=='up')mv(-1);else if(k=='down')mv(1);else if(cols>1&&(k=='left'||k=='right'))go_(i+(k=='left'?-1:1));else if(k=='ok'){if(items[i].dis){Snd.sfx('no');return}Snd.sfx('ok');fin(i)}else if(k=='no'&&o.cancel!==false){Snd.sfx('back');fin(-1)}else o.key&&o.key(k,i)},
  tap(X,Y){if(X>x&&X<x+w&&Y>y+PAD_&&Y<y+h-PAD_){const r=top+Math.floor((Y-y-PAD_)/lh),n=r*cols+clamp(Math.floor((X-x-PAD_-inset(r))/cw),0,cols-1);if(items[n]){if(n!=i){i=n;o.move&&o.move(i)}me.key('ok')}}else if(!(X>x&&X<x+w&&Y>y&&Y<y+h))me.key('no')}})})}
async function ask(who,text,items,o={}){const p=say2(who,text);const i=await list(items,{...o,y:undefined,w:undefined,face:who,nl:wrap(moods(text).s,sayBox(who).tw).length});drop(p);sayT=T0;return i}
// a text box that stays up while a choice is open
function say2(who,raw){const A={},{s:text,marks}=moods(raw),mood=marks.length?marks[0].m||'':'',t0=T0-sayT<.25?-9:T0;return push({draw(){const ls=wrap(text,sayBox(who).tw).slice(0,NLINES()),b=sayBox(who,ls.length),ky=unfold(t0);sayT=T0;sayDraw(b,who,'',who&&acting(A,who,mood),ky);if(ky>=1)ls.forEach((l,i)=>txt(l,b.x+b.tx,line1(b,ls.length)+i*LH()))},key(){}})}
async function fade(to,ms=350){const a=fadeV,n=12;for(let i=1;i<=n;i++){fadeV=a+(to-a)*i/n;await sleep(ms/n)}}
function shake(t=.3){if(!OPT.calm){shakeT=T0+t;rumble(t)}}
// ---------- state
const VILL=['marthe','fenn','greet','lise','ansel','sela','jory','kate'],HOME={marthe:'hollen',fenn:'hollen',greet:'hollen',lise:'hollen',ansel:'hollen',sela:'marl',jory:'marl',kate:'marl'};
function fresh(){return{v:1,run:newRun(),map:'road',x:3,y:8,dir:'r',party:['pim'],hp:{pim:42},mp:{pim:12},lvl:1,xp:0,coins:24,items:{bread:2},letters:{hanne:1,corvin:1,pell:1,biscuit:1},foes:{},flags:{},gone:[],ledger:[],nights:0,last:null,wpn:0,bonus:0,region:'hollen',scraps:0,time:0}}
const F=(k,v)=>v===undefined?S.flags[k]:(S.flags[k]=v);
const alive=id=>!S.gone.includes(id);
const BASE={pim:{hp:42,mp:12,atk:9,def:4,gh:8,gm:2,ga:2,gd:1},hat:{hp:30,mp:18,atk:6,def:3,gh:6,gm:3,ga:1.4,gd:1},ivo:{hp:58,mp:8,atk:11,def:6,gh:10,gm:1.5,ga:2.2,gd:1.4}};
function stat(id){const b=BASE[id],l=S.lvl-1;return{hp:Math.round(b.hp+b.gh*l+S.bonus),mp:Math.round(b.mp+b.gm*l),atk:Math.round(b.atk+b.ga*l+(id=='pim'?S.wpn*4:S.wpn*2)),def:Math.round(b.def+b.gd*l+(F('scarf')&&id=='pim'?3:0))}}
function healAll(){for(const p of S.party){const s=stat(p);S.hp[p]=s.hp;S.mp[p]=s.mp}}
function join(id){if(!S.party.includes(id)){S.party.push(id);const s=stat(id);S.hp[id]=s.hp;S.mp[id]=s.mp}trail.length=0}
const need=l=>Math.round(26*Math.pow(l,1.6));
// ---------- maps
class Map_{constructor(w,h,fill,o){Object.assign(this,{w,h,inside:0,weather:null,tint:null,song:'hollen'},o);this.t=new Array(w*h).fill(fill);this.th=[];this.ev=[];this.sol=new Set();this.over=new Set()}
 at(x,y){return x<0||y<0||x>=this.w||y>=this.h?undefined:this.t[y*this.w+x]}
 r(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<this.w&&j<this.h)this.t[j*this.w+i]=c;return this}
 path(pts,w,c){for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[d,e]=pts[i+1],n=Math.max(Math.abs(d-a),Math.abs(e-b));for(let k=0;k<=n;k++)this.r(Math.round(a+(d-a)*k/n),Math.round(b+(e-b)*k/n),w,w,c)}return this}
 put(k,x,y,v=0){const d=THING[k];const ic=this.base=='salt'||this.base=='snow';if(k=='sign')v={moss:1,salt:2,snow:3}[this.base]||0;this.th.push({im:thing(ic&&k=='rock'?'srock':k,k=='dead'&&this.base=='snow'?v%3+3:v),x,y,w:d[2]||1,wall:(d[5]||{}).wall,k});for(let j=0;j<d[3];j++)for(let i=0;i<d[2];i++)this.sol.add((x+i)+','+(y-j));return this}
 // the counter of an inn or a shop: one piece with a corner, from the left wall to tile 5 and then up to the back wall. People can be talked to over it
 bar(v){this.th.push({im:thing('bar',v),x:1,y:6,w:5,k:'bar'});for(const c of['1,6','2,6','3,6','4,6','5,6','5,5','5,4','5,3']){this.sol.add(c);this.over.add(c)}return this}
 // a chair on each side of a table that is two tiles wide, turned to the table and pushed a little under it
 seat(x,y){for(const[v,X,s]of[[1,x-1,.12],[2,x+2,-.12]]){this.th.push({im:thing('chair',v),x:X+s,y:y-.06,w:1,k:'chair'});this.sol.add(X+','+y)}return this}
 hang(k,x,y,v=0){const im=thing(k,v);this.th.push({im,x,y,w:1,wall:1,k});return this}
 house(x,y,w,door,o,fn){const im=house({w,door,...o});this.th.push({im,x,y,w,k:'house',lit:o.lit});for(let j=0;j<3;j++)for(let i=0;i<w;i++)this.sol.add((x+i)+','+(y-j));if(fn)this.ev.push({x:x+door,y,bump:fn,act:fn,door:/\bgo\(/.test(fn)?2:1});return this}
 exit(x,y,w,h,map,tx,ty,dir){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.ev.push({x:x+i,y:y+j,way:i||j?0:[w,h],step:()=>go(map,tx+(w>1?i:0),ty+(h>1?j:0),dir)});return this}
 who(id,x,y,dir,fn,o={}){if(VILL.includes(id)&&!alive(id))return this;this.ev.push({x,y,spr:id,dir,home:dir,solid:1,act:fn,...o});return this}
 foe(id,x,y,o={}){if(S.foes[id])return this;this.ev.push({x,y,foe:id,px:x*16,py:y*16,...o});return this}
 look(x,y,fn){this.ev.push({x,y,act:typeof fn=='string'?()=>note(fn):fn});return this}
 chest(id,x,y,fn){this.put('chest',x,y,F('c_'+id)?1:0);this.ev.push({x,y,act:async()=>{if(F('c_'+id))return note('Empty.');F('c_'+id,1);Snd.sfx('chest');refresh();await fn()}});return this}
 scatter(list,seed,n,ok){let k=0;for(let i=0;i<n*12&&k<n;i++){const x=Math.floor(hash(i,1,seed)*this.w),y=Math.floor(hash(i,2,seed)*this.h);if(this.at(x,y)=='.'&&!this.sol.has(x+','+y)&&!this.ev.some(e=>Math.abs(e.x-x)<2&&Math.abs(e.y-y)<2)&&(!ok||ok(x,y))){const q=list[i%list.length];this.put(q,x,y,i);k++}}return this}
 solid(x,y){const c=this.at(x,y);return c===undefined||c=='#'||c==' '||c=='~'||c=='T'||this.sol.has(x+','+y)}}
const groundCache={};
function enter(id){const b=MAPS[id](),key=id+b.t.join('');if(!groundCache[key]){for(const k in groundCache)if(Object.keys(groundCache).length>5)delete groundCache[k];groundCache[key]=paintGround(b,id)}b.ground=groundCache[key];b.holes=b.ground.cv instanceof Image;b.id=id;
 // forests: every T is a tree
 plantTrees(b);
 cur=b;return b}
function pickTree(b,x,y){const q=b.trees||['tree','green'];return q[Math.floor(hash(x,y,3)*q.length)]}
function refresh(){const ev=cur.ev;enter(cur.id);for(const e of cur.ev)if(e.foe){const o=ev.find(k=>k.foe==e.foe);if(o)Object.assign(e,{x:o.x,y:o.y,px:o.px,py:o.py,nap:o.nap})}}
const P={px:0,py:0,moving:0,f:0,dx:0,dy:0};const trail=[];
async function go(map,x,y,dir,quiet){auto=null;goal_=null;busy++;if(!quiet)Snd.sfx('door');await fade(1,220);S.map=map;S.x=x;S.y=y;if(dir)S.dir=dir;P.px=x*16;P.py=y*16;P.moving=0;trail.length=0;enter(map);mode='map';showArea(map);Snd.play(cur.song);save();snap();if(!quiet||cur.on)await fade(0,260);busy--;if(cur.on)await run(cur.on)}
async function run(fn){if(!fn)return;busy++;try{await fn()}finally{busy--}}
function snap(){const mw=cur.w*16,mh=cur.h*16;cam.x=mw<W?(mw-W)/2:clamp(P.px+8-W/2,0,mw-W);cam.y=mh<H?(mh-H)/2:clamp(P.py+2-H/2,0,mh-H)}
const D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]},OPP={u:'d',d:'u',l:'r',r:'l'};
const evAt=(x,y,f)=>cur.ev.find(e=>e.x==x&&e.y==y&&(!f||f(e)));
function blocked(x,y){return cur.solid(x,y)||!!evAt(x,y,e=>e.solid||e.door)}
function act(){const[dx,dy]=D[S.dir];let x=S.x+dx,y=S.y+dy;if(cur.over.has(x+','+y)&&!evAt(x,y,e=>e.act)){x+=dx;y+=dy}
 const e=evAt(x,y,e=>e.act)||evAt(S.x,S.y,e=>e.act);if(!e)return;sawUse(e);if(e.spr&&!e.still)e.dir=OPP[S.dir];run(async()=>{await e.act(e);if(e.spr&&cur.ev.includes(e))e.dir=e.home||e.dir})}
const running=()=>!!keys.run!=!!OPT.run;
let auto=null,goal_=null; // a path to walk, used by cutscenes and by the test player
async function walk(steps){for(const d of steps){S.dir=d;const[dx,dy]=D[d];startMove(dx,dy);await new Promise(r=>P.done=r);P.go=T0}}
function startMove(dx,dy){stepped(S.x,S.y);trail.unshift({x:S.x,y:S.y,d:S.dir});if(trail.length>4)trail.pop();P.fx=P.px;P.fy=P.py;S.x+=dx;S.y+=dy;P.moving=1;P.k=0}
function held(){return ['up','down','left','right'].map((k,i)=>[keys[k]||0,'udlr'[i]]).filter(a=>a[0]).sort((a,b)=>b[0]-a[0])[0]?.[1]}
function step(dt){
 P.idle=(P.idle||0)+dt;
 if(P.moving){P.k+=dt*(running()?8.4:5.2)*DBG.speed;P.idle=0;const k=Math.min(1,P.k);P.px=P.fx+(S.x*16-P.fx)*k;P.py=P.fy+(S.y*16-P.fy)*k;P.f+=dt*(running()?13:9);if(P.k>=1){P.moving=0;const d=P.done;P.done=null;if(d)d();else if(!busy)arrived()}}
 if(!P.moving&&!busy&&mode=='map'&&!stack.length){const hd=held();if(hd){auto=null;goal_=null}else if(goal_&&auto&&!auto.length){arriveGoal();snap();return}let d=auto&&auto.length?auto.shift():hd;if(d){S.dir=d;const[dx,dy]=D[d],nx=S.x+dx,ny=S.y+dy,e=evAt(nx,ny,e=>e.bump);if(e){auto=null;sawUse(e);run(()=>e.bump(e))}else{const f=evAt(nx,ny,e=>e.foe);if(f&&!f.nap)touch(f);else if(!blocked(nx,ny))startMove(dx,dy)}}else P.f=0}
 snap();
 if(!busy&&mode=='map'&&!stack.length)for(const e of cur.ev)if(e.foe)moveFoe(e,dt)}
function arrived(){const e=evAt(S.x,S.y,e=>e.step&&(!e.cond||e.cond()));if(e){auto=null;run(()=>e.step(e));return}const f=evAt(S.x,S.y,e=>e.foe&&!e.nap);if(f)touch(f)}
function moveFoe(e,dt){if(e.nap){e.nap=Math.max(0,e.nap-dt*DBG.speed);return}const tx=e.x*16,ty=e.y*16,sp=(e.fast?64:38)*dt*DBG.speed;if(e.px!=tx||e.py!=ty){e.px+=clamp(tx-e.px,-sp,sp);e.py+=clamp(ty-e.py,-sp,sp);if(Math.abs(e.px-P.px)<9&&Math.abs(e.py-P.py)<9)touch(e);return}
 if(e.x==S.x&&e.y==S.y)return touch(e);if(e.boss)return;const dx=S.x-e.x,dy=S.y-e.y,dist=Math.abs(dx)+Math.abs(dy);let m;if(dist<6){m=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(bad(e,m))m=m[0]?[0,Math.sign(dy)||1]:[Math.sign(dx)||1,0]}else{if(Math.random()>dt*1.2*DBG.speed)return;m=pick(Object.values(D))}
 if(!bad(e,m)&&(dist<6||Math.abs(e.x+m[0]-(e.ox??=e.x))+Math.abs(e.y+m[1]-(e.oy??=e.y))<4)){e.x+=m[0];e.y+=m[1];if(e.x==S.x&&e.y==S.y&&P.moving){}}}
const bad=(e,m)=>blocked(e.x+m[0],e.y+m[1])||!!evAt(e.x+m[0],e.y+m[1],q=>q.step||q.foe);
function touch(e){if(busy)return;auto=null;goal_=null;run(()=>meet(e))}
async function meet(e){const f=FOE[e.foe];
 // the Hostess has her lamp back: the curse is over, and the things go home by themselves
 if(F('lampback')&&e.foe!='tobin'){S.foes[e.foe]='sent';if(f.let){S.letters[f.let]=2;Snd.sfx('sent');await note('It doesn’t come at you. It has remembered whose it is.|'+f.gone)}else await note('It lies down in front of you, and that’s all it does.');await afterFoe(e.foe);return refresh()}
 if(f.pre)await f.pre();
 // the first of the things that left: why it comes at you
 if(f.let&&!F('firstthing')&&TWELVE.includes(f.let)){F('firstthing',1);if(S.party.includes('ivo'))await say('ivo','[shock]Hold on. That’s one of them, the things that left.|[aside]Mine was my father’s watch. It went off down the path on its own chain.|[sad]The curse makes them think that nobody ever loved them. [calm]You’d be angry too.');else await note('It’s one of the things that left. The curse makes them think that nobody ever loved them.|You’d be angry too.')}
 const r=await battle(e.foe,e.with||f.with||[]);if(r=='win'){await afterFoe(e.foe);refresh()}else if(r=='run'){e.nap=3.5;if(e.boss){const[dx,dy]=D[OPP[S.dir]];if(!blocked(S.x+dx,S.y+dy)){S.x+=dx;S.y+=dy;P.px=S.x*16;P.py=S.y*16}}}else if(r=='lose')await rest('carried')}
// tap a place to walk there, tap a person or a thing to walk up to it and use it
function route(tx,ty,near){const k=(x,y)=>x+','+y,q=[[S.x,S.y]],pr={[k(S.x,S.y)]:null};const ctr=(x,y)=>cur.over.has(x+','+y);while(q.length){const[x,y]=q.shift(),dx=Math.abs(x-tx),dy=Math.abs(y-ty);if(near?dx+dy==1||(dx+dy==2&&(!dx||!dy)&&ctr((x+tx)/2,(y+ty)/2)):!dx&&!dy){const out=[];let c=k(x,y);while(pr[c]){out.unshift(pr[c][1]);c=pr[c][0]}return out}for(const d of'udlr'){const X=x+D[d][0],Y=y+D[d][1],kk=k(X,Y);if(kk in pr)continue;if(blocked(X,Y)||evAt(X,Y,e=>e.step&&!(X==tx&&Y==ty))||evAt(X,Y,e=>e.foe&&e.boss&&!(X==tx&&Y==ty)))continue;pr[kk]=[k(x,y),d];q.push([X,Y])}}return null}
function tapMap(px,py){let x=Math.floor(px/16),y=Math.floor(py/16);const foe=cur.ev.find(e=>e.foe&&Math.abs(e.px+8-px)<13&&Math.abs(e.py+2-py)<16);if(foe){x=foe.x;y=foe.y}else{const use=(X,Y)=>evAt(X,Y,e=>e.act||e.bump);if(!use(x,y)){const o=[[0,1],[0,2],[0,-1]].find(([a,b])=>use(x+a,y+b)&&(evAt(x+a,y+b).spr||evAt(x+a,y+b).door||blocked(x+a,y+b))&&b>0);if(o)y+=o[1]}
   const h=cur.th.find(t=>t.k=='house'&&px>=t.x*16&&px<(t.x+t.w)*16&&py<t.y*16+16&&py>t.y*16+16-t.im.height);if(h){const d=cur.ev.find(e=>e.door&&e.y==h.y&&e.x>=h.x&&e.x<h.x+h.w);if(d){x=d.x;y=d.y}}}
 const e=evAt(x,y,e=>e.act||e.bump),near=!!e||blocked(x,y);let r=route(x,y,near);if(!r&&!near)r=route(x,y,true);if(!r){for(let n=1;n<4&&!r;n++)for(const[a,b]of[[0,n],[0,-n],[n,0],[-n,0]])if(!r&&!blocked(x+a,y+b)){r=route(x+a,y+b);if(r){x+=a;y+=b}}}if(!r)return;
 goal_={x,y,e,t:T0};auto=r;if(!r.length&&!P.moving)arriveGoal()}
function arriveGoal(){const q=goal_;goal_=null;auto=null;if(!q||!q.e||!cur.ev.includes(q.e))return;const dx=q.x-S.x,dy=q.y-S.y;if(dx||dy)S.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u');if(q.e.bump){sawUse(q.e);run(()=>q.e.bump(q.e))}else act()}
// ---------- drawing the map
// still walking? In a scene there is one frame between two steps in which nobody moves
const walking=()=>P.moving||T0-(P.go??-9)<.04;
// where somebody stands and which step picture they show. from: walks along with Pim, from that tile to their own, in the same time. pace: strolls one tile to the side and back
function whereIs(e){if(e.from){const k=P.moving?Math.min(1,P.k):1;return[e.from[0]+(e.x-e.from[0])*k,e.from[1]+(e.y-e.from[1])*k,walking()?1+Math.floor(P.f*1.7+2)%8:0]}
 if(e.pace){const t=(T0+e.x*1.7+e.y)%7,k=t<1?t:t<3.5?1:t<4.5?4.5-t:0,go_=t<1||t>=3.5&&t<4.5;e.dir=go_?(t<1)==(e.pace>0)?'r':'l':'d';return[e.x+e.pace*k,e.y,go_?1+Math.floor(T0*10)%8:0]}
 return[e.x,e.y,0]}
// wide furniture next to a wall moves over, so it stands against the wall and not in it
const side=t=>{if(t.sd!==undefined)return t.sd;const o=(t.im.width-t.w*16)/2;if(!cur.inside||t.wall||o<1)return t.sd=0;const s=(x)=>{const c=cur.at(x,t.y);return c=='#'||c===undefined};return t.sd=s(t.x+t.w)?-o:s(t.x-1)?o:0};
// the fire in the hearth
function flame(x,y,s=1){const n=Math.floor(T0*10);for(const[c,w,h]of[['#c8402a',9,11],['#f08a34',6.5,8.5],['#ffd866',4,5.5],['#fff6c8',2,2.5]])for(let i=-w;i<w;i+=.5){const k=1-Math.abs(i/w),H=h*s*(Math.pow(k,.7)*(.55+.55*hash(Math.round(i*.6),n))+.08*Math.sin(T0*9+i));g.fillStyle=c;g.fillRect(x+i*s,Math.round((y-H)*2)/2,.5,H)}}
function drawMap(){stepUses();const ox=-Math.round(cam.x),oy=-Math.round(cam.y);g.fillStyle='#120e1a';g.fillRect(0,0,W,H);if(cur.holes&&(cur.wet??=cur.t.includes('~'))&&cur.water!='ice')waves(ox,oy);g.drawImage(cur.ground,ox,oy);
 if(!cur.holes&&(cur.water||cur.t.includes('~')))drawWater(ox,oy);
 mapUnder(ox,oy);
 const q=[];for(const t of cur.th){const X=Math.round(t.x*16+(t.w*16-t.im.width)/2)+ox+side(t);let Y=Math.round(t.y*16+16-t.im.height)+oy;if(X>W||Y>H||X+t.im.width<0||Y+t.im.height<0)continue;if(t.wall){Y+={window:13,picture:6,marks:12,notice:8}[t.k]||0;useEdge(t,X,Y);g.drawImage(t.im,X,Y)}else q.push([t.y*16+15.5,()=>{if(t.k!='house'&&!cur.inside&&t.k!='fence'){g.fillStyle='rgba(30,20,60,.22)';g.beginPath();g.ellipse(X+t.im.width/2+2,Y+t.im.height-2,t.im.width*.34,3.2,0,0,7);g.fill()}const hid=!cur.hide&&t.im.height>40&&!cur.inside&&P.py<t.y*16-6&&P.px+12>X-ox&&P.px+4<X-ox+t.im.width&&P.py-6>Y-oy;if(hid)g.globalAlpha=.55;useEdge(t,X,Y);g.drawImage(t.im,X,Y);g.globalAlpha=1;if(t.k=='fire')flame(X+t.im.width/2,Y+t.im.height-7)}])}
 for(const e of cur.ev){if(e.spr){const[ex,ey,ef]=whereIs(e);q.push([ey*16+15,()=>person(e.spr,Math.round(ex*16)+ox,Math.round(ey*16)+oy,lookDir(e),ef,e)])}if(e.foe&&!(e.nap&&Math.floor(T0*12)%2)){const im=foeSmall(FOE[e.foe].art);q.push([e.py+15,()=>{const b=Math.abs(Math.sin(T0*(e.boss?2:5)+e.x))*(e.boss?1:3);sh(e.px+8+ox,e.py+14+oy,8);g.drawImage(im,Math.round(e.px+8-im.width/2)+ox,Math.round(e.py+15-im.height-b)+oy)}])}}
 if(!cur.hide){const fr=walking()?1+Math.floor(P.f*1.7)%8:0;q.push([P.py+15.2,()=>person('pim',Math.round(P.px)+ox,Math.round(P.py)+oy,S.dir,fr)]);
  S.party.slice(1).forEach((id,i)=>{const a=trail[i];if(!a)return;const b=i?trail[i-1]:{x:S.x,y:S.y},k=P.moving?Math.min(1,P.k):1,pa=trail[i+1]||a;const px=P.moving?pa.x+(a.x-pa.x)*k:a.x,py=P.moving?pa.y+(a.y-pa.y)*k:a.y;q.push([py*16+15.1-i*.01,()=>person(id,Math.round(px*16)+ox,Math.round(py*16)+oy,a.d,P.moving?1+Math.floor(P.f*1.7+i*3+2)%8:0)])})}
 footDust(q,ox,oy);q.sort((a,b)=>a[0]-b[0]);for(const a of q)a[1]();
 if(cur.tint){g.globalCompositeOperation='multiply';g.fillStyle=cur.tint;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
 g.globalCompositeOperation='lighter';for(const t of cur.th){const L={lamp:[8,35,46],fire:[16,11,54],stove:[8,8,30],altar:[16,26,40],heaplamp:[8,8,30]}[t.k];if(L&&(cur.tint||cur.inside))glow(t.x*16+t.w*8+ox,t.y*16+16-L[1]+oy,L[2]);if(t.k=='house'&&cur.dusk)glow(t.x*16+t.w*8+ox,t.y*16+ oy,50)}g.globalCompositeOperation='source-over';
 if(goal_){const k=(T0-goal_.t)*3%1;g.strokeStyle=`rgba(255,255,255,${1-k*.6})`;g.lineWidth=1;g.beginPath();g.ellipse(goal_.x*16+8+ox,goal_.y*16+12+oy,4+k*6,2+k*3,0,0,7);g.stroke()}
 mapOver(ox,oy);weather(ox,oy);drawUses(ox,oy);drawBalloons()}
function glow(x,y,r){if(x<-r||y<-r||x>W+r||y>H+r)return;r+=Math.sin(T0*3+x)*1.2;const a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,'rgba(255,190,90,.38)');a.addColorStop(.5,'rgba(255,150,60,.13)');a.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}
const sh=(x,y,r)=>{g.fillStyle='rgba(30,20,60,.28)';g.beginPath();g.ellipse(x,y,r,r*.36,0,0,7);g.fill()};
function person(id,x,y,d,f,e){const s=charSheet(id);{const I=(s[d]||s.d)[0]||s.d[0];HEADS[id]={x:x+8,y:y+15-I.height+(id=='hat'?0:PERSON_TOP),t:T0}}if(id=='hat'){const b=f?3:(Math.floor(T0*1.6)%2);sh(x+8,y+14,6);const im=s.d[0];g.drawImage(im,x+8-im.width/2,y+16-im.height-b+1);return}const im=(s[d]||s.d)[f]||s.d[0];sh(x+8,y+14,7);const br=!f&&Math.floor(T0*1.3+x*.1)%3==0?1:0; // breathing: the upper body sinks a pixel
 if(br){const c=22,Y=y+15-im.height;g.drawImage(im,0,0,im.width,c,x+8-im.width/2,Y+.5,im.width,c);g.drawImage(im,0,c+.5,im.width,im.height-c-.5,x+8-im.width/2,Y+.5+c,im.width,im.height-c-.5)}else g.drawImage(im,x+8-im.width/2,y+15-im.height);}
// moving water under the holes in the ground
function waves(ox,oy){const n=OPT.calm?0:Math.floor(T0*5)%8,r=cur.water=='brine'?1:cur.inside?2:0,dx=cur.base=='moss'?Math.round(T0*9)%64:0;for(let y=-64+((oy%64)+64)%64;y<H;y+=64)for(let x=-64+((ox+dx)%64+64)%64;x<W;x+=64)g.drawImage(ART.water,n*128,r*128,128,128,x,y,64,64)}
function drawWater(ox,oy){const x0=Math.max(0,Math.floor(-ox/16)),y0=Math.max(0,Math.floor(-oy/16));for(let y=y0;y<y0+H/16+2&&y<cur.h;y++)for(let x=x0;x<x0+W/16+2&&x<cur.w;x++)if(cur.at(x,y)=='~'&&cur.at(x,y-1)=='~'){const h=hash(x,y,77),t=(T0*.35+h*5)%3;if(t<1&&cur.water!='ice'){const w=Math.round(Math.sin(t*3.14)*7);g.fillStyle=cur.water=='brine'?'#d4f0e0':'#9fd0d8';g.fillRect(x*16+4+ox,Math.floor(y*16+h*12)+oy,w,1);g.fillRect(x*16+7+ox,Math.floor(y*16+h*12)+2+oy,Math.max(0,w-3),1)}}}
const parts=[];function weather(ox,oy){const w=cur.weather;if(!w)return;const n={rain:110,leaf:18,snow:70,salt:30,dust:20}[w];for(let i=0;i<n;i++){const h=hash(i,3),h2=hash(i,7),h3=hash(i,9);let x,y;if(w=='rain'){x=(h*560-T0*90*(.8+h3*.4)+ox*1)%W;y=(h2*560+T0*380*(.8+h3*.4))%H;if(x<0)x+=W;g.fillStyle='rgba(190,210,255,.5)';g.fillRect(x|0,y|0,1,6);if(i<26){const sx=(hash(i,Math.floor(T0*4+i))*W)|0,sy=(hash(i+50,Math.floor(T0*4+i))*H)|0;g.fillRect(sx,sy,3,1);g.fillRect(sx+1,sy-1,1,1)}}
  else if(w=='leaf'){x=((h*560+T0*(14+h3*10)+Math.sin(T0+i)*12+ox)%(W+20)+W+20)%(W+20)-10;y=((h2*560+T0*(16+h3*10)+oy)%(H+20)+H+20)%(H+20)-10;tiny('lf',i%3,[0,1,2,1][Math.floor(T0*4+i)%4],x,y)}
  else{const sp=w=='snow'?22:w=='salt'?6:3;x=((h*560+T0*(w=='salt'?26:-9)*(.5+h3)+Math.sin(T0*.8+i)*8+ox)%W+W)%W;y=((h2*560+T0*sp*(.5+h3)+oy)%H+H)%H;if(w=='dust'){const c=cur.at(Math.floor((x-ox)/16),Math.floor((y-oy)/16));if(!c||c=='#')continue}g.fillStyle=w=='dust'?'rgba(255,230,180,.45)':'#ffffff';const s=h3>.7?2:1;g.fillRect(x|0,y|0,s,s)}}}
// ---------- loop
let last=0;function frame(t){requestAnimationFrame(frame);pollPad();const dt=Math.min(.05,(t-last)/1000||0);last=t;if(hold>0)hold-=dt;else T0+=dt;if(S&&mode!='title')S.time+=dt;
 if(mode!='title'&&mode!='end'&&cur&&mode!='battle'){step(dt);drawMap()}else if(mode=='battle')drawBattle(dt);else if(mode=='title')drawTitle();
 if(shakeT>T0){g.drawImage(wc,rnd(5)-2,rnd(3)-1,W,H)}
 if(flash>0&&!OPT.calm){g.fillStyle=`rgba(255,255,255,${flash*.8})`;g.fillRect(0,0,W,H)}flash=Math.max(0,flash-dt*4);
 if(fadeV>0){g.fillStyle=`rgba(${cur&&cur.white?'255,250,240':'10,8,18'},${fadeV})`;g.fillRect(0,0,W,H)}
 u.clearRect(0,0,UW,UH);if(mode=='battle')battleUI();else drawBanner();for(const w of stack.slice())w.draw();drawToast()}
// ---------- title
let titleBg=null;function drawTitle(){if(!titleBg)titleBg=makeTitle();g.drawImage(titleBg,0,0);const tx=(W-320)/2,ty=H-240;for(let i=0;i<70;i++){const x=((hash(i,3)*500-T0*50*(1+hash(i,9)))%W+W)%W,y=(hash(i,7)*500+T0*330*(.8+hash(i,9)*.4))%H;g.fillStyle='rgba(170,190,240,.34)';g.fillRect(x|0,y|0,1,5)}g.globalCompositeOperation='lighter';glow(titleAt.x+37,titleAt.y+2,44);glow(titleAt.x,titleAt.y+22,50);g.globalCompositeOperation='source-over'}
function makeTitle(){const W2=W*2,H2=H*2,[c,q]=canvas(W2,H2),tx=W-320,ty=H2-480;
 const gr=q.createLinearGradient(0,0,0,ty+350);['#0f1330','#1d2452','#39407e','#6d5c98','#b98aa8'].forEach((c,i)=>gr.addColorStop(i/4,c));q.fillStyle=gr;q.fillRect(0,0,W2,H2);
 for(let i=0;i<120;i++){const x=hash(i,1)*W2|0,y=hash(i,2)*(ty+170)|0;q.fillStyle=i%5?'rgba(190,200,255,.45)':'#ffffff';q.fillRect(x,y,i%9?1:2,i%9?1:2)}
 for(let i=0;i<7;i++){const k=cloud(i);q.globalAlpha=.13;q.drawImage(k.cv,hash(i,41)*W2-90,ty+60+hash(i,42)*130,360,110)}q.globalAlpha=1;
 [['#3a3f78',236,46,90],['#2b2f62',282,26,44]].forEach(([col,b,a,f],n)=>{let pv=0;for(let x=0;x<W2;x+=2){const y=Math.round((ty+b-Math.sin(x*.009+n*2)*18-(1-Math.abs(noise(x/f,n+3,5)*2-1))*a)/2)*2;q.fillStyle=mix(col,'#b98aa8',pv>y?.22:.05);q.fillRect(x,y,2,H2-y);pv=y}});
 // the castle, far away, with one window lit
 const cx=tx+(PORT?430:540),cy=ty+250;q.fillStyle='#22264f';for(const[x,y,w,h]of[[-34,-44,68,60],[-44,-62,20,80],[24,-70,20,90],[-12,-92,24,110]]){q.fillRect(cx+x,cy+y,w,h);for(let i=0;i<w;i+=8)q.fillRect(cx+x+i,cy+y-4,4,4)}q.beginPath();q.moveTo(cx-16,cy-94);q.lineTo(cx,cy-130);q.lineTo(cx+16,cy-94);q.fill();q.fillStyle='#ffd58a';q.fillRect(cx-2,cy-76,4,7);
 // ground with the road to the door
 const gy=ty+318,K=(x,y)=>!(y*32>gy+20&&Math.abs(x+.5-(tx+312)/32)<1.4+(y*32-gy)/110),y0=Math.floor(gy/32);
 q.save();q.beginPath();q.rect(0,gy,W2,H2);q.clip();for(let y=y0;y*32<H2;y++)for(let x=0;x*32<W2;x++)full(q,ART.t_summer,DIRT,x,y,42);for(let y=y0;y*32<H2;y++)for(let x=0;x*32<W2;x++)if(K(x,y))autotile(q,ART.t_summer,GRASS,x,y,K);for(let i=0;i<46;i++){const x=hash(i,51)*W2,y=gy+16+hash(i,52)*(H2-gy);if(K(Math.floor(x/32),Math.floor(y/32))&&K(Math.floor(x/32),Math.floor((y-12)/32)))deco(q,i%3?'ws'+i%8:'ts'+i%3,x,y)}q.restore();
 const T=(k,v,x,y)=>{const im=k.L?k:thing(k,v);q.fillStyle='rgba(14,10,40,.35)';q.beginPath();q.ellipse(x,y-3,im.width*.75,8,0,0,7);q.fill();q.drawImage(im.cv,im.sx,im.sy,im.width*2,im.height*2,Math.round(x-im.width),Math.round(y-im.height*2),im.width*2,im.height*2)};
 const hx=tx+312;for(let i=-9;i<22;i++)T(i%3?'pine':'green',(i+21)%3,i*46+10,gy+8+hash(i+20,3)*8);
 T(house({w:9,door:4,lit:1,sign:'inn',big:1,roof:'plum',wall:'cream'}),0,hx,gy+44);
 for(const[k,v,x,y]of[['green',0,hx-232,gy+40],['pine',1,hx-286,gy+58],['tree',0,hx+236,gy+46],['pine',0,hx+292,gy+60],['green',2,hx-340,gy+84],['tree',2,hx+348,gy+90],['bush',0,hx-214,gy+54],['bush',2,hx+150,gy+52],['barrel',1,hx+112,gy+54],['post',4,hx-92,gy+66],['lamp',0,hx+74,gy+74]])T(k,v,x,y);
 q.globalCompositeOperation='multiply';const mg=q.createLinearGradient(0,ty+120,0,ty+330);mg.addColorStop(0,'#ffffff');mg.addColorStop(1,'#737bc0');q.fillStyle=mg;q.fillRect(0,ty+120,W2,H2);
 // the windows light up the front of the house
 q.globalCompositeOperation='lighter';const lit=(x,y,r,a)=>{const k=q.createRadialGradient(x,y,2,x,y,r);k.addColorStop(0,`rgba(255,190,90,${a})`);k.addColorStop(1,'rgba(255,150,60,0)');q.fillStyle=k;q.fillRect(x-r,y-r,2*r,2*r)};
 for(const x of[-104,-40,40,104])lit(hx+x,gy+6,40,.5);lit(hx,gy-38,40,.5);lit(hx,gy+62,90,.35);q.globalCompositeOperation='source-over';
 T(charSheet('pim').r[0],0,hx-130,gy+57);T(charSheet('odo').r[0],0,hx-172,gy+56);titleAt={x:hx/2,y:gy/2};return pic(c,0,0,W2,H2)}let titleAt={x:0,y:0};
async function title(){mode='title';S=null;cur=null;stack.length=0;sub=0;Snd.play('title');fadeV=1;const head=push({draw(){if(sub)return;const n=PORT?'logo2':'logo1',im=ART[n],x=(UW-im.width)/2,y=PORT?Math.round(UH*.09):14;logo(n,x,y);if(!OPT.calm)for(let i=0;i<4;i++){const k=(T0*.32+i/4)%1,c=Math.floor(T0*.32+i/4)*7+i*3;if(k<.3)glint(x+60+hash(c,1)*(im.width-130),y+24+hash(c,2)*(PORT?190:50),k/.3)}},key(){}});await fade(0,700);
 // the buttons in one row, so that the inn stays in sight; an upright phone needs two. Continue goes on with the newest save at once, Load game shows all of them
 const cell=(it,i,x,y,w,h,on)=>{const m=x+w/2;if(on)hi(x+2,y,w-4,h,0);if(it.dis)u.globalAlpha=.4;sprC('j_'+it.ic,m,y+h/2-11-(on&&!OPT.calm?Math.abs(Math.sin(T0*4))*3:0));u.globalAlpha=1;txt(it.t,m,y+h-9,it.dis?DIM:on?GOLD_:'#ffffff',18,'center')};
 for(let at=newest()<0?1:0;;){const last=newest(),none=last<0,w=Math.min(UW-16,PORT?420:640),i=await list([{t:'Continue',ic:'cont',dis:none},{t:'New game',ic:'cap'},{t:'Load game',ic:'book',dis:none},{t:'Options',ic:'gear'},{t:'Credits',ic:'quill'}],{x:(UW-w)/2,y:UH-(PORT?170:104),w,cols:PORT?3:5,mid:1,lh:66,cell,cancel:false,at});at=i;if(i==3){sub=1;await options();sub=0;continue}if(i==4){await credits();continue}
  const k=i==0?last:i==2?await files():0;if(k<0)continue;const g=i==1?null:load(k);if((k||!g)&&!await autoSafe())continue;drop(head);if(g)return resume(g);await fade(1,500);S=fresh();return intro()}}
// go on with a saved game
async function resume(g){await fade(1,500);S=g;if(S.map=='road')return intro();await go(S.map,S.x,S.y,S.dir,1);await fade(0)}
function credits(){return new Promise(r=>{const c=$('cred');$('credt').innerHTML=CREDITS;c.hidden=false;c.scrollTop=0;$('credx').focus();const end=()=>{c.hidden=true;removeEventListener('keydown',k,true);$('credx').blur();r()},k=e=>{e.stopPropagation();if(['Escape','x','X'].includes(e.key)){e.preventDefault();end()}};addEventListener('keydown',k,true);$('credx').onclick=end})}
async function options(){let n_=0;const now=()=>['',['Slow','Normal','Fast','At once'][OPT.text],OPT.big?'Large':'Normal',OPT.calm?'Off':'On',OPT.run?'On':'Off',GLASS[OPT.col||0][0],canFull()?isFull()?'On':'Off':'Not here',['Off','Nearby','Everywhere'][OPT.use||0]];for(let at=0;;){const V=now(),w=Math.min(464,UW-16),it=[{t:'Sound',ic:'speaker',bar:()=>OPT.vol/10},{t:'Text speed',ic:'ff',r:V[1]},{t:'Text size',ic:'aa',r:V[2]},{t:'Shaking and flashes',ic:'bolt',r:V[3]},{t:'Always run',ic:'run',r:V[4]},{t:'Window colour',ic:'scrap',r:V[5]},{t:'Fullscreen',ic:'full',r:V[6],dis:!canFull()},{t:'Show what you can use',ic:'spark',r:V[7]},{t:'Keys and controller',ic:'pad'},{t:'Done',ic:'ok'}],lh=PORT?UH<700?40:46:36;onFull=()=>{it[6].r=now()[6]};const i=await list(it,{x:(UW-w)/2,y:Math.round((UH-it.length*lh-28)/2)+8,w,lh,at,still:n_++,title:'Options',key(k,i){if(k=='left'||k=='right'){turn(i,k=='left'?-1:1);if(i>0&&i<8&&i!=6)it[i].r=now()[i]}}});at=i;onFull=null;if(i<0||i==9)return;if(i==8){await keyScreen();continue}if(i==6){await toggleFull();await sleep(60);continue}turn(i,1,1)}
 function turn(i,d,ok){if(i==0)OPT.vol=ok&&OPT.vol>=10?0:clamp(OPT.vol+d,0,10);if(i==1)OPT.text=(OPT.text+d+4)%4;if(i==2)OPT.big^=1;if(i==3)OPT.calm^=1;if(i==4)OPT.run^=1;if(i==5)OPT.col=((OPT.col||0)+d+GLASS.length)%GLASS.length;if(i==6&&canFull())toggleFull();if(i==7)OPT.use=((OPT.use||0)+d+3)%3;if(i<8&&i!=6)Snd.sfx('move');Snd.vol();saveOpt()}}
// ---------- main menu
const AREA={road:'The road to Hollen',inn:'The inn',room:'Your room',hollen:'Hollen',bakery:'Marthe’s bakery',chapel:'Chapel of Hollen',nobody:'The house nobody lives in',wood:'Hollen Wood',toll:'The old toll house',marl:'Marl',works:'The saltworks',pass:'The castle road',castle:'The castle',corridor:'The Last Inn, upstairs',r214:'Room 214'};
// MX: left side of the menu. sub: another screen of the menu is open, so the first one hides
let sub=0;const MENH=()=>clamp(UH-360,352,436),MW=()=>PORT?464:Math.min(UW-32,736),MX=()=>(UW-MW())/2,dusk=()=>{const g_=u.createLinearGradient(0,0,0,UH);g_.addColorStop(0,'rgba(10,10,44,.72)');g_.addColorStop(1,'rgba(8,8,30,.82)');u.fillStyle=g_;u.fillRect(0,0,UW,UH)};
const stats=()=>{const m=Math.floor(S.time/60);return[['coin','Coins',S.coins],['moon','Nights slept',S.nights],['clock','Time',Math.floor(m/60)+':'+String(m%60).padStart(2,'0')]]};
function partyPanel(x,y,w,h){win(x,y,w,h);const r=(h-28)/3;if(S.party.length<3){u.globalAlpha=.09;sprC('b_moon',x+w/2,y+14+r*(S.party.length+3)/2,S.party.length<2?3:1.7);u.globalAlpha=1}S.party.forEach((id,i)=>{if(i){u.fillStyle='rgba(10,8,40,.5)';u.fillRect(x+18,y+14+i*r-1,w-36,1.5);u.fillStyle='rgba(160,190,255,.35)';u.fillRect(x+18,y+14+i*r+.5,w-36,1)}card(id,x+20,y+14+i*r,w-42,r,'tall')})}
function goalPanel(x,y,w,h){const L=wrap(goal(),w-44,18);h??=56+L.length*25;win(x,y,w,h);spr('i_pin',x+20,y+16);txt(AREA[S.map]||'',x+52,y+34,GOLD_);L.forEach((l,i)=>txt(l,x+22,y+62+i*25,'#ffffff',18))}
async function menu(){busy++;sub=0;Snd.sfx('open');const bg=push({draw(){dusk();if(sub)return;const o=MX();
  if(PORT){const M=MENH();partyPanel(OPT.big?206:180,8,OPT.big?266:292,M);const w=464;win(8,M+16,w,58);let x=24;for(const[ic,,v]of[stats()[0],stats()[1],stats()[2]]){spr('j_'+ic,x,M+29);txt(v,x+40,M+51,'#ffffff',18);x+=w/3}goalPanel(8,M+82,464)}
  else{const L_=OPT.big?208:184,R_=MW()-L_,gh=Math.max(130,56+wrap(goal(),R_-44,18).length*25);win(o,340,L_-8,124);stats().forEach(([ic,n,v],i)=>{const y=348+i*36;spr('i_'+ic,o+16,y+5);if(ic!='moon')txt(n,o+46,y+23,PALE,18);else txt('Nights',o+46,y+23,PALE,18);txt(v,o+L_-26,y+23,'#ffffff',18,'right')});partyPanel(o+L_,16,R_,440-gh);goalPanel(o+L_,464-gh,R_,gh)}},key(){}});
 for(let at=0;;){const i=await list([{t:'Items',ic:'bag'},{t:'Letters',ic:'letter'},{t:'Skills',ic:'star'},{t:'Talk',ic:'talk'},{t:'Save',ic:'quill'},{t:'Load',ic:'book'},{t:'Options',ic:'gear'},{t:'Title',ic:'door'}],{x:MX(),y:PORT?8:16,w:PORT?OPT.big?190:164:OPT.big?200:176,lh:PORT?Math.floor((MENH()-28)/8):36,h:PORT?MENH():316,at});at=i;if(i<0)break;if(i<3){sub=1;await[itemMenu,letterMenu,skillMenu][i]();sub=0}if(i==3)await partyTalk();if(i==4){sub=1;await saveTo();sub=0}if(i==5){sub=1;const g=await loadHere();if(g){drop(bg);await resume(g);sub=0;busy--;return}sub=0}if(i==6){sub=1;await options();sub=0}if(i==7&&await list([{t:'Keep playing',ic:'ok'},{t:'Back to the title',ic:'door'}],{x:UW/2-130,y:UH/2-50,w:260})==1){save();drop(bg);busy=0;await fade(1);title();return}}
 drop(bg);busy--}
// The screens for things and skills: the list, what it is, and the party, each in its own place. picking: who is being chosen
let picking=null;
function shelf(n){if(!PORT){const x=MX();return{list:{x,y:30,w:312,h:434,rows:12},info:[x+320,30,MW()-320,206],party:[x+320,244,MW()-320,220]}}
 const rows=clamp(Math.floor((UH-386)/42),4,Math.max(5,Math.min(11,n))),h=rows*42+28;return{list:{x:8,y:30,w:464,h,rows},info:[8,h+38,464,176],party:[8,h+222,464,128]}}
function infoPanel([x,y,w,h],ic,head,t,foot){win(x,y,w,h);pane('slot',x+18,y+18,60,60);spr('b_'+ic,x+24,y+24);const H_=wrap(head,w-112,18).map(l=>[l,GOLD_]);if(foot)H_.push([foot,PALE]);H_.forEach(([l,c],i,a)=>txt(l,x+90,y+54+(i-(a.length-1)/2)*23,c,18));wrap(t,w-42,18).slice(0,Math.floor((h-92)/25)).forEach((l,j)=>txt(l,x+22,y+106+j*25,'#ffffff',18))}
function cell_(x,y,w,h,i){const n=S.party.length;if(PORT){const cw=Math.min(210,(w-28)/Math.max(2,n));return[x+14+i*cw,y+10,cw-4,h-18,'tile']}const r=(h-24)/3;return[x+16,y+12+i*r,w-34,r,'line']}
function crew(R){const[x,y,w,h]=R;win(x,y,w,h);S.party.forEach((p,i)=>{const[a,b,c,d,k]=cell_(x,y,w,h,i);if(picking==i)hi(a-4,b,c+8,d,k=='line'?1:0);card(p,a,b,c,d,k,{key:'s'});if(picking==i&&k=='tile')sprC('aim',a+c/2,b-12+Math.sin(T0*6)*2)})}
// choose a friend on the panel itself
function pickMember(R){return new Promise(res=>{picking=0;const n=S.party.length,end=v=>{picking=null;drop(me);res(v)},me=push({draw(){crew(R)},key(k){if(k=='up'||k=='left'){picking=(picking+n-1)%n;Snd.sfx('move')}if(k=='down'||k=='right'){picking=(picking+1)%n;Snd.sfx('move')}if(k=='ok'){Snd.sfx('ok');end(picking)}if(k=='no'){Snd.sfx('back');end(-1)}},tap(X,Y){for(let i=0;i<n;i++){const[a,b,c,d]=cell_(...R,i);if(X>a-4&&X<a+c+4&&Y>b&&Y<b+d){picking=i;return me.key('ok')}}me.key('no')}})})}
// the list stays in sight while somebody is being chosen
const ghost=(items,o)=>{let p;const P=list(items,o);p=stack.pop();P.catch(()=>{});return p};
async function itemMenu(){let n_=0;for(let at=0;;){const ids=Object.keys(S.items).filter(k=>S.items[k]>0);if(!ids.length){sub=0;return note('Your bag has letters in it, and nothing else.')}const L=shelf(ids.length),it_=ids.map(k=>({t:ITEM[k].n,r:'x'+S.items[k],ic:k})),O={...L.list,title:'Items',still:n_++,at:Math.min(at,ids.length-1),small:1,extra:i=>{infoPanel(L.info,ids[i],ITEM[ids[i]].n,ITEM[ids[i]].d);crew(L.party)}};const i=await list(it_,O);if(i<0)return;at=i;const it=ITEM[ids[i]];if(!it.use){Snd.sfx('no');continue}let m=0;if(!it.all){const g_=ghost(it_,{...O,at,still:1});stack.push(g_);m=await pickMember(L.party);drop(g_);if(m<0)continue}it.use(S.party[m]);S.items[ids[i]]--;Snd.sfx('heal')}}
async function skillMenu(){const all=[];for(const p of S.party)for(const k in SKILL)if(SKILL[k].who==p&&SKILL[k].lv<=S.lvl)all.push(k);const L=shelf(all.length),it_=all.map(k=>({t:SKILL[k].n,r:SKILL[k].mp,ic:SKILL[k].ic})),O={...L.list,title:'Skills',small:1,tail:'drop',extra:i=>{infoPanel(L.info,SKILL[all[i]].ic,SKILL[all[i]].n,SKILL[all[i]].d,(SKILL[all[i]].who=='hat'?'Hat':NAME[SKILL[all[i]].who])+(SKILL[all[i]].heal?'':', in fights'));crew(L.party)}};
 for(let at=0,n_=0;;){const i=await list(it_,{...O,at,still:n_++});if(i<0)return;at=i;const k=all[i];if(k!='tip'&&k!='doff'){Snd.sfx('no');continue}if(S.mp.hat<SKILL[k].mp){sub=0;await note('The hat is tired. Hats don’t show it.');sub=1;continue}let t=S.party;if(k=='tip'){const g_=ghost(it_,{...O,at,still:1});stack.push(g_);const m=await pickMember(L.party);drop(g_);if(m<0)continue;t=[S.party[m]]}S.mp.hat-=SKILL[k].mp;for(const p of t)S.hp[p]=Math.min(stat(p).hp,S.hp[p]+SKILL[k].heal());Snd.sfx('heal')}}
// one letter, as you would hold it
function letterCard(id){const L=LETTER[id],st=S.letters[id],B_=LETBOX(),x=PORT?8:B_.x+B_.w+8,y=PORT?B_.y+B_.h+6:16,w=PORT?464:MX()+MW()-x,ls=(wrap(L.at,w-150,18,1)),body=wrap(L.t,w-64,18),lh=28,h=PORT?clamp(190+ls.length*24+body.length*lh,300,UH-y-6):448;u.fillStyle='rgba(6,6,24,.35)';u.fillRect(x+8,y+8,w-8,h-4);pane('paper',x,y,w,h);
 const ink=(s,X,Y,c,z,thin)=>{font(z,thin);u.fillStyle=c;u.fillText(s,X,Y)};ink('To '+L.to,x+30,y+58,'#6a1c38',24);ls.forEach((l,i)=>ink(l,x+30,y+84+i*24,'#7c5648',18));spr('stamp',x+w-76,y+26);
 const y1=y+122+Math.max(0,ls.length-1)*24;u.fillStyle='rgba(140,96,64,.45)';for(let k=x+30;k<x+w-34;k+=8)u.fillRect(k,y1-18,4,1.5);body.forEach((l,i)=>ink(l,x+30,y1+10+i*lh,'#2c1c38',18));
 if(st==1)spr('seal',x+w-74,y+h-74);else{const c=st==2?'#b83040':'#5c5c84',t=st==2?'DELIVERED':'NO ADDRESS',tw=wide(t,24)+28;u.save();u.translate(x+w-50-tw/2,y+h-62);u.rotate(-.12);u.globalAlpha=.85;u.fillStyle=c;u.fillRect(-tw/2,-22,tw,3);u.fillRect(-tw/2,17,tw,3);u.fillRect(-tw/2,-22,3,42);u.fillRect(tw/2-3,-22,3,42);font(24);u.textAlign='center';u.fillText(t,0,8);u.textAlign='left';u.globalAlpha=1;u.restore()}}
const LETBOX=()=>PORT?{x:8,y:30,w:464,rows:UH>720?5:4,h:(UH>720?5:4)*42+28}:{x:MX(),y:30,w:MW()>660?268:228,rows:12,h:434};
const LICON={1:'letter',2:'sent',3:'noaddr'};
async function letterMenu(){const ids=Object.keys(S.letters);let at=0;for(;;){const i=await list(ids.map(k=>({t:LETTER[k].to,ic:LICON[S.letters[k]]||'letter'})),{...LETBOX(),title:'Letters',small:1,at,extra:i=>letterCard(ids[i])});if(i<0)return;at=i}}
