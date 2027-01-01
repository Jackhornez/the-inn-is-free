// The Inn Is Free on a real Windows machine: install, play, save, full screen, update, start again, remove.
const fs=require('fs'),path=require('path'),cp=require('child_process'),http=require('http'),crypto=require('crypto');
const here=__dirname,out=path.join(here,'out');fs.mkdirSync(out,{recursive:true});
const L=process.env.LOCALAPPDATA,A=process.env.APPDATA,exe=path.join(L,'Programs','The Inn Is Free','The Inn Is Free.exe'),data=path.join(A,'The Inn Is Free'),saves=path.join(data,'saves.json');
const log=s=>{console.log(s);fs.appendFileSync(path.join(out,'log.txt'),s+'\n')};let bad=0;const ok=(n,v,x)=>{if(!v)bad++;log((v?'ok   ':'FAIL ')+n+(x!==undefined?'   ['+x+']':''));return v};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const ps=cp.spawn('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(here,'win.ps1')]);let buf='',next=[];ps.stderr.on('data',d=>log('ps: '+d));
ps.stdout.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('##done'))>=0){const r=buf.slice(0,i).trim();buf=buf.slice(i+6);next.shift()(r)}});
const win=c=>new Promise(r=>{next.push(r);ps.stdin.write(c+'\n')});
const until=async(f,ms,step=250)=>{for(let t=0;t<ms;t+=step){const v=await f();if(v)return v;await wait(step)}return null};
const VK={left:0x25,up:0x26,right:0x27,down:0x28,z:0x5A,x:0x58,enter:0x0D,f11:0x7A,n:0x4E};const key=async(k,ms=70)=>{await win(`[W]::Key(${VK[k]},${ms})`);await wait(130)};
const shot=n=>win(`Shot '${path.join(out,n+'.png')}'`),game=async()=>(await win('Game'))!=='0',box=async()=>(await win('Box'))!=='0',rect=()=>win('[W]::Rect((Game))');
const count=()=>cp.execSync('tasklist /FI "IMAGENAME eq The Inn Is Free.exe" /NH').toString().split('\n').filter(l=>/The Inn/.test(l)).length;
const start=(f,args=[],env={})=>cp.spawn(f,args,{detached:true,stdio:'ignore',env:{...process.env,...env}}).unref();
const close=async()=>{await win("[W]::PostMessage((Game),0x10,[IntPtr]::Zero,[IntPtr]::Zero)");return until(async()=>!await game()&&count()==0,8000)};
const keep=()=>{try{return JSON.parse(fs.readFileSync(saves,'utf8'))}catch{return null}};
const reg=()=>{try{return cp.execSync('reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\The Inn Is Free" /v UninstallString',{stdio:['ignore','pipe','ignore']}).toString()}catch{return''}};
const desk=cp.execSync('powershell -NoProfile -Command "[Environment]::GetFolderPath(\'Desktop\');[Environment]::GetFolderPath(\'Programs\')"').toString().trim().split(/\r?\n/).map(d=>path.join(d.trim(),'The Inn Is Free.lnk'));
// the page, through Edge's own test door (only the test build opens it)
let ws,id=0,ask={},errs=[];const connect=async()=>{const t=await until(async()=>{try{return(await(await fetch('http://127.0.0.1:9333/json/list')).json()).find(t=>t.type=='page'&&/the-inn/.test(t.url))}catch{return null}},20000);if(!t)return false;ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)ask[m.id]?.(m);else if(m.method=='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method=='Log.entryAdded'&&m.params.entry.level=='error')errs.push(m.params.entry.text+' '+(m.params.entry.url||''))};await cdp('Runtime.enable');await cdp('Log.enable');return true};
const cdp=(method,params={})=>new Promise(r=>{ask[++id]=r;ws.send(JSON.stringify({id,method,params}))}),ev=async e=>{const r=await cdp('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result.exceptionDetails?'ERR '+r.result.exceptionDetails.exception?.description:r.result.result.value};
setTimeout(()=>{log('FAIL took too long');process.exit(1)},420000);
(async()=>{
await win('(New-Object -ComObject Shell.Application).MinimizeAll()');log('node '+process.version+', Windows '+require('os').release());log('screen '+await shot('0'));
 // 1. the real app, as a player gets it
 const dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'zip-')),mine=path.join(dir,'The Inn Is Free.exe');fs.copyFileSync(path.join(here,'real.exe'),mine);
 start(mine);ok('asks at the start',await until(box,15000));await win('[W]::SetForegroundWindow((Box))');await key('n');ok('No: plays without installing',await until(game,15000)&&!fs.existsSync(exe));await wait(6000);ok('closes',await close());
 start(mine);ok('asks to install',await until(box,15000));await shot('1-install');await win('[W]::SetForegroundWindow((Box))');await key('enter');
 ok('the game window opens',await until(game,20000));ok('it is installed',fs.existsSync(exe));ok('icons on the desktop and in the Start menu',desk.every(f=>fs.existsSync(f)));ok('listed in Windows settings',reg().includes('--remove'));
 await wait(9000);log('front: '+await win('[W]::Front()')+'  window '+await rect());await shot('2-title');
 await key('down');await wait(300);await key('z');await wait(5000);await shot('3-opening');
 const r0=await rect();await key('f11');await wait(1500);const r1=await rect();await shot('4-full');const scr=await win('"$([System.Windows.Forms.SystemInformation]::PrimaryMonitorSize.Width),$([System.Windows.Forms.SystemInformation]::PrimaryMonitorSize.Height)"');ok('F11 fills the screen',r1=='0,0,'+scr,r1);await key('f11');await wait(1500);ok('F11 again goes back',await rect()==r0,await rect());
 ok('closes',await close());log('saves after the first time: '+Object.keys(keep()||{}).join());
 // 2. the same app with a test door, put over the installed one
 const news=http.createServer((q,r)=>{const d=fs.readFileSync(path.join(here,'game99.inn'));if(q.url=='/newest.json')r.end(JSON.stringify({build:99,name:'Version 99',news:['a test'],url:'http://127.0.0.1:8123/game.inn',sha256:crypto.createHash('sha256').update(d).digest('hex')}));else if(q.url=='/game.inn')r.end(d);else{r.statusCode=404;r.end()}}).listen(8123,'127.0.0.1');
 const env={INN_TEST_ARGS:'--remote-debugging-port=9333',INN_TEST_HOME:'http://127.0.0.1:8123/'};const t=path.join(dir,'t','The Inn Is Free.exe');fs.mkdirSync(path.dirname(t));fs.copyFileSync(path.join(here,'test.exe'),t);
 start(t,[],env);ok('asks to replace the installed one',await until(box,15000));await shot('5-replace');await win('[W]::SetForegroundWindow((Box))');await key('enter');ok('opens again',await until(game,20000));
 if(!ok('the page is there',await connect()))throw Error('no page');await wait(3000);
 log('Edge '+await ev('navigator.userAgent.match(/Edg.([0-9.]+)/)[1]')+'  page '+await ev('innerWidth+"x"+innerHeight+" @"+devicePixelRatio')+'  canvas '+await ev('(c=>c&&c.width+"x"+c.height)(document.querySelector("canvas"))'));
 ok('title with six buttons',await ev('mode=="title"&&APP.home==1&&stack.length>=2'));ok('version 1 runs',await ev('APP.build')==1);
 ok('the yellow button offers the update',await until(()=>ev('!!(document.querySelector("#up")&&/Version 99/.test(document.querySelector("#up").textContent))'),8000));await wait(500);await shot('6-update');
 // 3. new game with real keys, until walking around
 await win('[W]::SetForegroundWindow((Game))');await key('z');await wait(1500);let n=0;for(;n<150&&await ev('mode+busy+stack.length')!='map00';n++)await key('z',50);ok('new game, walking around',n<150,n+' presses, '+await ev('S&&S.map+" "+S.x+","+S.y'));ok('no update button while playing',await ev('!document.querySelector("#up")||document.querySelector("#up").offsetParent===null'));
 const x0=await ev('S.x+","+S.y');for(const d of['left','right','down','up']){await key(d,450);if(await ev('S.x+","+S.y')!=x0)break}ok('walks with the arrow keys',await ev('S.x+","+S.y')!=x0,x0+' > '+await ev('S.x+","+S.y'));await wait(600);await shot('7-walking');
 for(let i=0;i<40&&await ev('mode+busy+stack.length')!='map00';i++)await key('z',50);
 await key('x');await wait(300);for(let i=0;i<4;i++)await key('down');await key('z');await wait(300);await shot('8-save');await key('z');await wait(900);const f=keep()||{};ok('Save in the menu writes the file',!!f.innFile1&&JSON.parse(f.innFile1).map==await ev('S.map'),Object.keys(f).join());
 const edge=await ev('(()=>{const n=Object.keys(localStorage).join();return n+"|"+("innFile1" in localStorage)+"|"+localStorage.length})()');log('page sees: '+edge);
 // 4. place of the window, and quitting from the title
 await win('[W]::SetWindowPos((Game),[IntPtr]::Zero,60,40,900,640,4)');await wait(600);const place=await rect();log('page is now '+await ev('innerWidth+"x"+innerHeight'));await shot('9-small');
 await ev('stack.length=0;busy=0;stopAll=0;void title()');await wait(1800);for(let i=0;i<5;i++)await key('right');await wait(200);await shot('10-quit');await key('z');ok('Quit closes the game',await until(async()=>!await game()&&count()==0,8000));
 // 5. again: Continue, update, second start
 start(exe,[],env);ok('starts from its place without asking',await until(game,15000)&&!await box());ok('the page is there again',await connect());await wait(4500);ok('same place for the window',await rect()==place,await rect());ok('file 1 is still there',await ev('!!load(1)&&newest()>=0'));
 start(exe,[],env);await wait(2500);ok('a second start shows the same game',count()==1&&!await box(),count());
 const b=JSON.parse(await ev('(()=>{const r=document.querySelector("#up").getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2].map(v=>Math.round(v*devicePixelRatio)))})()'));await win('[W]::SetForegroundWindow((Game))');log('click '+await win(`[W]::Click((Game),${b[0]},${b[1]})`));
 ok('a click on the button brings version 99',await until(async()=>{try{return await ev('typeof APP=="object"&&APP.build')==99}catch{return false}},20000));await wait(2500);ok('the saves are still there after the update',await ev('!!load(1)'));ok('no button any more',await ev('!APP.news'));await shot('11-updated');
 await key('z');await wait(2500);ok('Continue goes on',await ev('mode=="map"&&!!S'),await ev('S&&S.map'));await shot('12-continue');
 ok('no errors in the page',!errs.length,errs.slice(0,4).join(' ; '));ok('closes again',await close());start(exe,[],env);await until(game,15000);await connect();await wait(1500);ok('the update stays after a new start',await ev('APP.build')==99);
 // 6. take it off while it runs
 start(exe,['--remove']);ok('asks before removing',await until(box,10000));await shot('13-remove');await win('[W]::SetForegroundWindow((Box))');await key('enter');await wait(1500);ok('says goodbye',await until(box,20000));await shot('14-removed');await win('[W]::SetForegroundWindow((Box))');await key('enter');await wait(1000);
 ok('the app is gone',!fs.existsSync(path.dirname(exe)));ok('the icons are gone',desk.every(f=>!fs.existsSync(f)));ok('gone from Windows settings',!reg());ok('the saves stay',!!(keep()||{}).innFile1,fs.readdirSync(data).join());ok('no window files left',!fs.existsSync(path.join(L,'The Inn Is Free')));
 log(bad?bad+' FAILED':'everything ok');process.exit(0)})().catch(async e=>{log('FAIL '+(e.stack||e));await shot('error');process.exit(0)});
