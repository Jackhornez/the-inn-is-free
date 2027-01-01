// The portraits. img/faces.png: 96x96 for each person, the hat last. img/moods.png: the piece with the eyes, the brows and the mouth,
// a row for each person; for every mood three pieces: still, blinking, talking.
// Made from the parts of Viktor Hahn's "pixel-art-portraits" (CC BY 4.0, see credits.html), with hats, beards, aprons and the like modelled on top (tools/faces.py, act.py, dress.py, hats.py, locks.py).
const FACE_ROW=['pim','odo','ivo','host','marthe','fenn','greet','lise','ansel','sela','jory','kate','tobin','hilde','hat'];
const MOODS=['','happy','joy','sad','angry','scared','shock','shut','aside','sly','hurt'],PIECE={w:50,h:44,x:24,y:18,low:{pim:7,odo:11}};
const FACES=new Map(); // the last faces that were used; older ones are thrown away, to keep memory small on a phone
// Every pixel is blown up four times first, so that all pixels stay the same size on any screen.
// head: only the face, for small boxes. v: 0 still, 1 blinking, 2 talking
function face(id,mood,head,v=0){const hat=id=='hat',m=Math.max(0,MOODS.indexOf(mood||''));if(hat)v=0;const k=id+(hat?0:m)+(head?'h':'')+v;let f=FACES.get(k);if(f){FACES.delete(k);FACES.set(k,f);return f}
 const n=Math.max(0,FACE_ROW.indexOf(id)),[x,y,w]=head&&!hat?(id=='odo'?[7,0,76]:id=='pim'?[14,0,70]:[17,4,64]):[0,0,96],[c,q]=canvas(w*4,w*4);q.drawImage(ART.faces,n*96+x,y,w,w,0,0,w*4,w*4);
 if(!hat&&(m||v)){const p=PIECE,X=(p.x-x)*4,Y=(p.y+(p.low[id]||0)-y)*4;q.clearRect(X,Y,p.w*4,p.h*4);q.drawImage(ART.moods,(m*3+v)*p.w,n*p.h,p.w,p.h,X,Y,p.w*4,p.h*4)}
 f=pic(c,0,0,w*4,w*4,w/16,1);FACES.set(k,f);if(FACES.size>36)FACES.delete(FACES.keys().next().value);return f}
// ---------- acting
// everybody blinks now and then, each at their own time. The Hostess doesn't.
const lids=id=>{if(id=='host'||id=='hat')return 0;const k=T0+id.charCodeAt(1)*.37+id.length*1.9;return k%3.7<.13||k%9.1<.12?1:0};
// "[happy]Good morning! [sad]Your friend?": takes the moods out of a text. at: after how many letters, blanks not counted
function moods(t){const marks=[];let s='',n=0;for(const p of t.split(/(\[[a-z]*[!?.~]?\])/)){const m=/^\[([a-z]*)([!?.~]?)\]$/.exec(p);if(m)marks.push({at:n,m:m[1]=='calm'?'':m[1]||null,b:m[2]});else{s+=p;n+=p.replace(/\s/g,'').length}}return{s,marks}}
const BALLOON={shock:'!',angry:'#',scared:';',joy:'~'};
// A: what this person was doing. Gives the face to draw now and where it has jumped to
function acting(A,who,m,talk){if(A.m!==m){A.m=m;A.t=T0;const b=BALLOON[m];if(b)emote(who,b)}
 const s=T0-A.t,still=OPT.calm;let x=0,y=0;if(!still){if(m=='shock'&&s<.24)y=-Math.sin(s/.24*PI)*9;if(m=='joy'&&s<.56)y=-Math.abs(Math.sin(s/.28*PI))*5;if(m=='angry'&&s<.36)x=Math.sin(s*62)*4*(1-s/.36);if(m=='scared'&&s<1.6)x=Math.floor(s*22)%2?1.5:0;if(m=='sad')y=Math.min(1,s/.5)*3;if(who=='hat'&&talk!==undefined)y=-Math.abs(Math.sin(T0*9))*6*(talk===null?0:1)}
 return{im:face(who,m,0,lids(who)||(talk?2:0)),x,y}}
function portrait(a,x,y){const f=a.im,S=2.25;u.save();u.beginPath();u.rect(x,y,144,144);u.clip();img(f,x+a.x,y+a.y,S);
 if(a.y<0)u.drawImage(f,0,f.height-1,f.width,1,x+a.x,y+143.5+a.y,144,1-a.y);u.restore()}
// ---------- the little balloons over people's heads on the map
const BAL=[],HEADS={},PERSON_TOP=7; // HEADS: where everybody's head was drawn last
function emote(who,k){if(!who||mode!='map')return;const h=HEADS[who];if(!h||T0-h.t>.3)return;for(let i=BAL.length;i--;)if(BAL[i].who==who)BAL.splice(i,1);BAL.push({who,k,t:T0});Snd.sfx('pop')}
const ICON={'!':['..rrrr..','.rRRRRd.','.rRRRRd.','.rRRRRd.','..rRRd..','..rRRd..','...rd...','........','...rr...','..rRRd..','...dd...'],
 '?':['..bbbb..','.bBBBBe.','bBBeebBe','.ee..bBe','....bBe.','...bBe..','...bBe..','........','...bb...','..bBBe..','...ee...'],
 '#':['...r..r...','...R..R...','..dR..Rd..','rRRd..dRRr','..........','..........','rRRd..dRRr','..dR..Rd..','...R..R...','...r..r...'],
 ';':['....b.....','...bBe....','...bBe..b.','..bBBBe.Be','..bWBBe...','.bBWBBBe..','.bBBBBBe..','.bBBBBBe..','..eBBBe...','...eee....'],
 '~':['....gggggg','....gGGGGv','....gvvvgv','....gv..gv','....gv..gv','....gv..gv','..gggv.ggv','.gGGGvgGGv','.gGGGvgGGv','..vvv..vv.'],
 '.':['..........','..........','..........','..........','nn..nn..nn','nn..nn..nn','..........','..........','..........','..........']};
const INKS={r:'#ff8a78',R:'#e23b46',d:'#8c1c3c',b:'#8fd0ff',B:'#3f86e0',e:'#22458f',W:'#ffffff',g:'#ffc45a',G:'#ee8a34',v:'#9a4a2c',n:'#4a4a78'};
function balIm(k){const K='bal'+k;if(SPR[K])return SPR[K];const[c,q]=canvas(28,32);const row=(y,a,b,f)=>{q.fillStyle=f;q.fillRect(a,y,b-a,1)};
 const shape=(i,f)=>{for(let y=0;y<24-2*i;y++){const r=[4,2,1,1][Math.min(y,23-2*i-y)]||0;row(y+i,i+r+1,27-i-r,f)}};shape(0,'#2a2450');shape(1,'#ffffff');for(let y=18;y<23;y++)row(y,y==22?5:3,y==22?23:25,y<20?'#eef0ff':'#d3d9f6');
 [[23,11,18],[24,11,17],[25,12,17],[26,12,16],[27,13,16],[28,13,15]].forEach(([y,a,b])=>row(y,a,b,'#2a2450'));row(22,11,17,'#d3d9f6');[[23,12,17],[24,12,16],[25,13,16],[26,13,15]].forEach(([y,a,b])=>row(y,a,b,'#d3d9f6'));
 const I=ICON[k]||ICON['!'],x0=14-Math.round(I[0].length/2),y0=12-Math.round(I.length/2);I.forEach((r,y)=>[...r].forEach((ch,x)=>{if(INKS[ch]){q.fillStyle=INKS[ch];q.fillRect(x0+x,y0+y,1,1)}}));return SPR[K]=c}
function drawBalloons(){for(let i=BAL.length;i--;){const b=BAL[i],h=HEADS[b.who],s=T0-b.t;if(s>1.5||!h){BAL.splice(i,1);continue}const im=balIm(b.k),k=s<.16?s/.16*1.15:s<.24?1.15-(s-.16)/.08*.15:1,a=s>1.3?(1.5-s)/.2:1,y=h.y-1-(OPT.calm?0:Math.sin(Math.min(1,s/.3)*PI)*3),w=14*k,H=16*k;g.save();g.globalAlpha=a;g.drawImage(im,Math.round((h.x-w/2)*2)/2,Math.round((y-H)*2)/2,w,H);g.restore()}}
