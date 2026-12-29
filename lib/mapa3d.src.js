/* Mapas 3D da ficha: maquetes low-poly geradas em código (three.js, licença MIT).
   Mundo de 150 × 100 unidades; x para leste, z para sul. Posições de fora chegam como fração (0 a 1).
   Para gerar mapa3d.js: npx esbuild mapa3d.src.js --bundle --minify --format=esm --outfile=mapa3d.js */
import {WebGLRenderer,Scene,PerspectiveCamera,Vector3,Color,HemisphereLight,DirectionalLight,Mesh,InstancedMesh,Group,BufferGeometry,BufferAttribute,PlaneGeometry,ConeGeometry,CylinderGeometry,SphereGeometry,IcosahedronGeometry,BoxGeometry,MeshLambertMaterial,MeshBasicMaterial,Matrix4,Quaternion,Euler,DoubleSide,PCFSoftShadowMap} from 'three';
const W=150,D=100,C=.5,NX=W/C+1,NZ=D/C+1,TAU=Math.PI*2;
let R;const RNG=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hsh=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g),p=hsh(a,b),q=hsh(a+1,b),r=hsh(a,b+1),s=hsh(a+1,b+1);return p+(q-p)*u+(r-p)*v+(p-q-r+s)*u*v};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+9,y*2.1+4)*.28+vn(x*4.3+3,y*4.3+8)*.17;
const _c=new Color(),CC={},col=h=>CC[h]||(CC[h]=(_c.set(h),[_c.r,_c.g,_c.b])),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function smooth(p,closed,n=8){const o=[],L=p.length,g=i=>closed?p[(i+L)%L]:p[cl(i,0,L-1)];for(let i=0;i<(closed?L:L-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let k=0;k<n;k++){const t=k/n,u=t*t,w=u*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*w)))}}if(!closed)o.push(p[L-1]);return o}
function even(p,s,closed){const o=[p[0]];if(closed)p=[...p,p[0]];let r=s;for(let i=1;i<p.length;i++){let[a,b]=[p[i-1],p[i]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),t=r;while(t<=d){o.push([a[0]+(b[0]-a[0])*t/d,a[1]+(b[1]-a[1])*t/d]);t+=s}r=t-d}return o}
const wob=(p,a,f=.35)=>p.map(([x,y])=>[x+(fbm(x*f+7,y*f)-.5)*a,y+(fbm(x*f,y*f+31)-.5)*a]);
const pip=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};

/* juntador de peças coloridas */
const T={};const tpl=(k,f)=>T[k]||(T[k]=(()=>{const g=f().toNonIndexed(),a=g.attributes.position.array;g.dispose();return a})());
class Kit{constructor(){this.p=[];this.c=[];this.m=new Matrix4();this.q=new Quaternion();this.e=new Euler();this.v=new Vector3();this.o=[0,0,0]}
 add(a,x,y,z,sx,sy,sz,c,ry=0,rz=0,rx=0){this.q.setFromEuler(this.e.set(rx,ry,rz));this.m.compose(new Vector3(x+this.o[0],y+this.o[1],z+this.o[2]),this.q,new Vector3(sx,sy,sz));c=typeof c==='string'?col(c):c;for(let i=0;i<a.length;i+=3){this.v.set(a[i],a[i+1],a[i+2]).applyMatrix4(this.m);this.p.push(this.v.x,this.v.y,this.v.z);this.c.push(...c)}return this}
 box(x,y,z,w,h,d,c,ry,rz,rx){return this.add(tpl('box',()=>new BoxGeometry(1,1,1).translate(0,.5,0)),x,y,z,w,h,d,c,ry,rz,rx)}
 cyl(x,y,z,r,h,c,n=8,top=1){return this.add(tpl('cyl'+n+top,()=>new CylinderGeometry(top,1,1,n).translate(0,.5,0)),x,y,z,r,h,r,c)}
 cone(x,y,z,r,h,c,n=8,ry=0){return this.add(tpl('cone'+n,()=>new ConeGeometry(1,1,n).translate(0,.5,0)),x,y,z,r,h,r,c,ry)}
 ball(x,y,z,r,c,sy=1){return this.add(tpl('ball',()=>new IcosahedronGeometry(1,1)),x,y,z,r,r*sy,r,c)}
 dome(x,y,z,r,h,c){return this.add(tpl('dome',()=>new SphereGeometry(1,8,4,0,TAU,0,Math.PI/2)),x,y,z,r,h,r,c)}
 roof(x,y,z,w,h,d,c,ry){return this.add(tpl('roof',()=>{const g=new BufferGeometry(),v=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,1,-.5],[0,1,.5]],f=[0,3,5,0,5,4,1,4,5,1,5,2,3,2,5,0,4,1,0,1,2,0,2,3];g.setAttribute('position',new BufferAttribute(new Float32Array(f.flatMap(i=>v[i])),3));g.toNonIndexed=()=>g;return g}),x,y,z,w,h,d,c,ry)}
 geo(){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(this.p),3));g.setAttribute('color',new BufferAttribute(new Float32Array(this.c),3));g.computeVertexNormals();return g}}
function tower(k,x,z,r,h,rf,rh,wl,o={}){k.cyl(x,0,z,r,h,wl,8,.92);const glow=o.win||'#ffd77a';for(let y=1.1;y<h-.5;y+=1.5){const a=(x*3+z+y)*2.1;for(const q of[a,a+Math.PI])k.box(x+Math.cos(q)*r*.93,y,z+Math.sin(q)*r*.93,.14,.36,.14,glow,-q)}
 if(o.broken){k.box(x-r*.4,h-.1,z,r*.7,rh*.5,r*.7,wl,.4);k.box(x+r*.4,h-.1,z+r*.3,r*.6,rh*.25,r*.6,wl,.9);return}
 k.cyl(x,h,z,r*1.15,.3,wl,8);if(o.cren){for(let i=0;i<6;i++){const a=i/6*TAU;k.box(x+Math.cos(a)*r,h+.3,z+Math.sin(a)*r,.32,.4,.32,wl,-a)}}
 if(rh){if(o.dome){k.dome(x,h+.3,z,r*1.18,rh,rf);k.cone(x,h+.3+rh*.95,z,r*.16,rh*.5,'#e0b155',5)}else k.cone(x,h+.3,z,r*1.35,rh,rf)}
 if(o.flag){const y=h+.3+rh;k.cyl(x,y-.2,z,.06,1.5,'#4a3040',5);k.box(x+.5,y+.75,z,.95,.5,.06,o.flag)}}
function house(k,x,z,w,h,wl,rf,ry){k.box(x,0,z,w,h,w*1.35,wl,ry);k.roof(x,h,z,w*1.25,h*.75,w*1.55,rf,ry)}
function city(k,o){const r=o.r,wl=o.wl,sh=o.sh||1;k.cyl(0,-.6,0,r*1.02,.75,o.gr||'#cdb98c',24);k.o[1]+=.12;
 if(!o.open){const n=20,hh=o.wh||1.2;for(let i=0;i<n;i++){if(i===5)continue;const a=(i+.0)/n*TAU,x=Math.cos(a)*r,z=Math.sin(a)*r,c=o.wall||wl;k.box(x,0,z,.5,hh,r*TAU/n*1.05,c,-a);k.box(x+Math.cos(a)*.15,hh,z+Math.sin(a)*.15,.22,.28,r*TAU/n*.5,c,-a)}
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;tower(k,Math.cos(a)*r,Math.sin(a)*r,.62,hh+.9,o.rf[0],o.wt==='cren'?0:1.2,o.wall||wl,{cren:o.wt==='cren',dome:o.wt==='dome',win:o.win})}
  k.box(-.95,0,r,.7,hh+1,.9,o.wall||wl);k.box(.95,0,r,.7,hh+1,.9,o.wall||wl);k.box(0,hh,r,2.4,.8,.9,o.wall||wl);k.box(0,0,r-.1,1.2,hh,.3,'#3a2430')}
 const P=[];for(let i=0,t=0;i<o.n&&t<900;t++){const a=rr(0,TAU),q=Math.sqrt(rr(.02,1))*(r-1.2),x=Math.cos(a)*q,z=Math.sin(a)*q;if(Math.abs(x)<.8&&z>0||P.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.05)||(o.t||[]).some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.75))continue;i++;P.push([x,z]);house(k,x,z,rr(.62,.85),rr(.55,.85),wl,pick(o.rf),Math.atan2(x,z)+rr(-.2,.2)+(R()<.4?1.57:0))}
 (o.t||[]).forEach(q=>tower(k,q[0]*sh,q[1]*sh,q[2],q[3],q[5]||o.rf[0],q[4],q[6]||wl,{win:o.win,...q[7]}));o.ex&&o.ex(k)}
function gearK(k,x,y,z,r,c){k.add(tpl('gear',()=>new CylinderGeometry(1,1,1,12)),x,y,z,r,.35,r,c,0,0,Math.PI/2);for(let i=0;i<8;i++){const a=i/8*TAU;k.box(x+Math.cos(a)*r,y+Math.sin(a)*r-r*.15,z,r*.32,r*.32,.34,c,0,a)}k.add(tpl('gear'),x,y,z+.12,r*.45,.3,r*.45,'#4a3040',0,0,Math.PI/2)}
function shipK(k,sail,flag){k.box(0,-.15,0,2.5,.6,.95,'#8a5236');k.cone(1.25,.15,0,.48,1,'#8a5236',4);k.box(-1.15,.35,0,.6,.5,.95,'#a5673f');k.cyl(.35,.3,0,.07,2.9,'#5a3b2e',5);k.cyl(-.65,.3,0,.07,2.2,'#5a3b2e',5);k.box(.35,1,0,.1,1.7,1.5,sail,0,.12);k.box(-.65,.95,0,.1,1.2,1.15,sail,0,.12);k.box(.62,3,0,.55,.28,.05,flag)}

/* ---- geografia: coordenadas dos mapas originais, em pixels ---- */
const PN=['#3f9a5e','#4fa65c','#2f8257'],AU=['#7dbb4c','#96c353','#5fae58'],DP=['#2f7a62','#3a8a66','#276456'];
const DATA={
edrath:{k:150/1264,seed:11,sea:'#2f8fb8',bed:['#5fc8c6','#2f86a8','#20587f'],sand:'#ecd9a2',road:'#f3e2b4',river:'#4fb8dc',g:['#66a35c','#77b161','#8cbf69','#a2ca72'],
 lands:[[[225,-60],[212,40],[165,95],[120,150],[60,190],[-60,215],[-60,560],[60,575],[95,610],[150,622],[215,650],[262,680],[300,712],[330,752],[395,752],[470,742],[530,765],[590,752],[622,768],[650,800],[660,860],[700,920],[1340,920],[1340,-60]],[[440,778],[478,768],[505,782],[470,796]],[[60,95],[92,82],[105,108],[70,122]]],
 bio:[[745,175,270,165,['#98a6ba','#adb8ca','#ccd4e1','#e9eef5']],[1040,190,210,180,['#93806e','#a8947c','#bba688','#c9b795']],[470,650,240,110,['#94bb5e','#adc967','#c0d36f','#d6dc80']],[840,800,190,90,['#8f8d74','#a09f7f','#b1ae8b','#bfbc95']],[1160,560,230,190,['#a5aa5e','#b9b86c','#cac47b','#d8d08b']],[150,420,170,150,['#4a9068','#5a9f6f','#6bae72','#7ebb79']]],
 peaks:[[735,145,205,85,8.5,26,5],[735,240,205,66,5,26,3.6],[1050,175,185,115,6,30,4.2,1],[1200,330,105,70,3.8,10,3.6,1],[400,95,115,50,3.4,13,3.4,1],[205,215,65,28,2.6,7,3,1],[830,790,125,48,4,13,3.6,1],[105,585,42,16,2,5,2.6,1]],
 riv:[[.95,[[560,95],[545,150],[556,190],[540,255],[514,290],[526,330],[508,372],[488,400],[492,432],[540,470],[600,484],[668,472],[705,474],[742,488],[728,528],[752,562],[792,585],[800,640],[762,690],[728,728],[700,775],[672,815],[650,850],[640,880]]],[.75,[[262,268],[285,305],[330,345],[400,372],[450,372],[492,396]]],[.5,[[392,455],[418,480],[412,505],[380,520]]],[.6,[[1300,470],[1180,478],[1110,500],[1052,520],[1030,560],[1050,610],[1010,680],[900,690],[800,662]]]],
 rp:[[[-20,540],[115,530],[200,505],[295,477],[400,450],[480,440],[520,468],[600,498],[690,484],[790,484],[884,524],[968,495],[1060,490],[1290,520]],[[335,290],[375,285],[400,330],[465,362],[522,392],[560,415]],[[650,410],[720,378],[800,330],[880,290],[950,292]]],
 rs:[[[620,385],[640,345],[656,300],[690,262],[722,250]],[[600,498],[515,520],[488,548],[465,600]],[[455,660],[500,672],[530,700],[592,730]],[[335,290],[280,282],[187,298],[120,330]],[[187,298],[230,360],[290,420]],[[968,495],[935,560],[920,620],[960,640],[1080,640],[1180,700]],[[430,650],[340,670],[296,690]]],
 fro:[[[552,40],[520,150],[470,260],[380,330],[250,315],[120,240],[60,200]],[[850,60],[850,220],[800,300],[840,380],[1000,370],[1290,330]],[[60,560],[210,520],[360,520],[430,470],[470,380]],[[1290,560],[1080,560],[900,540],[790,580]]],
 fields:[[330,592],[390,600],[345,632],[392,695],[430,712],[475,700],[600,600],[655,626],[590,680],[545,660],[380,662]],
 forests:[[130,430,110,75],[250,340,95,32],[215,505,80,22],[430,470,75,26],[620,555,130,62],[815,540,70,30],[850,590,80,28],[500,290,34,60],[690,345,110,20],[960,360,90,30],[1010,430,60,24],[640,740,40,20],[720,630,45,60],[1130,420,80,30],[1000,585,80,22],[1120,730,110,55],[430,205,60,30],[250,150,60,40],[420,395,60,22],[970,730,50,30]],
 towns:[[187,296],[115,530],[592,730],[968,495]],stray:420,ships:[[245,790],[120,690],[40,40],[545,825]],clouds:[[640,48],[850,80],[1010,55],[1200,120],[180,60]],
 sites:[[335,250,5.4,k=>city(k,{r:5,wl:'#f3e7d2',rf:['#3f6fb0','#4f82c4','#c4694c'],n:26,t:[[0,-1,1.3,5.6,3,,,{flag:'#3465b8'}],[-1.9,-.4,.85,3.8,2.2],[1.9,-.4,.85,3.8,2.2],[0,-2.9,.8,4.2,2.2]],ex:k=>k.box(0,0,.4,3,2.3,2,'#f3e7d2').roof(0,2.3,.4,2.4,1.3,3.4,'#3f6fb0',1.57)})],
  [300,425,5.4,k=>city(k,{r:5,wl:'#e6efe9',rf:['#4aa294','#5fb8a5','#7cc7a8'],n:20,t:[[0,-.6,1,8.6,4.4,,,{flag:'#4c9c5c'}],[-1.7,.2,.75,6,3.6],[1.7,.2,.75,6.4,3.6],[-2.8,-1.7,.6,4.2,2.8],[2.8,-1.7,.6,4.4,2.8],[0,-2.9,.7,5.6,3.4],[0,1.6,.6,3.6,2.4]]})],
  [604,420,7,k=>city(k,{r:6.6,wl:'#eadfc8',rf:['#4a6796','#5b79a8','#8b5a7a','#a86a4c'],n:58,wh:1.5,t:[[0,-1.4,1.6,7,4,,,{flag:'#e4506a'}],[-2.3,-.7,1,5,3],[2.3,-.7,1,5.4,3,,,{flag:'#d9b46a'}],[0,-3.7,.95,5,3],[-4.3,-1.4,.85,3.5,2.3],[4.3,-1.4,.85,3.5,2.3],[-3.6,2.4,.75,2.9,2],[3.6,2.4,.75,2.9,2]],ex:k=>k.box(0,0,.4,4,2.8,2.6,'#eadfc8').roof(0,2.8,.4,3.1,1.7,4.4,'#4a6796',1.57)})],
  [885,462,5.8,k=>city(k,{r:5.5,wl:'#dcc0a0',rf:['#a5483c','#bd5c42','#8a4a58'],n:32,t:[[-2.3,-.8,1,4.6,1.6,'#c98d3e',,{dome:1}],[2.3,-.8,1,4.2,1.6,'#c98d3e',,{dome:1}],[3.6,1.4,.55,4.4,0,,'#8a6a68',{cren:1}],[-3.6,1.4,.55,4,0,,'#8a6a68',{cren:1}]],ex:k=>{k.box(0,0,-.8,2.8,3.6,2.4,'#e3c9a8').roof(0,3.6,-.8,3.1,2,2.7,'#a5483c');gearK(k,0,2.4,.55,1.15,'#e0b155');gearK(k,1.9,1.1,2.1,.7,'#c9c4cf')}})],
  [950,255,5.8,k=>city(k,{r:5.4,wl:'#d9b47c',wall:'#b08a68',rf:['#6d4a78','#7d5688','#9a6a3c'],n:20,wh:1.8,wt:'cren',t:[[0,-1,1.7,7,1.8,,,{flag:'#7d4a9c',cren:1}],[-2.3,-1.6,1.2,4,0,,'#cda36a',{cren:1}],[2.3,-1.6,1.2,4,0,,'#cda36a',{cren:1}],[-2.3,1,1.1,3.4,0,,'#cda36a',{cren:1}],[2.3,1,1.1,3.4,0,,'#cda36a',{cren:1}]],ex:k=>k.box(0,0,-.5,4.6,2.8,3.2,'#cda36a')})],
  [725,232,5,k=>city(k,{r:4.6,open:1,gr:'#dfe6f0',wl:'#aab4c8',rf:['#7f8aa6'],n:0,win:'#59d3e0',t:[[0,-1,1.3,7,2.6],[-1.9,-.4,.9,4.6,1.6,,,{broken:1}],[2,-.2,.9,5.2,1.6,,,{broken:1}],[-3.2,1.2,.75,2.6,1.4,,,{broken:1}],[3.3,1.4,.75,2.2,1.4,,,{broken:1}],[.4,-3.2,.8,3,1.4,,,{broken:1}],[-.9,2.8,.6,1.1,1,,,{broken:1}]],ex:k=>{for(let i=0;i<16;i++){const a=rr(0,TAU),q=rr(2.4,4.3);k.box(Math.cos(a)*q,0,Math.sin(a)*q,rr(.3,.7),rr(.2,.6),rr(.3,.7),'#98a3ba',a)}}})],
  [455,630,5.8,k=>city(k,{r:5.4,gr:'#d3c98a',wl:'#f2e2bf',wall:'#cdb793',rf:['#c4783c','#d08f45','#a85c3a'],n:38,wh:.8,t:[[0,-.6,1.1,4,2,,,{flag:'#e9b93e'}],[-2.4,1,.7,2.3,1.4],[2.4,1,.7,2.3,1.4]]})],
  [292,688,1.4,k=>{for(let i=0;i<4;i++)k.cyl(0,i*.9,0,.72-i*.09,.9,i%2?'#c94f4f':'#f5ecdc',8,.88);k.cyl(0,3.6,0,.5,.6,'#ffe08a',8);k.cone(0,4.2,0,.62,.7,'#c94f4f')}]],
 mills:[[592,628],[375,618]]},
nhaldrath:{k:150/1536,seed:23,sea:'#24688f',bed:['#4aa9b4','#286a8c','#183f63'],sand:'#d9c39a',road:'#dcc8a0',river:'#4aa6cc',g:['#437a63','#4f886a','#5e966f','#71a675'],
 lands:[[[-60,-60],[-60,800],[110,790],[230,805],[330,830],[390,872],[480,905],[600,925],[700,915],[850,885],[1005,862],[1034,832],[975,808],[985,772],[940,735],[858,705],[842,678],[856,645],[800,622],[742,588],[760,545],[738,500],[680,482],[664,455],[760,432],[850,425],[912,402],[932,368],[962,332],[1035,320],[1092,292],[1190,262],[1244,215],[1205,175],[1150,120],[1050,82],[960,60],[900,20],[860,-60]]],
 isl:[[1195,430,92,56],[1150,680,138,82],[1115,345,42,20],[1195,318,30,15],[1315,305,54,22],[1270,258,34,15],[1262,522,56,22],[1335,572,36,16],[1442,535,46,21],[780,545,22,11],[822,606,42,20],[1120,848,66,28],[1213,796,28,13],[828,930,68,20],[1002,930,38,14],[1235,925,68,28],[1420,262,24,11]],
 bio:[[655,165,170,130,['#565c7c','#666e8a','#7a819c','#8f96ae']],[930,170,300,150,['#66827b','#7f9994','#9db0ae','#bcc9c9']],[545,770,385,165,['#5e4249','#6f4f52','#80605c','#937268']],[452,680,150,85,['#3a2834','#46303a','#533a42','#61474b']],[1190,560,420,330,['#65a071','#7ab077','#92c07f','#acce8c']],[300,380,330,170,['#34695d','#3f7563','#4c836a','#5d9371']]],
 peaks:[[920,120,200,68,8,19,4.8],[900,262,230,34,3.6,14,3.2],[655,165,120,85,4.6,15,3.2,2],[1130,200,80,42,4,9,3.4],[350,130,230,55,3.2,13,3.4,2],[300,580,110,22,2.6,7,3,3],[600,800,280,70,2.4,20,3,3],[150,720,110,55,2.6,8,3.2,3]],
 vol:[452,680,13,13],
 riv:[[.75,[[560,262],[640,285],[690,300],[715,335],[780,350],[850,352],[935,372],[980,380]]],[.75,[[640,285],[600,320],[540,392],[600,420],[640,450],[630,495],[690,535],[770,545],[800,550]]],[.55,[[90,400],[150,410],[230,405],[330,418],[430,420],[540,392]]],[.55,[[60,560],[150,600],[210,585],[290,560],[380,545],[470,540]]]],
 lava:[[[452,680],[430,715],[395,745],[350,790]],[[452,680],[490,710],[540,735],[620,765],[700,795]],[[452,680],[455,730],[500,790],[560,835]]],
 rp:[[[-20,470],[120,450],[240,425],[405,425],[520,430],[580,520],[640,600],[720,660],[790,720],[850,775]],[[405,425],[500,330],[560,250],[660,255],[760,262],[900,255],[1000,272],[1130,262]]],
 rs:[[[850,800],[760,840],[640,868],[500,862],[380,830]],[[120,450],[130,560],[120,660],[60,720]]],
 fro:[[[-20,560],[120,520],[300,520],[480,575],[640,590],[745,585]],[[-20,240],[200,250],[400,235],[520,300],[560,262]],[[770,20],[760,140],[790,260],[830,350]]],
 fields:[],forests:[[290,290,270,115],[240,470,230,72],[560,470,150,90],[660,390,190,50],[640,625,150,30],[560,885,170,34],[930,830,75,24],[1130,425,40,40],[1040,660,35,40],[1180,745,110,20],[1235,925,60,24],[828,930,56,16],[1120,848,56,22],[1000,300,140,18]],dead:[560,770,330,120],
 towns:[],stray:260,ships:[[1045,408],[1440,340],[700,965],[903,592],[1040,560],[1010,800],[1465,810],[1325,815],[1430,680],[330,950]],clouds:[[745,75],[1090,75],[170,215],[830,40],[1380,120]],mist:[[600,130],[690,110],[640,190],[720,190],[590,215]],
 sites:[[660,225,5,k=>city(k,{r:4.6,gr:'#5b647d',wl:'#77719a',rf:['#3b3358','#4a3f6e'],n:14,win:'#c9b0ff',t:[[0,-.8,1.1,7,4,,,{flag:'#bba7dd'}],[-1.8,0,.8,5,3.2],[1.8,0,.8,5.4,3.2],[0,-2.7,.75,4.6,3]]})],
  [655,118,3.6,k=>city(k,{r:3.2,open:1,gr:'#5b647d',wl:'#6a6488',rf:['#3b3358'],n:0,win:'#c9b0ff',t:[[0,0,.9,6,3.2],[-1.5,.5,.65,4,2.6],[1.5,.5,.65,4.4,2.6],[0,-1.7,.6,3.6,2.4]]})],
  [905,205,5,k=>city(k,{r:4.6,gr:'#9aa3b4',wl:'#a9adbf',wall:'#8a8fa6',rf:['#4d5478','#5d6488'],n:12,wh:1.8,wt:'cren',t:[[0,-.8,1.6,6.6,1.8,,,{flag:'#e6e9f2',cren:1}],[-2,-1.2,1,3.6,0,,,{cren:1}],[2,-1.2,1,3.6,0,,,{cren:1}]],ex:k=>k.box(0,0,-.4,4,2.6,2.8,'#a9adbf')})],
  [405,350,6.4,k=>city(k,{r:6,gr:'#a9c2ac',wl:'#eef3f1',rf:['#b9d0cf','#cfdedd','#9fc3b8'],n:22,t:[[0,-.6,1.1,11,6,,,{flag:'#5c9c6c'}],[-1.8,.1,.85,8,5],[1.8,.1,.85,8.6,5],[0,-2.8,.85,8,5],[-3.3,-1.6,.7,5.6,4],[3.3,-1.6,.7,5.8,4],[-3.4,1.7,.65,4.4,3.4],[3.4,1.7,.65,4.4,3.4],[0,2,.7,5,3.6]]})],
  [850,770,5,k=>city(k,{r:4.6,gr:'#5a4048',wl:'#7a6272',wall:'#5d4656',rf:['#a02f3c','#7e2636','#c0432f'],n:22,wh:1.5,win:'#ff9a4a',t:[[0,-.7,1.25,6.4,3.6,,,{flag:'#e4506a'}],[-1.9,.2,.9,4.4,2.8],[1.9,.2,.9,4.4,2.8],[0,-2.8,.8,4,2.6]]})],
  [1195,430,6,k=>city(k,{r:5.3,wl:'#f1e6cf',rf:['#3f86b8','#4f9ac8','#d58a4a','#c4694c'],n:40,t:[[0,-.8,1.25,6,3.2,,,{flag:'#3a86c8'}],[-2,-.4,.9,4.4,2.6],[2,-.4,.9,4.6,2.6],[0,-3,.8,4,2.4],[-3,2,.65,2.8,1.9],[3,2,.65,2.8,1.9]]})],
  [1150,672,8,k=>city(k,{r:7,wl:'#e9ecf2',rf:['#3fa6a8','#58bdb8','#5b8fc0'],n:62,wt:'dome',t:[[0,-1.2,1.8,7.6,2.8,,,{dome:1,flag:'#2f7fb8'}],[-2.7,-.6,1.1,5.4,1.9,,,{dome:1}],[2.7,-.6,1.1,5.8,1.9,,,{dome:1}],[0,-4,1.1,5,1.8,'#e0b155',,{dome:1}],[-4.5,-1.6,.95,3.8,1.6,'#e0b155',,{dome:1}],[4.5,-1.6,.95,3.8,1.6,'#e0b155',,{dome:1}],[-3.9,2.6,.85,3.2,1.4,,,{dome:1}],[3.9,2.6,.85,3.2,1.4,,,{dome:1}]],ex:k=>k.box(0,0,.7,4.4,2.6,2.6,'#e9ecf2').dome(0,2.6,.7,1.9,1.5,'#3fa6a8')})],
  ...[[1115,343],[1195,317],[1310,303],[1262,520],[1442,533],[1120,846]].map(([x,y])=>[x,y,1.5,k=>{tower(k,0,-.3,.6,2.4,'#4a7fae',1.5,'#e7ddc8',{flag:'#4a90c8'});house(k,-1.2,.6,.7,.7,'#efe0c0','#4a7fae',.3);house(k,1.1,.7,.7,.7,'#efe0c0','#c4694c',-.4)}])],
 mills:[]}};

function build(id){const M=DATA[id],K=M.k,V=p=>p.map(([x,y])=>[x*K,y*K]);R=RNG(M.seed);
 const lands=M.lands.map(p=>V(p));(M.isl||[]).forEach(([x,y,a,b])=>{const o=[];for(let i=0;i<10;i++){const t=i/10*TAU,s=rr(.86,1.12);o.push([(x+Math.cos(t)*a*s)*K,(y+Math.sin(t)*b*s)*K])}lands.push(o)});
 const coast=lands.map(p=>wob(even(smooth(p,1,8),.35,1),2.2));
 /* distâncias carimbadas na grade */
 const N=NX*NZ,F=()=>new Float32Array(N).fill(99),stamp=(g,p,r)=>{const q=Math.ceil(r/C);for(const[x,z]of p){const a=Math.round(x/C),b=Math.round(z/C);for(let j=Math.max(0,b-q);j<=Math.min(NZ-1,b+q);j++)for(let i=Math.max(0,a-q);i<=Math.min(NX-1,a+q);i++){const d=Math.hypot(i*C-x,j*C-z),n=j*NX+i;if(d<g[n])g[n]=d}}};
 const dC=F(),dR=F(),dP=F(),dS=F();coast.forEach(p=>stamp(dC,p,9));const land=new Uint8Array(N);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)land[j*NX+i]=coast.some(p=>pip(p,i*C,j*C))?1:0;
 const rivers=M.riv.map(([w,p])=>[w,wob(even(smooth(V(p),0,8),.4),.9,.5)]),rp=M.rp.map(p=>wob(even(smooth(V(p),0,8),.4),.6,.4)),rs=M.rs.map(p=>wob(even(smooth(V(p),0,8),.4),.6,.4)),lava=(M.lava||[]).map(p=>wob(even(smooth(V(p),0,8),.4),.8,.5));
 rivers.forEach(([w,p])=>stamp(dR,p,5));[...rp,...rs].forEach(p=>stamp(dP,p,5));
 for(const[x,z,r]of M.sites){const X=x*K,Z=z*K,q=Math.ceil((r+5)/C),a=Math.round(X/C),b=Math.round(Z/C);for(let j=Math.max(0,b-q);j<=Math.min(NZ-1,b+q);j++)for(let i=Math.max(0,a-q);i<=Math.min(NX-1,a+q);i++){const n=j*NX+i;dS[n]=Math.min(dS[n],Math.max(0,Math.hypot(i*C-X,j*C-Z)-r))}}
 /* picos */
 const pk=[];for(const[cx,cz,rx,rz,h,n,rad,t]of M.peaks)for(let i=0,k=0;k<n&&i<n*50;i++){const a=rr(0,TAU),q=Math.sqrt(R()),x=(cx+Math.cos(a)*rx*q)*K,z=(cz+Math.sin(a)*rz*q)*K,H0=h*(1-q*.5)*rr(.7,1.15);if(pk.some(p=>Math.hypot(p[0]-x,p[1]-z)<rad*.62))continue;const g=Math.round(cl(z,0,D)/C)*NX+Math.round(cl(x,0,W)/C);if(dR[g]<2.2||dP[g]<2||dS[g]<1.6||(!land[g]))continue;k++;pk.push([x,z,H0,rad*rr(.85,1.2),t||0,rr(0,9)])}
 const mt=new Float32Array(N),mk=new Uint8Array(N);
 for(const[x,z,h,r,t,s]of pk){const q=Math.ceil(r*1.3/C),a=Math.round(x/C),b=Math.round(z/C);for(let j=Math.max(0,b-q);j<=Math.min(NZ-1,b+q);j++)for(let i=Math.max(0,a-q);i<=Math.min(NX-1,a+q);i++){const dx=i*C-x,dz=j*C-z,d=Math.hypot(dx,dz),an=Math.atan2(dz,dx),e=r*(1+.2*Math.sin(an*5+s)+.12*Math.sin(an*9+s*2)),v=h*Math.max(0,1-d/e)**1.15*(1+.25*(vn(i*.55+s,j*.55)-.5)),n=j*NX+i;if(v>mt[n]){mt[n]=v;mk[n]=t+1}}}
 const H=new Float32Array(N),vo=M.vol&&[M.vol[0]*K,M.vol[1]*K,M.vol[2],M.vol[3]];
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const n=j*NX+i,x=i*C,z=j*C;let h;if(!land[n]){h=-Math.min(3.4,.03+dC[n]*.7)}
  else{const free=Math.min(ss(.8,3.6,dR[n]),ss(.6,3,dP[n]),ss(.2,3,dS[n])),sh=ss(0,3.5,dC[n]);h=Math.min(1.1,.03+dC[n]*.85)+(fbm(x/9,z/9)-.35)*1.8*sh*free+mt[n]*Math.min(1,free*1.1)*ss(0,2.5,dC[n]);
   if(vo){const d=Math.hypot(x-vo[0],z-vo[1])/vo[2];if(d<1){const an=Math.atan2(z-vo[1],x-vo[0]),v=vo[3]*(1-d)**1.35*(1+.09*Math.sin(an*7)*d*3);h=Math.max(h,1+Math.min(v,vo[3]*.76)-(d<.12?1.1:0))}}
   if(dR[n]<1.5)h=Math.min(h,.35+ss(.7,1.5,dR[n])*.75)}
  H[n]=h}
 const hAt=(x,z)=>{x=cl(x,0,W-.001)/C;z=cl(z,0,D-.001)/C;const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,n=j*NX+i,a=H[n],b=H[n+1],c=H[n+NX],d=H[n+NX+1];return f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g)};
 const at=(g,x,z)=>g[cl(Math.round(z/C),0,NZ-1)*NX+cl(Math.round(x/C),0,NX-1)];
 /* cores do chão, por face */
 const g0=M.g.map(col),bio=M.bio.map(b=>[b[0]*K,b[1]*K,b[2]*K,b[3]*K,b[4].map(col)]),RK=[['#8f8ab0','#756f9c'],['#a08c78','#86736c'],['#6d678c','#575178'],['#775a5e','#60464f']].map(a=>a.map(col)),SN=col('#ffffff'),sand=col(M.sand),bed=M.bed.map(col);
 const P=new Float32Array((NX-1)*(NZ-1)*18),Q=new Float32Array(P.length);let o=0;
 const face=(a,b,c)=>{const v=[a,b,c].map(n=>[n%NX*C,H[n],Math.floor(n/NX)*C]),x=(v[0][0]+v[1][0]+v[2][0])/3,z=(v[0][2]+v[1][2]+v[2][2])/3,y=(v[0][1]+v[1][1]+v[2][1])/3,sl=Math.max(v[0][1],v[1][1],v[2][1])-Math.min(v[0][1],v[1][1],v[2][1]);let k;
  if(y<.02)k=y>-1?mix(bed[0],bed[1],cl(-y)):mix(bed[1],bed[2],cl((-y-1)/2));
  else if(dC[a]<1.05&&land[a]&&dR[a]>1.2)k=sand;
  else{let pal=g0,best=0,i=0;for(const b of bio){i+=37;const d=1-Math.hypot((x-b[0])/b[2],(z-b[1])/b[3])+(fbm(x/7.5+i,z/6+i)-.5)*1;if(d>best){best=d;pal=b[4]}}k=pal[cl(Math.floor(fbm(x/6,z/4.5)*pal.length*1.02),0,pal.length-1)];
   const m=mt[a];if(m>.5&&dS[a]>.4){const r=RK[(mk[a]||1)-1],s=mk[a]===1&&id==='edrath'?3.4:4.6;k=mix(k,hsh(a,b)<.5?r[0]:r[1],ss(.4,1.5,m)*.95);if(mk[a]<=2&&m>s-1+hsh(a,3)*1.1&&(mk[a]===1||m>5))k=SN}
   if(vo){const d=Math.hypot(x-vo[0],z-vo[1])/vo[2];if(d<.8)k=mix(col('#4a2f40'),col('#6d4852'),hsh(a,b)*.7+d*.3);if(d<.125)k=col('#ffb347')}
   if(sl>1.1&&m<.5&&!vo)k=mix(k,RK[0][0],.4)}
  const j=.94+hsh(a*3,c)*.1;for(const w of v){P.set(w,o);Q[o]=k[0]*j;Q[o+1]=k[1]*j;Q[o+2]=k[2]*j;o+=3}};
 for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const n=j*NX+i;face(n,n+NX,n+1);face(n+1,n+NX,n+NX+1)}
 const G=new Group(),mat=new MeshLambertMaterial({vertexColors:true,flatShading:true}),add=(g,m=mat,s=1)=>{const x=new Mesh(g,m);x.castShadow=x.receiveShadow=!!s;G.add(x);return x};
 const tg=new BufferGeometry();tg.setAttribute('position',new BufferAttribute(P,3));tg.setAttribute('color',new BufferAttribute(Q,3));add(tg);
 /* laterais da maquete */
 const S={p:[],c:[]},LV=[-99,-4.4,-6.2,-8],LC=['#a9785c','#8a5f54','#69475a'];const side=(x0,z0,x1,z1,h0,h1,fl)=>{for(let l=0;l<3;l++){const a0=l?LV[l]:h0,a1=l?LV[l]:h1,b=LV[l+1],q=[[x0,a0,z0],[x1,a1,z1],[x0,b,z0],[x1,b,z1]];const f=fl?[0,1,2,1,3,2]:[0,2,1,1,2,3];for(const i of f){S.p.push(...q[i]);S.c.push(...col(LC[l]))}}};
 for(let i=0;i<NX-1;i++){side(i*C,D,(i+1)*C,D,H[(NZ-1)*NX+i],H[(NZ-1)*NX+i+1]);side(i*C,0,(i+1)*C,0,H[i],H[i+1],1)}
 for(let j=0;j<NZ-1;j++){side(0,j*C,0,(j+1)*C,H[j*NX],H[(j+1)*NX]);side(W,j*C,W,(j+1)*C,H[j*NX+NX-1],H[(j+1)*NX+NX-1],1)}
 const mk2=(p,c)=>{const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(p),3));if(c)g.setAttribute('color',new BufferAttribute(new Float32Array(c),3));g.computeVertexNormals();return g};
 add(mk2(S.p,S.c),new MeshLambertMaterial({vertexColors:true,side:DoubleSide}),0);
 /* água: bloco translúcido com ondas */
 const wm=new MeshLambertMaterial({color:M.sea,transparent:true,opacity:.72,flatShading:true}),wg=new PlaneGeometry(W,D,60,40).rotateX(-Math.PI/2).translate(W/2,0,D/2),water=add(wg,wm,0);water.receiveShadow=true;
 const wp=[],ws=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0)/C;for(let i=0;i<L;i++){const a=[x0+(x1-x0)*i/L,z0+(z1-z0)*i/L],b=[x0+(x1-x0)*(i+1)/L,z0+(z1-z0)*(i+1)/L],h0=Math.min(0,hAt(...a)),h1=Math.min(0,hAt(...b));if(h0<0||h1<0)wp.push(a[0],0,a[1],a[0],h0,a[1],b[0],0,b[1],b[0],0,b[1],a[0],h0,a[1],b[0],h1,b[1])}};ws(0,D+.02,W,D+.02);ws(W+.02,D,W+.02,0);ws(W,-.02,0,-.02);ws(-.02,0,-.02,D);add(mk2(wp),new MeshLambertMaterial({color:M.sea,transparent:true,opacity:.8,side:DoubleSide}),0);
 /* faixas: rios, rotas, fronteiras, lava */
 const strip=(p,w,yf,dash)=>{const v=[];let s=0;for(let i=0;i<p.length-1;i++){s+=.4;if(dash&&s%(dash[0]+dash[1])>dash[0])continue;const a=p[i],b=p[i+1],z=p[i+2]||[b[0]*2-a[0],b[1]*2-a[1]];if([a,b].some(q=>q[0]<0||q[0]>W||q[1]<0||q[1]>D))continue;const nn=(u,t)=>{const l=Math.hypot(t[0]-u[0],t[1]-u[1])||1;return[-(t[1]-u[1])/l*w,(t[0]-u[0])/l*w]},n0=nn(p[i-1]||a,b),n1=nn(a,z),q=[[a[0]-n0[0],a[1]-n0[1]],[a[0]+n0[0],a[1]+n0[1]],[b[0]-n1[0],b[1]-n1[1]],[b[0]+n1[0],b[1]+n1[1]]].map(([x,z])=>[x,yf(x,z),z]);if(q.some(t=>isNaN(t[1])))continue;for(const k of[0,1,2,1,3,2])v.push(...q[k])}return mk2(v)};
 const sm=(c,o={})=>new MeshLambertMaterial({color:c,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});
 rivers.forEach(([w,p])=>add(strip(p,w,(x,z)=>{const d=at(dC,x,z);return at(land,x,z)?Math.min(.62,.06+d*.4):d>.8?NaN:.04}),sm(M.river),0).receiveShadow=true);
 const L={rp:new Group(),rs:new Group(),fro:new Group(),flo:new Group()};Object.values(L).forEach(g=>G.add(g));
 const top=(x,z)=>Math.max(hAt(x,z),hAt(x+.3,z),hAt(x-.3,z),hAt(x,z+.3),hAt(x,z-.3),at(dR,x,z)<1.6?1.05:.2);
 rp.forEach(p=>{const m=add(strip(p,.42,(x,z)=>top(x,z)+.09),sm(M.road),0);m.receiveShadow=true;L.rp.add(m)});
 rs.forEach(p=>{const m=add(strip(p,.27,(x,z)=>top(x,z)+.09,[1.1,.75]),sm(M.road),0);m.receiveShadow=true;L.rs.add(m)});
 M.fro.forEach(p=>L.fro.add(add(strip(even(smooth(V(p),0,8),.4),.2,(x,z)=>top(x,z)+.2,[1.5,1]),sm('#7b2f86',{emissive:'#4a1454'}),0)));
 const lm=new MeshBasicMaterial({color:'#ff7a30',side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),lm2=lm.clone();lm2.color.set('#ffd45a');lava.forEach(p=>{const a=p.slice(4);add(strip(a,.55,(x,z)=>top(x,z)+.1),lm,0);add(strip(a,.2,(x,z)=>top(x,z)+.16),lm2,0)});
 /* construções */
 const kit=new Kit();M.sites.forEach(([x,z,r,f])=>{R=RNG(Math.round(x*7+z));kit.o=[x*K,Math.max(.4,at(H,x*K,z*K)),z*K];f(kit)});
 M.towns.forEach(([x,z])=>{R=RNG(x+z);const X=x*K,Z=z*K;for(const[a,b]of[[-1.3,-1],[1.3,-1],[-1.5,.9],[1.4,1.1],[0,-1.9],[0,2]]){kit.o=[0,hAt(X+a,Z+b)-.1,0];house(kit,X+a,Z+b,.75,.75,'#efe0c0',pick(['#b5533f','#a8643c','#c4783c']),rr(0,3))}});
 M.fields.forEach(([x,z],i)=>{const X=x*K,Z=z*K,y=hAt(X,Z),c=['#e9c55e','#d9a94a','#b9c75f','#efd57e'][i%4],ry=(i%5-2)*.25;kit.o=[X,y-.5,Z];kit.box(0,0,0,4.2,.75,2.6,c,ry);for(let j=-4;j<=4;j++)kit.box(Math.cos(ry)*j*.46,.75,-Math.sin(ry)*j*.46,.14,.14,2.5,'#c08f3c',ry)});
 kit.o=[0,0,0];const spin=[];M.mills.forEach(([x,z],i)=>{const X=x*K,Z=z*K,y=hAt(X,Z)-.1,s=i?.8:1.1;kit.cyl(X,y,Z,.95*s,2.6*s,'#efe0bd',8,.7);kit.cone(X,y+2.6*s,Z,.9*s,.9*s,'#b5533f');const k=new Kit();for(let j=0;j<4;j++){const a=j*Math.PI/2;k.box(Math.cos(a)*1.1,Math.sin(a)*1.1-.2,0,2.1,.4,.08,'#fbf3dc',0,a)}const m=add(k.geo());m.scale.setScalar(s);m.position.set(X,y+2.5*s,Z+.95*s);spin.push(m)});
 add(kit.geo());
 /* árvores */
 R=RNG(M.seed+5);const tr=[[],[],[]],ok=(x,z)=>x>.8&&z>.8&&x<W-.8&&z<D-.8&&at(land,x,z)&&at(dC,x,z)>1.2&&at(dR,x,z)>1.5&&at(dP,x,z)>.9&&at(dS,x,z)>.7&&at(mt,x,z)<1.6&&!(vo&&Math.hypot(x-vo[0],z-vo[1])<vo[2]*.95);
 const inB=(b,x,z)=>Math.hypot((x-b[0]*K)/(b[2]*K),(z-b[1]*K)/(b[3]*K));
 M.forests.forEach((f,i)=>{const sp=1.3;for(let z=(f[1]-f[3])*K;z<(f[1]+f[3])*K;z+=sp)for(let x=(f[0]-f[2])*K;x<(f[0]+f[2])*K;x+=sp){const X=x+rr(-.5,.5),Z=z+rr(-.5,.5);if(inB(f,X,Z)+(vn(X/2.2,Z/1.8)-.5)*.75>.88||!ok(X,Z))continue;const dk=id==='nhaldrath',pine=R()<(dk?.75:f[0]<330?.85:.5);tr[pine?0:1].push([X,Z,rr(.8,1.25),pick(dk?DP:pine?PN:AU)])}});
 for(let i=0;i<M.stray*3;i++){const x=rr(0,W),z=rr(0,D);if(!ok(x,z)||M.fields.some(f=>Math.hypot(f[0]*K-x,f[1]*K-z)<2.6))continue;if(M.dead&&inB(M.dead,x,z)<1){if(R()<.5)tr[2].push([x,z,rr(.8,1.2),'#4a3540']);continue}if(R()<.33)tr[R()<.5?0:1].push([x,z,rr(.75,1.1),pick(id==='edrath'?[...PN,...AU]:DP)])}
 const tk=[new Kit().cyl(0,0,0,.13,.5,'#8a6a5a',5).cone(0,.35,0,.66,1.05,'#ffffff',6).cone(0,.95,0,.47,.95,'#ffffff',6,.5),new Kit().cyl(0,0,0,.14,.8,'#8a6a5a',5).add(tpl('ic',()=>new IcosahedronGeometry(1,0)),0,1.2,0,.66,.62,.66,'#ffffff').add(tpl('ic'),.32,.95,.2,.4,.38,.4,'#ffffff'),new Kit().cyl(0,0,0,.1,1.5,'#ffffff',5,.4).box(.2,.8,0,.08,.7,.08,'#ffffff',0,-.8).box(-.18,.95,0,.07,.6,.07,'#ffffff',0,.8)];
 const m4=new Matrix4(),q4=new Quaternion(),up=new Vector3(0,1,0);tr.forEach((a,i)=>{if(!a.length)return;const m=new InstancedMesh(tk[i].geo(),mat,a.length);a.forEach(([x,z,s,c],j)=>{m4.compose(new Vector3(x,hAt(x,z)-.05,z),q4.setFromAxisAngle(up,x*9%6),new Vector3(s,s*(.9+hsh(j,i)*.3),s));m.setMatrixAt(j,m4);m.setColorAt(j,_c.set(c))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;L.flo.add(m)});
 /* móveis: barcos, nuvens, fumaça, névoa */
 const ships=M.ships.map(([x,z],i)=>{const k=new Kit();shipK(k,i%3?'#fff4da':'#e9d6ee',['#e4506a','#4a90c8','#d9b46a'][i%3]);const m=add(k.geo());m.position.set(x*K,.1,z*K);m.userData={x:x*K,z:z*K,a:i*1.7};return m});
 const puff=(n,s,c,op)=>{const k=new Kit();R=RNG(n*7+3);for(let i=0;i<n;i++)k.ball((i-(n-1)/2)*s*.8,rr(-.1,.3)*s,rr(-.3,.3)*s,s*rr(.55,.95),c,.62);return add(k.geo(),new MeshLambertMaterial({vertexColors:true,transparent:true,opacity:op,flatShading:true,depthWrite:op>.7}),0)};
 const clouds=M.clouds.map(([x,z],i)=>{const m=puff(4+i%2,1.7,'#ffffff',.86);m.position.set(x*K,13.5+i%3,z*K);m.userData={x:x*K,a:i*2};return m});
 const mist=(M.mist||[]).map(([x,z],i)=>{const m=puff(4,2.3,'#cbb9ee',.3);m.position.set(x*K,3+i%2,z*K);m.userData={x:x*K,a:i*1.9};return m});
 const smoke=[],src=id==='edrath'?[[885+31,476,5,.45,'#d8d2dc'],[885-31,476,4.6,.45,'#d8d2dc']]:[[M.vol[0],M.vol[1],10.5,1.5,'#8f8198']];src.forEach(([x,z,y,s,c],j)=>{for(let i=0;i<5;i++){const m=add(new IcosahedronGeometry(1,1),new MeshLambertMaterial({color:c,transparent:true,opacity:.8,flatShading:true}),0);m.userData={x:x*K,z:z*K,y,s,o:i/5+j*.1};smoke.push(m)}});
 const wv=wg.attributes.position;
 const tick=t=>{for(let i=0;i<wv.count;i++){const x=wv.getX(i),z=wv.getZ(i),e=x<.1||z<.1||x>W-.1||z>D-.1;wv.setY(i,e?0:Math.sin(x*.55+t*.9)*.055+Math.cos(z*.7+t*.7+x*.2)*.055)}wv.needsUpdate=true;
  spin.forEach(m=>m.rotation.z=t*.8);ships.forEach(m=>{const u=m.userData,a=u.a+t*.05;m.position.set(u.x+Math.cos(a)*.9,.08+Math.sin(t*1.3+u.a)*.07,u.z+Math.sin(a)*.6);m.rotation.set(Math.sin(t+u.a)*.05,u.a,Math.sin(t*.8+u.a)*.05)});
  clouds.forEach(m=>m.position.x=m.userData.x+Math.sin(t*.05+m.userData.a)*5);mist.forEach(m=>m.position.x=m.userData.x+Math.sin(t*.15+m.userData.a)*1.6);
  smoke.forEach(m=>{const u=m.userData,f=(t*.12+u.o)%1;m.position.set(u.x+f*f*u.s*3.4,u.y+f*u.s*5,u.z);m.scale.setScalar(u.s*(.45+f));m.material.opacity=.8*(1-f)*Math.min(1,f*6)});
  lm.color.setHSL(.045+Math.sin(t*1.4)*.012,1,.58)};
 return{G,L,hAt,tick,dispose(){G.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==mat)m.material.dispose();if(m.isInstancedMesh)m.dispose()});mat.dispose()}}}

export function criar(canvas,aoPintar){
 const re=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});re.shadowMap.enabled=true;re.shadowMap.type=PCFSoftShadowMap;re.shadowMap.autoUpdate=false;
 const sc=new Scene(),cam=new PerspectiveCamera(32,1,1,900);sc.add(new HemisphereLight('#dfe9ff','#8a6a78',1.75));const sun=new DirectionalLight('#ffe9c8',2.5);sun.position.set(W/2-66,82,D/2+46);sun.target.position.set(W/2,0,D/2);sun.castShadow=true;const c=sun.shadow.camera;c.left=-92;c.right=92;c.top=80;c.bottom=-80;c.near=10;c.far=230;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.12;sun.shadow.bias=-.0006;sc.add(sun,sun.target);
 let cw=0,ch=0,w=null,cur='',raf=0,on=false,hot=0,last=0,fly=null,auto=false;const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const v={x:W/2,z:D/2,d:200,a:0,p:.85},vec=new Vector3(),lay={rp:1,rs:1,fro:1,flo:1};
 /* distância em que a maquete inteira cabe, para o ângulo atual */
 const fit=(a=v.a)=>{const t=Math.tan(16*Math.PI/180),c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),bw=W*c+D*s,bd=W*s+D*c,as=cw/ch||1;return Math.max(bw*.5/(t*as),bd*.42/t)*1.02+bd*.32};
 const lim=()=>{v.d=cl(v.d,14,fit()*1.25);v.p=cl(v.p,.12,1.36);v.x=cl(v.x,0,W);v.z=cl(v.z,0,D)};
 const place=()=>{lim();const y=w?Math.max(0,w.hAt(v.x,v.z))*cl(1.6-v.d/60):0,s=Math.sin(v.p)*v.d;cam.position.set(v.x+Math.sin(v.a)*s,y+Math.cos(v.p)*v.d,v.z+Math.cos(v.a)*s);if(w){const g=w.hAt(cam.position.x,cam.position.z)+1.5;if(cam.position.y<g)cam.position.y=g}cam.lookAt(v.x,y,v.z);cam.updateMatrixWorld()};
 const paint=()=>{place();re.render(sc,cam);aoPintar()};
 const loop=t=>{raf=on?requestAnimationFrame(loop):0;if(!on||!w)return;const busy=t<hot||fly||auto;if(t-last<(busy?0:red?1e9:48))return;const dt=Math.min(60,t-last);last=t;
  if(fly){const p=cl((t-fly.t)/650),e=1-(1-p)**3;for(const k in fly.b)v[k]=k==='d'?fly.a.d*(fly.b.d/fly.a.d)**e:fly.a[k]+(fly.b[k]-fly.a[k])*e;if(p>=1)fly=null}else if(auto)v.a+=dt*.00016;
  if(!red)w.tick(t/1000);paint()};
 const wake=(ms=250)=>{hot=Math.max(hot,performance.now()+ms);if(red&&on&&w)last=0};
 const go=b=>{if(b.a!=null){const k=Math.round((v.a-b.a)/TAU);b.a+=k*TAU}if(red){Object.assign(v,b);wake();return}fly={t:performance.now(),a:{...v},b};wake(700)};
 const api={
  mapa(id){if(id===cur)return;if(w){sc.remove(w.G);w.dispose()}w=build(id);cur=id;sc.add(w.G);w.tick(0);for(const k in lay)w.L[k].visible=!!lay[k];re.shadowMap.needsUpdate=true;fly=null;api.inicio();wake()},
  tamanho(a,b){if(!a||!b)return;const r=v.d/fit();cw=a;ch=b;re.setPixelRatio(Math.min(2,devicePixelRatio||1));re.setSize(a,b,false);cam.aspect=a/b;cam.updateProjectionMatrix();v.d=fit()*r;if(w)paint()},
  ligar(x){on=x;if(on&&!raf)raf=requestAnimationFrame(loop)},
  girar(dx,dy){fly=null;v.a-=dx*.0062;v.p-=dy*.005;wake()},rodar(r){fly=null;v.a+=r;wake()},
  mover(dx,dy){fly=null;const k=2*v.d*Math.tan(16*Math.PI/180)/ch,c=Math.cos(v.a),s=Math.sin(v.a),f=dy*k/Math.max(.35,Math.cos(v.p));v.x-=dx*k*c+f*s;v.z-=-dx*k*s+f*c;wake()},
  zoom(f,px,py){fly=null;const p=px!=null&&api.ponto(px,py),o=v.d;v.d/=f;lim();const k=1-v.d/o;if(p){v.x+=(p[0]*W-v.x)*k;v.z+=(p[1]*D-v.z)*k}wake()},
  voar(fx,fy,d){go({x:fx*W,z:fy*D,d:Math.min(v.d,d),p:Math.min(v.p,1.02)})},inteiro(){go({x:W/2,z:D/2,d:fit(Math.round(v.a/TAU)*TAU),a:0,p:.8})},norte(){go({a:0})},
  inicio(){v.a=-.32;v.p=.86;v.x=W/2;v.z=D/2+(cw<ch*1.2?0:3);v.d=fit()*(cw<ch*1.2?.62:.88);if(cw)place()},
  auto(x){if(x!=null)auto=x&&!red;return auto},angulo:()=>v.a,perto:()=>v.d,
  camada(k,x){lay[k]=x;if(w&&w.L[k]){w.L[k].visible=!!x;if(k==='flo')re.shadowMap.needsUpdate=true;wake()}},
  tela(fx,fy,alt=0){const x=fx*W,z=fy*D;vec.set(x,Math.max(0,w?w.hAt(x,z):0)+alt,z).project(cam);return{x:(vec.x+1)/2*cw,y:(1-vec.y)/2*ch,ok:vec.z<1}},
  ponto(px,py){if(!w)return null;vec.set(px/cw*2-1,1-py/ch*2,.5).unproject(cam).sub(cam.position).normalize();const o=cam.position;let s=0,pr=0;for(let i=0;i<4000&&s<900;i++){const x=o.x+vec.x*s,y=o.y+vec.y*s,z=o.z+vec.z*s;if(y<-1)return null;const inn=x>=0&&x<=W&&z>=0&&z<=D,g=inn?Math.max(0,w.hAt(x,z)):-9;if(y<=g){let a=pr,b=s;for(let j=0;j<9;j++){const m=(a+b)/2;o.y+vec.y*m<=Math.max(0,w.hAt(o.x+vec.x*m,o.z+vec.z*m))?b=m:a=m}return[cl((o.x+vec.x*b)/W),cl((o.z+vec.z*b)/D)]}pr=s;s+=y>17?Math.max(.4,(y-17)/Math.max(.05,-vec.y)):.35;if(y>17&&vec.y>=0)return null}return null},
  pintar:()=>w&&paint(),v};
 return api}
