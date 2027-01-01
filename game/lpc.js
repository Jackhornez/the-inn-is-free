// The art of the game. People, places and furniture come from the Liberated Pixel Cup library (see credits.html);
// what that library doesn't have is drawn here in the same size. One map tile is 16 units in the code and 32 pixels on screen.
const GROUND=['road','hollen','wood','wood_bridge','marl','marl_drained','pass','inn','inn_last','room','room_morning','r214','bakery','bakery_empty','chapel','nobody','toll','works','works_gauge7','castle','castle_gateword','castle_gateword_crowndone','corridor'];
const ART={},ART_FILES=['ui','logo1','logo2','houses','water','trees','objects',...GROUND.map(k=>'g_'+k),...['road','wood','marl','pass','inn','toll','works','castle'].map(k=>'bg_'+k),'things','faces','moods','hero','foes','team','t_summer','t_autumn','t_winter','t_winter_ice','t_salt','t_works',...['pim','odo','ivo','host','marthe','fenn','greet','lise','ansel','sela','jory','kate','tobin','hilde','x1','x2','x3','x4','x5','x6'].map(k=>'c_'+k)];
const loadArt=()=>Promise.all(ART_FILES.map(k=>new Promise(r=>{const i=new Image();let n=0;i.onload=()=>r();i.onerror=()=>{if(n++<2)setTimeout(()=>{i.src='img/'+k+'.png?'+n},400);else r()};i.src='img/'+k+'.png';ART[k]=i})));
// a picture with k pixels for every unit of the code
const pic=(cv,sx,sy,w,h,k=2,smooth)=>({L:1,cv,sx,sy,width:w/k,height:h/k,k,smooth});
{const D=CanvasRenderingContext2D.prototype,f=D.drawImage;D.drawImage=function(im,...a){if(!im.L)return f.call(this,im,...a);if(!im.cv||im.cv.complete===false||im.cv.naturalWidth===0)return;if(a.length==2)a=[0,0,im.width,im.height,a[0],a[1],im.width,im.height];else if(a.length==4)a=[0,0,im.width,im.height,...a];const k=im.k,s=this.imageSmoothingEnabled;if(im.smooth){this.imageSmoothingEnabled=true;this.imageSmoothingQuality='high'}f.call(this,im.cv,im.sx+a[0]*k,im.sy+a[1]*k,a[2]*k,a[3]*k,a[4],a[5],a[6],a[7]);this.imageSmoothingEnabled=s}}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingEnabled=false;return[c,q]};
// ---------- the drawing kit at twice the pixels: same calls as Px, smoother shapes and more shades
const FR=new Map();function finer(r){let x=FR.get(r);if(!x){x=fine(fine(r));FR.set(r,x)}return x}
class Hi extends Px{
 constructor(w,h,s=2,ox=0,oy=0){super(w*s,h*s);this.s=s;this.ox=ox;this.oy=oy}
 raw(X,Y,c){X+=this.ox*this.s;Y+=this.oy*this.s;if(X>=0&&Y>=0&&X<this.w&&Y<this.h)this.d[Y*this.w+X]=c}
 set(x,y,c){const s=this.s,X=Math.floor(x)*s,Y=Math.floor(y)*s;for(let j=0;j<s;j++)for(let i=0;i<s;i++)this.raw(X+i,Y+j,c)}
 get(x,y){return super.get(Math.floor((x+this.ox)*this.s),Math.floor((y+this.oy)*this.s))}
 col(f,x,y,u,v){if(typeof f=='string')return f;let r=f,m='s',a=0;if(!Array.isArray(f)){r=f.r;m=f.m||'s';a=f.a||0}let t;
  if(m=='s')t=.62-.34*u-.42*v-.25*(u*u+v*v);else if(m=='v')t=.55-.4*v;else if(m=='h')t=.7-.3*u-.45*u*u;else if(m=='f')t=.55;else t=m(u,v,x,y);
  t+=a;r=finer(r);return r[clamp(Math.floor(t*r.length),0,r.length-1)]}
 each(x0,y0,x1,y1,fn){const s=this.s;for(let Y=Math.floor(y0*s);Y<Math.ceil(y1*s);Y++)for(let X=Math.floor(x0*s);X<Math.ceil(x1*s);X++)fn((X+.5)/s,(Y+.5)/s,X,Y)}
 rect(x,y,w,h,f){const s=this.s,x0=Math.round(x*s),y0=Math.round(y*s),W=Math.round(w*s),H=Math.round(h*s);for(let j=0;j<H;j++)for(let i=0;i<W;i++)this.raw(x0+i,y0+j,this.col(f,x+i/s,y+j/s,W>1?i/(W-1)*2-1:0,H>1?j/(H-1)*2-1:0));return this}
 ell(cx,cy,rx,ry,f,test){this.each(cx-rx,cy-ry,cx+rx,cy+ry,(x,y,X,Y)=>{const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1&&(!test||test(u,v,x,y)))this.raw(X,Y,this.col(f,x,y,u,v))});return this}
 poly(p,f){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,b]of p){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  this.each(x0,y0,x1,y1,(x,y,X,Y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;if(c)this.raw(X,Y,this.col(f,x,y,(x-x0)/(x1-x0||1)*2-1,(y-y0)/(y1-y0||1)*2-1))});return this}
 line(x0,y0,x1,y1,w,f){const L=Math.hypot(x1-x0,y1-y0),r=Math.max(w/2,.3),nx=-(y1-y0)/(L||1),ny=(x1-x0)/(L||1);x0+=.25;x1+=.25;y0+=.25;y1+=.25;this.each(Math.min(x0,x1)-r,Math.min(y0,y1)-r,Math.max(x0,x1)+r,Math.max(y0,y1)+r,(x,y,X,Y)=>{const px=x-x0,py=y-y0,t=clamp((px*(x1-x0)+py*(y1-y0))/(L*L||1),0,1),dx=px-t*(x1-x0),dy=py-t*(y1-y0);if(dx*dx+dy*dy<=r*r+.02)this.raw(X,Y,this.col(f,x,y,(dx*nx+dy*ny)/r*(nx+ny<0?-1:1),0))});return this}
 cv(){return pic(super.cv(),0,0,this.w,this.h,this.s)}
}
// ---------- people
const ROW={u:0,l:1,d:2,r:3};
function charSheet(id){if(SPR[id])return SPR[id];const o={};if(id=='hat'){const h=hatSprite().cv();for(const d of'dulr')o[d]=[h,h,h,h,h,h,h,h,h];o.hit=o.fall=null;return SPR[id]=o}
 const c=ART['c_'+id];for(const d of'dulr')o[d]=Array.from({length:9},(_,i)=>pic(c,i*64,ROW[d]*64,64,64));o.hit={};for(const d of'dulr')o.hit[d]=Array.from({length:6},(_,i)=>pic(c,576+i*64,ROW[d]*64,64,64));o.fall=Array.from({length:6},(_,i)=>pic(c,i*64,256,64,64));return SPR[id]=o}
// Odo's hat: the one from his own sprite, and the one from his portrait
function hatSprite(){return{cv:()=>fromAtlas(ATLAS.hat0)}}
// ---------- things
const at_=(k,v)=>{if(ATLAS[k+v])return ATLAS[k+v];let n=0;while(ATLAS[k+n])n++;return n?ATLAS[k+(v%n+n)%n]:null};
const fromAtlas=r=>pic(ART[r[4]||'things'],r[0],r[1],r[2],r[3]);
const ALIAS={};
function thing(k,v=0){v=v|0;const key=k+v;if(THC[key])return THC[key];const r=at_(ALIAS[k]||k,v);if(r)return THC[key]=fromAtlas(r);
 const t=THING[k],pad=(t[5]||{}).raw?0:1,p=new Hi(t[0]+2*pad,t[1]+2*pad,2,pad,pad);t[4](p,v);if(pad)p.outline();return THC[key]=p.cv()}
function house(o){const sg=o.sign&&!o.boards?o.sign:'-',st=o.boards?'b':o.lit?'l':'d',wl=o.wall||'cream',x=o.cross?'x':'';for(const s of[st,'l','d','b'])for(const g_ of[sg,'-'])for(const w_ of[wl,'cream','white']){const r=HOUSES[`h_${o.w}_${o.door}_${o.roof}_${w_}_${s}_${g_}${x}`];if(r){const im=pic(ART.houses,r[0],r[1],r[2],r[3]);if(r[4])im.smoke=[r[4]/2,r[5]/2];return im}}console.log('ERR no house '+JSON.stringify(o));return fromAtlas(ATLAS['h_5_2_blue_cream_d_-'])}
// every T on a map is forest: big crowns on every other tile, bushes along the edge
function plantTrees(m){const keep=m.th.filter(t=>!['house','bush','rock','tree','pine','green','dead','fence'].includes(t.k)).concat(m.ev.filter(e=>e.act||e.foe||e.step&&e.y>0)).map(t=>[t.x,t.y]),hides=(x,y)=>keep.some(([a,b])=>Math.abs(a-x)<1.6&&b<y&&b>=y-3);for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(m.at(x,y)=='T'){if(m.base=='salt'){if(!y)continue;const d=(x*3+y)%5==1&&!hides(x,y);m.th.push({im:d?thing('dead',(x+y)%3):thing('srock',x+y&1),x:x+(hash(x,y,4)-.5)*.4,y:y-hash(x,y,6)*.3,w:1,k:d?'dead':'rock',T:1});continue}if((x+y)%2==0&&!hides(x,y)){const k=pickTree(m,x,y),v=k=='pine'?(m.pinev||Math.floor(hash(x,y,9)*3)):k=='dead'?Math.floor(hash(x,y,9)*3)+(m.base=='snow'?3:0):Math.floor(hash(x,y,9)*6);m.th.push({im:thing(k,v),x:x+(hash(x,y,4)-.5)*.3,y:y-hash(x,y,6)*.3,w:1,k,T:1})}else if((m.at(x,y+1)!='T'&&m.at(x,y+1)!==undefined||hides(x,y)))m.th.push({im:thing(m.base=='snow'?'srock':'bush',m.base=='snow'?1:Math.floor(hash(x,y,8)*4)),x:x+(hash(x,y,4)-.5)*.3,y:y-.1,w:1,k:'bush'})}}
// ---------- ground
// n: 3x3 island, c: 2x2 with the hole in the middle, f: full tiles (all in tiles of the terrain picture)
const GRASS={n:[0,0],c:[0,6],f:[[1,1],[1,1],[1,1],[1,1],[3,1],[4,1],[5,1],[3,2],[4,2],[5,2]]},DIRT=[[3,3],[4,3],[5,3],[3,3],[4,3],[5,3],[3,4],[4,4]],POND={n:[0,10],c:[0,13],f:[[1,11],[1,11],[1,11],[12,16],[14,16],[13,17]]};
const LAND={grass:['t_summer',GRASS,DIRT,POND],moss:['t_autumn',GRASS,DIRT,POND],snow:['t_winter',GRASS,DIRT,{...POND,src:'t_winter_ice',f:[[1,11]]}],salt:['t_salt',{n:[9,5],c:[9,8],f:[[3,6],[3,6],[3,6],[4,6],[5,6]]},[[3,5],[3,5],[4,5],[5,5]],{n:[0,20],c:[3,20],f:[[1,21]]}]};
function autotile(q,im,A,x,y,same){const X=x*32,Y=y*32,h=Math.floor(hash(x,y,41)*A.f.length);for(let b=0;b<2;b++)for(let a=0;a<2;a++){const dx=a?1:-1,dy=b?1:-1,H_=same(x+dx,y),V=same(x,y+dy);let t;if(!H_&&!V)t=[A.n[0]+2*a,A.n[1]+2*b];else if(H_&&!V)t=[A.n[0]+1,A.n[1]+2*b];else if(!H_)t=[A.n[0]+2*a,A.n[1]+1];else if(!same(x+dx,y+dy))t=[A.c[0]+1-a,A.c[1]+1-b];else t=A.f[h];q.drawImage(im,t[0]*32+a*16,t[1]*32+b*16,16,16,X+a*16,Y+b*16,16,16)}}
// the ground is one big picture for every place; where the water is, it has a hole
const groundName=(m,id)=>id=='bakery'&&!alive('marthe')?'bakery_empty':id=='inn'?S.region=='last'?'inn_last':id:id+(({wood:['bridge'],marl:['drained'],works:['gauge7'],castle:['gateword','crowndone'],room:['morning']})[id]||[]).filter(k=>F(k)).map(k=>'_'+k).join('');
function paintGround(m,id){const a=ART['g_'+groundName(m,id)];if(a&&a.naturalWidth==m.w*32&&a.naturalHeight==m.h*32){m.holes=1;return pic(a,0,0,m.w*32,m.h*32)}const[c,q]=canvas(m.w*32,m.h*32);if(m.inside)paintRoom(m,q);else paintLand(m,q);return pic(c,0,0,c.width,c.height)}
const full=(q,im,l,x,y,s)=>{const t=l[Math.floor(hash(x,y,s)*l.length)];q.drawImage(im,t[0]*32,t[1]*32,32,32,x*32,y*32,32,32)};
const deco=(q,k,x,y)=>{const r=ATLAS['d_'+k];if(r)q.drawImage(ART.things,r[0],r[1],r[2],r[3],Math.round(x-r[2]/2),Math.round(y-r[3]),r[2],r[3])};
function paintLand(m,q){let[n,G,P_,W_]=LAND[m.base]||LAND.grass;if(m.tint)n='t_summer';const im=ART[n],wi=W_.src?ART[W_.src]:im,K=(x,y)=>{const t=m.at(x,y);return t===undefined?null:t==','?'p':t=='~'||t=='='?'w':'g'};
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){full(q,im,P_,x,y,42)}
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(K(x,y)!='p')autotile(q,im,G,x,y,(a,b)=>K(a,b)!='p');
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(K(x,y)=='w')autotile(q,wi,W_,x,y,(a,b)=>{const k=K(a,b);return k=='w'||k===null});
 // planks over the water, with a rail on each side
 const pl=ATLAS.f_plank;for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++)if(m.at(x,y)=='='){q.drawImage(ART.things,pl[0],pl[1],32,32,x*32,y*32,32,32);for(const[s,X]of[[-1,0],[1,26]])if(m.at(x+s,y)!='='){q.fillStyle='#2c1a24';q.fillRect(x*32+X,y*32,6,32);q.fillStyle='#8a5a3c';q.fillRect(x*32+X+1,y*32,4,32);q.fillStyle='#b98556';q.fillRect(x*32+X+1,y*32,1,32);q.fillStyle='#2c1a24';q.fillRect(x*32+X-1,y*32+8,8,10);q.fillStyle='#a86f48';q.fillRect(x*32+X,y*32+9,6,8)}}
 // flowers, tall grass, mushrooms
 const L=m.base=='salt'?'':m.base=='snow'?'w':m.base=='moss'&&!m.tint?'a':'s';
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const ch=m.at(x,y),h=hash(x,y,31),X=x*32+6+hash(x,y,5)*20,Y=y*32+14+hash(x,y,6)*16;
  if(ch=='~'){if(h<.14&&L&&L!='w'&&(m.at(x-1,y)!='~'||m.at(x+1,y)!='~'||m.at(x,y+1)!='~'||h<.05)&&m.at(x,y-1)=='~')deco(q,'l'+L+Math.floor(h*999)%4,X,Y+4);continue}
  if(ch!='.'||m.sol.has(x+','+y)||!L)continue;const bed=noise(x/3.5,y/3.5,12);
  if(L=='w'){if(h<.05)deco(q,'tw'+Math.floor(h*999)%3,X,Y);continue}
  if(bed>.62&&h<.75){deco(q,(L=='a'?'wa':'fl')+Math.floor(h*999)%(L=='a'?8:4),X,Y);if(h<.4)deco(q,(L=='a'?'wa':'ws')+Math.floor(h*777)%8,x*32+hash(x,y,15)*28+2,y*32+12+hash(x,y,16)*18)}
  else if(h<.16)deco(q,(L=='a'?'wa':'ws')+Math.floor(h*999)%8,X,Y);else if(h<.22)deco(q,'t'+L+Math.floor(h*999)%3,X,Y);else if(h<.25)deco(q,L=='a'?'mu'+Math.floor(h*999)%6:'gr'+Math.floor(h*999)%2,X,Y)}}
const WALLPIC={red:'w_red',teal:'w_teal',green:'w_green',blue:'w_blue',rust:'w_rust'};
function paintRoom(m,q){const T=ART.things,open=(x,y)=>{const c=m.at(x,y);return c!==undefined&&c!='#'&&c!=' '},face=(x,y)=>!open(x,y)&&(open(x,y+1)||open(x,y+2)),brick=m.wallk=='brick',wl=ATLAS[brick?'w_brick'+(m.wall=='teal'?'teal':'plum'):WALLPIC[m.wall]||'w_red'];
 q.fillStyle='#120e1a';q.fillRect(0,0,m.w*32,m.h*32);const fl=ATLAS[m.floor=='stone'?'f_stone':'f_floor'],rg=ATLAS.f_rug;
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const X=x*32,Y=y*32,ch=m.at(x,y);
  if(open(x,y)){q.drawImage(T,fl[0]+x*32%fl[2],fl[1]+y*32%fl[3],32,32,X,Y,32,32);
   if(ch=='~')autotile(q,ART.t_works,{n:[6,10],c:[6,13],f:[[1,11],[1,11],[1,11],[12,16],[14,16]]},x,y,(a,b)=>{const t=m.at(a,b);return t=='~'||t=='='||t===undefined});
   if(ch=='='){const pl=ATLAS.f_plank;q.drawImage(T,pl[0],pl[1],32,32,X,Y,32,32)}
   if(ch=='+')for(let b=0;b<2;b++)for(let a=0;a<2;a++){const s=(i,j)=>m.at(i,j)=='+',hz=s(x+(a?1:-1),y),vt=s(x,y+(b?1:-1));q.drawImage(T,rg[0]+(hz?16+((x*2+a)%8)*16:a?144:0),rg[1]+(vt?16+((y*2+b)%2)*16:b?48:0),16,16,X+a*16,Y+b*16,16,16)}}
  else if(face(x,y)){const low=open(x,y+1);q.drawImage(T,wl[0]+(x%3)*32,wl[1]+(low?32:0),32,32,X,Y,32,32)}}
 // the top edge of the walls, and the shade they throw
 const cap=brick?['#5d5a74','#8684a0','#34324a']:['#7a4a34','#a86f48','#43262a'];
 for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const X=x*32,Y=y*32;if(open(x,y)){if(!open(x,y-1)){const gr=q.createLinearGradient(0,Y,0,Y+18);gr.addColorStop(0,'rgba(20,10,40,.42)');gr.addColorStop(1,'rgba(20,10,40,0)');q.fillStyle=gr;q.fillRect(X,Y,32,18)}if(!open(x-1,y)){const gr=q.createLinearGradient(X,0,X+10,0);gr.addColorStop(0,'rgba(20,10,40,.34)');gr.addColorStop(1,'rgba(20,10,40,0)');q.fillStyle=gr;q.fillRect(X,Y,10,32)}continue}
  if(face(x,y))continue;const in_=(a,b)=>open(a,b)||face(a,b);const e=(x0,y0,w,h,v)=>{q.fillStyle=cap[2];q.fillRect(x0,y0,w,h);q.fillStyle=cap[0];if(v)q.fillRect(x0+1,y0,w-2,h);else q.fillRect(x0,y0+1,w,h-2);q.fillStyle=cap[1];if(v)q.fillRect(x0+1,y0,2,h);else q.fillRect(x0,y0+1,w,2)};
  if(in_(x-1,y))e(X,Y,9,32,1);if(in_(x+1,y))e(X+23,Y,9,32,1);if(in_(x,y+1))e(X,Y+23,32,9);if(in_(x,y-1))e(X,Y,32,9);
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])if(in_(x+a,y+b)&&!in_(x+a,y)&&!in_(x,y+b)){q.fillStyle=cap[2];q.fillRect(X+(a>0?23:0),Y+(b>0?23:0),9,9);q.fillStyle=cap[0];q.fillRect(X+(a>0?24:0),Y+(b>0?24:0),8,8)}}}

// ---------- fights: the people who are really there are painted, everything else is an object
// every pixel of an enemy is blown up four times first, so they all stay the same size when it is drawn a little smaller
function foeArt(k){const key='b'+k;if(SPR[key])return SPR[key];if(k=='tobin')return SPR[key]=heroArt();const[x,y,w,h]=FOEPOS[key],[c,q]=canvas(w*4,h*4);q.drawImage(ART.foes,x,y,w,h,0,0,w*4,h*4);return SPR[key]=pic(c,0,0,w*4,h*4,4.5,1)}
function heroArt(){const[c,q]=canvas(496,584);q.drawImage(ART.hero,0,0,496,584);return pic(c,0,0,496,584,4.5,1)}
function foeSmall(k){const key='s'+k;return SPR[key]||(SPR[key]=k=='tobin'?charSheet('tobin').d[0]:pic(ART.foes,...FOEPOS[key]))}
// ---------- behind a fight. 430 wide, the ground starts at 98 and the enemies stand at 152
const SCENE={wood:{s:['#e88a4e','#f6c47a','#fdebc0'],hills:['#b06a5e','#8a4a50'],t:'t_autumn',trees:['tree','tree','green'],L:'a'},road:{s:['#2a3168','#4d5a94','#8a93bd'],hills:['#3b4478','#2c3262'],t:'t_summer',trees:['pine','pine','green'],L:'s',dark:.34},pass:{s:['#7a78c4','#b9a6d6','#f6d0d8'],hills:['#9a9ace','#747cb6'],t:'t_winter',trees:['pine'],v:3,L:'w'},marl:{s:['#7cc8d4','#bfe5df','#f8f4de'],hills:['#9cc6c8','#b4b6cc'],t:'t_salt',trees:['heap'],L:''},
 toll:{wall:'green',f:'f_floor',put:[['shelf',60,1],['window',118],['fire',215],['window',300],['clock',342],['barrel',386,1]]},inn:{wall:'red',f:'f_floor',put:[['plant',44],['window',92],['fire',150],['picture',215,1],['clock',262],['window',312],['shelf',372,2]]},works:{wall:'brickteal',f:'f_stone',put:[['pillar',26],['barrel',74,1],['pillar',120],['gauge',170],['pillar',215],['pillar',310],['crate',356],['pillar',404]]},castle:{wall:'brickplum',f:'f_stone',put:[['pillar',26],['window',73],['pillar',120],['pillar',168],['pillar',262],['pillar',310],['window',357],['pillar',404]]}};
function backdrop(k){const BH=PORT?300:250,id='bg'+k+BH;if(SPR[id])return SPR[id];const pa=ART['bg_'+k];if(pa&&pa.naturalWidth==430)return SPR[id]=pic(pa,0,PORT?0:70,430,PORT?370:250,1);const W2=860,H2=BH*2,C=SCENE[k]||SCENE.wood,[c,q]=canvas(W2,H2),T=ART.things,hz=C.wall?192:200;
 // the floor: a flat piece of map, laid down in perspective row by row
 const N=58,M_=40,[pc,pq]=canvas(N*32,M_*32);for(let y=0;y<M_;y++)for(let x=0;x<N;x++){if(C.wall){const f=ATLAS[C.f];pq.drawImage(T,f[0]+x*32%f[2],f[1]+y*32%f[3],32,32,x*32,y*32,32,32)}else full(pq,ART[C.t],C.t=='t_salt'?LAND.salt[1].f:GRASS.f,x,y,61)}
 for(let y=hz;y<H2;y++){const d=(y-hz)/(H2-hz),z=.5+d*(C.wall?1.05:.9),w=W2/z,v=(Math.log(z/.5)/Math.log((C.wall?1.55:1.4)/.5))*(H2-hz)*1.1;q.drawImage(pc,(N*32-w)/2,Math.min(M_*32-1,v),w,1,0,y,W2,1)}
 const gr=(y0,y1,...cs)=>{const g=q.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
 const putAt=(im,x,y,s=1)=>q.drawImage(im.cv,im.sx,im.sy,im.width*2,im.height*2,Math.round(x-im.width*s),Math.round(y-im.height*2*s),Math.round(im.width*2*s),Math.round(im.height*2*s));
 if(C.wall){const r=ATLAS['w_'+C.wall];for(let x=0;x<W2;x+=96){for(let y=0;y<hz-34;y+=C.wall[0]=='b'?30:22)q.drawImage(T,r[0],r[1]+(C.wall[0]=='b'?4:8),96,C.wall[0]=='b'?30:22,x,y,96,C.wall[0]=='b'?30:22);q.drawImage(T,r[0],r[1]+30,96,34,x,hz-34,96,34);if(C.wall[0]!='b')q.drawImage(T,r[0],r[1],96,8,x,0,96,8)}
  q.fillStyle=gr(hz,hz+34,'rgba(20,10,40,.5)','rgba(20,10,40,0)');q.fillRect(0,hz,W2,34);for(const[n,x,v]of C.put){const im=thing(n,v||0),hang=n=='window'||n=='picture';if(!hang){q.fillStyle='rgba(20,10,40,.35)';q.beginPath();q.ellipse(x*2,hz+12,im.width*.95,7,0,0,7);q.fill()}if(n=='pillar'){const X=x*2-16,y1=hz+14,D=(a,h,y,H)=>q.drawImage(im.cv,im.sx,im.sy+a,32,h,X,y,32,H||h);for(let y=20;y<y1-44;y+=20)D(40,20,y);D(0,36,-6);D(96-44,44,y1-44)}else putAt(im,x*2,hang?136:hz+14,1)}
  const v=q.createRadialGradient(430,210,120,430,210,560);v.addColorStop(0,k=='toll'||k=='inn'?'rgba(255,180,90,.16)':'rgba(160,190,255,.08)');v.addColorStop(.5,'rgba(20,10,50,.08)');v.addColorStop(1,'rgba(14,8,40,.62)');q.fillStyle=v;q.fillRect(0,0,W2,H2)}
 else{q.fillStyle=gr(0,hz,...C.s);q.fillRect(0,0,W2,hz);
  // hills with a lit side
  C.hills.forEach((col,n)=>{const yy=[];for(let x=0;x<=W2;x+=2)yy.push(hz-(n?34:74)-Math.sin(x*(n?.021:.011)+n*2+1)*(n?12:22)-(1-Math.abs(noise(x/(n?46:92),n+2,5)*2-1))*(n?30:58)+noise(x/9,n,7)*6);yy.forEach((y,i)=>{y=Math.round(y/2)*2;const s=yy[Math.max(0,i-7)]-y;q.fillStyle=mix(col,C.s[2],s>3?.34:s>0?.18:.04);q.fillRect(i*2,y,2,hz-y);q.fillStyle=mix(col,C.s[2],.3+n*.04);for(let yb=y+18;yb<hz;yb+=2){const g=(yb-y)/90;if(hash(i>>1,yb>>1,n)<g*.4)q.fillRect(i*2,yb,2,2)}})});
  q.fillStyle=gr(hz-40,hz+4,'rgba(255,255,255,0)',C.s[2]);q.globalAlpha=.4;q.fillRect(0,hz-40,W2,44);q.globalAlpha=1;
  q.fillStyle=gr(hz,hz+70,'rgba(40,20,70,.3)','rgba(40,20,70,0)');q.fillRect(0,hz,W2,70);
  const ob=[];if(k=='marl')for(const[x,y,s]of[[40,214,.5],[190,208,.4],[330,206,.34],[560,208,.42],[706,214,.55],[800,224,.8],[90,236,.9]])ob.push([y,x,s,'heap']);else{for(let i=0;i<24;i++)ob.push([hz+4+hash(i,8)*6,i*37-6+hash(i,5)*22,.6,C.trees[i%C.trees.length]]);for(let i=0;i<9;i++){const l=i%2;ob.push([hz+22+hash(i,9)*26,l?hash(i,6)*250-20:W2-hash(i,6)*250+20,1,C.trees[i%C.trees.length]])}}
  ob.sort((a,b)=>a[0]-b[0]);ob.forEach(([y,x,s,n],i)=>{const im=thing(n,C.v??Math.floor(hash(i,31)*(n=='pine'?3:6)));q.fillStyle='rgba(30,16,60,.3)';q.beginPath();q.ellipse(x,y-2,im.width*s*.8,7*s,0,0,7);q.fill();putAt(im,x,y,s)});
  const ps=[];for(let i=0;i<70;i++)ps.push([hz+30+Math.pow(hash(i,21),.8)*(H2-hz-30),hash(i,22)*W2,i]);ps.sort((a,b)=>a[0]-b[0]);if(C.L)for(const[y,x,i]of ps)deco(q,C.L=='w'?(i%4?'tw'+i%3:'tw0'):i%3==0?'t'+C.L+i%3:(C.L=='a'?'wa':'ws')+i%8,x,y);
  if(C.dark){q.globalCompositeOperation='multiply';q.fillStyle='#7f88c4';q.fillRect(0,0,W2,H2);q.globalCompositeOperation='source-over'}}
 return SPR[id]=pic(c,0,0,W2,H2)}
