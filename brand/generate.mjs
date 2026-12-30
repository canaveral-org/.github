// Draws the Canaveral mark and every picture made from it, as SVG files in out/.
// Lettering is Archivo (SIL Open Font License), converted to outlines.
//
//   npm install fontkit@3.1.1 svgo@4.1.0
//   mkdir -p f out
//   curl -gfsSL 'https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/Archivo%5Bwdth,wght%5D.ttf' -o f/archivo.ttf
//   node generate.mjs
import fs from 'fs';import {optimize} from 'svgo';
import * as fontkit from 'fontkit';
const cache={};
const font=(f,v)=>cache[f+JSON.stringify(v)]??=fontkit.openSync(new URL('./f/'+f+'.ttf',import.meta.url).pathname).getVariation(v);
function text(s,x,y,size,{f='archivo',v={wght:400},fill='currentColor',anchor='start',track=0}={}){
  const F=font(f,v),k=size/F.unitsPerEm,r=F.layout(s);let w=0;
  r.positions.forEach((p,i)=>w+=p.xAdvance*k+(i<r.positions.length-1?track*size:0));
  let cx=x-(anchor==='middle'?w/2:anchor==='end'?w:0),d='';
  r.glyphs.forEach((g,i)=>{const p=r.positions[i];
    d+=g.path.scale(k,-k).translate(cx+p.xOffset*k,y).toSVG().replace(/-?\d*\.?\d+(e-?\d+)?/g,n=>(+(+n).toFixed(2)).toString());
    cx+=p.xAdvance*k+track*size});
  return {svg:`<path fill="${fill}" d="${d}"/>`,w};
}
const O='#ea4b0b';
// The rocket, upright in a box of 128 by 128. The two lines are the machines in its hull.
const rocket=(ink='currentColor',flame=O,hull='none')=>`<g fill="none" stroke="${ink}" stroke-width="6.600" stroke-linecap="round" stroke-linejoin="round"><path fill="${hull}" d="M45 57C33 60 26 69 26 81C26 89 28.500 96 32 102C38 93 45 85 53 79M83 57C95 60 102 69 102 81C102 89 99.500 96 96 102C90 93 83 85 75 79"/><path fill="${hull}" d="M64 1C49 12 43 27 43 42C43 55 47 68 53 79H75C81 68 85 55 85 42C85 27 79 12 64 1Z"/><path d="M57 36H71M57 52H71"/>${flame==='none'?'':`<path stroke="${flame}" d="M64 129C57 122 53 112 53 103A11 11 0 0 1 75 103C75 112 71 122 64 129Z"/>`}</g>`;
// The mark: the same rocket, tilted, filling its box.
const mark=(ink,flame)=>`<g transform="translate(64 64) rotate(45) scale(1.180) translate(-64 -65)">${rocket(ink,flame)}</g>`;

const P={dark:{bg:'#111112',ink:'#ededee',quiet:'#a0a0a2',s1:'#1a1a1b',s2:'#29292b',s3:'#3f3f42',s4:'#66666a',edge:'#343435'},
 light:{bg:'#f3f3f4',ink:'#1b1b1d',quiet:'#5e5e61',s1:'#ebebec',s2:'#dededf',s3:'#c3c3c6',s4:'#96969a',edge:'#d2d2d4'}};
const WM={f:'archivo',v:{wght:650,wdth:112},track:-.02}, B={f:'archivo',v:{wght:450,wdth:100}}, H={f:'archivo',v:{wght:600,wdth:104},track:-.005};
const T=(s,x,y,z,o)=>text(s,x,y,z,o).svg;
const rr=(x,y,w,h,r,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const at=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
const wrap=(w,h,body,label,defs='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
// machines, standing on y=0, centred on x=0
const M={
 rack:p=>[0,1,2,3].map(i=>rr(-29,-24-i*27,58,22,4,p.ink)+dot(-18,-13-i*27,3,p.bg)+rr(4,-15-i*27,16,4,2,p.bg,'opacity=".35"')).join(''),
 tower:p=>rr(-21,-78,42,78,6,p.ink)+dot(0,-62,4,p.bg)+[0,1,2].map(i=>rr(-11,-34+i*9,22,3.500,1.75,p.bg,'opacity=".35"')).join(''),
 mini:p=>rr(-28,-20,56,20,6,p.ink)+dot(17,-10,2.600,p.bg),
 laptop:p=>rr(-31,-46,62,39,5,p.ink)+rr(-25,-40,50,27,2,p.s3)+rr(-40,-6,80,6,3,p.ink),
 stack:p=>rr(-24,-16,48,16,4,p.ink)+dot(-15,-8,2.500,p.bg)+rr(-24,-36,48,16,4,p.ink)+dot(-15,-28,2.500,p.bg),
};
function rings(x,y,p,n,step,r0=70){let s='';for(let i=n;i>0;i--){const r=r0+i*step;s+=`<path fill="none" stroke="${p.edge}" stroke-width="1.500" opacity="${(1.05-i/(n+1)).toFixed(2)}" d="M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}"/>`}return s}
function stars(p,list){return list.map(([x,y,r])=>dot(x,y,r,p.s4)).join('')}
function plume(x,top,bottom,p){const n=Math.floor((bottom-top)/15);let s='';for(let i=0;i<n;i++){const t=i/(n-1),w=26+Math.pow(t,2.6)*Math.min(150,n*13);s+=rr(x-w/2,top+i*15,w,9.500,4.750,t<.12?p.s4:t<.6?p.s3:p.s2)}return s}
function pad(x,y,p){return rr(x-64,y-9,128,9,4,p.ink)+`<path fill="${p.ink}" d="M${x-46} ${y}h92l-10 16h-72z"/>`}
function wires(px,y,xs,p){ // cables under ground, each on its own level
 return xs.map(([x,l])=>{const d=y+34+l*17,s=Math.sign(px-x),e=px-s*(8+(2-l)*12),r=11;
  return `<path fill="none" stroke="${p.s4}" stroke-width="2.500" d="M${x} ${y+4}V${d-r}Q${x} ${d} ${x+s*r} ${d}H${e-s*r}Q${e} ${d} ${e} ${d-r}V${y+16}"/>`+dot(x,y+5,5,p.ink)}).join('')}
function scene(x,g,p,top,ms,{n=5}={}){
 const k=1.4,ry=top;
 return plume(x,ry+137*k,g-14,p)+at(x-64*k,ry,k,rocket(p.ink,O,p.bg))+
 ms.map(([k,mx])=>at(mx,g,1,M[k](p))).join('')+pad(x,g,p)}
function ground(x0,x1,y,h,p){return `<path fill="${p.s1}" d="M${x0} ${y}H${x1}V${h}H${x0}Z"/>`+rr(x0,y-1,x1-x0,2.500,0,p.s3)}
const clip=(w,h,r)=>`<clipPath id="c"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`;

function hero(p,w=1280,h=480,r=20){
 const g=h-112,x=940,ms=[['laptop',686],['stack',776],['mini',1070],['tower',1140],['rack',1208]];
 const S=[[640,60,1.5],[720,130,2],[800,48,1.5],[835,190,1.5],[1040,70,2],[1105,170,1.5],[1190,60,1.5],[1235,150,2],[560,40,1.5],[1010,210,1.2],[470,70,1.2]];
 const body=`<g clip-path="url(#c)">`+rr(0,0,w,h,0,p.bg)+stars(p,S)+rings(x,g,p,6,62)+ground(0,w,g,h,p)+wires(x,g,[[686,2],[776,1],[1070,0],[1140,1],[1208,2]],p)+scene(x,g,p,26,ms)+
 T('Canaveral',56,h/2-4,92,{...WM,fill:p.ink})+
 T('One system from the machines you own.',61,h/2+46,26.500,{...B,fill:p.quiet})+`</g>`;
 return wrap(w,h,body,'Canaveral: one system from the machines you own',clip(w,h,r))}
function social(p,title,sub,art,w=1280,h=640){
 return wrap(w,h,`<g clip-path="url(#c)">`+rr(0,0,w,h,0,p.bg)+art(p,w,h)+T(title,80,h/2-24,title.length>10?82:104,{...WM,fill:p.ink})+sub.map((s,i)=>T(s,86,h/2+38+i*43,32,{...B,fill:p.quiet})).join('')+`</g>`,title,clip(w,h,0))}
const socialArt=(p,w,h)=>{const g=h-130,x=960;return stars(p,[[700,80,2],[800,180,2],[1130,90,2],[1210,240,2],[840,60,1.5],[1060,170,1.5],[600,50,1.5]])+rings(x,g,p,6,76)+ground(0,w,g,h,p)+wires(x,g,[[700,2],[796,1],[1090,0],[1160,1],[1228,2]],p)+scene(x,g,p,70,[['laptop',700],['stack',796],['mini',1090],['tower',1160],['rack',1228]])};
// OS: two slots, one flying, one standing by
const osArt=(x1,x2,g,top,k)=>(p)=>rings(x1,g,p,6,k)+
 plume(x1,top+137*1.4,g-14,p)+at(x1-64*1.4,top,1.4,rocket(p.ink,O,p.bg))+pad(x1,g,p)+
 at(x2-64*1.4,g-9-105.300*1.4,1.4,rocket(p.s4,'none',p.bg))+pad(x2,g,p)+
 T('A',x1,g+58,26,{...H,fill:p.ink,anchor:'middle'})+T('B',x2,g+58,26,{...H,fill:p.quiet,anchor:'middle'});
function osHero(p,w=1280,h=400,r=20){const g=h-84;return wrap(w,h,`<g clip-path="url(#c)">`+rr(0,0,w,h,0,p.bg)+stars(p,[[700,60,2],[790,140,1.5],[985,50,1.5],[1230,70,2],[1010,150,1.5],[600,45,1.5],[1190,180,1.5]])+ground(0,w,g,h,p)+osArt(880,1100,g,22,58)(p)+T('Canaveral OS',56,h/2-26,76,{...WM,fill:p.ink})+T('A small Debian that runs Canaveral',60,h/2+22,26,{...B,fill:p.quiet})+T('and updates itself.',60,h/2+57,26,{...B,fill:p.quiet})+`</g>`,'Canaveral OS: a small Debian that runs Canaveral and updates itself',clip(w,h,r))}
// architecture
function arch(p){const w=1280,h=690;let s='';
 const lab=(a,x,y,z=21,o={})=>T(a,x,y,z,{...B,fill:p.quiet,...o}),hd=(a,x,y,z=26,o={})=>T(a,x,y,z,{...H,fill:p.ink,...o});
 const cl=['Console','CLI','MCP server','Your code'],cw=286,gap=(1280-4-4*cw)/3;
 cl.forEach((c,i)=>{const x=2+i*(cw+gap);s+=rr(x,2,cw,70,14,p.s1)+hd(c,x+cw/2,46,25,{anchor:'middle'});
  s+=`<path stroke="${p.s4}" stroke-width="2.500" d="M${x+cw/2} 72V108"/>`});
 s+=rr(2,108,1276,64,14,p.ink)+hd('One public API',640,149,27,{anchor:'middle',fill:p.bg});
 s+=`<path stroke="${p.s4}" stroke-width="2.500" d="M640 172V212"/>`;
 s+=rr(2,212,1276,476,20,p.s1)+hd('Your installation',34,256,26)+lab('canaverald on every node, joined by an encrypted WireGuard mesh',1246,256,21,{anchor:'end'});
 const n=[['rack','Linux server','x86-64 or arm64, with KVM'],['tower','Linux PC','x86-64 or arm64, with KVM'],['mini','Mac','Apple silicon']];
 const nw=388,ng=(1212-3*nw)/2,ny=288;
 n.forEach(([k,a,b],i)=>{const x=34+i*(nw+ng);s+=rr(x,ny,nw,150,14,p.bg)+at(x+72,ny+(k=='mini'?86:k=='tower'?114:128),1,M[k]({...p}))+hd(a,x+134,ny+72,25)+lab(b,x+134,ny+102,18.500);});n.forEach((_,i)=>{const x=34+i*(nw+ng);if(i<2)s+=`<path stroke="${p.ink}" stroke-width="3" d="M${x+nw} ${ny+75}h${ng}"/>`+dot(x+nw,ny+75,5.500,p.ink)+dot(x+nw+ng,ny+75,5.500,p.ink)});
 const c2=(x,a,b,items)=>{const W=594;s+=rr(x,466,W,190,14,p.bg)+hd(a,x+28,508,25)+lab(b,x+28,538,19.500);let cx=x+28;items.forEach(t=>{const tw=text(t,0,0,20,H).w;s+=rr(cx,570,(tw+36).toFixed(1),50,25,p.s2)+hd(t,cx+18,602,20);cx+=tw+36+12})};
 c2(34,'Permanent','Runs until you remove it',['Containers','Virtual machines','Volumes']);
 c2(652,'On loan','Yours until a deadline, then given back',['Agent sandboxes','Device simulators']);
 return wrap(w,h,s,'How Canaveral fits together')}
const lockup=(ink)=>{const t=text('Canaveral',146,94,84,{...WM,fill:ink});return wrap(Math.ceil(146+t.w+8),128,mark(ink)+t.svg,'Canaveral')};
const out={
 'logo-dark':wrap(128,128,mark(P.dark.ink),'Canaveral'),'logo-light':wrap(128,128,mark(P.light.ink),'Canaveral'),
 'lockup-dark':lockup(P.dark.ink),'lockup-light':lockup(P.light.ink),
 'avatar':wrap(1024,1024,rr(0,0,1024,1024,0,'#111112')+at(512-64*5.200,512-64*5.200,5.200,mark('#ededee')),'Canaveral'),
 'console-icon':wrap(1024,1024,rr(100,100,824,824,186,'#111112')+at(512-64*4.150,512-64*4.150,4.150,mark('#ededee')),'Canaveral Console'),
 'hero-dark':hero(P.dark),'hero-light':hero(P.light),'architecture-dark':arch(P.dark),'architecture-light':arch(P.light),
 'os-hero-dark':osHero(P.dark),'os-hero-light':osHero(P.light),
 'social':social(P.dark,'Canaveral',['One system from the','machines you own.'],socialArt),
 'os-social':social(P.dark,'Canaveral OS',['A small Debian that runs','Canaveral and updates itself.'],(p,w,h)=>stars(p,[[760,80,2],[1010,60,2],[1220,120,2],[1020,250,1.5]])+ground(0,w,h-130,h,p)+osArt(900,1120,h-130,80,70)(p)),
};
for(const [k,v] of Object.entries(out)){const o=optimize(v,{multipass:true,floatPrecision:2,plugins:[{name:'preset-default',params:{overrides:{cleanupIds:false}}}]}).data;fs.writeFileSync('out/'+k+'.svg',o.replace(/<svg /,'<svg ')+'\n');if(!/^</.test(o))throw 0}
