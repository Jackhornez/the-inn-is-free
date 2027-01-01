// Tiny pixel-art raster kit: everything in the game is drawn with this, one whole pixel at a time.
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function hash(x,y=0,s=0){let h=(x*374761393+y*668265263+s*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,s=0){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(X,Y,s)*(1-u)+hash(X+1,Y,s)*u)*(1-v)+(hash(X,Y+1,s)*(1-u)+hash(X+1,Y+1,s)*u)*v}
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
// colour ramps, dark to light
const R={
 skin:['#8a4b45','#c67a5c','#eba87f','#ffd3a8'],pale:['#8a6a78','#c9a0a0','#eccbbd','#fff0e2'],tan:['#6b3a34','#9c5c45','#c98a5e','#e8b47f'],brownskin:['#3d2230','#6b3d3c','#965a48','#bd7f5c'],
 red:['#5c1a33','#96263b','#cf3f3f','#f2715a'],rust:['#54242c','#8c3f2e','#c2662f','#eb9a45'],gold:['#6b4423','#a8752b','#dfae3f','#fbe08a'],
 wood:['#3a2430','#5f3a37','#8a5a43','#b98556'],dwood:['#291c2c','#43293a','#623d43','#855a4c'],green:['#1f3a3b','#2f5d48','#5a8b4c','#9dbb5c'],olive:['#38402f','#5b6238','#888c45','#b9b662'],
 teal:['#173447','#23576a','#3c8a8e','#7cc4b0'],blue:['#232a58','#36488a','#5a78bd','#9cb9e3'],plum:['#2d1b3d','#4f2d5e','#7e4a82','#b67dab'],grey:['#2c2b41','#50506b','#85869c','#bfc1cb'],stone:['#35334a','#565468','#7e7b88','#aaa7a8'],
 white:['#67698c','#a3a7c4','#d8dbe6','#ffffff'],cream:['#8a6a5c','#c4a07c','#ecd3a5','#fff4d2'],black:['#15121f','#221d30','#373149','#565070'],brass:['#4f3522','#8a6029','#cf9d3a','#ffe59a'],pink:['#7a3355','#b6547a','#e48a9f','#ffc4c4'],
 autumn:['#5e2a2e','#a2452c','#d9782f','#f5b450'],autumn2:['#5c3a26','#9c6a2b','#d3a03a','#f3d46a'],autumn3:['#4d2230','#842f37','#b84a3c','#e07f4e'],pine:['#14283a','#1f4450','#36695f','#6a967a'],snow:['#6f7fb0','#a5b6d8','#d5e0f0','#ffffff'],
 salt:['#9a93ab','#c6bcc8','#e6dcdc','#fdf7ee']};
// ramps get in-between shades, so forms are shaded in clean steps instead of dither
const mix=(a,b,k)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const XR=new Map();function fine(r){let x=XR.get(r);if(!x){x=[];for(let i=0;i<r.length-1;i++){x.push(r[i],mix(r[i],r[i+1],.5))}x.push(r[r.length-1]);XR.set(r,x)}return x}
const INK='#1a1424';
class Px{
 constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(null)}
 set(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c}
 get(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:null}
 // f: '#hex' | ramp array | {r:ramp, m:mode, a:bias}. u,v in -1..1 inside the shape
 col(f,x,y,u,v){if(typeof f=='string')return f;let r=f,m='s',a=0;if(!Array.isArray(f)){r=f.r;m=f.m||'s';a=f.a||0}let t;
  if(m=='s')t=.62-.34*u-.42*v-.25*(u*u+v*v);else if(m=='v')t=.55-.4*v;else if(m=='h')t=.7-.3*u-.45*u*u;else if(m=='f')t=.55;else t=m(u,v,x,y);
  t+=a;r=fine(r);return r[clamp(Math.floor(t*r.length),0,r.length-1)]}
 rect(x,y,w,h,f){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,this.col(f,x+i,y+j,w>1?i/(w-1)*2-1:0,h>1?j/(h-1)*2-1:0));return this}
 ell(cx,cy,rx,ry,f,test){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1&&(!test||test(u,v,x,y)))this.set(x,y,this.col(f,x,y,u,v))}return this}
 poly(p,f){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,b]of p){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let c=false;const X=x+.5,Y=y+.5;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>Y)!=(p[j][1]>Y)&&X<(p[j][0]-p[i][0])*(Y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;if(c)this.set(x,y,this.col(f,x,y,(x-x0)/(x1-x0||1)*2-1,(y-y0)/(y1-y0||1)*2-1))}return this}
 line(x0,y0,x1,y1,w,f){const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L*2)||1,r=w/2;const nx=-(y1-y0)/(L||1),ny=(x1-x0)/(L||1);for(let y=Math.floor(Math.min(y0,y1)-r);y<=Math.max(y0,y1)+r;y++)for(let x=Math.floor(Math.min(x0,x1)-r);x<=Math.max(x0,x1)+r;x++){const px=x+.5-x0,py=y+.5-y0,t=clamp((px*(x1-x0)+py*(y1-y0))/(L*L||1),0,1),dx=px-t*(x1-x0),dy=py-t*(y1-y0);if(dx*dx+dy*dy<=r*r+.05)this.set(x,y,this.col(f,x,y,(dx*nx+dy*ny)/(r||1)*(nx+ny<0?-1:1),0))}return this}
 curve(pts,w,f){for(let i=0;i<pts.length-1;i++)this.line(...pts[i],...pts[i+1],w,f);return this}
 arc(cx,cy,rx,ry,a0,a1,w,f){const p=[];for(let i=0;i<=24;i++){const a=a0+(a1-a0)*i/24;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return this.curve(p,w,f)}
 str(x,y,rows,pal){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(pal[r[i]])this.set(x+i,y+j,pal[r[i]])});return this}
 // the outline borrows a little colour from what it surrounds
 outline(c){const o=this.d.slice(),g=(x,y)=>x>=0&&y>=0&&x<this.w&&y<this.h?o[y*this.w+x]:null;for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!o[y*this.w+x]){const n=g(x-1,y)||g(x+1,y)||g(x,y-1)||g(x,y+1);if(n)this.d[y*this.w+x]=c||mix(INK,n,g(x,y+1)?.24:.1)}return this}
 flip(){const o=new Px(this.w,this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)o.d[y*this.w+x]=this.d[y*this.w+this.w-1-x];return o}
 put(s,x,y){for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const c=s.d[j*s.w+i];if(c)this.set(x+i,y+j,c)}return this}
 cv(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d'),im=g.createImageData(this.w,this.h);this.d.forEach((v,i)=>{if(v){const[r,gg,b]=hex(v);im.data.set([r,gg,b,255],i*4)}});g.putImageData(im,0,0);return c}
}
