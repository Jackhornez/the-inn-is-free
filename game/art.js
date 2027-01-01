// People, faces, furniture, buildings, ground. Sizes are in 16 px tiles on a 320x240 screen.
const CAST={
 pim:{skin:'skin',hair:'rust',style:'messy',top:'blue',legs:'black',cap:'blue',bag:1,brow:0},
 odo:{skin:'tan',hair:'black',style:'short',top:'teal',legs:'wood',hat:'olive',bag:1,smile:1},
 ivo:{skin:'pale',hair:'grey',style:'short',top:'black',coat:1,legs:'black',beard:1,brow:1,old:1},
 host:{skin:'pale',hair:'plum',style:'bun',top:'red',dress:1,apron:1,smile:1,closed:1},
 marthe:{skin:'skin',hair:'gold',style:'bun',top:'rust',dress:1,apron:1,smile:1,round:1},
 fenn:{skin:'brownskin',hair:'black',style:'short',top:'wood',legs:'grey',apron2:1,brow:1},
 greet:{skin:'pale',hair:'white',style:'bald',top:'plum',coat:1,legs:'black',chain:1,brow:1,old:1,round:1},
 lise:{skin:'skin',hair:'autumn',style:'tails',top:'gold',dress:1,small:1},
 ansel:{skin:'tan',hair:'wood',style:'tonsure',top:'dwood',dress:1,smile:1},
 sela:{skin:'brownskin',hair:'black',style:'long',top:'teal',dress:1,shawl:'gold'},
 jory:{skin:'tan',hair:'white',style:'short',top:'blue',legs:'cream',beard:1,old:1},
 kate:{skin:'pale',hair:'grey',style:'bun',top:'green',dress:1,shawl:'plum',old:1},
 tobin:{skin:'pale',hair:'cream',style:'messy',top:'white',coat:1,legs:'grey',cape:'red',tired:1},
 hilde:{skin:'skin',hair:'grey',style:'bun',top:'blue',dress:1,smile:1,old:1},
 x1:{skin:'skin',hair:'black',style:'long',top:'red',dress:1,smile:1},x2:{skin:'tan',hair:'rust',style:'short',top:'green',legs:'wood',smile:1},x3:{skin:'brownskin',hair:'black',style:'bun',top:'cream',dress:1,smile:1},x4:{skin:'pale',hair:'gold',style:'messy',top:'grey',legs:'black'},x5:{skin:'skin',hair:'wood',style:'short',top:'gold',legs:'blue',small:1,smile:1},x6:{skin:'pale',hair:'white',style:'bald',top:'teal',legs:'black',beard:1}};
// --- walking sprites: hand-set pixels. a-d skin, h-k hair, t-w clothes, l-n legs (dark to light), O ink, E eye, W white
const HEAD={d:["OccccccccccccO","OccccccccccccO","OddddddddddccO","OddWEddddWEdcO","OddEEddddEEdcO","OpdEEddddEEpcO","OppddddddddpcO",".OddddmmdddcO.","..OcddddddcO..","...bbbbbbbb..."],
 u:["OccccccccccccO","OccccccccccccO","OccccccccccccO","OccccccccccccO","OccccccccccccO","OccccccccccccO","ObccccccccccbO",".ObccccccccbO.","..ObbbbbbbbO..","...bbbbbbbb..."],
 l:["OcccccccccccO.","OccccccccccccO","OddddddddcccbO","OddWEdddddccbO","dddEEdddcbccbO","OpdEEdddcccbbO","OppddddddccbO.",".OddddddddcbO.","..OcddddddcO..","....bbbbbb...."]};
const HAIR={
 messy:{d:["......OO...O....","...OOOkjO.OkO...","..OkkjjjjOjjO...",".OkkkjjkkjjjiO..","OjkkjjkkjjjjjiO.","OjjjjjjjjjjjjiiO","OjjkjjjjjkjjiiiO","OjjjijjjijjijiiO","OjjiccjiccjiciiO","OiiccccicccccihO","Oi............hO","OO............OO"],
  u:["......OO...O....","...OOOkjO.OkO...","..OkkjjjjOjjO...",".OkkkjjkkjjjiO..","OjkkjjkkjjjjjiO.","OjjjjjjjjjjjjiiO","OjjjjjjjjjjjiiiO","OjjjjjjjjjjjjiiO","OjjijjjjijjjiiiO","OjjijjjjijjiiihO","OijjijjijjiiihhO","OiijiijiijiiihhO",".OiihiiihiihhhO.","..OihOiihOihhO..","...OO.OO.OOO...."],
  l:[".....OO..O......","...OOkjOOkO.....","..OkkjjjjjjOO...",".OkkjjkkjjjjiO..","OjkjjkkjjjjjjiO.","OjjjjjjjjjjjjiiO","OjijjjjjjjjjiiiO","OicijjijjjjjjiiO","Occcicccijjjiiho","........ijjiiihO","........Oijiihho",".........OiihhO.","..........OhhO.."]},
 short:{d:["................",".....OOOOOO.....","...OOjjjjjjOO...","..OjkkkjjjjiiO..",".OjkkkjjjjjjiiO.","OjjkkjjjjjjjjiiO","OjjjjjjjjjjjjiiO","OjjjjjjjjjjjiiiO","OjiiiiiiiiiiiihO","Oi............hO","Oi............hO"],
  u:["................",".....OOOOOO.....","...OOjjjjjjOO...","..OjkkkjjjjiiO..",".OjkkkjjjjjjiiO.","OjjkkjjjjjjjjiiO","OjjjjjjjjjjjjiiO","OjjjjjjjjjjjiiiO","OjjjjjjjjjjjiiiO","OjjjjjjjjjjjiihO","OijjjjjjjjjiiihO",".OijjjjjjjiiihO.",".OiiiiiiiiiihhO.","..O..........O.."],
  l:["................",".....OOOOOO.....","...OOjjjjjjOO...","..OjkkkjjjjiiO..",".OjkkkjjjjjjiiO.","OjjkkjjjjjjjjiiO","OjjjjjjjjjjjjiiO","OiiiijjjjjjjiiiO",".....iijjjjjiihO","......ijjjjiiihO",".......Oijiiihho","........OiihhhO.",".........OOOOO.."]},
 long:{d:["................",".....OOOOOO.....","...OOkkjjjjOO...","..OkkkjjjjjjiO..",".OkkkjjOjjjjjiO.","OjkkjjjOjjjjjjiO","OjjjjjOOOjjjjjiO","OjjjjO...OjjjiiO","OjjjO.....OjjiiO","OjjO........jiiO","OjjO........OiiO","OjjO........OiiO","OjjO........OihO","OjjiO......OiihO","OijiO......OihhO","OiijO......OihhO","OOiO........OhOO"],
  u:["................",".....OOOOOO.....","...OOkkjjjjOO...","..OkkkjjjjjjiO..",".OkkkjjjjjjjjiO.","OjkkjjjjjjjjjjiO","OjjjjjjjjjjjjjiO","OjjjjjjjjjjjjiiO","OjjjijjjjjijjiiO","OjjjijjjjjijjiiO","OjjjijjijjijiiiO","OjjijjjijjijiihO","OjjijjjijjiiiihO","OjjijjiijjiiihhO","OijjijiijiiiihhO","OiijiiihiiiihhhO",".OOiOiihOiiOhOO."],
  l:["................",".....OOOOOO.....","...OOkkjjjjOO...","..OkkkjjjjjjiO..",".OkkkjjjjjjjjiO.","OjkkjjjjjjjjjjiO","OjjjjjjjjjjjjjiO","Oijijjjjjjjjjiio","....Oijjjijjjiio",".....Oijjijjiiio",".....Ojjijjijiio","......jjijjijiho","......OjijjiiihO",".......OjijiiihO",".......OijiiihhO","........OiiihhO.",".........OOOOO.."]},
 bald:{d:["","","","","","","Oj............iO","jjO..........Oii","jjO..........Oih","OiO..........OhO",".O............O."],u:["","","","","","","","Ojj..........iiO","jjjjjjjjjjjiiiih","jjjjjjjjjjiiiihh","OijjjjjjjiiiihhO",".OOiiiiiiiihhOO."],l:["","","","","","","........Ojj....",".......Ojjjiiio",".......Ojjiiihh","........Oiiihho",".........OOOOO."]},
 tonsure:{d:["","","","","..OOOO....OOOO..",".OjjjiO..OiiiiO.","OjjjjjjjjjjiiiiO","OjjjiiiiiiiiiiiO","Oji..........ihO","Oi............hO"],u:["","","","","...OOO....OOO...","..OjjjOOOOiiiO..",".OjjjjjjjjjjiiO.","OjjjjjjjjjjjiiiO","OjjjjjjjjjjjiihO","OijjjjjjjjjiihhO",".OiijjjjiiiihhO.","..OiiiiiiihhhO.."],l:["","","","","......OOOOOO....",".....OjjjjiiO...","OOOOOjjjjjjiiO..","OiiiijjjjjjiiiO.",".....ijjjjiiihO.","......ijjjiihho.",".......OiiihhO.."]}};
HAIR.bun=HAIR.tails=HAIR.short;
const BUN=["...OOOO...","..OkkjjO..",".OkkjjjiO.",".OjjjjiiO.","..OiiihO.."],TAIL=["RRR","jji","kji","jji","jji","jih","iih",".h."];
const TORSO={
 d:["..OttuuuuttO..",".OuvwvuuvvutO.","OvwOvwvvvutOut","OvvOvvvvvutOut","OvuOvvvvvutOut","OuuOvvvvuutOtt","OddOyyYYyyzOcc","OdcOvvvvuutOcb",".OO.OOOOOO.OO."],
 u:["..OttttttttO..",".OuvvvvvvvutO.","OvwOvvvvvutOut","OvvOvvvvvutOut","OvuOvvvvvutOut","OuuOvvvvuutOtt","OddOyyyyyyzOcc","OdcOvvvvuutOcb",".OO.OOOOOO.OO."],
 l:["....OuuutO....","...OvvvvutO...","...OvvwvutO...","...OvvwvutO...","...OvvvvutO...","...OvuvuutO...","...OyddyyzO...","...OvdcuutO...","....OOOOOO...."]};
const SKIRT={d:["..OttuuuuttO..",".OuvwvuuvvutO.","OvwOvwvvvutOut","OvvOvvvvvutOut","OvuOvvvvvutOut","OuuOyyyyyzzOtt","OddOvwvvuutOcc","OdcOvwvvvutOcb",".OOvwvvuvuutO.","..OvwvvuvuutO.","..OvvvvuvuttO.","..OuuutuuuttO."],l:["....OuuutO....","...OvvvvutO...","...OvvwvutO...","...OvvwvutO...","...OvvvvutO...","...OyyuyzzO...","...OvddvutO...","...OvdcvuutO..","..OvwvvuvutO..","..OvwvvuvutO..","..OvvvvuvttO..","..OuuutuuttO.."]};SKIRT.u=SKIRT.d;
const LEG={d:[["OnmmOOnmlO","OnmmOOnmlO","OnmlOOmmlO","OgffOOgffO","OOOO..OOOO"],["OnmmOOnmlO","OnmlOOnmlO","OgffOOmmlO","OOOOOOgffO","......OOOO"],["OnmmOOnmlO","OnmlOOnmlO","OnmlOOgffO","OgffOOOOOO","OOOO......"]],
 l:[["..OnmmlO..","..OnmmlO..","..OnmmlO..",".OgfffO...",".OOOOOO..."],[".OnmmmmlO.","OnmmOOmmlO","OnmO..OmlO","gffO.OgffO","OOO..OOOO."],["..OnmmlO..","..OnmmlOO.","..OmmOlmmO",".OgffOOgfO",".OOOO.OOO."]]};LEG.u=LEG.d;
function drawChar(s,dir,f){const p=new Px(24,34),sk=R[s.skin],h=R[s.hair],t=R[s.top],lg=R[s.legs||s.top],be=R[s.belt||'dwood'],bo=R.dwood,dn=s.small?3:0,b=f?1:0;
 const C=(r,a,o='')=>{};const pal={O:INK,W:'#ffffff',E:'#241a38',a:sk[0],b:sk[1],c:mix(sk[2],sk[1],.25),d:sk[3],m:sk[1],p:mix(sk[2],R.pink[2],.55),h:h[0],i:h[1],j:h[2],k:h[3],o:INK,t:t[0],u:t[1],v:t[2],w:t[3],l:lg[0],n:mix(lg[2],lg[3],.3),y:be[2],Y:'#fbe08a',z:be[1],g:bo[2],f:bo[1],R:'#cf3f3f'};
 const lp={...pal,m:lg[2],l:lg[1]},hp={...pal,c:pal.c};
 const X=5,hx=4,ty=17+dn,hy=b+dn; // torso top, head bob
 const shadow=[];
 if(s.cape&&dir!='u')p.poly([[6,ty],[18,ty],[21,30],[3,30]],{r:R[s.cape],m:'f',a:-.3});
 if(s.style=='long'&&dir=='d')p.rect(5,ty-4,14,7,h[0]);
 // legs
 if(!s.dress)p.str(7,26+(s.small?1:0),LEG[dir][f].slice(s.small?1:0),lp);else{const a=f==1?-1:f==2?1:0;p.str(8,29,[f==1?"....OgfO":f==2?"OgfO....":"OgfOOgfO","OOOOOOOO"],lp)}
 // torso
 let T=(s.dress||s.coat?SKIRT:TORSO)[dir].map(r=>r);if(s.small)T.splice(s.dress?8:3,2);if(s.coat&&!s.dress&&f==0)T=T.slice(0,-1);
 const ap={...pal};p.str(X,ty+(b&&0),T,ap);
 if(s.round&&dir!='l'){for(let y=ty+4;y<ty+10;y++){const L=p.get(X+2,y),q=p.get(X+11,y)}}
 if(s.cape&&dir=='u')p.str(5,ty,["..OCCCCCCCDO..",".OCLCCCCCCCDO.","OCLCCDCCCCCDDO","OCLCCDCCDCCDDO","OCCCCDCCDCCDDO","OCLCCDCCDCCDDO","OCLCCDCCDCDDDO","OCCCCDCCDCDDDO","OCCCDDCCDCDDDO","OCCCDDCDDDDDDO",".OOCOOOCDOODO."],{O:INK,L:R[s.cape][3],C:R[s.cape][2],D:R[s.cape][1]});
 if(s.coat&&dir=='d'){p.rect(12,ty+1,1,10,t[0]);p.rect(10,ty,4,2,R.white[2]);p.set(11,ty+3,'#fbe08a');p.set(11,ty+6,'#fbe08a')}
 if(s.apron&&dir=='d')p.str(8,ty+3,["WVVVVVVW".replace(/W/g,'.'),".VVVVVV.",".WWWWWV.",".WWWWWV.",".WWWWWV.",".WWWWWV.",".VVVVVV."].slice(0,s.small?5:7),{W:'#ffffff',V:R.white[2]});
 if(s.apron&&dir=='u')p.str(10,ty+5,["VV.VV",".VWV.","VV.VV"],{W:'#ffffff',V:R.white[2]});
 if(s.apron2&&dir=='d')p.rect(9,ty+2,6,8,{r:R.cream,m:'v',a:-.25});
 if(s.shawl){const q=R[s.shawl];p.str(6,ty,dir=='l'?["..OxxxyO...",".OxxxxyyO..","..OxxyyO..."]:["OxxxxxxyyyyO".slice(0,12),"xxXxxyyxxyyy",".xxXxxxxyyy.","...xxXxyy..."],{O:INK,x:q[2],X:q[3],y:q[1]})}
 if(s.chain&&dir=='d')p.str(9,ty+1,["y....y","Y....y",".Y..y.","..YY..","..Yy.."],{y:R.gold[2],Y:R.gold[3]});
 if(s.bag){if(dir=='d'){p.line(9,ty+1,15,ty+7,1.2,R.dwood[1]);p.str(14,ty+6,["OOOOO","OnnmO","OmYlO","OllkO","OOOOO"],{O:INK,n:R.wood[3],m:R.wood[2],l:R.wood[1],k:R.wood[0],Y:'#fbe08a'})}else if(dir=='u'){p.line(15,ty+1,9,ty+7,1.2,R.dwood[1]);p.str(5,ty+6,["OOOOO","OnnmO","OmmlO","OllkO","OOOOO"],{O:INK,n:R.wood[3],m:R.wood[2],l:R.wood[1],k:R.wood[0]})}else p.str(11,ty+5,["OOOOOO","OnnnmO","OmYmlO","OllllO","OOOOOO"],{O:INK,n:R.wood[3],m:R.wood[2],l:R.wood[1],Y:'#fbe08a'})}
 if(dir=='l'&&f){p.str(f==1?6:12,ty+4,["OvO","OvO","dcO"],pal)}
 // head and hair
 const H=HEAD[dir].map(r=>s.closed?r.replace(/WE|EE/g,'dd'):s.tired?r.replace(/WE/g,'cc'):r);p.str(X,8+hy,H,hp);
 if(s.closed){if(dir=='d'){p.rect(8,12+hy,2,1,INK);p.rect(14,12+hy,2,1,INK);p.set(7,13+hy,INK);p.set(16,13+hy,INK)}else if(dir=='l')p.rect(8,13+hy,3,1,INK)}
 if(s.old&&dir=='d'){p.rect(8,10+hy,2,1,h[2]);p.rect(14,10+hy,2,1,h[2])}else if(s.brow&&dir=='d'){p.rect(8,10+hy,2,1,h[0]);p.rect(14,10+hy,2,1,h[0])}
 if(s.beard){if(dir=='d')p.str(5,14+hy,["Oi..........hO","Oji.jjjjji.ihO",".OjjjbbbijihO.","..OjjjjjiihO..","...OjjjiihO...","....OOOOOO...."],pal);if(dir=='l')p.str(5,14+hy,["......i.......",".jjjjjji......","OjjjjjiiO.....",".OjjjiihO.....","..OOOOOO......"],pal)}
 if(s.style=='bald'||s.style=='tonsure')p.str(5,3+hy,dir=='u'?['....OOOOOO....','..OOccccccOO..','.OcccccccccbO.','.OcccccccccbO.','OcccccccccccbO']:['....OOOOOO....','..OOddddddOO..','.OddWWdddddcO.','.OdWdddddddcO.','OddddddddddccO','OddddddddddccO','OddddddddddccO'],{...hp,W:'#ffffff'});
 const hs=HAIR[s.style];
 if(s.style=='tails')for(const x of dir=='l'?[15]:[2,19])p.str(x,11+hy,TAIL,{...pal});
 p.str(hx,0+hy,hs[dir],hp);
 if(s.style=='bun')p.str(dir=='l'?11:7,-1+hy+(dir=='l'?1:0),BUN,pal);
 if(s.cap){const c=R[s.cap],q={O:INK,t:c[0],u:c[1],v:c[2],w:c[3],Y:'#fbe08a',y:R.gold[2]};p.str(3,0+hy,dir=='d'?["......OOOOOO......","....OOwwvvvuOO....","...OwwvvvvvvuuO...","..OwwvvvYYvvvuuO..","..OvvvvvYyvvuuuO..","..OttttttttttttO..",".OtuuuuuuuuuuuttO.","..OOOOOOOOOOOOOO.."]:dir=='u'?["......OOOOOO......","....OOwwvvvuOO....","...OwwvvvvvvuuO...","..OwvvvvvvvvvuuO..","..OvvvvvvvvvuuuO..","..OttttttttttttO..","...OOOOOOOOOOOO..."]:["......OOOOOO......","....OOwwvvvuOO....","...OwwvvvvvvuuO...","..OYwvvvvvvvvuuO..","..OYvvvvvvvvuuuO..",".OOttttttttttttO..","OtuuuuOOOOOOOOO...",".OOOOO............"],q)}
 if(s.hat){const c=R[s.hat],q={O:INK,t:c[0],u:c[1],v:c[2],w:c[3],R:R.red[2],r:R.red[1]};p.str(1,-1+hy,[".......OO.OOO.........","......OwvOvvuO........",".....OwwvvvvuuO.......",".....OwvvvvvvuO.......",".....ORRRRRrrrO.......","..OOOOrrrrrrrOOOOO....",".OwwvvvvvvvvvvvuuuO...","OvvuuuuuuuuuuuuutttO..",".OOOOOOOOOOOOOOOOOO..."].map(r=>' '+r),q)}
 // soften the ink where colour meets colour inside the figure
 return p}
function hatSprite(big){const p=new Px(big?48:20,big?48:30),c=R.olive;if(big){p.ell(24,33,20,6,{r:c,a:-.1});p.poly([[12,32],[14,14],[20,11],[24,14],[29,10],[34,14],[36,32]],{r:c,m:'h'});p.poly([[12,27],[36,27],[36,32],[12,32]],{r:R.red,m:'h'});p.ell(24,33,11,2,c[0]);p.ell(24,34,20,4,{r:c,a:.05},(u,v)=>v>0);p.line(33,28,39,12,2,R.cream);p.line(34,24,40,11,1,R.white)}
 else{p.ell(10,24,8,2.6,{r:c});p.poly([[5,24],[6,16],[9,15],[10,16],[12,15],[14,16],[15,24]],{r:c,m:'h'});p.rect(5,21,10,2,{r:R.red,m:'h'});p.line(13,21,16,15,1,R.cream[3])}p.outline();return p}
// --- 64x64 faces, flat shaded: one light from the left, one shadow, hair in locks
const EYE=["..KKKKK.","KKKKKKKK","K.WIIIKW","..WIPPIW","..SWPPIW","..WIPiIW","...IiiI.","...kkkk."],EYE2=[".KKKKK..","KKKKKKKK","WIIIKW.K","WIPPIW..","WSWPIW..","WIPiIW..",".IiiI...",".kkkk..."];
function drawFace(s,mood){const p=new Px(64,64),sk=R[s.skin],h=R[s.hair],t=R[s.top],S=[mix(sk[1],sk[0],.3),mix(sk[1],sk[2],.6),mix(sk[2],sk[3],.75),sk[3]],ht=mix(h[1],h[2],.5),L=mix(INK,h[0],.6),J=mix(INK,sk[0],.55),cx=32,rd=s.round?2:0,st=s.style,sm=s.small?2:0;
 const inside=(pts,f)=>{p.poly(pts,f)},over=(pts,f,keep)=>{const q=new Px(64,64);q.poly(pts,'#000000');for(let i=0;i<q.d.length;i++)if(q.d[i]&&p.d[i]&&keep.has(p.d[i]))p.d[i]=f};
 // behind the head
 if(s.cape){p.poly([[0,64],[6,48],[20,42],[44,42],[58,48],[64,64]],R[s.cape][1]);p.poly([[2,64],[8,49],[18,45],[16,64]],R[s.cape][2])}
 if(st=='long'){p.poly([[14,18],[50,18],[55,58],[44,62],[20,62],[9,58]],h[0]);p.poly([[14,24],[20,24],[18,60],[11,57]],h[1])}
 if(st=='bun'){p.ell(32,8,9,7,h[1]);p.ell(31,7,8,6,h[2]);p.ell(29,5,4,2,h[3]);p.arc(33,9,6,5,.2,2.2,1,h[0])}
 if(st=='tails')for(const e of[-1,1]){const x=32+e*25;p.poly([[x-4,22],[x+4,22],[x+6,36],[x+e*2,50],[x-5,38]],h[1]);p.poly([[x-3,23],[x+2,23],[x+3,35],[x,45],[x-4,36]],h[2]);p.line(x-1,26,x-1,38,1.5,h[3]);p.rect(x-5,19,10,4,R.red[2]);p.rect(x-5,22,10,1,R.red[1])}
 // shoulders, neck
 const sh=rd?2:5;p.poly([[sh,64],[sh+3,53],[14,49],[25,46],[39,46],[50,49],[61-sh,53],[64-sh,64]],t[2]);p.poly([[40,46],[50,49],[61-sh,53],[64-sh,64],[46,64],[43,54]],t[1]);p.poly([[sh+2,64],[sh+5,54],[13,51],[11,64]],t[3]);p.line(sh+10,56,sh+9,64,1,t[1]);p.line(54-sh,55,55-sh,64,1,t[0]);
 p.poly([[26,40],[38,40],[40,48],[32,54],[24,48]],S[1]);p.poly([[26,42],[38,42],[39,46],[33,48],[26,46]],S[0]);
 const col=(c1,c2)=>{p.poly([[24,45],[19,49],[31,60],[32,54]],c1);p.poly([[40,45],[45,49],[33,60],[32,54]],c2)};
 if(s.coat){col('#f2f2fa',R.white[2]);p.poly([[19,48],[14,50],[27,64],[32,64],[31,59]],t[1]);p.poly([[45,48],[50,50],[37,64],[32,64],[33,59]],t[0]);p.poly([[29,57],[35,57],[33,64],[31,64]],R.red[1])}
 else if(s.apron){col('#ffffff',R.white[2]);p.rect(17,52,3,12,'#ffffff');p.rect(44,52,3,12,R.white[2]);p.ell(32,58,3,2.5,R.gold[2]);p.set(31,57,R.gold[3])}
 else if(s.dress)col(t[3],t[1]);else col(t[1],t[0]);
 if(s.apron2){p.rect(20,54,24,10,R.cream[1]);p.rect(20,54,24,1,R.cream[2]);p.rect(20,46,3,9,R.cream[1]);p.rect(41,46,3,9,R.cream[0])}
 if(s.shawl){const q=R[s.shawl];p.poly([[3,64],[7,52],[22,46],[33,60],[30,64]],q[2]);p.poly([[61,64],[57,52],[42,46],[31,60],[34,64]],q[1]);p.line(10,54,26,62,1,q[3]);p.line(20,49,29,58,1,q[3]);p.line(54,54,38,62,1,q[0]);for(let i=0;i<6;i++)p.line(5+i*4,62,4+i*4,64,1,q[0])}
 if(s.chain){for(let i=0;i<=10;i++){const a=Math.PI*(1-i/10);p.ell(32+Math.cos(a)*16,49+Math.sin(a)*10,1.9,1.9,i%2?R.gold[3]:R.gold[1])}p.ell(32,60,3.6,3.6,R.gold[2]);p.ell(31,59,1.5,1.5,R.gold[3])}
 if(s.bag){p.poly([[14,48],[18,47],[50,64],[43,64]],R.wood[1]);p.line(15,49,44,64,1,R.wood[3])}
 // ears and face
 const w=17+rd,ey=29+sm;for(const e of[-1,1])if(st!='long'||0){p.ell(32+e*w,ey+2,3,4.5,e<0?S[2]:S[1]);p.ell(32+e*(w+.3),ey+2.5,1.4,2.6,S[0])}
 const jaw=[[32-w,16],[32+w,16],[32+w,30],[32+w-1.5,36+rd],[32+w-6+rd,41],[36+rd,46],[28-rd,46],[32-w+6-rd,41],[32-w+1.5,36+rd],[32-w,30]];
 p.poly(jaw.map(([x,y])=>[x+(x<32?-1:1),y+1]),J);p.poly(jaw,S[3]);
 p.poly([[32+w,20],[32+w,30],[32+w-1.5,36+rd],[32+w-6+rd,41],[36+rd,46],[32,46],[38,42],[32+w-5,36],[32+w-4,28]],S[2]);p.poly([[32+w,24],[32+w,31],[32+w-2,36+rd],[32+w-6+rd,41],[40,43],[32+w-3,35]],S[1]);
 p.poly([[32-w,16],[32+w,16],[32+w,st=='bald'?17:25],[40,st=='bald'?16:23],[26,st=='bald'?16:22],[32-w,st=='bald'?17:25]],st=='bald'?S[3]:S[1]);
 if(st=='bald'||st=='tonsure'){p.ell(32,17,w,13,S[3]);p.ell(34,18,w-2,12,S[2],(u,v)=>u>.35);p.ell(26,10,5,2.5,'#ffffff')}
 // eyes
 const ir=s.iris||R.teal,ek={K:INK,W:'#ffffff',I:ir[1],P:'#1a1424',S:'#ffffff',i:ir[3],k:S[1]},sad=mood=='sad',lx=17+1,rx=38;
 if(s.closed){p.curve([[19,31],[21,33],[24,33.5],[27,32]],1.6,INK);p.curve([[37,32],[40,33.5],[43,33],[45,31]],1.6,INK);p.set(18,30,INK);p.set(46,30,INK)}
 else{let A=EYE,B=EYE2;if(s.tired){A=A.slice(2);B=B.slice(2);A=["KKKKKKKK",...A.slice(1)];B=["KKKKKKKK",...B.slice(1)]}const y0=ey-(s.tired?-1:3);p.str(lx,y0,A,ek);p.str(rx,y0,B,ek);if(s.tired||s.old){p.line(20,ey+6,25,ey+6.5,1,S[1]);p.line(39,ey+6.5,44,ey+6,1,S[1])}}
 // brows, nose, mouth, cheeks
 const bc=(s.hair=='white'||s.hair=='grey')?h[1]:mix(h[0],h[1],.4),by=ey-7;if(mood=='sad'||s.tired){p.line(19,by+2,26,by,1.7,bc);p.line(38,by,45,by+2,1.7,bc)}else if(s.brow||mood=='mad'){p.line(18,by-.5,26,by+2,s.old?2.6:2,bc);p.line(38,by+2,46,by-.5,s.old?2.6:2,bc)}else{p.curve([[18,by+1],[21,by-.5],[26,by+.5]],1.6,bc);p.curve([[38,by+.5],[43,by-.5],[46,by+1]],1.6,bc)}
 p.rect(32,36+sm/2,2,1,S[1]);p.set(33,35+sm/2,S[1]);
 const ck=mix(S[3],R.pink[2],.5);for(const x of[18,41]){p.rect(x,38,5,1,ck);p.rect(x+1,39,3,1,ck)}
 const M=mix(sk[0],R.red[0],.4);if(s.beard){p.poly([[32-w,32],[32-w+3,36],[24,39],[40,39],[32+w-3,36],[32+w,32],[32+w,42],[44,51],[35,56],[29,56],[20,51],[32-w,42]],h[1]);p.poly([[32-w,33],[32-w+4,38],[25,40],[38,40],[40,46],[33,53],[28,54],[20,49],[32-w,41]],h[2]);for(const q of[[19,42,23,49],[26,45,28,52],[34,45,33,52],[41,43,38,50]])p.line(...q,1,h[1]);p.line(21,41,24,46,1,h[3]);p.poly([[24,38],[32,36.5],[40,38],[41,41],[33,40],[31,40],[23,41]],h[3]);p.rect(29,42,6,1,M)}
 else if(sad)p.curve([[29,43],[32,41.5],[35,43]],1.3,M);else if(s.smile){p.curve([[27,40],[30,42],[34,42],[37,40]],1.3,M)}else p.curve([[29,41.5],[35,41.5]],1.2,M);
 if(s.old)for(const e of[-1,1])p.line(32+e*8,37,32+e*10,41,1,S[1]);
 // hair on top, lock by lock
 const lock=(pts,c)=>p.poly(pts,c);
 if(st=='bald'||st=='tonsure'){for(const e of[-1,1]){p.poly([[32+e*(w+2),18],[32+e*(w-4),20],[32+e*(w-3),27],[32+e*(w+1),30],[32+e*(w+5),25]],h[e<0?2:1]);p.line(32+e*(w-1),21,32+e*(w+1),28,1,h[e<0?3:0])}if(st=='tonsure'){p.poly([[14,18],[20,12],[44,12],[50,18],[47,22],[40,18],[32,20],[24,18],[17,22]],h[2]);p.line(20,14,42,14,1,h[3]);for(let i=0;i<6;i++)p.line(19+i*5,15,18+i*5,19,1,h[1])}}
 else{const top=st=='messy'?1:4;
  const back=[[32-w-3,30],[32-w-4,20],[32-w,10],[24,top+1],[34,top],[43,top+3],[32+w+1,11],[32+w+4,21],[32+w+2,31],[32+w-1,24],[40,15],[20,15],[32-w,24]];p.poly(back,h[1]);
  p.poly([[32-w-2,28],[32-w-3,20],[32-w+1,11],[25,top+2],[34,top+1],[42,top+5],[46,15],[40,17],[22,17],[32-w,23]],h[2]);
  const F={messy:[[13,14,15,30,21,16],[18,10,20,25,28,13],[24,9,30,24,34,12],[31,9,38,26,42,13],[39,11,46,27,50,15]],short:[[13,15,14,27,20,15],[17,11,18,21,27,12],[25,9,30,20,36,12],[34,10,40,21,45,13],[42,12,49,26,51,16]],bun:[],tails:[[13,15,14,28,21,15],[19,10,22,24,28,12],[26,9,31,24,37,12],[35,10,42,24,46,13],[43,13,50,28,51,17]],long:[[12,14,12,40,18,20],[13,20,20,24,33,9],[33,9,44,24,51,20],[46,20,52,40,52,14]]}[st];
  F.forEach((q,i)=>{const[a,b,c,d,e,f]=q;p.poly([[a-1,b],[c-.5,d+1.5],[e+1,f]],L);p.poly([[a,b-2],[c,d],[e,f-2]],i>=F.length-1?h[1]:h[2]);p.line((a*2+e)/3,(b*2+f)/3,(a+c)/2+1,(b+d)/2,1,i>=F.length-1?h[2]:h[3])});
  if(st=='bun'){p.poly([[13,26],[13,13],[22,6],[34,6],[33,12],[23,16],[17,22]],h[2]);p.poly([[51,26],[51,13],[42,6],[33,6],[34,12],[42,16],[47,22]],mix(h[1],h[2],.45));for(let i=0;i<5;i++){p.curve([[32-i*.6,6+i],[24-i*1.2,10+i*.6],[18-i*.8,15+i*1.6]],1,i%2?h[3]:h[1]);p.curve([[35+i*.6,6+i],[42+i*1.2,10+i*.6],[47+i*.6,15+i*1.6]],1,i%2?h[2]:h[0])}p.curve([[33,5],[33,12]],1,h[0]);p.curve([[13,27],[17,22],[24,16],[33,12],[42,16],[47,22],[51,27]],1.2,h[0])}
  // the shine
  if(st!='bun')for(let x=18;x<42;x++){const y=11+Math.abs(x-27)*.22+((x*5)%7<3?1:0),l=(x*3)%5<3?2:1;if(x%6!=5)p.rect(x,y,1,l,h[3])}
  for(const q of[[24,4,20,10],[33,3,34,9],[41,6,44,12]])p.line(...q,1,h[1]);
  if(st=='messy'){p.poly([[20,5],[21,-1],[27,4]],h[2]);p.poly([[34,3],[43,-1],[41,6]],h[2]);p.poly([[47,10],[55,8],[50,16]],h[1]);p.line(21,1,23,4,1,h[3])}}
 if(s.cap){const c=R[s.cap];p.poly([[13,14],[12,7],[20,0],[44,0],[52,7],[51,14]],c[2]);p.poly([[42,0],[44,0],[52,7],[51,14],[43,14]],c[1]);p.poly([[16,6],[22,1],[32,1],[20,7]],c[3]);p.poly([[11,12],[53,12],[53,17],[32,15],[11,17]],c[0]);p.poly([[10,16],[32,14],[54,16],[48,20],[32,18],[16,20]],mix(c[0],INK,.3));p.line(14,17,30,16,1,c[2]);p.poly([[28,3],[36,3],[37,9],[32,12],[27,9]],R.gold[2]);p.poly([[29,4],[32,4],[31,10],[28,8]],R.gold[3]);p.rect(30,6,4,2,R.gold[0])}
 if(s.hat){const c=R[s.hat];p.poly([[17,14],[20,0],[29,2],[35,0],[45,2],[47,14]],c[2]);p.poly([[40,1],[45,2],[47,14],[41,14]],c[1]);p.line(22,2,20,10,1.5,c[3]);p.rect(17,11,30,4,R.red[2]);p.rect(39,11,8,4,R.red[1]);p.poly([[2,17],[14,14],[50,14],[62,17],[50,22],[32,19],[14,22]],c[2]);p.poly([[2,17],[14,20],[32,18],[50,20],[62,17],[50,23],[32,20],[14,23]],c[0]);p.line(6,16,26,14.5,1,c[3])}
 p.outline();return p}
// --- furniture and scenery. key:[w,h (px), footprint tiles w, h, draw, options]
const THING={
 tree:[36,48,1,1,(p,v)=>{const r=R[['autumn','autumn2','autumn3'][v%3]];p.poly([[15,47],[16,30],[21,30],[22,47],[25,48],[12,48]],{r:R.dwood,m:'h'});blob(p,18,18,15,15,r,v)}],
 green:[36,48,1,1,(p,v)=>{p.poly([[15,47],[16,30],[21,30],[22,47],[25,48],[12,48]],{r:R.dwood,m:'h'});blob(p,18,18,15,15,R[v%3?'olive':'green'],v)}],
 pine:[30,48,1,1,(p,v)=>{p.rect(13,40,4,8,{r:R.dwood,m:'h'});for(let i=0;i<4;i++){const y=32-i*9,w=13-i*2.6;p.poly([[15,y-6],[15+w,y+11],[15+w*.5,y+9],[15,y+12],[15-w*.5,y+9],[15-w,y+11]],{r:R.pine,m:'h'});if(v>=3)p.poly([[15,y-6],[15+w*.7,y+4],[15+w*.2,y+2],[15-w*.3,y+5],[15-w*.8,y+6]],{r:R.snow,m:'h'})}}],
 dead:[32,44,1,1,(p,v)=>{const w={r:R.dwood,m:'h'};p.poly([[13,44],[14,22],[18,22],[19,44]],w);p.curve([[16,24],[10,14],[4,10]],2.6,w);p.curve([[16,26],[22,15],[28,12]],2.6,w);p.curve([[16,24],[17,10],[14,2]],2.4,w);p.line(10,14,11,6,1.5,w);p.line(22,15,21,7,1.5,w)}],
 bush:[18,16,1,1,(p,v)=>blob(p,9,8,8,7,R[v%2?'olive':'autumn2'],v)],
 rock:[18,16,1,1,(p,v)=>p.poly([[2,15],[1,9],[5,3],[11,2],[16,7],[17,15]],R.stone)],srock:[18,16,1,1,(p,v)=>{p.poly([[2,15],[1,9],[5,3],[11,2],[16,7],[17,15]],R.stone);p.poly([[2,8],[5,3],[11,2],[15,6],[10,6],[6,9]],R.snow)}],
 heap:[30,22,1,1,(p,v)=>{p.poly([[0,21],[8,8],[14,2],[19,5],[29,21]],{r:R.salt,m:'h'})}],
 fence:[16,16,1,1,(p)=>{p.rect(0,5,16,2,{r:R.wood,m:'v'});p.rect(0,10,16,2,{r:R.wood,m:'v'});for(const x of[2,10]){p.rect(x,2,3,14,{r:R.wood,m:'h'});p.set(x+1,1,R.wood[3])}},{raw:1}],
 grave:[14,16,1,1,(p,v)=>{p.rect(2,5,10,11,{r:R.stone,m:'h'});p.ell(7,6,5,5,R.stone);p.rect(4,7,6,1,R.stone[0]);p.rect(4,9,5,1,R.stone[0]);if(v%2)p.rect(2,13,10,3,R.olive)}],
 sign:[18,20,1,1,(p)=>{p.rect(8,10,3,10,{r:R.dwood,m:'h'});p.rect(1,2,16,9,{r:R.wood,m:'v'});p.rect(3,4,11,1,R.dwood[0]);p.rect(3,7,8,1,R.dwood[0])}],
 post:[16,26,1,1,(p)=>{p.rect(2,6,12,18,{r:R.red,m:'h'});p.ell(8,7,7,6,R.red);p.rect(1,23,14,3,R.black);p.rect(4,10,8,2,INK);p.rect(5,14,6,5,{r:R.cream,m:'v'});p.rect(6,16,4,1,R.red[1])}],
 lamp:[14,40,1,1,(p)=>{p.rect(6,12,2,26,R.black[2]);p.rect(4,37,6,3,R.black);p.poly([[2,3],[12,3],[10,13],[4,13]],{r:R.gold,a:.25});p.rect(3,1,8,2,R.black);p.rect(6,3,1,10,R.black[1])}],
 well:[26,32,2,1,(p)=>{p.ell(13,24,12,7,R.stone);p.ell(13,21,9,4,INK);p.rect(3,6,2,16,R.wood);p.rect(21,6,2,16,R.wood);p.poly([[0,9],[13,0],[26,9]],{r:R.rust,m:'v'})}],
 statue:[34,60,2,2,(p)=>{const s={r:R.stone,m:'s',a:.08};p.rect(3,42,28,18,{r:R.stone,m:'v'});p.rect(6,38,22,5,{r:R.stone,m:'v',a:.15});p.rect(9,48,16,6,{r:R.brass,m:'v'});p.poly([[9,38],[12,18],[22,18],[26,38]],s);p.ell(17,12,6,6.5,s);p.line(22,20,29,8,3.4,s);p.line(29,10,29,-4,2,R.grey);p.line(26,7,32,7,1.5,R.grey);p.line(12,20,8,28,3.4,s)}],
 bed:[20,32,1,2,(p,v)=>{p.rect(1,2,18,7,{r:R.wood,m:'v'});p.rect(1,8,18,22,{r:R.dwood,m:'h'});p.rect(2,8,16,20,{r:R.white,m:'h'});p.ell(10,12,6,3.5,R.white);p.rect(2,16,16,13,{r:R[['red','blue','green'][v%3]],m:'h'});p.rect(2,16,16,2,R.cream[3])}],
 table:[32,26,2,1,(p,v)=>{p.rect(3,14,3,11,R.dwood);p.rect(26,14,3,11,R.dwood);p.rect(0,5,32,11,{r:R.wood,m:'v'});p.rect(0,14,32,2,R.wood[0]);if(v){p.ell(9,8,4,2.5,R.cream);p.rect(20,3,3,6,{r:R.gold,m:'h'});p.set(21,1,'#ffe59a')}}],
 chair:[14,20,1,1,(p)=>{p.rect(2,1,10,10,{r:R.wood,m:'v'});p.rect(4,3,6,5,R.dwood[1]);p.rect(1,10,12,4,{r:R.wood,m:'v'});p.rect(2,14,2,6,R.dwood);p.rect(10,14,2,6,R.dwood)}],
 counter:[16,24,1,1,(p)=>{p.rect(0,2,16,7,{r:R.wood,m:'v',a:.15});p.rect(0,9,16,15,{r:R.dwood,m:'v',a:.1});p.rect(2,11,12,10,{r:R.wood,m:'f',a:-.15})},{raw:1}],
 ledger:[16,24,1,1,(p)=>{p.rect(0,2,16,7,{r:R.wood,m:'v',a:.15});p.rect(0,9,16,15,{r:R.dwood,m:'v',a:.1});p.rect(2,11,12,10,{r:R.wood,m:'f',a:-.15});p.rect(2,1,12,6,R.red[1]);p.rect(3,1,5,5,R.cream[3]);p.rect(8,1,5,5,R.cream[2]);p.rect(4,2,3,1,INK);p.rect(4,4,3,1,INK);p.rect(9,2,3,1,INK)},{raw:1}],
 shelf:[32,34,2,1,(p,v)=>{p.rect(0,0,32,34,{r:R.dwood,m:'h'});for(let j=0;j<3;j++){p.rect(2,2+j*10,28,8,INK);for(let x=3;x<28;){const w=2+(hash(x,j,v)*3|0),hh=4+(hash(x,j,v+5)*4|0);if(hash(x,j,v+9)>.12)p.rect(x,10+j*10-hh,w,hh,{r:[R.red,R.green,R.blue,R.gold,R.plum,R.cream][hash(x,j,v+2)*6|0],m:'h'});x+=w+(hash(x,j,v+3)>.7?2:0)}}}],
 bread:[32,34,2,1,(p,v)=>{p.rect(0,0,32,34,{r:R.wood,m:'h'});for(let j=0;j<3;j++){p.rect(2,2+j*10,28,8,R.dwood[0]);for(let i=0;i<4;i++)if(hash(i,j)>.15)p.ell(6+i*7,7+j*10,3.4,2.6,R.autumn2)}}],
 empty:[32,34,2,1,(p,v)=>{p.rect(0,0,32,34,{r:R.dwood,m:'h'});for(let j=0;j<3;j++)p.rect(2,2+j*10,28,8,INK)}],
 stove:[26,36,2,1,(p)=>{p.rect(1,10,24,26,{r:R.black,m:'h',a:.1});p.rect(4,0,6,12,{r:R.black,m:'h'});p.rect(6,18,14,10,INK);p.rect(8,22,10,5,{r:R.autumn,m:'v',a:.3});p.rect(0,9,26,3,R.grey)}],
 fire:[32,40,2,1,(p)=>{p.rect(0,0,32,40,{r:R.stone,m:'v'});for(let y=0;y<40;y+=6)p.rect(0,y,32,1,R.stone[0]);p.rect(6,14,20,26,INK);p.ell(16,34,7,5,R.autumn);p.poly([[10,36],[13,24],[16,30],[19,20],[22,36]],{r:R.gold,m:'v'});p.rect(0,8,32,4,{r:R.wood,m:'v'})}],
 barrel:[16,20,1,1,(p)=>{p.ell(8,11,7,9,{r:R.wood,m:'h'});p.rect(1,6,14,2,R.grey);p.rect(1,14,14,2,R.grey);p.ell(8,3.5,5.5,2,R.dwood[1])}],
 crate:[16,18,1,1,(p)=>{p.rect(0,2,16,16,{r:R.wood,m:'v'});p.rect(0,2,16,1,R.wood[3]);p.line(2,5,14,16,2,R.dwood[1]);p.rect(0,16,16,2,R.dwood[1]);p.rect(0,2,2,16,R.dwood[2]);p.rect(14,2,2,16,R.dwood[2])}],
 chest:[16,18,1,1,(p,v)=>{if(v){p.rect(1,8,14,10,{r:R.rust,m:'v'});p.rect(2,3,12,6,INK);p.rect(1,1,14,3,{r:R.rust,m:'v'})}else{p.rect(1,4,14,14,{r:R.rust,m:'v'});p.rect(1,9,14,1,INK);p.rect(6,7,4,5,R.gold)}p.rect(1,16,14,2,R.brass[1])}],
 plant:[16,24,1,1,(p,v)=>{p.poly([[3,15],[13,15],[11,24],[5,24]],{r:R.rust,m:'h'});blob(p,8,8,7,7,R.green,v)}],
 pew:[32,18,2,1,(p)=>{p.rect(0,2,32,7,{r:R.wood,m:'v'});p.rect(0,9,32,4,{r:R.wood,m:'v',a:-.1});p.rect(1,13,3,5,R.dwood);p.rect(28,13,3,5,R.dwood)}],
 altar:[32,30,2,1,(p)=>{p.rect(1,12,30,18,{r:R.stone,m:'v'});p.rect(0,10,32,5,{r:R.white,m:'v'});for(const x of[4,26]){p.rect(x,3,3,8,R.cream);p.rect(x+1,0,1,3,'#ffe59a')}p.rect(15,1,2,9,R.gold);p.rect(12,3,8,2,R.gold)}],
 bell:[20,40,1,1,(p)=>{p.rect(1,0,2,40,R.wood);p.rect(17,0,2,40,R.wood);p.rect(0,2,20,3,R.wood);p.poly([[7,7],[13,7],[15,18],[17,20],[3,20],[5,18]],{r:R.brass,m:'h'});p.ell(10,21,2,2,R.brass)}],
 valveR:[18,26,1,1,(p)=>{valve(p,R.red)}],valveB:[18,26,1,1,(p)=>{valve(p,R.blue)}],
 gauge:[26,40,2,1,(p)=>{p.rect(10,20,6,20,{r:R.grey,m:'h'});p.ell(13,13,12,12,R.brass);p.ell(13,13,9.5,9.5,R.cream[3]);for(let i=0;i<=6;i++){const a=Math.PI*(.85+i*.215);p.set(13+Math.cos(a)*7.5,13+Math.sin(a)*7.5,INK)}}],
 pipe:[16,22,1,1,(p)=>{p.rect(0,6,16,7,{r:R.grey,m:'v'});p.rect(5,4,6,11,{r:R.grey,m:'v',a:.1});p.rect(6,15,4,7,{r:R.grey,m:'h'})},{raw:1}],
 boat:[44,24,2,1,(p)=>{p.poly([[0,8],[6,14],[38,14],[44,6],[38,23],[8,23]],{r:R.wood,m:'v'});p.poly([[4,10],[40,9],[36,14],[8,14]],R.dwood[0]);p.rect(18,11,7,3,R.wood)}],
 throne:[34,56,2,1,(p)=>{p.poly([[4,56],[3,10],[8,0],[17,6],[26,0],[31,10],[30,56]],{r:R.plum,m:'h'});p.rect(8,14,18,24,{r:R.red,m:'h'});p.rect(3,36,28,12,{r:R.red,m:'v'});p.rect(1,30,5,24,{r:R.gold,m:'h'});p.rect(28,30,5,24,{r:R.gold,m:'h'})}],
 pillar:[18,48,1,1,(p)=>{p.rect(3,4,12,40,{r:R.stone,m:'h'});p.rect(1,0,16,5,{r:R.stone,m:'v'});p.rect(1,42,16,6,{r:R.stone,m:'v'})}],
 window:[16,20,0,0,(p,v)=>{p.rect(1,1,14,18,R.dwood);p.rect(3,3,10,14,{r:v?R.gold:R.blue,m:'v',a:.2});p.rect(7,3,2,14,R.dwood[1]);p.rect(3,9,10,2,R.dwood[1])},{wall:1}],
 picture:[20,16,0,0,(p,v)=>{p.rect(0,0,20,16,{r:R.gold,m:'v'});p.rect(2,2,16,12,{r:v?R.plum:R.teal,m:'v'});if(v){p.ell(10,7,3,3.5,R.pale);p.rect(6,11,8,3,R.red);p.rect(7,3,6,1,R.gold[3])}else{p.poly([[2,13],[8,6],[12,10],[14,8],[18,13]],R.green)}},{wall:1}],
 notice:[16,16,0,0,(p)=>{p.rect(1,1,14,14,{r:R.cream,m:'v'});for(let y=4;y<13;y+=3)p.rect(4,y,8,1,R.wood[1]);p.set(8,1,R.red[2])},{wall:1}],
 marks:[10,30,0,0,(p)=>{p.rect(2,0,6,30,{r:R.wood,m:'h'});for(const y of[5,9,12,16,21,25])p.rect(3,y,4,1,R.cream[3])},{wall:1}],
 clock:[16,34,1,1,(p)=>{p.rect(2,2,12,32,{r:R.dwood,m:'h',a:.1});p.ell(8,8,4.5,4.5,R.cream[3]);p.line(8,8,8,5,1,INK);p.line(8,8,10,9,1,INK);p.rect(5,16,6,13,INK);p.ell(8,24,2,2,R.gold)}],
 stairs:[32,44,2,2,(p)=>{p.rect(0,0,32,44,R.dwood[0]);for(let i=0;i<7;i++){const y=38-i*6,k=i*1.1;p.rect(3+k,y,26-2*k,3,{r:R.wood,m:'f',a:.28-i*.09});p.rect(3+k,y+3,26-2*k,3,{r:R.wood,m:'f',a:-.16-i*.06})}p.poly([[0,44],[0,0],[3,0],[10,0],[4,44]],{r:R.wood,m:'h'});p.poly([[32,44],[32,0],[22,0],[28,44]],{r:R.dwood,m:'h'});p.rect(0,34,5,10,{r:R.wood,m:'h',a:.1});p.rect(27,34,5,10,{r:R.wood,m:'h',a:.1});p.rect(0,33,5,2,R.wood[3]);p.rect(27,33,5,2,R.wood[3])},{raw:1}],
 desk:[24,22,1,1,(p)=>{p.rect(0,5,24,6,{r:R.wood,m:'v'});p.rect(2,11,3,11,R.dwood);p.rect(19,11,3,11,R.dwood);p.rect(5,3,8,4,R.cream)}],
 gate:[32,40,2,1,(p)=>{p.rect(0,0,32,40,{r:R.dwood,m:'h'});for(let x=4;x<32;x+=7)p.rect(x,0,1,40,INK);p.rect(0,8,32,3,R.grey);p.rect(0,28,32,3,R.grey);p.ell(21,20,2.5,2.5,R.gold)},{raw:1}],
 door:[16,28,1,1,(p)=>{p.rect(0,0,16,28,{r:R.dwood,m:'h'});p.rect(2,2,12,24,{r:R.wood,m:'h'});p.rect(4,4,8,8,R.dwood[1]);p.rect(4,15,8,9,R.dwood[1]);p.ell(12,15,1.4,1.4,R.gold)},{raw:1}],
 book:[14,10,1,1,(p)=>{p.rect(0,2,14,8,R.red);p.rect(1,1,12,7,R.cream);p.rect(7,1,1,7,R.cream[0])}]};
function valve(p,r){p.rect(7,14,4,12,{r:R.grey,m:'h'});p.arc(9,9,7,7,0,6.3,2.6,r);p.line(2,9,16,9,2,r);p.line(9,2,9,16,2,r);p.ell(9,9,2,2,R.brass)}
function blob(p,cx,cy,rx,ry,r,v){const q=fine(r),cl=[];p.ell(cx,cy+ry*.08,rx*.96,ry*.92,q[1]);const n=Math.round(rx*ry/7.5),s=Math.max(2.2,rx*.24);for(let i=0;i<n;i++){const a=i*2.4+v,d=Math.sqrt((i+.5)/n);cl.push([cx+Math.cos(a)*rx*.86*d,cy+Math.sin(a)*ry*.84*d])}cl.sort((a,b)=>b[1]-a[1]);
 for(const[x,y]of cl){const t=.56-.42*(y-cy)/ry-.26*(x-cx)/rx,k=clamp(Math.floor(t*6),0,5);p.ell(x,y+1,s+.5,s*.86+.5,q[Math.max(0,k-1)]);p.ell(x,y,s,s*.8,q[k]);if(k>1){p.ell(x-s*.25,y-s*.3,s*.5,s*.34,q[k+1])}}}
// houses are built to size: w tiles wide, wall 2 tiles, roof above
function drawHouse(o){const W=o.w*16,wall=30,roof=o.big?44:34,p=new Px(W+8,wall+roof+2),r=R[o.roof||'rust'],wl=R[o.wall||'cream'];
 const y0=roof;p.rect(5,y0,W-2,wall,{r:wl,m:'v',a:.02});p.rect(5,y0+wall-5,W-2,6,{r:R.stone,m:'v'});
 for(let x=5;x<W+3;x+=Math.round((W-5)/o.w))p.rect(x,y0,3,wall-4,{r:R.dwood,m:'h'});p.rect(5,y0+1,W-2,2,R.dwood[0]);
 for(let y=0;y<roof;y++){const k=y/roof,inset=Math.round((1-k)*9);for(let x=inset;x<W+8-inset;x++){const row=Math.floor(y/5),off=row%2*4,e=(x+off)%8;let t=.66-.22*(y%5)/5-(e==0?.25:0)+(hash((x+off)>>3,row,3)-.5)*.28-(x>W*.8?.12:0);if(o.snow&&y<roof*.62+noise(x/5,1)*9)p.set(x,y,R.snow[clamp(Math.floor((.85-.25*(y%5)/5)*4),0,3)]);else p.set(x,y,r[clamp(Math.floor((t)*4),0,3)])}}
 p.rect(0,roof-1,W+8,2,r[0]);if(o.chim!==0){p.rect(W-14,2,8,12,{r:R.stone,m:'h'});p.rect(W-15,1,10,3,R.stone[1])}
 const dx=4+o.door*16;for(let i=0;i<o.w;i++){if(i==o.door||(o.w>5&&Math.abs(i-o.door)==1))continue;const x=4+i*16+3;p.rect(x,y0+7,11,12,R.dwood);p.rect(x+2,y0+9,7,8,o.lit?{r:R.gold,m:'v',a:.25}:{r:R.blue,m:'v',a:-.2});p.rect(x+5,y0+9,1,8,R.dwood[1]);if(o.boards){p.line(x,y0+8,x+10,y0+17,2.4,R.wood);p.line(x,y0+17,x+10,y0+9,2.4,R.wood)}}
 p.rect(dx+1,y0+6,14,25,R.dwood);p.rect(dx+3,y0+8,10,23,{r:o.lit?R.red:R.wood,m:'h'});p.set(dx+11,y0+20,'#fbe08a');
 if(o.sign){p.rect(dx+18,y0+3,15,9,{r:R.wood,m:'v'});const s=o.sign;if(s=='inn'){p.rect(dx+20,y0+7,11,3,R.red);p.rect(dx+20,y0+5,4,3,R.white)}if(s=='bread')p.ell(dx+25.5,y0+7.5,5,2.6,R.autumn2);if(s=='anvil'){p.rect(dx+21,y0+5,9,2,R.grey);p.rect(dx+24,y0+7,3,3,R.grey)}if(s=='tea'){p.rect(dx+22,y0+5,6,4,R.teal);p.rect(dx+28,y0+6,2,1,R.teal[2])}}
 if(o.cross){p.rect(W/2+3,-2,2,10,R.gold);p.rect(W/2,1,8,2,R.gold)}
 p.outline();return p}
// --- ground: coloured pixel by pixel, with the borders between kinds wobbling a little
const px4=(r,t,x,y)=>(r=fine(r))[clamp(Math.floor((t+BAY[(y&3)*4+(x&3)]*.05)*r.length),0,r.length-1)];
const G_={grass:['#3d7a52','#529257','#69aa58','#8cc667'],moss:['#2c5a50','#3b7352','#4f8a54','#70a65c'],path:['#a67c58','#c49a6c','#dab684','#ecd09c'],water:['#234a68','#2c5f7c','#3b7a92','#5b9dab'],brine:['#3f8a93','#58a5a8','#79bfba','#a5d9cd'],salt:['#c3b7c6','#d9cdd3','#ebe1df','#f8f1ea'],snow:['#a9b8dc','#c5d2ea','#dce6f4','#f2f7fc'],ice:['#7fa0cc','#96b7da','#b0cde6','#d4e6f4'],floor:['#5e3c3a','#78503f','#8f6449','#a67a56'],stone:['#4b4960','#5d5b70','#706e80','#868492'],carpet:['#5c1a33','#7c2138','#99303f','#b8484a'],lake:['#1d3350','#24425f','#2e5571','#447689']};
const TK={'.':'base','"':'base',',':'road','~':'water','=':'bridge','_':'floor','+':'carpet','#':'wall',' ':'void','T':'base'};
function terr(kind,x,y,m){const n=noise(x/9,y/9,2)*.5+noise(x/3,y/3,4)*.3+hash(x,y)*.2;
 switch(kind){case'grass':case'moss':{let t=.34+noise(x/22,y/22,2)*.34;return px4(G_[kind],t,x,y)}
 case'path':{let t=.42+noise(x/16,y/11,2)*.38;if(hash(x>>1,y>>1,8)>.975)t-=.3;else if(hash(x>>1,(y+1)>>1,8)>.975)t+=.15;return px4(G_.path,t,x,y)}
 case'snow':case'salt':{let t=.45+n*.55;if(kind=='salt'){const c=Math.abs(noise(x/13,y/13,11)-.5);if(c<.018)t-=.45}return px4(G_[kind],t,x,y)}
 case'ice':return px4(G_.ice,.3+n*.5+(Math.abs((x+y*2+noise(x/20,y/20)*30)%47)<2?.3:0),x,y);
 case'water':case'brine':case'lake':{let t=.3+noise(x/14,y/4,3)*.45;return px4(G_[kind],t,x,y)}
 case'floor':{const r=Math.floor(y/8),off=hash(r,1)*48|0,e=(x+off)%48;let t=.5+(hash(r,Math.floor((x+off)/48),2)-.5)*.35+noise(x/12,y*1.3,5)*.25;if(y%8==7)t=.05;if(e==0)t=.1;return px4(G_.floor,t,x,y)}
 case'stone':{const r=Math.floor(y/16),off=r%2*8,bx=Math.floor((x+off)/16);let t=.45+(hash(r,bx,3)-.5)*.3+n*.3;if(y%16==15||(x+off)%16==15)t=.05;else if(y%16==0||(x+off)%16==0)t+=.2;return px4(G_.stone,t,x,y)}
 case'carpet':{let t=.5+((x>>2)+(y>>2)&1?.12:0);return px4(G_.carpet,t,x,y)}
 case'bridge':{const r=x>>2;let t=.55+(hash(r,2)-.5)*.35;if(x%4==3)t=.02;return px4(R.wood,t,x,y)}
 case'bridgev':{const r=y>>2;let t=.55+(hash(r,2)-.5)*.35;if(y%4==3)t=.02;return px4(R.wood,t,x,y)}}
 return '#120e1a'}
function paintGround(m){const W=m.w*16,H=m.h*16,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data,at=(x,y)=>m.at(Math.floor(x/16),Math.floor(y/16));
 const kindOf=ch=>{const k=TK[ch]||'base';return k=='base'?m.base:k=='road'?m.road||'path':k=='water'?m.water||'water':k=='floor'?m.floor||'floor':k=='bridge'?m.bridge||'bridge':k};
 const cache={};const kc=c=>cache[c]||(cache[c]=hex(c));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let ch=m.at(x>>4,y>>4),col;
  if(m.inside){const ty=y>>4,tx=x>>4;if(ch=='#'||ch==' '){const b1=m.at(tx,ty+1),b2=m.at(tx,ty+2),open=q=>q!='#'&&q!=' '&&q!==undefined;
     if(open(b1)||open(b2)){const low=open(b1),yy=(low?16:0)+(y&15),wl=R[m.wall||'plum'];let t=.62-yy/32*.2;if(m.wallk=='brick'){const r=yy>>3,e=(x+(r&1)*8)%16;t+=(hash(r,(x+(r&1)*8)>>4,tx)-.5)*.2;if(yy%8==7||e==15)t=.2}else{if(x%8==0)t-=.14;if(yy>20){t=.42;if(yy==21)t=.9;if(x%8==7)t-=.2}}if(yy<2)t=.05;if(yy>29)t=.05;col=px4(wl,t,x,y)}
     else{col='#120e1a';for(const[a,b]of[[-3,0],[3,0],[0,-3]])if(open(at(x+a,y+b)))col='#3b3050'}}
   else{col=terr(kindOf(ch),x,y,m);const up=m.at(tx,ty-1);if(up=='#'&&(y&15)<4){const[a,b,e]=hex(col);const k=.6+(y&15)*.08;d.set([a*k,b*k,e*k,255],(y*W+x)*4);continue}}}
  else{const a=m.wob??5,nx=x+(noise(x/7,y/7,21)-.5)*a*2,ny=y+(noise(x/7,y/7,22)-.5)*a*2;const c2=ch=='='?'=':at(clamp(nx,0,W-1),clamp(ny,0,H-1));if(c2!='=')ch=c2;const k=kindOf(ch);col=terr(k,x,y,m);
   if(k=='water'||k=='brine'||k=='lake'||k=='ice'){const u=at(clamp(nx,0,W-1),clamp(ny-4,0,H-1));if(kindOf(u)!=k&&u!='=')col=k=='brine'||k=='ice'?G_.salt[0]:R.wood[1];else if(k!='ice'){const w=(a,b)=>{const c=at(clamp(nx+a,0,W-1),clamp(ny+b,0,H-1));return c!='='&&kindOf(c)!=k},z=noise(x/4,y/4,33)*2;if(w(0,-5.5-z)||w(3+z,0)||w(-3-z,0)||w(0,2+z))col=k=='brine'?'#d4f0e0':'#9fd0d8';else if(w(0,-9-z)||w(6+z,0)||w(-6-z,0))col=G_[k][3]}}
   else if(k=='path'||(k==m.road)){const u=at(clamp(nx,0,W-1),clamp(ny-1.5,0,H-1));if(kindOf(u)==m.base)col=G_.path[0]}}
  const q=kc(col),i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
 g.putImageData(im,0,0);
 // small things in the grass
 if(!m.inside)for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){const ch=m.at(x,y),h=hash(x,y,31);if(ch=='.'||ch=='"'){const X=x*16+hash(x,y,5)*10|0,Y=y*16+hash(x,y,6)*10|0;if(m.base=='grass'||m.base=='moss'){if(h<.3){g.fillStyle=G_.grass[3];g.fillRect(X,Y+1,1,3);g.fillRect(X+2,Y,1,4);g.fillRect(X+4,Y+2,1,2)}else if(h<.38){g.fillStyle=['#f5b450','#e48a9f','#fff4d2'][h*1e4%3|0];g.fillRect(X,Y,2,2);g.fillRect(X+4,Y+3,2,2)}else if(h<.55){g.fillStyle=R.autumn[h*1e4%4|0];g.fillRect(X,Y,2,1);g.fillRect(X+5,Y+4,1,2)}}else if(h<.12){g.fillStyle=m.base=='snow'?G_.snow[0]:G_.salt[0];g.fillRect(X,Y,4,1);g.fillRect(X+1,Y+1,2,1)}}}
 return c}
const SPR={},THC={};
function charSheet(id){if(SPR[id])return SPR[id];const o={};if(id=='hat'){const h=hatSprite().cv();for(const d of'dulr')o[d]=[h,h,h];return SPR[id]=o}const s=CAST[id];for(const d of['d','u','l']){const f=[0,1,2].map(i=>drawChar(s,d,i));o[d]=f.map(p=>p.cv());if(d=='l')o.r=f.map(p=>p.flip().cv())}return SPR[id]=o}
function face(id,mood){const k=id+(mood||'');return SPR['f'+k]||(SPR['f'+k]=(id=='hat'?hatSprite(1):drawFace(CAST[id],mood)).cv())}
function thing(k,v=0){const key=k+v;if(THC[key])return THC[key];const t=THING[k],pad=(t[5]||{}).raw?0:1,p=new Px(t[0]+2*pad,t[1]+2*pad),q=new Px(t[0],t[1]);t[4](q,v);p.put(q,pad,pad);if(pad)p.outline();return THC[key]=p.cv()}
function house(o){const k='H'+JSON.stringify(o);return THC[k]||(THC[k]=drawHouse(o).cv())}
