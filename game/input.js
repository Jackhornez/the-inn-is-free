// Keys, controller and fullscreen. What belongs to what can be changed by the player (keyScreen) and is kept in OPT.keys and OPT.pads.
const ACTS=['up','down','left','right','ok','no','run','full'];
const actName=a=>({up:'Up',down:'Down',left:'Left',right:'Right',ok:'Act, choose',no:'Menu, back',run:OPT.run?'Walk slowly':'Run',full:'Fullscreen'})[a];
// a key is {k: what it types, c: where it sits}. The ones from the start only have k, so that they fit every keyboard
const KEY0={up:['ArrowUp','w'],down:['ArrowDown','s'],left:['ArrowLeft','a'],right:['ArrowRight','d'],ok:['z','Enter'],no:['x','Escape'],run:['Shift',''],full:['f','']},PAD0={up:12,down:13,left:14,right:15,ok:0,no:1,run:5,full:8};
// these work too, as long as the player hasn't given them another job
const KEY1={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',' ':'ok',e:'ok',Escape:'no',Backspace:'no',q:'no'},PAD1={12:'up',13:'down',14:'left',15:'right',9:'no',3:'no',2:'run',4:'run',6:'run',7:'run'};
const keysOf=a=>OPT.keys&&OPT.keys[a]||KEY0[a].map(k=>k&&{k}),padOf=a=>OPT.pads&&OPT.pads[a]!==undefined?OPT.pads[a]:PAD0[a];
const keyIn=e=>({k:e.key.length==1?e.key.toLowerCase():e.key,c:e.code||''}),sameKey=(a,b)=>!!a&&!!b&&(a.c&&b.c?a.c==b.c:a.k==b.k);
const actOfKey=q=>ACTS.find(a=>keysOf(a).some(t=>sameKey(t,q)))||KEY1[q.k],actOfPad=i=>ACTS.find(a=>padOf(a)===i)||PAD1[i];
// ---------- names, as they are printed on the keys and buttons
const KN={ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',Escape:'Esc',' ':'Space',Delete:'Del',Insert:'Ins',PageUp:'Page up',PageDown:'Page down'};
const keyLabel=t=>!t?'':(/^Numpad\d/.test(t.c||'')?'Num ':'')+(KN[t.k]||(t.k.length==1?t.k.toUpperCase():t.k=='Dead'||t.k=='Unidentified'?(t.c||'?'):t.k));
const PADS={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','Left stick','Right stick'],sony:['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options','L3','R3'],nin:['B','A','Y','X','L','R','ZL','ZR','Minus','Plus','Left stick','Right stick']};
let lastPad=''; // the controller that was used last, or '' when a key or the mouse was
const padKind=id=>/054c|dualsense|dualshock|playstation/i.test(id)?'sony':/057e|nintendo|joy-con/i.test(id)?'nin':'xbox';
const padLabel=i=>i<0||i===undefined?'':PADS[padKind(lastPad||(pads()[0]||{}).id||'')][i]||(i<16?['D-pad up','D-pad down','D-pad left','D-pad right'][i-12]:i==16?'Home':'Button '+(i+1));
const inputName=a=>lastPad?padLabel(padOf(a)):keyLabel(keysOf(a).find(Boolean));
// the walking keys in one word: 'Arrows', 'WASD', 'IJKL'
function walkNames(){const out=[];for(const j of[0,1]){const q=['up','left','down','right'].map(a=>keysOf(a)[j]);if(!q.every(Boolean))continue;const l=q.map(keyLabel);out.push(q.every(t=>/^Arrow/.test(t.k))?'Arrows':l.every(s=>s.length==1)?l.join(''):l.join(' '))}return out.length?out:['Arrows']}
// the line under the game
function helpLine(){const h=$('help'),sp=(...a)=>{const s=document.createElement('span');for(const t of a)if(Array.isArray(t)){const k=document.createElement('kbd');k.textContent=t[0];s.append(k)}else s.append(t);h.append(s)};h0=h.offsetHeight;h.textContent='';const or=l=>l.flatMap((n,i)=>i?[' or ',[n]]:[[n]]),K=a=>lastPad?[[padLabel(padOf(a))]]:or(keysOf(a).filter(Boolean).map(keyLabel));
 sp(...(lastPad?[['Left stick'],' or ',['D-pad']]:or(walkNames())),' walk');sp(...K('ok'),' act');sp(...K('no'),' menu, back');sp(...K('run'),OPT.run?' walk slowly':' run');if(!lastPad)sp('or just click');
 if(canFull()){const b=document.createElement('button');b.id='fs';b.textContent='Fullscreen';b.title='Fullscreen ('+inputName('full')+')';b.onclick=()=>{b.blur();toggleFull()};h.append(b)}
 if(h.offsetHeight!=h0)size()}
function using(id){if(id==lastPad)return;lastPad=id;helpLine()}
// ---------- fullscreen
const canFull=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
let onFull=null; // the options screen wants to know when it changes
async function toggleFull(){const d=document,e=d.documentElement,no=()=>toast(canFull()?'Your browser doesn’t allow fullscreen here.':'This browser has no fullscreen.','i_full');if(!canFull())return no();
 try{if(isFull())return await(d.exitFullscreen||d.webkitExitFullscreen).call(d);
  // a finger only counts for the browser once it is lifted
  const ua=navigator.userActivation;if(ua&&!ua.isActive)await Promise.race([new Promise(r=>{for(const n of['pointerup','keyup'])addEventListener(n,r,{once:true})}),sleep(900)]);
  await(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'})}catch(x){lastPad?toast('Press '+keyLabel(keysOf('full').find(Boolean))+' on the keyboard for fullscreen.','i_full'):no()}}
for(const n of['fullscreenchange','webkitfullscreenchange'])addEventListener(n,()=>{size();setTimeout(size,120);onFull&&onFull()});
// ---------- what happens when an action starts and stops
let kn=0,catching=null; // catching: the keys screen is waiting for a new key or button
function down(k,rep){Snd.start();if(k=='full'){if(!rep)toggleFull();return}if(k=='run'){keys.run=1;return}if(!rep)keys[k]=++kn;if(!$('cred').hidden){if(k=='ok'||k=='no')$('credx').click();else $('cred').scrollBy(0,k=='down'?90:k=='up'?-90:0);return}
 const t=stack[stack.length-1];if(t){if(!rep||k=='up'||k=='down'||k=='left'||k=='right')t.key(k);return}if(rep||busy||mode!='map')return;if(k=='ok'&&!P.moving)act();if(k=='no'&&!P.moving)menu()}
const upk=k=>{keys[k]=0};
// ---------- keyboard
const keyHeld={};
addEventListener('keydown',e=>{away=0;if(catching){e.preventDefault();if(!e.repeat)catching.key(e);return}const a=actOfKey(keyIn(e));if(!a||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();using('');keyHeld[e.code||e.key]=a;down(a,e.repeat)});
addEventListener('keyup',e=>{const c=e.code||e.key,a=keyHeld[c];delete keyHeld[c];if(a&&!Object.values(keyHeld).includes(a))upk(a)});
// ---------- controller. It is asked for its buttons in every frame, because it doesn't tell by itself
let away=0,padMute=0,padRaw=new Set(),stickWas='';const padHeld={}; // padHeld: what is held, and when it repeats
function pads(){try{return[...(navigator.getGamepads?navigator.getGamepads():[])].filter(p=>p&&p.connected)}catch(e){return[]}}
function padFree(){for(const a in padHeld){delete padHeld[a];upk(a)}padMute=1}
function stick(p){const x=p.axes[0]||0,y=p.axes[1]||0,X=Math.abs(x)+(/left|right/.test(stickWas)?.14:0),Y=Math.abs(y)+(/up|down/.test(stickWas)?.14:0);if(Math.max(Math.abs(x),Math.abs(y))<(stickWas?.35:.5))return'';return X>Y?x<0?'left':'right':y<0?'up':'down'}
function pollPad(){if(away)return;const l=pads();if(!l.length){if(padRaw.size){padRaw=new Set();padFree()}return}
 const now=performance.now(),raw=new Set(),on=new Set();let who=null,dir='';for(const p of l){p.buttons.forEach((b,i)=>{if(b.pressed||b.value>.5){raw.add(i);who=p}});const d=stick(p);if(d){dir=d;who=p}}stickWas=dir;const fresh_=[...raw].filter(i=>!padRaw.has(i));padRaw=raw;
 if(catching){if(fresh_.length){using(who.id);catching.pad(fresh_[0])}return}if(padMute){if(!raw.size&&!dir)padMute=0;return}
 for(const i of raw){const a=actOfPad(i);if(a)on.add(a)}if(dir)on.add(dir);
 for(const a of on)if(!(a in padHeld)){padHeld[a]=now+380;using(who.id);down(a)}else if(now>padHeld[a]&&/up|down|left|right/.test(a)){padHeld[a]=now+95;down(a,1)}
 for(const a in padHeld)if(!on.has(a)){delete padHeld[a];upk(a)}}
addEventListener('gamepadconnected',e=>{using(e.gamepad.id);toast('Controller connected.','i_pad')});addEventListener('gamepaddisconnected',()=>{padFree();padMute=0;using('');toast('Controller disconnected.','i_pad')});
function rumble(t){if(!lastPad||OPT.calm)return;for(const p of pads())try{p.vibrationActuator&&p.vibrationActuator.playEffect('dual-rumble',{duration:t*700,strongMagnitude:.55,weakMagnitude:.35}).catch(()=>{})}catch(e){}}
// ---------- mouse, fingers and the touch buttons
addEventListener('blur',()=>{away=1;for(const k in keys)keys[k]=0;for(const k in keyHeld)delete keyHeld[k];padFree();Snd.pause(1)});addEventListener('focus',()=>{away=0;Snd.pause(0)});
uc.addEventListener('pointerdown',e=>{away=0;Snd.start();using('');window.focus();const r=uc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*UW,y=(e.clientY-r.top)/r.height*UH,t=stack[stack.length-1];if(t)t.tap?t.tap(x,y):t.key('ok');else if(mode=='map'&&!busy)tapMap(x/2+cam.x,y/2+cam.y)});
for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(k!='run')b.classList.add('on');if(k=='run'){keys.run=keys.run?0:1;b.classList.toggle('on',!!keys.run);return}down(k)});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>{if(k!='run'){b.classList.remove('on');upk(k)}});b.addEventListener('contextmenu',e=>e.preventDefault())}
// ---------- the screen where keys and buttons are changed
const NOKEY=/^(Control|Alt|AltGraph|Meta|OS|Tab|CapsLock|NumLock|ScrollLock|ContextMenu|PrintScreen|Pause|F\d+|Process|Fn.*)$/;
// gives key (or button) v to action a. Whatever had it before gets the old one in return. Gives an error text, or ''
function setKey(a,j,v){const m=Object.fromEntries(ACTS.map(b=>[b,keysOf(b).slice()])),old=m[a][j];for(const b of ACTS)for(const i of[0,1])if(!(b==a&&i==j)&&sameKey(m[b][i],v)){if(!old&&b!=a&&!m[b][1-i])return'“'+actName(b)+'” would have no key left.';m[b][i]=old||''}m[a][j]=v;OPT.keys=m;return''}
function setPad(a,v){const m=Object.fromEntries(ACTS.map(b=>[b,padOf(b)]));for(const b of ACTS)if(b!=a&&m[b]===v)m[b]=m[a];m[a]=v;OPT.pads=m}
function keyScreen(){return new Promise(res=>{let r=0,c=0,wait=0,msg='';const N=ACTS.length,t0=T0;
 const G=()=>{const w=PORT?464:640,lh=PORT?42:34,y=PORT?40:34;return{x:(UW-w)/2,y,w,lh,h:N*lh+104,lab:PORT?142:190,cw:(w-(PORT?142:190)-30)/3,y0:y+40}};
 const fit_=(s,w)=>wide(s,18)>w?12:18,mine=()=>ACTS[r],stop=m=>{catching=null;wait=0;msg=m||'';padFree()};
 const say_=()=>wait?(c<2?'Press the new key for “'+actName(mine())+'”.':'Press the new button for “'+actName(mine())+'” on the controller.')+' Click to cancel.':msg||(c==2&&r<N?pads().length?'The left stick always walks as well.':'No controller found. Connect one and press a button on it.':'Arrows, Enter and Esc keep working, unless you give them another job.');
 function pick(){if(r==N){Snd.sfx('ok');if(c==0){delete OPT.keys;delete OPT.pads;msg='Everything is back to how it was at the start.';saved()}else end();return}
  if(c==2&&!pads().length){Snd.sfx('no');return}Snd.sfx('ok');wait=T0+7;msg='';padFree();
  catching={key(e){if(c==2)return stop();const v=keyIn(e);if(NOKEY.test(v.k)){Snd.sfx('no');msg='That key belongs to the browser. Choose another one.';stop(msg);return}const er=setKey(mine(),c,v);Snd.sfx(er?'no':'ok');stop(er);saved()},pad(i){if(c<2)return stop();setPad(mine(),i);Snd.sfx('ok');stop();saved()}}}
 const saved=()=>{saveOpt();helpLine()},end=()=>{drop(me);res()},move=(dr,dc)=>{const r0=r,c0=c;r=(r+dr+N+1)%(N+1);if(r==N&&r0<N)c=c==2?1:0;else if(r<N&&r0==N)c=c?2:0;c=clamp(c+dc,0,r==N?1:2);if(r!=r0||c!=c0){Snd.sfx('move');msg=''}};
 const me=push({draw(){const g_=G(),{x,y,w,lh,h,lab,cw,y0}=g_;if(wait&&T0>wait)stop();win(x,y,w,h,unfold(t0));if(unfold(t0)<1)return;plate('Keys and controller',x+14,y-21);
   ['Key','Or','Controller'].forEach((t,i)=>txt(t,x+16+lab+cw*(i+.5),y+32,GOLD_,fit_(t,cw),'center'));
   ACTS.forEach((a,i)=>{const Y=y0+i*lh;if(i){u.fillStyle='rgba(160,190,255,.16)';u.fillRect(x+16,Y-.5,w-32,1)}if(i==r)hi(x+12,Y,w-24,lh,0);txt(actName(a),x+20,Y+lh/2+6,i==r?'#ffffff':'#e8eeff',fit_(actName(a),lab-8));
    for(let j=0;j<3;j++){const X=x+16+lab+j*cw,on=i==r&&j==c,t=on&&wait?Math.floor(T0*3)%2?'. . .':'':j<2?keyLabel(keysOf(a)[j]):padLabel(padOf(a));pane('slot',X+3,Y+3,cw-6,lh-6);if(on){u.fillStyle='rgba(255,216,120,.28)';u.fillRect(X+5,Y+5,cw-10,lh-10);u.strokeStyle='#ffe08a';u.lineWidth=2;u.strokeRect(X+4,Y+4,cw-8,lh-8)}txt(t||'–',X+cw/2,Y+lh/2+(fit_(t,cw-16)==12?4:6),t?on?GOLD_:'#ffffff':DIM,fit_(t,cw-16),'center')}});
   const Y=y0+N*lh+8;['Back to normal','Done'].forEach((t,i)=>{const bw=(w-40)/2,X=x+16+i*(bw+8),on=r==N&&c==i;if(on)hi(X,Y,bw,36);else{u.fillStyle='rgba(160,190,255,.1)';u.fillRect(X,Y,bw,36)}txt(t,X+bw/2,Y+24,on?GOLD_:'#ffffff',18,'center')});
   const ls=wrap(say_(),w-36,18),bh=ls.length*22+20;pane('small',x,y+h+4,w,bh);ls.forEach((l,i)=>txt(l,x+18,y+h+25+i*22,wait?GOLD_:PALE,18))},
  key(k){if(wait)return;if(k=='up')move(-1,0);if(k=='down')move(1,0);if(k=='left')move(0,-1);if(k=='right')move(0,1);if(k=='ok')pick();if(k=='no'){Snd.sfx('back');end()}},
  tap(X,Y){if(wait)return stop();const{x,y,w,lh,h,lab,cw,y0}=G();if(X<x||X>x+w||Y<y-20||Y>y+h){Snd.sfx('back');return end()}const i=Math.floor((Y-y0)/lh);if(i>=0&&i<N&&X>x+16+lab){r=i;c=clamp(Math.floor((X-x-16-lab)/cw),0,2);msg='';pick()}else if(Y>y0+N*lh+4){r=N;c=X>x+w/2?1:0;pick()}}})})}
helpLine();
