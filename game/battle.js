// Turn-based fights. Every enemy says what it will do before you choose, so there is always something to answer.
let B=null;
const SKILL={
 bell:{ic:'bell',who:'pim',lv:1,n:'Ring Bell',mp:3,t:'foe',d:'Interrupts anything that takes concentration, and wakes sleeping friends.'},
 express:{ic:'express',who:'pim',lv:2,n:'Express',mp:4,t:'foe',d:'Two quick hits, before anyone can sign for them.'},
 ret:{ic:'ret',who:'pim',lv:4,n:'Return to Sender',mp:6,t:'self',d:'This turn, hits aimed at one of you go back where they came from.'},
 tip:{ic:'hat',who:'hat',lv:1,n:'Tip',mp:4,t:'ally',d:'A polite gesture. Heals one friend.',heal:()=>20+S.lvl*6},
 pull:{ic:'pull',who:'hat',lv:1,n:'Pull Something Out',mp:3,t:'foe',d:'There is no telling what was in there.'},
 doff:{ic:'doff',who:'hat',lv:4,n:'Doff',mp:9,t:'self',d:'A very polite gesture. Heals everybody.',heal:()=>14+S.lvl*5},
 stand:{ic:'stand',who:'ivo',lv:1,n:'Stand in Front',mp:2,t:'self',d:'Ivo takes every single hit this turn, at half strength.'},
 dig:{ic:'dig',who:'ivo',lv:2,n:'Dig',mp:4,t:'foe',d:'A heavy blow with the spade. Ignores defence.'},
 fill:{ic:'fill',who:'ivo',lv:5,n:'Fill It In',mp:6,t:'self',d:'Earth for everyone. Hits all enemies.'}};
const ITEM={
 bread:{n:'Bread',d:'Heals 35 HP. Marthe’s is better.',heal:35},bun:{n:'Saffron bun',d:'Heals 70 HP. Still warm, somehow.',heal:70},
 coffee:{n:'Coffee',d:'Restores 12 MP. The opposite of an inn.',mp:12},tea:{n:'Pot of tea',d:'Heals everybody by 45 HP.',heal:45,all:1},
 crank:{n:'Bridge crank',d:'Fits the winch at the river in Hollen Wood.'},hkey:{n:'Worn house key',d:'It has been in an apron pocket for years. Somebody’s front door, in Hollen.'},scrap:{n:'Torn decree',d:'A royal order, in pieces.'}};
for(const k in ITEM){const i=ITEM[k];if(i.heal||i.mp)i.use=p=>{for(const q of i.all?S.party:[p]){if(i.heal)S.hp[q]=Math.min(stat(q).hp,S.hp[q]+i.heal);if(i.mp)S.mp[q]=Math.min(stat(q).mp,S.mp[q]+i.mp)}}}
const INT={hit:(f,t)=>'will strike '+NAME[t],all:()=>'will lash out at everyone',wind:()=>'is winding up…',big:(f,t)=>'will come down on '+NAME[t]+', hard',shut:()=>'is closing itself up',sleep:(f,t)=>'hums at '+NAME[t],sap:(f,t)=>'will drain '+NAME[t],mend:()=>'is mending itself',buff:()=>'is setting the pace',rest:()=>'is lying down to rest…',idle:()=>'has lost its place'};
const INTIC={hit:'sword',all:'all',wind:'wind',big:'big',shut:'shut',sleep:'note',sap:'sap',mend:'mend',buff:'buff',rest:'rest',idle:'idle'};
const STOP=['wind','big','shut','sleep','mend','buff','rest','sap'];
function battle(id,withIds=[]){return new Promise(async res=>{busy++;Snd.sfx('start');const ms=cur.song;for(let i=0;i<3;i++){flash=.7;await sleep(110)}await fade(1,200);
 const mk=(k,i)=>{const f=FOE[k];return{id:k,f,n:f.n,hp:f.hp,max:f.hp,atk:f.atk,def:f.def,ai:f.ai.split(' '),ti:rnd(f.fix?1:2),im:foeArt(f.art),hit:0,dead:0,off:0,key:i,pop:[]}};
 B={id,foes:[mk(id,0),...withIds.map((k,i)=>mk(k,i+1))],back:cur.back||'wood',bg:backdrop(cur.back||'wood'),fx:[],st:{},turn:0,act:null,log:'',t:T0};const L=B.foes;if(L.length==2)B.foes=[L[1],L[0]];if(L.length==3)B.foes=[L[1],L[0],L[2]];
 let x=0;const n_=B.foes.length,sum=B.foes.reduce((a,f)=>a+f.im.width,0),room=PORT?W-6:W-144,gap=n_>1?clamp((room-sum)/(n_-1),-26,12):0,tot=sum+gap*(n_-1),mid=PORT?W/2:Math.min((W-122)/2,Math.max(tot/2+3,W-141-tot/2));for(const f of B.foes){f.x=Math.round(mid-tot/2+x+f.im.width/2);x+=f.im.width+gap}
 for(const p of S.party)B.st[p]={};mode='battle';Snd.play(FOE[id].song||'battle');await fade(0,220);busy--;
 const r=await fight();Snd.play(ms);res(r)})}
const main=()=>B.foes.find(f=>f.id==B.id);const up=()=>S.party.filter(p=>S.hp[p]>0);const live=()=>B.foes.filter(f=>!f.dead);
async function log(t,ms=780){B.log=t;let go;const w=push({draw(){},key(k){if(k=='ok'||k=='no')go&&go()}});await Promise.race([sleep(ms*[1.5,1,.7,.45][OPT.text]),new Promise(r=>go=r)]);drop(w)}
async function fight(){const M=main();await log(M.f.intro||M.n+' gets in the way.',1500);if(B.id=='umbrella'&&!F('tut')){F('tut',1);if(S.party.includes('ivo'))await say('ivo','[shock]That’s nobody’s umbrella. [aside]Somebody’s, I mean. [sad]It’s lost its somebody.|[calm]Wear it down to half and it’ll listen. Then, if one of your letters is for whoever owned it, read it out. [aside]Careful you don’t break it first.');await note('It tells you what it’s about to do. Strikes can be guarded. When something is winding up, Ring Bell stops it.')}
 for(;;){B.turn++;for(const p of S.party){const s=B.st[p];s.guard=s.front=0}B.ret=0;
  for(const f of live()){if(f.charged){f.int={k:'big',t:target()};f.charged=0}else{let k=f.ai[f.ti++%f.ai.length];if(f.f.rests&&f.hp<f.max*.42&&!f.justRest){k='rest';f.justRest=1}else f.justRest=0;if(k=='mend'&&f.hp>f.max*.8)k='hit';f.int={k,t:target()}}f.shut=0}
  B.log='';const acts=[];const mem=up();
  for(let i=0;i<mem.length;i++){const p=mem[i];if(B.st[p].sleep){acts[i]={k:'sleep'};continue}const a=await command(p,i>0&&acts.slice(0,i).some(a=>a.k!='sleep'));if(a==-1){i--;while(i>=0&&acts[i].k=='sleep')i--;i--;continue}acts[i]=a;if(a.k=='run')break}
  if(acts.some(a=>a&&a.k=='run')){if(M.f.norun)await log('There’s nowhere to go.');else{await log('You back away slowly.',600);return end('run')}}
  for(let i=0;i<mem.length;i++){if(!live().length)break;if(S.hp[mem[i]]>0)await doAct(mem[i],acts[i]);if(B.over)return end(B.over)}
  if(!live().length)return end('win');
  for(const f of live()){if(f.dead)continue;await foeAct(f);if(B.over)return end(B.over);if(!up().length)return end('lose');if(!live().length)return end('win')}
  B.act=null}}
function target(){const a=up();return pick(a)}
async function command(p,canBack){B.act=p;const G=CMD();for(let at=B.st[p].at||0,n_=0;;){const sk=Object.keys(SKILL).filter(k=>SKILL[k].who==p&&SKILL[k].lv<=S.lvl);
  const i=await list([{t:'Attack',ic:'sword'},{t:'Skill',ic:'star'},{t:'Deliver',ic:'deliver',dis:!Object.values(S.letters).includes(1)||p!='pim'},{t:'Item',ic:'bag'},{t:'Guard',ic:'guard'},{t:'Run',ic:'run',dis:p!=up()[0]}],{...G,at,still:n_++,cancel:canBack});B.st[p].at=at=Math.max(0,i);
  if(i<0)return-1;if(i==0){const t=await aim();if(t)return{k:'hit',t}}
  if(i==1){const j=await list(sk.map(k=>({t:SKILL[k].n,r:SKILL[k].mp,ic:SKILL[k].ic,rc:'#9ad8ff',dis:S.mp[p]<SKILL[k].mp})),{...SUB(),tail:PORT?'drop':'',extra:j=>hint(SKILL[sk[j]].d,SKILL[sk[j]].ic)});if(j>=0){const s=SKILL[sk[j]];if(s.t=='self')return{k:sk[j]};const t=s.t=='foe'?await aim():await ally();if(t)return{k:sk[j],t}}}
  if(i==2){const ids=Object.keys(S.letters).filter(k=>S.letters[k]==1);const bg=push({draw:dusk,key(){}}),j=await list(ids.map(k=>({t:LETTER[k].to,ic:'letter'})),{...LETBOX(),title:'Deliver',small:1,extra:j=>letterCard(ids[j])});drop(bg);if(j>=0){const t=await aim();if(t)return{k:'deliver',t,l:ids[j]}}}
  if(i==3){const ids=Object.keys(S.items).filter(k=>S.items[k]>0&&ITEM[k].use);if(!ids.length){hintFor('Nothing useful in the bag.');continue}const j=await list(ids.map(k=>({t:ITEM[k].n,r:'x'+S.items[k],ic:k})),{...SUB(),extra:j=>hint(ITEM[ids[j]].d,ids[j])});if(j>=0){const t=ITEM[ids[j]].all?p:await ally();if(t)return{k:'item',t,i:ids[j]}}}
  if(i==4)return{k:'guard'};if(i==5)return{k:'run'}}}
// battle layout: the party sits at PY, enemies stand on GY (world pixels). On a wide screen what you can do is on the left and
// the party on the right of it; upright the party is at the bottom with everything else above it
const PY=()=>UH-146,GY=()=>PORT?Math.round(H-146/2-(H<360?130:148)):152,LW=()=>286,BW=()=>Math.min(UW-12,LW()+30+S.party.length*(S.party.length>1?168:230)),BX=()=>(UW-BW())/2;
const CMD=()=>PORT?{x:8,y:PY()-130,w:464,h:124,lh:48,cols:3,rows:2}:{x:BX(),y:PY(),w:LW(),h:140,lh:37,cols:2,rows:3,small:1};
const SUB=()=>PORT?{x:8,y:PY()-160,w:464,h:154,rows:3,lh:42,small:1}:{x:BX(),y:PY(),w:LW(),h:140,rows:3,lh:37,small:1},CREW=()=>PORT?[8,PY(),464,140]:[BX()+LW()+6,PY(),BW()-LW()-6,140];
// one line of explanation at the top
const hint=(t,ic)=>{const bw=Math.min(UW-16,620),x=(UW-bw)/2,k=ic?38:0,l=wrap(t,bw-40-k,18),h=Math.max(ic?50:44,22+l.length*25);win(x,8,bw,h);if(ic)spr('i_'+ic,x+17,8+h/2-12);l.forEach((s,i)=>txt(s,x+20+k,8+h/2+6+(i-(l.length-1)/2)*25,'#ffffff',18))};async function hintFor(t){B.log=t}
const headY=f=>(GY()-2-f.im.height)*2;
function aim(){const a=live();if(a.length==1)return a[0];return new Promise(res=>{let i=0;const me=push({draw(){const f=a[i];sprC('aim',f.x*2,headY(f)-14+(OPT.calm?0:Math.sin(T0*8)*4),1.3);hint('On '+f.n+'?')},key(k){if(k=='left'||k=='up')i=(i+a.length-1)%a.length,Snd.sfx('move');if(k=='right'||k=='down')i=(i+1)%a.length,Snd.sfx('move');if(k=='ok'){drop(me);Snd.sfx('ok');res(a[i])}if(k=='no'){drop(me);res(null)}},tap(x,y){const j=a.findIndex(f=>Math.abs(f.x*2-x)<f.im.width);if(j>=0&&y<PY()){i=j;me.key('ok')}else me.key('no')}})})}
// the cards of the party in a fight. They are also where you choose who gets something
function seat(i){const[x,y,w]=CREW(),n=S.party.length,cw=(w-24)/n;return[x+12+i*cw+2,y+10,cw-4,120]}
function ally(){return new Promise(res=>{picking=0;const n=S.party.length,end=v=>{picking=null;drop(me);res(v==null?null:S.party[v])},me=push({draw(){const[x,y,w]=seat(picking);sprC('aim',x+w/2,y-16+(OPT.calm?0:Math.sin(T0*8)*3));hint('For '+NAME[S.party[picking]]+'?')},key(k){if(k=='left'||k=='up')picking=(picking+n-1)%n,Snd.sfx('move');if(k=='right'||k=='down')picking=(picking+1)%n,Snd.sfx('move');if(k=='ok'){Snd.sfx('ok');end(picking)}if(k=='no'){Snd.sfx('back');end(null)}},tap(X,Y){for(let i=0;i<n;i++){const[x,y,w,h]=seat(i);if(X>x&&X<x+w&&Y>y-8&&Y<y+h+10){picking=i;return me.key('ok')}}me.key('no')}})})}
function pop(o,t,c='#ffffff'){o.push({t,c,at:T0})}
const A_={};const allyPop=p=>(B.st[p].pop??=[]);
async function hurtFoe(f,mult,p,ign){if(f.brink==B.turn)return log(NAME[p]+' holds back.',450);const s=stat(p);let d=s.atk*2*mult-(ign?0:f.def*(f.shut?4:1));d=Math.max(1,Math.round(d*(.9+Math.random()*.2)));f.hp-=d;f.hit=T0;f.hard=mult>1.3;pop(f.pop,d);Snd.sfx(mult>1.3?'big':'hit');{const q=fpos(f);spark(q.x,q.y,mult>1.3?14:8,undefined,mult>1.3?38:24)}hold=mult>1.3?.1:.05;if(mult>1.3)shake(.2);await sleep(330);if(f.hp<=0)await brink(f);return d}
// the first blow that would destroy a belonging leaves it standing, so breaking one is always a choice
async function brink(f){if(f.f.let&&!f.f.rests&&!f.brink){f.brink=B.turn;f.hp=Math.max(1,Math.round(f.max*.03));f.charged=0;if(f.int)f.int={k:'idle',t:f.int.t};return log('It’s barely holding together. One more hit will break it for good.',1500)}return fell(f)}
async function fell(f){f.hp=0;f.dead=T0;Snd.sfx('die');const F_=f.f;if(F_.rests){B.over='beaten';await log('He sits down on the floor, and for once he doesn’t sleep.',1600);return}
 if(F_.let){S.letters[F_.let]=S.letters[F_.let]==1||S.letters[F_.let]===undefined?3:S.letters[F_.let];await log(F_.fall||'It comes apart. Somebody used to love that.',1500)}else await log(f.n+(F_.pl?' scatter.':' settles.'),600)}
async function doAct(p,a){const s=B.st[p];B.act=p;if(a.t&&a.t.dead)a.t=live()[0];const me=NAME[p];
 if(a.k=='sleep'){if(Math.random()<.45){s.sleep=0;return log(me+' wakes up.',600)}return log(me+' is fast asleep.',600)}
 if(a.k=='hit'){B.log=me+(p=='hat'?' flies at ':p=='ivo'?' swings his spade at ':' lashes out at ')+a.t.n+'.';await swing(p,a.t);return hurtFoe(a.t,1,p)}
 if(a.k=='guard'){s.guard=1;Snd.sfx('open');S.mp[p]=Math.min(stat(p).mp,S.mp[p]+2);return log(me+(p=='hat'?' pulls its brim down.':' gets ready for it.'),450)}
 if(a.k=='item'){S.items[a.i]--;pose(p,p=='hat'?['tip0','tip1','tip0']:['cheer0'],.8);ITEM[a.i].use(a.t);Snd.sfx('heal');for(const q of ITEM[a.i].all?S.party:[a.t]){const z=pmid(q);rise(z.x,z.y,ITEM[a.i].heal?undefined:['#9ad8ff','#ffffff']);pop(allyPop(q),ITEM[a.i].heal?'+'+ITEM[a.i].heal:'+MP','#b8f07a')}return log(me+' opens the bag. '+ITEM[a.i].n+'.',650)}
 if(a.k=='deliver')return deliver(a);
 const K=SKILL[a.k];if(S.mp[p]<K.mp)return;S.mp[p]-=K.mp;
 if(a.k=='bell'){Snd.sfx('bell');flash=.3;B.log='Pim rings the bell.';await ringBell(a.t);for(const q of S.party)if(B.st[q].sleep){B.st[q].sleep=0}const f=a.t;if(STOP.includes(f.int.k)){const was=f.int.k;f.int={k:'idle',t:f.int.t};f.charged=0;await log(was=='rest'?'The bell rings. He doesn’t get to sleep.':f.n+' loses its place.',800)}else await log('The bell rings. It isn’t doing anything you could interrupt.',800);return}
 if(a.k=='express'){B.log='Pim, twice, quickly.';await throwLetter(a.t,0);await hurtFoe(a.t,.8,p);if(!a.t.dead&&!B.over&&a.t.brink!=B.turn)await throwLetter(a.t,1);if(!a.t.dead&&!B.over)await hurtFoe(a.t,.8,p);return}
 if(a.k=='ret'){B.log='Pim reaches for the stamp.';pose('pim',['cheer0'],.9);await stampDown();B.ret=1;Snd.sfx('big');return log('Pim holds up the stamp: RETURN TO SENDER.',700)}
 if(a.k=='tip'||a.k=='doff'){const h=K.heal();Snd.sfx('heal');pose('hat',['tip0','tip1','tip1','tip0'],.9);await sleep(260);for(const q of a.k=='tip'?[a.t]:S.party)if(1){{const z=pmid(q);rise(z.x,z.y)}S.hp[q]=Math.min(stat(q).hp,S.hp[q]+h);pop(allyPop(q),'+'+h,'#b8f07a')}return log(a.k=='tip'?'The hat tips.':'The hat bows to everyone in turn.',650)}
 if(a.k=='pull'){const L=[['an anvil',2.9],['a pigeon',1.7],['a second, smaller hat',1.5],['all of Odo’s change',2.1],['a wasp',2.3],['a wet sandwich',1.2]],n=rnd(L.length),o=L[n];B.st.hat.hit=0;await log('Out of the hat comes '+o[0]+'.',420);B.log='Out of the hat comes '+o[0]+'.';await outOfHat(n,a.t);return hurtFoe(a.t,o[1],p)}
 if(a.k=='stand'){s.front=1;return log('Ivo stands in front.',500)}
 if(a.k=='dig'){B.log='Ivo digs.';await swing(p,a.t,1);return hurtFoe(a.t,1.45,p,1)}
 if(a.k=='fill'){B.log='Ivo fills it in.';pose('ivo',['cast0','cast0','cast1','cast1','cast1'],.75);await sleep(320);Snd.sfx('miss');for(const f of live())for(let i=0;i<3;i++)dirt(f.x+(i-1)*18,GY()-f.im.height*.7,18,undefined,10,30);shake(.3);for(const f of live())await hurtFoe(f,1.05,p);return}}
const calm=f=>f.hp<=f.max*.5;
async function deliver(a){const f=a.t,L=LETTER[a.l];if(f.f.let&&!calm(f))return log('It’s too upset to listen. Wear it down first.',1100);Snd.sfx('paper');await log('Pim reads out the envelope: “'+L.to+'.”',900);await envelope(f);
 if(f.f.let==a.l){S.letters[a.l]=2;f.sent=1;Snd.sfx('sent');{const q=fpos(f);rings(q.x,q.y,'255,244,210',100,1.2);rise(q.x,q.y+10,['#ffe59a','#ffffff'],f.im.width,26)}if(f.f.rests){B.over='woken';await log('He stops. Nobody has called him that in ten years.',2000);return}
  await log(f.n.replace('Someone’s',L.own||L.to.split(',')[0]+'’s')+'.',1300);await sleep(300);await say(null,f.f.gone);f.dead=T0;f.hp=0;for(const o of live())o.dead=T0;S.bonus+=3;for(const q of S.party){const s=stat(q);S.hp[q]=Math.min(s.hp,Math.max(0,S.hp[q])+Math.round(s.hp*.4));S.mp[q]=Math.min(s.mp,S.mp[q]+Math.round(s.mp*.4));pop(allyPop(q),'+'+Math.round(s.hp*.4),'#b8f07a')}Snd.sfx('heal');await log('Delivered. You all feel a little less tired.',1200)}
 else{f.atk*=1.15;f.int={k:'hit',t:target()};shake(.2);Snd.sfx('no');await log(f.f.let||f.f.rests?'It listens to the name. It isn’t the right one, and that hurts.':'It never belonged to anyone.',1300)}}
async function foeAct(f){const i=f.int;let t=i.t;if(!(S.hp[t]>0))t=target();const front=S.party.find(p=>B.st[p].front&&S.hp[p]>0);const V=f.f.pl?{s:''}:{s:'s'};if(i.k!='rest')f.shut=0;if(['hit','big','sleep','sap'].includes(i.k)&&front)t=i.k=='hit'||i.k=='big'?front:t;
 const strike=async(q,m)=>{if(B.ret&&i.k!='all'){const d=Math.round(f.atk*2*m);f.hp-=d;f.hit=T0;pop(f.pop,d);Snd.sfx('big');await log('Return to sender.',600);if(f.hp<=0)await brink(f);return}
  let who=front&&i.k!='all'?front:q,s=B.st[who],d=f.atk*2*m-stat(who).def*1.25;d*=(.9+Math.random()*.2)*(s.guard?.45:1)*(s.front?.5:1);d=Math.max(1,Math.round(d));S.hp[who]=Math.max(0,S.hp[who]-d);s.sleep=0;s.hit=T0;hold=m>1.4?.1:.04;pop(allyPop(who),d,'#ff9a86');Snd.sfx(m>1.4?'big':'hurt');shake(m>1.4?.35:.15);await sleep(300);if(S.hp[who]<=0)await log(NAME[who]+(who=='hat'?' lies upside down.':' goes down.'),700)};
 if(i.k=='hit'){B.log=f.n+' strikes.';await foeFx(f,'hit',t);await strike(t,1)}
 if(i.k=='big'){B.log=f.n+' comes down hard.';await foeFx(f,'big',t);await strike(t,2.1)}
 if(i.k=='all'){B.log=f.n+' lashes out.';await foeFx(f,'all',t);for(const q of up())await strike(q,.68)}
 if(i.k=='wind'){Snd.sfx('wind');foeFx(f,'wind',t);f.charged=1;await log(f.n+' draws itself up. Something heavy is coming.',800)}
 if(i.k=='shut'){f.shut=1;foeFx(f,'shut',t);await log(f.n+' closes up tight. Not much gets in.',650)}
 if(i.k=='sleep'){B.log=f.n+' hums.';await foeFx(f,'sleep',t);B.st[t].sleep=1;await log('A tune you nearly remember. '+NAME[t]+' falls asleep.',850)}
 if(i.k=='sap'){B.log=f.n+' pulls at something.';await foeFx(f,'sap',t);const d=Math.min(S.mp[t],4+Math.round(f.atk*.25));S.mp[t]-=d;pop(allyPop(t),'-'+d+' MP','#9ad8ff');await log(NAME[t]+' forgets what comes next.',750)}
 if(i.k=='mend'){foeFx(f,'mend',t);const d=Math.round(f.max*.14);f.hp=Math.min(f.max,f.hp+d);pop(f.pop,'+'+d,'#b8f07a');Snd.sfx('heal');await log(f.n+' pulls itself together.',700)}
 if(i.k=='buff'){foeFx(f,'buff',t);for(const o of live())o.atk*=1.13;Snd.sfx('wind');await log('Everything speeds up a little.',700)}
 if(i.k=='idle')foeFx(f,'idle',t);if(i.k=='idle')await log(f.n+(f.f.rests?' sways on his feet.':' hesitates.'),500);
 if(i.k=='rest'){const v=VILL.find(alive)||(S.party.includes('ivo')&&'ivo');if(!v){await log('He lies down. Nothing happens. There is nobody left to pay for it.',1700);f.f.rests=2;f.ti=0}
  else{Snd.sfx('rest');await fade(1,500);f.hp=f.max;S.gone.push(v);S.ledger.push({n:'214th',g:'The Hero',who:v});if(v=='ivo'){S.party=S.party.filter(p=>p!='ivo')}await sleep(900);await fade(0,500);await log('He slept, and woke up as good as new.',1300);await log('Paid by: '+NAME[v]+'.',2200)}}}
async function end(r){B.act=null;const M=main();
 if(r=='win'||r=='beaten'||r=='woken'){Snd.sfx('win');B.won=r=='win'&&B.id!='tobin'&&!B.id.startsWith('v_');let xp=0,co=0;for(const f of B.foes){xp+=f.f.xp;co+=f.f.coin||0}if(M.f.let||M.f.boss)S.foes[B.id]=M.sent?'sent':'killed';else S.foes[B.id]='won';S.xp+=xp;S.coins+=co;
  const from={x:S.xp-xp,l:S.lvl};let l=0;while(S.xp>=need(S.lvl)&&S.lvl<12){S.xp-=need(S.lvl);S.lvl++;l=1}for(const p of S.party)S.hp[p]=Math.max(1,S.hp[p]);B.log='';if(r=='win'){if(l){Snd.sfx('level');for(const p of S.party){const s=stat(p);S.hp[p]=Math.min(s.hp,S.hp[p]+12);S.mp[p]=Math.min(s.mp,S.mp[p]+5)}}await spoils(M.sent?'Delivered':'It’s over',xp,co,l,from,l?Object.values(SKILL).filter(k=>k.lv>from.l&&k.lv<=S.lvl&&S.party.includes(k.who)):[])}}
 if(r=='lose'){B.log='';await log('Everything goes soft and quiet.',1800);for(const p of S.party)S.hp[p]=1}
 if(r=='run')for(const p of S.party)S.hp[p]=Math.max(1,S.hp[p]);
 await fade(1,350);mode='map';B=null;if(r!='lose')await fade(0,300);return r}
// ---------- picture
function drawBattle(){if(!B)return;g.fillStyle='#120e1a';g.fillRect(0,0,W,H);const bo=GY()-152,bx=Math.round((W-430)/2);g.drawImage(B.bg,bx,bo-(B.bg.height==370?70:0));battleSky(bo);
 for(const f of B.foes){if(f.dead&&T0-f.dead>.7)continue;const hitK=clamp(1-(T0-f.hit)/.28,0,1),m=foeMove(f),bob=Math.sin(T0*2+f.key)*1.5,iw=f.im.width,ih=f.im.height,sq=m.sy*(1+Math.sin(T0*2+f.key)*.014-(f.hard?hitK*.1:0)),w=Math.round(iw*m.sx*(1+(f.hard?hitK*.1:0))),h=Math.round(ih*sq),cx=f.x+m.x+Math.sin(T0*60)*hitK*4+(PORT?0:-hitK*6);let base=GY()+bob+m.y-(PORT?hitK*5:0);
  sh(f.x+m.x,GY()+Math.max(0,m.y),iw*.36);g.save();if(f.dead){const k=(T0-f.dead)/.7;g.globalAlpha=1-k;base-=f.sent?k*26:-k*8}
  const X=Math.round(cx-w/2),Y=Math.round(base-h);f.y=Y;g.drawImage(f.im,X,Y,w,h);
  if(hitK>.5||(f.charged&&Math.floor(T0*7)%2)){g.globalCompositeOperation='lighter';g.globalAlpha=hitK>.5?.75:.28;g.drawImage(f.im,X,Y,w,h);if(hitK>.5)g.drawImage(f.im,X,Y,w,h)}g.restore();
  if(f.brink&&!f.dead)for(let i=0;i<4;i++){const k=(T0*.5+i/4)%1;dot(f.x+(hash(i,3)-.5)*iw*.7,GY()-ih*.7+k*ih*.7,'#d8dbe6',2)}
  if(f.sent)for(let i=0;i<14;i++){const k=(T0*.5+hash(i,1))%1;dot(f.x+(hash(i,2)-.5)*iw,GY()-2-k*90,i%2?'#ffe59a':'#ffffff',2)}}
 drawParty();drawFx();if(cur&&cur.weather&&cur.weather!='dust')weather(0,0)}
function battleUI(){if(!B)return;const[cx,cy,cw_,ch]=CREW();
 // the bars and the names of the enemies, and what each is about to do
 for(const f of B.foes){if(f.dead)continue;const w=clamp(f.im.width*1.3,76,132),x=f.x*2-w/2,y=GY()*2+5;gauge(x,y,w,f.hp/f.max,'foe','f'+f.key+f.id);if(f.f.let){u.fillStyle='#fff0c4';u.fillRect(x+w/2-1,y+1,2,12);if(calm(f)&&B.act&&!B.log)loud('is listening',f.x*2,y+32,GOLD_,18)}}
 if(B.log){const bw=Math.min(UW-16,720),x=(UW-bw)/2,ls=wrap(B.log,bw-48).slice(0,3),h=24+ls.length*26;win(x,8,bw,h);ls.forEach((l,i)=>txt(l,x+24,8+h/2+6+(i-(ls.length-1)/2)*26))}
 else if(B.act){const L=live(),put_=[];for(const f of L){if(!f.int)continue;let t=INT[f.int.k](f,f.int.t);if(L.length>2&&PORT)t=t.replace(NAME.hat,'Hat');const hot=['wind','big','rest','sleep'].includes(f.int.k),w=Math.round(wide(t,18))+52,x=clamp(f.x*2-w/2,6,UW-6-w),lo=PORT?76:8;let y=Math.max(lo,headY(f)-46);for(let i=0;i<4;i++)for(const o of put_)if(x<o.x+o.w+4&&o.x<x+w+4&&Math.abs(y-o.y)<43)y=o.y-43<lo?o.y+43:o.y-43;put_.push({x,y,w});pane(hot?'hot':'tag',x,y,w,40);spr('i_'+INTIC[f.int.k],x+8,y+5);txt(t,x+38,y+23,hot?GOLD_:'#ffffff',18)}}
 win(cx,cy,cw_,ch);S.party.forEach((p,i)=>{const s=stat(p),[x,y,w,h]=seat(i),st=B.st[p],dn=S.hp[p]<=0,hk=clamp(1-(T0-(st.hit||-9))/.3,0,1);if(i){u.fillStyle='rgba(10,8,40,.45)';u.fillRect(x-3,y+4,1.5,h-8)}
  if(picking==null&&B.act==p){hi(x-1,y,w+2,h,0);if(stack.length)sprC('next',x+w/2,y-9+(OPT.calm?0:Math.abs(Math.sin(T0*4))*4))}if(picking==i)hi(x-1,y,w+2,h,0);
  card(p,x,y,w,h,'tile',{key:'b',shake:Math.sin(T0*70)*hk*5,mood:T0-(st.hit||-9)<.5?'hurt':dn||st.sleep?'shut':B.won?'joy':S.hp[p]<s.hp*.3?'scared':st.guard?'angry':'',state:dn?['t_down','Down',BAD]:st.sleep?['t_zzz','Asleep','#a8dcff']:st.guard?['t_guard','Guard',GOOD]:st.front?['t_guard','Front',GOOD]:null})});
 // the numbers that jump up
 for(const f of B.foes){f.pop=f.pop.filter(p=>T0-p.at<.95);for(const p of f.pop){const k=(T0-p.at)/.95;u.globalAlpha=k>.75?(1-k)*4:1;loud(p.t,f.x*2,GY()*2-110-Math.sin(Math.min(1,k*1.7)*PI*.6)*50,p.c,f.hard&&p.c=='#ffffff'?48:36);u.globalAlpha=1}}
 S.party.forEach(p=>{const st=B.st[p];if(!st.pop)return;st.pop=st.pop.filter(q=>T0-q.at<1);const z=ppos(p);for(const q of st.pop){const k=T0-q.at;u.globalAlpha=k>.8?(1-k)*5:1;loud(q.t,z.x*2,z.y*2-64-Math.sin(Math.min(1,k*1.6)*PI*.6)*30,q.c,30);u.globalAlpha=1}})}
// what a fight brought in
function spoils(t,xp,co,lv,from,news){return new Promise(res=>{const t0=T0,w=Math.min(420,UW-24),h=(co?170:136)+(lv?40+news.length*34:0),x=(UW-w)/2,y=(PORT?UH*.2:40),me=push({draw(){const k=unfold(t0);win(x,y,w,h,k);if(k<1)return;plate(t,x+16,y-20);const a=OPT.calm?1:clamp((T0-t0-.2)/.9,0,1);spr('j_star',x+24,y+26);txt('Experience',x+66,y+48,PALE,18);txt('+'+Math.round(xp*a),x+w-26,y+48,'#ffffff',18,'right');let yy=y+62;if(co){spr('j_coin',x+24,yy);txt('Coins',x+66,yy+22,PALE,18);txt('+'+Math.round(co*a),x+w-26,yy+22,'#ffffff',18,'right');yy+=36}
  txt('Level '+(lv&&a<1?from.l:S.lvl),x+26,yy+30,GOLD_,18);const g0=from.x/need(from.l),g1=S.xp/need(S.lvl);gauge(x+118,yy+17,w-144,lv?(a<.5?g0+(1-g0)*a*2:g1*(a*2-1)):g0+(g1-g0)*a,'xp');yy+=52;if(lv&&a>=1){txt('You are level '+S.lvl+'.',x+26,yy+20,'#ffffff',18);yy+=32;news.forEach((n,i)=>{spr('i_'+n.ic,x+26,yy+i*34);txt(NAME[n.who]+': '+n.n,x+60,yy+18+i*34,GOOD,18)})}
  if(T0-t0>.5)spr('next',x+w-38,y+h-27+(OPT.calm?0:Math.round(Math.abs(Math.sin(T0*4))*4)))},key(k){if((k=='ok'||k=='no')&&T0-t0>.3){drop(me);res()}}})})}
