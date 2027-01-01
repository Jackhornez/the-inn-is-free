// The option "Show what you can use": an outline around things, a star over them, a balloon over people, and an arrow at doors and ways out.
// Gold: not looked at yet in this game (S.seen). Silver: looked at before. OPT.use: 0 off, 1 only what is near, 2 everything.
let useList=[],useFor='',useCur=null;
// the picture that belongs to tile x,y, if there is one. A house is no thing, and neither is the long counter: only its book can be used
function thingAt(x,y){let b=null,d=9;for(const t of cur.th){if(t.k=='house'||t.k=='bar')continue;const r=((THING[t.k]||[])[3]||1);if(x<t.x-.6||x>=t.x+t.w-.4||y>t.y+.6||y<=t.y-r-.4)continue;const q=Math.abs(t.y-y)+(t.wall?.5:0);if(q<d){d=q;b=t}}return b}
const useKey=(t,x,y)=>cur.id+(cur.back=='inn'&&(cur.id=='inn'||cur.id=='room')?S.region:'')+':'+(t?t.k+Math.round(t.x)+','+Math.round(t.y):x+','+y);
// everything in this place that does something, each thing once
function findUses(){const out=[],ev=cur.ev,had=new Set();for(const t of cur.th)t.use=null;
 for(const e of ev){if(e.way){const[w,h]=e.way;out.push({k:'way',d:e.dir_||(e.x<=0?'l':e.x+w>=cur.w?'r':e.y+h>=cur.h?'d':'u'),x:e.x+w/2,y:e.y+h/2});continue}
  // a house: an arrow in front of the door if you can go in, a star on it if there is only something to read
  if(e.door){const q={x:e.x+.5,at:e.y+.5};out.push(e.door>1?{...q,k:'way',d:'u',y:e.y+1.4}:{...q,k:'thing',key:useKey(null,e.x,e.y),y:e.y-.2});continue}
  if(!e.act)continue;if(e.spr&&e.spr!='hat'){out.push({k:'who',x:e.x+.5,y:e.y-1.1,at:e.y+.5});continue}
  const t=e.spr?null:thingAt(e.x,e.y),key=useKey(t,e.x,e.y);if(had.has(key))continue;had.add(key);if(!t&&!e.spr&&ev.some(o=>o!=e&&o.act&&!o.spr&&!o.door&&o.x==e.x&&(o.y==e.y+1||o.y==e.y-1&&thingAt(o.x,o.y))&&(o.y==e.y-1||!thingAt(o.x,o.y))))continue;
  const u_={k:'thing',key,t,x:t&&!t.wall||t?t.x+t.w/2+side(t)/16:e.x+.5,at:e.y+.5};
  // over the thing, but not far up when it is a tall one
  u_.y=t?Math.max(t.y+1-t.im.height/16-.35,t.y-(t.wall?.9:3.6)):e.spr?e.y-.5:cur.over.has(e.x+','+e.y)?e.y-.9:e.y+.3;if(t)t.use=u_;out.push(u_)}
 return out}
const showUses=()=>OPT.use&&!cur.hide&&!busy&&!stack.length&&mode=='map';
let useA=0; // fades in when you can walk, and out when somebody talks
const useAlpha=q=>{if(OPT.use>1)return useA;const d=Math.hypot(q.x-(P.px/16+.5),(q.at??q.y)-(P.py/16+.5));return useA*clamp((5.6-d)/1.2,0,1)};
function stepUses(){useA=clamp(useA+(showUses()?.08:-.14),0,1);if(!useA)return;const k=cur.id+cur.ev.length+','+cur.th.length+Math.floor(T0*2);if(k!=useFor||cur!=useCur){useFor=k;useCur=cur;useList=findUses()}}
// the same picture in one colour, two screen pixels wider on every side
const EDGE=new WeakMap();
function edge(im,c){let m=EDGE.get(im);if(!m)EDGE.set(im,m={});if(m[c])return m[c];const[v,q]=canvas(im.width*2+8,im.height*2+8);q.setTransform(2,0,0,2,0,0);for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])q.drawImage(im,2+a,2+b);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,v.width,v.height);return m[c]=v}
// called just before the thing itself is drawn
function useEdge(t,X,Y){if(!useA||!t.use)return;const a=useAlpha(t.use);if(a<=0)return;const old=S.seen&&S.seen[t.use.key],v=edge(t.im,old?'#b4c8ff':'#ffe08a');const ga=g.globalAlpha;g.globalAlpha=a*(old?.5:OPT.calm?.9:.72+.28*Math.sin(T0*3.2));g.drawImage(v,X-2,Y-2,v.width/2,v.height/2);g.globalAlpha=ga}
// the signs, over everything else
function drawUses(ox,oy){if(!useA)return;const put=(n,x,y,v)=>{const im=thing(n,v);g.drawImage(im,Math.round((x-im.width/2)*2)/2,Math.round((y-im.height/2)*2)/2)};
 for(const q of useList){const a=useAlpha(q),x=q.x*16+ox,y=q.y*16+oy;if(a<=0||x<-12||y<-12||x>W+12||y>H+12)continue;const bob=OPT.calm?0:Math.sin(T0*3+q.x)*1.5;g.globalAlpha=a;
  if(q.k=='way'){if(Math.hypot(q.x-P.px/16-.5,q.y-P.py/16-.3)>.95)put('way'+q.d,x+(q.d=='l'?-bob:q.d=='r'?bob:0),y+(q.d=='u'?-bob:q.d=='d'?bob:0))}
  else if(q.k=='who')balloon(x,y,'...');
  else{const old=S.seen&&S.seen[q.key],n=OPT.calm?1:[0,0,1,2,2,1][Math.floor(T0*6+hash(q.x,q.y,5)*6)%6];put('star'+(old?'s':'g'),x,y,old?Math.min(3,n+1):n)}}
 g.globalAlpha=1}
// remembers that a thing was looked at
function sawUse(e){if(!e||e.spr||e.door>1)return;(S.seen??={})[useKey(e.door?null:thingAt(e.x,e.y),e.x,e.y)]=1}
