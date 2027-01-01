// Saved games. One autosave (written in every new place) and four files that the player fills.
// localStorage: innSave = autosave, innFile1..4 = files, innLast = the moment before the last ending, innEnds = every ending ever seen, innRuns = endings for each playthrough.
// A playthrough (S.run) can sit in several files. An ending counts for all of them, also for the ones saved before it.
const FILES=4,ENDS=5;
const stored=(k,d)=>{try{const v=JSON.parse(localStorage[k]||'null');return v??d}catch(e){return d}},store=(k,v)=>{try{localStorage[k]=JSON.stringify(v);return true}catch(e){return false}};
const LAST=FILES+1,slotKey=i=>i==LAST?'innLast':i?'innFile'+i:'innSave',newRun=()=>Date.now().toString(36)+rnd(1e6).toString(36);
function load(i=0){const s=stored(slotKey(i),null);if(!s||s.v!=1)return null;s.run=s.run||'first';
 // the last scene starts by itself in room 214: go on in front of its door, so that there's a way back
 if(s.map=='r214')Object.assign(s,{map:'corridor',x:40,y:4,dir:'u'});
 // a letter with this name meant something else for a short while
 if(s.letters&&s.letters.inn==2&&!s.flags.lampback)delete s.letters.inn;return s}
function save(i=0){S.run=S.run||'first';S.at=Date.now();return store(slotKey(i),S)}
// an ending is the end: Continue begins again on the road, with the endings of this playthrough. The moment before it stays in the list of Load game
function startOver(run){const s=stored('innSave',null);if(s&&(s.run||'first')==run)store('innLast',s);return store('innSave',{...fresh(),run,at:Date.now(),again:endsOf(run)})}
// games from before version 17 stood in front of the last door after an ending. They begin again too, once
function oldEnd(){const s=stored('innSave',null);if(s&&s.v==1&&!localStorage.innLast&&endsOf(s.run||'first')&&(s.map=='r214'||s.map=='corridor'||s.map=='inn'&&s.region=='last'))startOver(s.run||'first')}
const allSaves=()=>Array.from({length:FILES+1},(_,i)=>load(i));
// the slot that was saved last, or -1. That's where Continue goes on
const newest=()=>allSaves().reduce((b,s,i,a)=>s&&(b<0||(s.at||1)>(a[b].at||1))?i:b,-1);
// endings. Those from before there were files belong to the game that was saved then
function runs(){let r=stored('innRuns',null);if(!r){r={first:stored('innEnds',{})};store('innRuns',r)}return r}
const endsOf=run=>Object.keys(runs()[run]||{}).length,endsAll=()=>Object.keys(stored('innEnds',{})).length;
function found(t,run){const r=runs(),all=stored('innEnds',{});(r[run]=r[run]||{})[t]=1;all[t]=1;store('innRuns',r);store('innEnds',all);return all}
// how the day of a save is written: a time for today, else the date
function when(at){if(!at)return'';const d=new Date(at),n=new Date(),p=v=>String(v).padStart(2,'0');return d.toDateString()==n.toDateString()?'Today '+p(d.getHours())+':'+p(d.getMinutes()):d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+(d.getFullYear()==n.getFullYear()?' '+p(d.getHours())+':'+p(d.getMinutes()):' '+d.getFullYear())}
const played=s=>{const m=Math.floor(s.time/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
function seals(n,x,y,s=24,gap=5){for(let i=0;i<ENDS;i++){const X=x+i*(s+gap);if(i<n)spr('seal',X,y,s/36);else pane('slot',X,y,s,s)}}
function fileRow(name,s,x,y,w,h,on,dis){const X=x+12,R=x+w-10;u.fillStyle='rgba(160,190,255,.22)';u.fillRect(x+4,y+h-.5,w-8,1);if(on)hi(x-2,y+1,w+4,h-3);
 if(!s){txt(name,X,y+h/2+7,dis?DIM:GOLD_,18);txt('Empty',PORT?R:X+112,y+h/2+7,DIM,18,PORT?'right':'left');return}
 const n=endsOf(s.run),area=s.again&&s.map=='road'?'From the beginning':AREA[s.map]||'',E_=n+' of '+ENDS,faces=(X,y,b)=>s.party.forEach((p,i)=>faceBox(p,X+i*(b+6),y,b,''));
 txt(name,X,y+24,GOLD_,18);
 if(PORT){txt('Level '+s.lvl,R,y+24,'#ffffff',18,'right');txt(area,X,y+48,'#ffffff',18);txt(played(s),R,y+48,PALE,18,'right');const b=h-66;faces(X,y+56,b);txt('Endings',R-140,y+h-36,PALE,18);txt(E_,R,y+h-36,'#ffffff',18,'right');seals(n,R-140,y+h-31)}
 else{const f=x+w*.43,b=h-26,e=R-140;txt('Level '+s.lvl,f-22,y+24,'#ffffff',18,'right');txt(area,X,y+47,'#ffffff',18);txt(when(s.at),X,y+70,PALE,18);txt(played(s),f-22,y+70,PALE,18,'right');faces(f,y+13,b);txt('Endings',e,y+28,PALE,18);txt(E_,R,y+28,'#ffffff',18,'right');seals(n,e,y+40)}}
// the screen with all files. saving: choose where to put game g, else choose what to play. Gives the number of the slot, or -1
async function files(saving){const all=allSaves(),ids=[];for(let i=saving?1:0;i<=FILES;i++)ids.push(i);if(!saving&&(all[LAST]=load(LAST)))ids.splice(1,0,LAST);
 let at=0,best=-1;ids.forEach((id,i)=>{const s=all[id];if(s&&(s.at||1)>best&&!(saving&&s.run!=saving.run)){best=s.at||1;at=i}});if(best<0&&saving)at=Math.max(0,ids.findIndex(i=>!all[i]));
 const w=Math.min(UW-16,PORT?464:736),lh=PORT?clamp(Math.floor((UH-76)/5),112,124):82,rows=Math.min(ids.length,Math.floor((UH-62)/lh)),h=rows*lh+2*PAD_,y=Math.max(36,Math.round((UH-h)/2)+8),tot='Endings in all: '+endsAll()+' of '+ENDS;
 const bg=push({draw(){dusk()},key(){}}),i=await list(ids.map(i=>({t:'',dis:!saving&&!all[i]})),{x:(UW-w)/2,y,w,h,lh,rows,at,title:saving?'Save to':'Load game',cell:(it,n,X,Y,W_,H_,on)=>fileRow(ids[n]==LAST?'Before the end':ids[n]?'File '+ids[n]:'Autosave',all[ids[n]],X,Y,W_-(rows<ids.length?10:0),H_,on,it.dis),extra(){const W_=Math.round(wide(tot,18))+48;plate(tot,(UW+w)/2-14-W_,y-21)}});drop(bg);return i<0?-1:ids[i]}
// put game g (the one being played, or the autosave) in a file
async function saveTo(g=S){for(;;){const i=await files(g);if(i<0)return false;const o=load(i);// a file with something in it is never written over without a yes, and the choice starts on No
  if(o&&await ask(null,o.run!=g.run?'There’s another game in File '+i+'. Are you sure you want to overwrite it?':o.time>g.time+60?'The game in File '+i+' is further than this one. Are you sure you want to overwrite it?':'Are you sure you want to overwrite File '+i+'?',['No','Yes'])!=1)continue;
  const ok=g==S?save(i):store(slotKey(i),{...g,at:Date.now()});if(!ok){await note('This browser doesn’t allow saving.');return false}if(g==S)save();Snd.sfx('save');toast('Saved in File '+i+'.','i_book');return true}}
// the autosave is about to be written over by another game. Is there anything in it that no file has?
// here: asked from the menu of a game that is being played
async function autoSafe(here){const a=load();if(!a)return true;const best=Math.max(0,...allSaves().slice(1).filter(s=>s&&s.run==a.run).map(s=>s.time));if(a.time-best<(here?30:120))return true;
 const i=here?await ask(null,best?'You’re further than your file is. Save this game first?':'This game isn’t in a file yet. Save it first?',['Save it first','Load without saving']):await ask(null,best?'Your autosave is further than your files. Keep it?':'Your autosave isn’t in a file yet. Keep it?',['Keep it in a file','Go on without it']);return i==0?saveTo(a):i==1}
// Load in the menu: gives the game to go on with, or null
async function loadHere(){for(;;){const i=await files();if(i<0)return null;if(!i){if(await ask(null,'Go back to the autosave? What you did since then is lost.',['Keep playing','Go back'])==1)return load();continue}
 save();if(await autoSafe(1))return load(i)}}
