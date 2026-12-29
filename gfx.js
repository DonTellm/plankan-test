// Alla ritade bilder målas i vanligt minne. När webbläsaren målar dem på grafikkortet kan kopieringen gå fel, så att väggar och kläder får varandras bilder
{ const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return t === '2d' ? g.call(this, t, Object.assign({ willReadFrequently: true }, o)) : g.call(this, t, o); }; }
// Ljus, material och efterbehandling
const GFX = (() => {
  // Svängarna: spelet räknar på raka stationer, men när bilden ritas böjs rummet i sidled runt kameran. Då följer perrong, spår, tåg och folk samma båge
  // Varje rad: stationens mitt, krökning (1/m, + är åt höger söderut), rak del i mitten, var bågen är full, var den börjar släppa och var den är slut
  // Slussen och Gamla stan är mätta på kartan (OpenStreetMap), Rådmansgatan är uppmätt ur ett foto (ungefär)
  const SVANG = [[420, 1 / 330, 0, 0, 70, 92], [1200, -1 / 280, 0, 0, 64, 80], [1700, -1 / 370, 52, 72, 130, 165], [2300, 1 / 420, 0, 0, 74, 102]];
  const trap = (a, A, w) => { if (a <= A) return [a * a / 2, a]; const v = Math.min(a - A, w), S = A + v - v * v / (2 * w), f = A * A / 2 + A * v + v * v / 2 - v * v * v / (6 * w); return [f + S * Math.max(0, a - A - w), S]; };
  const bF = (s, x) => { const t = x - s[0], a = Math.abs(t), p = trap(a, s[4], s[5] - s[4]), q = s[3] ? trap(a, s[2], s[3] - s[2]) : [0, 0]; return [s[1] * (p[0] - q[0]), Math.sign(t) * s[1] * (p[1] - q[1])]; };
  // Under gröna och röda perrongen på T-Centralen är gångarna raka, så där släpper böjningen
  const boj = (x, cx, cy) => { const n = cx < 800 ? 0 : cx < 1450 ? 1 : cx < 2000 ? 2 : 3, s = SVANG[n]; if (Math.abs(cx - s[0]) > 420) return 0; let k = 1; if (n === 1) { k = Math.min(1, Math.max(0, (cy + 8.6) / 2.6)); k *= k * (3 - 2 * k); } if (!k) return 0; const a = bF(s, x), b = bF(s, cx); return (a[0] - b[0] - b[1] * (x - cx)) * k; };
  const FL = v => { const q = String(v); return /[.e]/.test(q) ? q : q + '.'; }, V4 = s => `vec4(${s.slice(2).map(FL).join(',')})`, BOJ = `
vec2 bojT(float a,float A,float w){ if(a<=A) return vec2(a*a*.5,a); float v=min(a-A,w),S=A+v-v*v/(2.*w); return vec2(A*A*.5+A*v+v*v*.5-v*v*v/(6.*w)+S*max(0.,a-A-w),S); }
vec2 bojF(vec2 s,vec4 r,float x){ float t=x-s.x,a=abs(t); vec2 p=bojT(a,r.z,r.w-r.z); if(r.y>0.) p-=bojT(a,r.x,r.y-r.x); return vec2(p.x,p.y*sign(t))*s.y; }
vec2 boj(float x,vec2 c){ vec2 s; vec4 r; float cx=c.x,k=1.; if(cx<800.){ s=vec2(${SVANG[0].slice(0, 2).map(FL)}); r=${V4(SVANG[0])}; } else if(cx<1450.){ s=vec2(${SVANG[1].slice(0, 2).map(FL)}); r=${V4(SVANG[1])}; k=smoothstep(-8.6,-6.,c.y); } else if(cx<2000.){ s=vec2(${SVANG[2].slice(0, 2).map(FL)}); r=${V4(SVANG[2])}; } else { s=vec2(${SVANG[3].slice(0, 2).map(FL)}); r=${V4(SVANG[3])}; }
  if(abs(cx-s.x)>420.||k<=0.) return vec2(0.); vec2 a=bojF(s,r,x),b=bojF(s,r,cx); return vec2(a.x-b.x-b.y*(x-cx),a.y-b.y)*k; }
`;
  { const S = THREE.ShaderChunk, a = 'mvPosition = modelViewMatrix * mvPosition;'; if (!S.project_vertex.includes(a)) throw Error('böj'); S.common += BOJ;
    // lampornas skuggkamera har mycket vid vinkel (liten projektion) och ska se det raka rummet
    S.project_vertex = S.project_vertex.replace(a, 'float bojX=(modelMatrix*mvPosition).x; ' + a + ' if(projectionMatrix[1][1]>.5) mvPosition.xyz+=viewMatrix[2].xyz*boj(bojX,-vec2(dot(viewMatrix[0].xyz,viewMatrix[3].xyz),dot(viewMatrix[1].xyz,viewMatrix[3].xyz))).x;'); }
  // Det som hamnar utanför bild sorteras bort efter var det ritas, inte var det räknas
  let bojC = null; { const F = THREE.Frustum.prototype, f0 = F.intersectsSphere, q = new THREE.Sphere(); F.intersectsSphere = function (s) { if (bojC === null) return f0.call(this, s); const x = s.center.x, r = s.radius, bx = bojC.x, by = bojC.y, m = boj(x, bx, by); if (r > 1e4) return true; q.center.copy(s.center); q.center.z += m; q.radius = r + Math.max(Math.abs(boj(x + r, bx, by) - m), Math.abs(boj(x - r, bx, by) - m)); return f0.call(this, q); }; }
  const T = THREE, mats = [], SK = { value: 0 }, PR = { value: 1 }, SC = { value: new T.Vector3(0, -99, 0) }; // SK: 1 medan skuggkartorna ritas, då hoppas all ljusräkning över
  // Ljuset räknas ut per bildpunkt från var lamporna faktiskt sitter
  const LIGHT = `
varying vec3 vWP; uniform float uPr;
// Varje station har sitt eget ljus: färgton, hur mycket lamporna syns mot mörkret mellan dem, styrka och hur blankt golvet är
float PF=0., HF=0.; // HF: andelen spärrhall
// Spärrhallarna: klart, svalt ljus över spärrarna och varmt halvmörker en bit därifrån
float karna(float x){ float o=x<210.?0.:x<610.?420.:x<1000.?800.:x<1450.?1200.:x<2020.?1700.:2300., g=x>1450.&&x<2020.?x-1789.:abs(x-o)-92.; return exp(-g*g*(x>1000.&&x<1450.?.018:.036)); }
float lampor(vec2 q){ float a=.5+.5*cos(q.x*1.5708)*cos(q.y*1.1); return a*a*a; }
vec3 hallton(vec3 p, vec3 n, float dag){ float c=karna(p.x), l=lampor(p.xz), tak=max(-n.y,0.), golv=max(n.y,0.);
  float rm=p.x>210.&&p.x<610.?1.:.4, far=smoothstep(5.,17.,abs(p.x>1450.&&p.x<2020.?p.x-1789.:abs(p.x-(p.x<210.?0.:p.x<610.?420.:p.x<1000.?800.:p.x<1450.?1200.:2300.))-92.)); float e=mix(p.x>1000.&&p.x<1450.?.165:.14,.075,rm)+.015*golv+.015*abs(n.z)+(.03+.04*golv)*l+c*(mix(.46,.38,rm)+.2*golv+.12*abs(n.x)); e*=1.-tak*(mix(.7,.78,rm)-.1*l); e*=1.-far*mix(.08,.15,rm);
  return e*mix(mix(vec3(1.06,.98,.86),vec3(1.13,.97,.72),rm),vec3(.97,1.,1.01),c*.85)+dag*vec3(1.,.98,.95); }
// Vid scenerna hänger varma lampor: en ljuspöl över artisten och publiken, och lugnare ljus runt om. uSc: Sattis plats i hallen
uniform vec3 uSc;
vec3 scenljus(vec3 c, vec3 p, vec3 n){
  float bx=p.x<210.?3.:p.x<610.?421.25:p.x<1000.?801.25:p.x<1450.?1201.25:p.x<2020.?1655.5:9999., ly=p.x<210.?5.4:3.35; vec3 a; float k;
  if(abs(p.y-uSc.y-1.8)<2.6&&abs(p.x-uSc.x)<16.){ a=vec3(clamp(p.x,uSc.x-4.5,uSc.x),uSc.y+3.2,clamp(p.z,uSc.z-1.8,uSc.z+1.8)); k=1.-smoothstep(6.,15.,length(p.xz-uSc.xz-vec2(-2.,0.))); vec3 b=vec3(clamp(p.x,uSc.x+2.6,uSc.x+5.2),uSc.y+3.1,clamp(p.z,12.4,15.2))-p; float bk=1.-smoothstep(2.5,8.5,length(p.xz-vec2(uSc.x+4.2,14.6))); if(bk>0.){ k*=1.-bk; float b2=dot(b,b); c+=bk*max(dot(n,b)/sqrt(b2+.01)*.75+.25,0.)/(b2*.13+.8)*(1.-.75*max(-n.y,0.))*vec3(1.05,.84,.6)*1.25; } }
  else if(abs(p.z)<7.4&&p.y>-1.3){ a=vec3(clamp(p.x,bx-4.5,bx+4.5),ly,-1.6); k=1.-smoothstep(8.,17.,abs(p.x-bx)); } else return c;
  if(k<=0.) return c; vec3 q=a-p; float d2=dot(q,q), w=max(dot(n,q)/sqrt(d2+.01)*.8+.2,0.)/(d2*(ly>5.?.075:.15)+.8)*(1.-.75*max(-n.y,0.)), r=.82+.18*cos((p.x-bx-1.5)*2.0944);
  return c*mix(vec3(1.),vec3(.71,.69,.67),k)+k*w*r*vec3(1.02,.87,.68)*1.2; }
vec3 pT=vec3(1.); vec4 pK=vec4(1.,1.,1.,0.);
void profil(float x, bool dj, vec4 z, float up){
  if(dj){ float w=z.x+z.z+z.w+.001; pT=(z.x*vec3(1.03,.98,.92)+z.z*vec3(.93,.98,1.07)+z.w*vec3(.965,1.,1.03))/w; pK=vec4(z.x*vec3(1.65,.86,.4)+z.z*vec3(1.45,1.12,.28)+z.w*vec3(1.6,.68,.25),0.)/w; }
  else if(x<210.){ pT=vec3(1.01,.99,.95); pK=vec4(1.65,.84,.6,0.); }
  else if(x<610.){ pT=vec3(1.02,.985,.93); pK=vec4(1.7,.83,.6,0.); }
  else if(x<1000.){ pT=mix(vec3(.95,1.005,1.035),vec3(1.05,.995,.91),smoothstep(.6,.9,up)); pK=vec4(1.55,.86,.75,0.); }
  else if(x<1450.){ pT=vec3(1.,.992,.95); pK=vec4(1.6,1.,.45,0.); }
  else if(x<2020.){ pT=vec3(.955,1.,1.05); pK=vec4(1.35,1.4,.7,1.); }
  else { pT=vec3(1.02,.985,.95); pK=vec4(1.6,.9,.5,0.); } }
vec3 stamning(vec3 c, vec3 n, float px){ float L=max(dot(c,vec3(.3,.59,.11)),.001), m=.5, q=m*pow(L/m,pK.x)*pK.y; q=max(q,L*.6); q*=(1.-pK.w)*(.13*cos(px*.2618)-.08)+1.; q*=1.-max(-n.y,0.)*(.42-.3*smoothstep(.45,.95,L))*(1.-.6*pK.w); float tk=.8+.7*pK.w; q=q>tk?tk+(q-tk)/(1.+(q-tk)*1.1):q; vec3 t=mix(pT,vec3(1.1,1.,.86),pK.w*smoothstep(.75,1.5,L)); return mix(c,c/L*q*t,PF*uPr); }
// nivåerna under T-Centralen, utan grenar: golvhöjd, lamphöjd, lampavstånd, ljusstyrka och andelen röd, gång, blå, pendel
vec4 dZ, dN; vec3 dL; float dC; // dL: läget tvärs över rummet och hur rummet är vridet, dC: andelen trappschakt och smala gångar
float inom(float a, float v, float b){ return step(a,v)*step(v,b); }
void djupzon(vec3 p){
  float x=p.x, y=p.y, z=p.z, zt=abs(z), zl=z-122., az=abs(zl), djup=step(103.,z);
  float g=inom(1188.55,x,1197.45)*inom(12.4,z,113.02)*step(-10.95,y);
  float legR=inom(-10.95,y,-6.6)*step(zt,1.72)*inom(1173.,x,1213.), legU=step(72.6,abs(x-1200.))*step(zt,4.35)*step(-6.55,y);
  float legB=step(mix(-11.2,-10.78,step(az,8.3)*step(1157.,x)),y)+step(x,1154.6)*step(az,2.)*step(-17.,y)+inom(1233.8,x,1239.35)*inom(-21.8,y,-18.95)*step(z,123.6)+step(x,1181.3)*step(az,2.07)*step(y,-16.98)*max(step(-23.2,y),step(x,1174.6))+step(-23.2,y)*step(y,-18.95)*step(abs(x-1236.6),9.5)*step(az,1.65);
  dC=clamp((1.-djup)*(1.-g)*max(max(step(9.2,z),inom(-10.95,y,mix(-7.85,-5.7,step(8.15,z)))*inom(1182.7,x,1203.3)*step(1.4,z)),max(legR,legU))+djup*(1.-g)*legB,0.,1.);
  float rest=(1.-g)*(1.-dC), b=djup*rest*step(-18.95,y), q=djup*rest*(1.-step(-18.95,y)), r=(1.-djup)*rest; dN=vec4(r,g,b,q);
  dL=vec3(mix(mix(z,zl,djup),x-1193.,g), g, mix(x,z,g));
  float kr=smoothstep(1126.,1128.,x)*(1.-smoothstep(1272.,1274.,x)), ku=smoothstep(1153.2,1155.2,x)*(1.-smoothstep(1298.7,1300.7,x)), kp=smoothstep(1173.2,1175.2,x)*(1.-smoothstep(1313.7,1315.7,x));
  dZ=vec4(dot(dN,vec4(-6.5,-10.7,-16.9,-28.)),dot(dN,vec4(-2.45,-7.8,-13.95,-23.6)),dot(dN,vec4(2.95,1.6,2.9,2.75)),dot(dN,vec4(kr,1.,ku,kp))); }
vec3 djupljus(vec3 p, vec3 n0, out float lvl){
  float lz=dL.x, zt=abs(lz), y=p.y-dZ.x, k=dZ.w; vec3 n=vec3(mix(n0.x,n0.z,dL.y),n0.y,mix(n0.z,n0.x,dL.y)); vec2 A=vec2(-dZ.z-lz,dZ.y-p.y), B=vec2(dZ.z-lz,dZ.y-p.y); float da=length(A), db=length(B);
  float e=max(dot(n.zy,A)/da*.84+.16,0.)/(da+.35)+max(dot(n.zy,B)/db*.84+.16,0.)/(db+.35), E=e*dot(dN,vec4(2.2,1.45,1.75,2.35))+dot(dN,vec4(.09,.13,.1,.24))+.05*n.y;
  E*=mix(mix(.25,.72,uPr),1.,smoothstep(-1.25,.02,y)); vec3 tl=vec3(mod(p.x+7.,14.)-7.,y-2.27,zt-7.45); E=mix(.05+.5/(dot(tl,tl)*.55+.9),E,k);
  float zl=zt-6.2, da2=length(vec2(2.36-y,zl))+.02, t=max((n.y*(2.36-y)-n.z*sign(lz)*zl)/da2*.74+.26,0.)/(da2*.7+.42)*1.02+.15+.1*max(-n.y,0.), vagn=(1.-dN.w)*(1.-dN.y)*(1.-dC)*step(abs(zl),1.445)*step(-.05,y)*step(y,2.45);
  E=mix(E,mix(max(E*.5,t),max(E,t),.35),vagn); lvl=mix(max(mix(.12,.95,k),.75*vagn),.8,dC); PF=(1.-vagn)*(1.-dC)*(1.-dN.y)*k;
  vec3 ton=mix(vec3(1.,.95,.86),vec3(.98,.99,1.),dN.w), rum=(E*ton+k*ton*mix(.17,.3,dN.w)*max(-n.y,0.)*smoothstep(-.4,.2,y))*(1.-(1.-abs(n.y))*.3*exp(-max(y,0.)*2.6)*step(-.05,y))*(1.-uPr*dN.w*.23*smoothstep(.1,.6,-n0.y));
  float puls=.5+.5*cos(p.z*1.7453)*step(9.2,p.z), smal=.4+.26*max(n.y,0.)+.06*abs(n0.x)+.13*max(-n.y,0.)+.07*puls;
  return mix(rum,smal*vec3(1.,.965,.9),dC); }
float djupglans(vec3 p, vec3 rr, float ra){ float t0=(dZ.y-p.y)/max(rr.y,.02), t=clamp(t0,0.,60.), w=.1+t*ra*ra*1.15, rl=mix(rr.z,rr.x,dL.y), rs=mix(rr.x,rr.z,dL.y), a=(abs(dL.x+rl*t)-dZ.z)/w; return (1.-dC)*exp(-a*a)*.13/w*(1.+.6*cos((dL.z+rs*t)*2.2)*exp(-w*1.2))*dZ.w*step(.02,rr.y)*step(0.,t0)*step(t0,60.); }
// Slussens västra perrong räknas som den östra, flyttad i sidled
vec3 hem(vec3 p){ if(p.x>2100.&&p.z>8.1) p.z-=16.4; return p; }
float inz(vec3 p){ float z=abs(p.z); return z+(1.-smoothstep(110.,215.,abs(p.x-1700.)))*step(3.3,z)*step(z,7.3)*step(-1.35,p.y); }
vec3 placeLight(vec3 p, vec3 n, out float lvl){
  float ox = p.x<210.?0.:p.x<610.?420.:p.x<1000.?800.:p.x<1450.?1200.:p.x<2020.?1700.:2300., dx=abs(p.x-ox);
  vec3 warm=vec3(1.,.965,.9); float ly = ox<1.?5.1:ox>1450.&&ox<2020.?4.4:4.3, lz=ox<1.?2.5:ox>1450.&&ox<2020.?2.3:3.4, e=0.; vec3 golv=ox<1.?vec3(.95,.97,1.):ox<500.?vec3(1.,.92,.76):ox<900.?vec3(.96,.9,.82):ox<1300.?vec3(.97,.955,.93):vec3(1.,.9,.74);
  for(int i=0;i<2;i++){ vec2 L=vec2((i==0?-lz:lz)-p.z, ly-p.y); float d=length(L); e+=max(dot(n.yz,vec2(L.y,L.x))/d*.86+.14,0.)/(d+.35)*(1.+.3*cos((p.x-ox+66.8)*1.0472)/(1.+d*.32)); }
  float zt=inz(p), tr=length(vec2(7.5-zt,2.8-p.y));
  float plat=e*(ox<1.?1.9:1.95)+.035+.03*n.y+.05/(tr*tr+.35); plat*=mix(1.,ox>2200.?.46:.62,smoothstep(4.7,7.6,zt));
  plat*=mix(mix(.22,.72,uPr),1.,smoothstep(-1.25,.02,p.y));
  float hall=.27+.25*max(n.y,0.)+.07*abs(n.z)+.13*max(-n.y,0.)+(.07+.13*max(n.y,0.))*cos(p.x*1.5708)*cos(p.z*1.1)+.07*cos(p.x*.41+1.)*max(n.y,0.);
  float tun=.075+.05*max(n.z*sign(-p.z),0.)*smoothstep(-1.,2.5,p.y);
  vec3 tl=vec3(mod(p.x+7.,14.)-7.,p.y-2.27,zt-7.45); float td=dot(tl,tl); vec3 tn=vec3(n.x,n.y,n.z*sign(p.z)); tun=tun*.8+.75*(.3+.7*max(dot(tn,-tl)/sqrt(td+.01),0.))/(td*.55+.7);
  bool upper=(p.y>2.95||(zt<4.62&&p.y>-.3))&&dx<(ox>1100.&&ox<1300.?170.:120.)&&(p.x>ox||ox<1300.);
  float hall0=hall, outside=upper?hall:tun, k=smoothstep(74.,72.2,dx);
  if(upper&&p.x>1040.&&p.x<1111.){ float ute=smoothstep(1066.6,1065.6,p.x), dag=max(ute*.9,max(.42*exp(-max(p.x-1066.,0.)*.16),max(.5*smoothstep(-12.9,-14.5,p.z)*smoothstep(1090.,1086.,p.x)*smoothstep(3.6,8.,p.y),.5*smoothstep(1103.,1109.,p.x)*smoothstep(11.4,12.,p.z)*smoothstep(5.,8.,p.y)))); hall+=dag*(.55+.45*max(n.y,0.)+.3*abs(n.x)); }
  if(upper&&p.x>1305.&&p.x<1360.){ float sal=smoothstep(1339.4,1340.4,p.x), dag=max(sal*.42,max(.22*exp(-max(1340.-p.x,0.)*.2),.5*smoothstep(1312.,1318.,p.x)*(1.-smoothstep(1322.,1323.,p.x))*step(6.3,abs(p.z))*smoothstep(5.,8.,p.y))); hall+=dag*(.6+.4*max(n.y,0.)+.3*abs(n.x)); }
  outside=upper?hall:tun; float E=mix(outside,plat,k); lvl=mix(upper?.85:.1,1.,k);
  float inTrain=step(abs(zt-6.2),1.445)*step(-.05,p.y)*step(p.y,2.45);
  if(inTrain>.5){ float zl=zt-6.2; vec2 La=vec2(2.36-p.y,-zl); float da=length(La)+.02, t=max(dot(vec2(n.y,n.z*sign(p.z)),La)/da*.74+.26,0.)/(da*.7+.42)*1.02+.15+.1*max(-n.y,0.); t*=1.-.55*smoothstep(.7,1.1,abs(zl))*(1.-smoothstep(.08,.42,p.y)); E=mix(max(E*.5,t),max(E,t),.35); lvl=max(lvl,.75); }
  if(upper) lvl=mix(lvl,.14+.4*karna(p.x),uPr*(1.-k)); vec3 c=E*warm; if(upper){ HF=(1.-k)*uPr; c=mix(c,hallton(p,n,hall-hall0),HF); } c+=k*(1.-inTrain)*smoothstep(-.4,.2,p.y)*golv*((.2+.05*cos((p.x-ox+66.8)*1.0472)*cos(zt*1.1-2.6))*max(-n.y,0.)+.04*(1.-abs(n.y))); // ljus som studsar från golvet
  // hörnen: mindre ljus når in där vägg möter golv och tak, och under perrongkanten
  { float inne=k*(1.-inTrain)*step(-.05,p.y)*(1.-smoothstep(1440.,1500.,p.x)*(1.-smoothstep(1935.,1985.,p.x))), v=1.-abs(n.y); c*=1.-inne*v*(.34*exp(-max(p.y,0.)*2.6)+.3*exp(-max(ly-p.y,0.)*2.2)); c*=1.-inne*max(-n.y,0.)*.3*smoothstep(5.2,7.8,zt); }
  float o=smoothstep(1440.,1500.,p.x)*(1.-smoothstep(1935.,1985.,p.x));
  if(p.x>1772.3&&p.x<1812.&&zt<8.15&&p.y<-1.45||p.x>1772.3&&p.x<1781.&&zt<2.72&&p.y<-.02) { float g=p.x<1781.?smoothstep(-4.4,0.,p.y)*.5:0.; c=(hall+g)*warm; lvl=.85; HF=uPr; c=mix(c,hallton(p,n,g),HF); lvl=mix(lvl,.14+.4*karna(p.x),HF); }
  else if(o>0.){ vec3 s=normalize(vec3(-.42,.62,.62)); float t=(4.1-p.y)/s.y; vec3 h=p+s*t; float sh=1.; 
    if(p.y<4.09) sh=1.-(1.-smoothstep(13.1,13.6,abs(h.z-8.15)))*(1.-smoothstep(73.,74.,abs(h.x-1700.)));
    float roof=p.y<4.09?(1.-.5*(1.-smoothstep(9.,14.,abs(p.z-8.15)))*(1.-smoothstep(70.,80.,dx))):1.;
    vec3 day=(vec3(.5,.49,.47)*(.75+.3*n.y)+vec3(.05,.045,.04)*max(-n.y,0.))*(p.y<4.09?mix(.42,1.,smoothstep(.5,1.,roof)):1.)*roof*1.15+vec3(1.5,1.28,.98)*max(dot(n,s),0.)*sh; if(p.y<-1.&&zt>4.2&&zt<8.2) day*=.6;
    { float zb=p.z>8.?abs(p.z-15.9):zt; vec2 L=vec2(3.1-zb,3.7-p.y); float d=length(L); day+=vec3(.93,.97,1.)*k*(max(dot(vec2(n.y,-n.z*sign(p.z>8.?p.z-15.9:p.z)),vec2(L.y,-L.x))/d,0.)*.9+.12)/(d+.5)*step(p.y,4.35); } if(inTrain>.5) day=max(day*.7,vec3(.6)); c=mix(c,day,o); lvl=mix(lvl,.45+.55*sh*roof,o); }
  PF=max(k,o)*(1.-inTrain)*(1.-HF);
  // kupén i bilen på Slussen: svagt ljus från instrumenten, lampan i taket och listerna i dörrarna
  if(abs(p.x-2301.35)<1.55&&zt<.845&&p.y>.21&&p.y<1.535){ vec3 a=vec3(2302.42,.92,0.)-p, b=vec3(2301.1,1.5,0.)-p; float da=dot(a,a), db=dot(b,b); c=vec3(1.,.42,.16)*(.25+.75*max(dot(n,a)/sqrt(da+.01),0.))*.55/(da+.3)+vec3(1.,.86,.7)*(.35+.65*max(dot(n,b)/sqrt(db+.01),0.))*.5/(db+.25)+vec3(.42,.2,.95)*(.12+.3*smoothstep(.45,.82,zt))+.06; lvl=.35; PF=0.; }
  return c; }
// Lampornas spegling i blanka ytor, räknad från var lysrören sitter. Grövre yta ger bredare och svagare strimma
float lampglans(vec3 p, vec3 rr, float ra){
  float ox = p.x<210.?0.:p.x<610.?420.:p.x<1000.?800.:p.x<1450.?1200.:p.x<2020.?1700.:2300., dx=abs(p.x-ox), zt=inz(p);
  if(dx>73.||p.y<-1.3||rr.y<.02||(abs(zt-6.2)<1.4&&p.y>-.04&&p.y<2.45)) return 0.;
  float ly = ox<1.?5.1:ox>1450.&&ox<2020.?4.4:4.3, lz=ox<1.?2.5:ox>1450.&&ox<2020.?2.3:3.4, t=(ly-p.y)/rr.y; if(t<0.||t>60.) return 0.;
  vec3 h=p+rr*t; float w=.1+t*ra*ra*1.15, a=(abs(h.z)-lz)/w, e=exp(-a*a)*.13/w;
  return e*(1.+.75*cos((h.x-ox+66.8)*1.0472)*exp(-w*1.2))*smoothstep(76.,70.,abs(h.x-ox));
}
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*91.7); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y); }
vec3 slit(vec3 p, vec3 n){
  float zt=inz(p); if(p.y<-3.&&p.x>1400.&&p.x<1770.) return vec3(1.); if(abs(zt-6.2)<1.56&&p.y>-1.&&p.y<2.95) return vec3(1.);
  if(n.y>.6){ float a=vn(p.xz*.7)*.55+vn(p.xz*3.1)*.45, s=mix(.88,1.,a);
    if(p.y<-.5&&zt>4.2&&p.y>-2.) return mix(vec3(.62,.45,.33),vec3(1.05,.98,.9),vn(p.xz*vec2(.6,3.)))*s;
    vec2 q=p.xz*1.3,c=floor(q); float r=h2(c+3.1),d=length(fract(q)-.12-.76*vec2(h2(c),h2(c+7.3))); s*=1.-.4*step(.62,r)*(1.-smoothstep(.014,.03+.012*r,d));
    if(p.y>-.2||p.x<1400.){ float g=vn(p.xz*vec2(.22,.6)+7.)*.5+vn(p.xz*vec2(.9,2.6))*.3+vn(p.xz*9.)*.2, gang=1.-.12*exp(-pow((zt-3.2)*1.1,2.)); // gångstråk och smuts
      s*=mix(.7,.87,smoothstep(.2,.8,g))*gang; float st=vn(p.xz*vec2(14.,1.3)+3.)*vn(p.xz*vec2(1.1,17.)); s*=1.-.13*smoothstep(.42,.75,st); }
    return vec3(s,s*.987,s*.965); }
  if(n.y<-.6) return vec3(mix(.94,1.03,vn(p.xz*.45)*.6+vn(p.xz*1.9)*.4));
  vec2 q=vec2(abs(n.x)>.6?p.z:p.x,p.y); float s=mix(.8,1.07,vn(vec2(q.x*3.3,q.y*.4))*.5+vn(q*.8)*.5); if(zt>7.) s*=mix(.72,1.,smoothstep(-.2,1.1,p.y));
  return vec3(s,s*.994,s*.982); }
`;
  // Telefon: allt ritas i ett enda svep med mjuka kanter. Färgtonen som datorn lägger på efteråt läggs på direkt, och smutsens mönster hämtas ur en liten bild
  const TEL = matchMedia('(pointer:coarse)').matches; let LJUS = LIGHT, BRUS = null;
  if (TEL) { const w = 256, d = new Uint8Array(w * w * 4); for (let i = 0; i < w * w; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = Math.random() * 256; const t = new T.DataTexture(d, w, w, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; BRUS = { value: t };
    LJUS = LIGHT.replace(/float vn\(vec2 p\)\{.*\n/, 'uniform sampler2D uBr; float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture2D(uBr,(i+f+.5)/256.).x; }\n'); if (LJUS === LIGHT) throw Error('brus');
    const S = T.ShaderChunk, a = 'vec3 CustomToneMapping( vec3 color ) { return color; }'; if (!S.tonemapping_pars_fragment.includes(a)) throw Error('ton');
    S.tonemapping_pars_fragment = S.tonemapping_pars_fragment.replace(a, 'vec3 CustomToneMapping( vec3 x ){ x*=.93; vec3 c=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); c=mix(c,c*c*(3.-2.*c),.2); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.16); c*=mix(vec3(.955,.99,1.05),vec3(1.025,1.,.965),smoothstep(.02,.6,g)); return clamp(c,0.,1.); }');
    S.tonemapping_fragment = S.fog_fragment + '\n' + S.tonemapping_fragment; S.fog_fragment = ''; }
  function mat(o) { o = Object.assign({}, o); const ns = o.ns || 1, folk = o.folk; delete o.ns; delete o.folk; const m = new T.MeshStandardMaterial(Object.assign({ roughness: .7, metalness: 0, side: T.DoubleSide }, o)); if (m.normalMap) m.normalScale.set(ns, ns);
    m.onBeforeCompile = s => { s.uniforms.uSk = SK; s.uniforms.uPr = PR; s.uniforms.uSc = SC; if (BRUS) s.uniforms.uBr = BRUS; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec4 vVP;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz; vVP=vec4(vWP-modelMatrix[3].xyz,step(1.,abs(modelMatrix[3].x)+abs(modelMatrix[3].z)));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSk; varying vec4 vVP;\n' + LJUS).replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\nif(uSk>.5){ gl_FragColor=vec4(0.); return; }').replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  ` + (folk ? `float hudm=smoothstep(.2,.42,(diffuseColor.r-diffuseColor.b)/(diffuseColor.r+.02))*step(diffuseColor.b,diffuseColor.g*1.02+.01)*smoothstep(.02,.07,diffuseColor.r); roughnessFactor=mix(roughnessFactor,.5,hudm*.8); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(1.06,.99,.93),hudm*.34); { float lj=dot(diffuseColor.rgb,vec3(.3,.59,.11)); roughnessFactor=mix(max(roughnessFactor,.8),roughnessFactor,max(hudm,smoothstep(.03,.14,lj))); }`
    : `{ vec2 q=vec2(vVP.x,vVP.z+vVP.y*1.6); float sl=vn(q*.9)*.6+vn(q*4.3)*.4; roughnessFactor=clamp(roughnessFactor*mix(.62,1.5,sl),.05,1.); }`)).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  float lvl; vec3 wN=inverseTransformDirection(geometry.normal,viewMatrix); vec3 pl; bool dj=vWP.x>1040.&&vWP.x<1360.&&!(vWP.y>3.2&&vWP.x<1109.7||vWP.y>7.3&&vWP.x<1118.||vWP.y>3.2&&vWP.x>1294.)&&(vWP.y<-1.3||vWP.z>11.05||vWP.y<-.3&&abs(vWP.z)<4.35&&abs(vWP.x-1200.)>72.6); if(dj){ djupzon(vWP); pl=djupljus(vWP,wN,lvl); } else { vec3 hP=hem(vWP); pl=placeLight(hP,wN,lvl)` + (folk ? '*(1.+HF*.4)' : '*mix(slit(hP,wN),vec3(.94),vVP.w)') + `; ` + (folk ? 'lvl=mix(lvl,.65,HF);' : '') + ` } profil(vWP.x,dj,dN,wN.y); if(dj) pl*=1.+PF*uPr*dN.z*step(abs(wN.y),.6)*clamp(wN.y*.7,-.25,.28); pl=stamning(pl,wN,vWP.x); if(!dj) pl=scenljus(pl,vWP,wN); { float sy=vWP.y-(dj?dZ.x:0.); pl*=1.+PF*uPr*(dj?1.:vWP.x>1450.&&vWP.x<2020.?.35:1.8)*step(-1.35,sy)*(1.-smoothstep(-.7,-.45,sy))*smoothstep(-.2,.5,wN.y); }
  reflectedLight.indirectDiffuse=vec3(0.); reflectedLight.directDiffuse+=pl*material.diffuseColor; reflectedLight.indirectSpecular*=lvl; reflectedLight.indirectSpecular*=.82; float gl=mix(1.,pK.z,PF*uPr*smoothstep(.5,.9,wN.y)); reflectedLight.indirectSpecular*=gl;
  { vec3 wV=inverseTransformDirection(geometry.viewDir,viewMatrix); wV=normalize(vec3(wV.xy,wV.z-boj(vWP.x,cameraPosition.xy).y*wV.x)); float nv=clamp(dot(wN,wV),0.,1.), ra=clamp(material.specularRoughness,.06,1.); vec3 F=material.specularColor+(vec3(1.)-material.specularColor)*pow(1.-nv,5.)*(1.-ra*.75); vec3 wR=reflect(-wV,wN); if(HF>.01&&!dj&&abs(wN.y)>.8){ float up=step(0.,wN.y), t=clamp(3./max(abs(wR.y),.04),0.,40.); vec3 hp=vWP+wR*t; float sk=mix(karna(hp.x)*.75+.05,karna(hp.x)*.6+lampor(hp.xz)*.045,up)*exp(-t*.02); reflectedLight.directSpecular+=HF*(vWP.x>210.&&vWP.x<610.&&up<.5?1.9:1.)*(.03+.8*pow(1.-nv,2.5))*(1.-ra*.45)*sk*vec3(1.,.985,.93); } float lg; if(dj) lg=djupglans(vWP,wR,ra); else lg=lampglans(hem(vWP),wR,ra); reflectedLight.directSpecular+=F*(lg/(1.+.35*lg))*vec3(3.4,3.26,3.02)*(1.+1.1*smoothstep(.8,.97,wN.y))*gl; }` + (folk ? `
  // hud: ljuset går en bit in och kommer ut varmare i övergången till skugga. Tyg: fina trådar på nära håll
  { float sk=clamp(1.-dot(pl,vec3(.33))*1.1,0.,1.); reflectedLight.directDiffuse+=hudm*material.diffuseColor*vec3(.085,.036,.02)*(.35+sk)*lvl; 
#ifdef USE_UV
    float nr=smoothstep(4.5,.8,length(vViewPosition));
    if(nr>0.){ vec2 q=vUv*vec2(1500.,1500.); float tr=sin(q.x)*sin(q.y)*.5+vn(vUv*420.)-.5; reflectedLight.directDiffuse*=1.+nr*(1.-hudm)*tr*.2; reflectedLight.directDiffuse*=1.+nr*hudm*(vn(vUv*640.)-.5)*.07; }
#endif
  }
  // figurer: mjukt motljus längs kanterna och lite ljusare mörka tyger, så att de syns mot bakgrunden
  { float kant=pow(1.-clamp(dot(geometry.normal,geometry.viewDir),0.,1.),3.); reflectedLight.directDiffuse+=pl*hudm*material.diffuseColor*.3*(1.-smoothstep(.05,.4,dot(material.diffuseColor,vec3(.33)))); reflectedLight.directDiffuse+=pl*(vec3(.02,.02,.022)+kant*(.05+.35*material.diffuseColor)*(.6+.4*wN.y)); }` : '')); if (folk) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
    m.customProgramCacheKey = () => folk ? 'folk' : 'plats'; mats.push(m); return m; }
  // Texturer: färg + ytans lutning
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const wrap = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t; };
  let sd = 5; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  function noise(w, oct) { const a = new Float32Array(w * w); let amp = 1; for (const c of oct) { const g = Array.from({ length: c * c }, rn), I0 = new Int32Array(w), I1 = new Int32Array(w), F = new Float64Array(w); for (let x = 0; x < w; x++) { const u = x / w * c, i = u | 0, t = u - i; I0[x] = i % c; I1[x] = (i + 1) % c; F[x] = t * t * (3 - 2 * t); } for (let y = 0; y < w; y++) { const j0 = I0[y] * c, j1 = I1[y] * c, fv = F[y]; for (let x = 0; x < w; x++) { const i = I0[x], k = I1[x], fu = F[x]; a[y * w + x] += amp * ((g[i + j0] * (1 - fu) + g[k + j0] * fu) * (1 - fv) + (g[i + j1] * (1 - fu) + g[k + j1] * fu) * fv - .5); } } amp *= .62; } return a; }
  function surface(w, H, C, str) { const n = cv(w, w, g => { const d = g.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = (H[y * w + (x + 1) % w] - H[y * w + (x + w - 1) % w]) * str, b = (H[((y + 1) % w) * w + x] - H[((y + w - 1) % w) * w + x]) * str, l = Math.hypot(a, b, 1); d.data[i] = 127.5 - a / l * 127; d.data[i + 1] = 127.5 + b / l * 127; d.data[i + 2] = 127.5 + 127 / l; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });
    const c = cv(w, w, g => { const d = g.createImageData(w, w), D = d.data; for (let i = 0, k = 0; i < w * w; i++, k += 4) { const q = C(i % w, i / w | 0, H[i]); D[k] = q[0]; D[k + 1] = q[1]; D[k + 2] = q[2]; D[k + 3] = 255; } g.putImageData(d, 0, 0); }); return { map: wrap(c, 1), normalMap: wrap(n) }; }
  function tiles(rgb, grout, nx, ny, vary, stag, moln = .7) { const w = 512, N = noise(w, [4, 9, 40]), H = new Float32Array(w * w), id = new Int32Array(w * w), tn = Array.from({ length: 400 }, () => [rn() - .5, rn() - .5, rn() - .5]);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const sy = w / ny, sx = w / nx, r = y / sy | 0, u = (x + (stag && r % 2 ? sx / 2 : 0)) % w, c = u / sx | 0, fx = u - c * sx, fy = y - r * sy, e = Math.min(fx, sx - 1 - fx, fy, sy - 1 - fy), t = tn[(r * nx + c) % 400]; id[y * w + x] = e < 1.5 ? -1 : r * nx + c; H[y * w + x] = Math.min(1, Math.max(0, (e - .5) / 4)) * (moln < .4 ? .55 : 1.6) + (t[0] * fx / sx + t[1] * fy / sy) * .9 + N[y * w + x] * (moln < .4 ? .08 : .5); }
    return surface(w, H, (x, y) => { const i = y * w + x, g = id[i] < 0, b = g ? grout : rgb, v = g ? 0 : tn[id[i] % 400][2] * vary + N[i] * vary * moln; return b.map(q => q + v); }, .8); }
  function rough(rgb, vary, oct, str, speck) { const w = 512, N = noise(w, oct); return surface(w, N, (x, y, h) => { const v = h * vary + (speck ? (rn() - .5) * speck : 0); return rgb.map(q => Math.max(0, Math.min(255, q + v))); }, str); }
  // Omgivning som speglas i blanka ytor
  function env(ren, day) { const s = new T.Scene(), b = (w, h, d, x, y, z, c, k = 1) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
    if (day) { b(200, .1, 200, 0, 60, 0, 0x9cc4e8, 1.1); for (const [x, z] of [[100, 0], [-100, 0], [0, 100], [0, -100]]) b(x ? .1 : 200, 70, z ? .1 : 200, x, 28, z, 0xc6ddec, .95); b(200, .1, 200, 0, -5, 0, 0x5b6a70, .6); b(16, 16, .1, -40, 50, 60, 0xfff0d0, 14); }
    else { b(60, .1, 15.6, 0, 5, 0, 0xcfcdc6, .55); b(60, .1, 15.6, 0, -2, 0, 0x8a8a86, .4); for (const z of [-7.8, 7.8]) b(60, 7, .1, 0, 1.5, z, 0xa9bcc0, .45); for (const x of [-30, 30]) b(.1, 7, 15.6, x, 1.5, 0, 0x777777, .4); for (let x = -27; x < 28; x += 6) for (const z of [-2.3, 2.3]) b(3.4, .06, .3, x, 4.8, z, 0xfff6e6, 11); }
    const p = new T.PMREMGenerator(ren), t = p.fromScene(s, .01).texture; return t; }
  // Efterbehandling: mjuka skuggor i hörn, spegling i golvet, ljusglöd och filmisk ton
  function post(ren, scene, cam) {
    const gl2 = ren.capabilities.isWebGL2, tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), qm = new T.Mesh(tri); qm.frustumCulled = false; sc.add(qm);
    const V = 'varying vec2 u; void main(){u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}', U = o => { const r = {}; for (const k in o) r[k] = { value: o[k] }; return r; }, sm = (f, un) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: U(un), depthTest: false, depthWrite: false, toneMapped: false });
    const half = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: false };
    let A, ao, b1, b2, q = 2;
    const REC = 'varying vec2 u; uniform sampler2D tD; uniform mat4 iP; vec3 vp(vec2 c){ vec4 p=iP*vec4(vec3(c,texture2D(tD,c).x)*2.-1.,1.); return p.xyz/p.w; }\n';
    // Skuggor från lysrören närmast kameran: en karta för det som står still (ritas en gång per lampa) och en för människor (ritas hela tiden)
    const LN = .12, LF = 34, SB = 640, lampor = Array.from({ length: 6 }, (_, i) => ({ i, id: '', cam: new T.PerspectiveCamera(146, 1, LN, LF), m: new T.Matrix4(), p: new T.Vector4() })); let SS, SD, statiska = null, rorliga = [], koll = 0, tur = 0;
    const scS = new T.Scene(), scD = new T.Scene(); scS.autoUpdate = scD.autoUpdate = false;
    const mAO = sm(REC + BOJ + `uniform vec2 px; uniform float pr,lj; uniform mat4 iV,LM[6]; uniform vec4 LP[6]; uniform sampler2D tS,tR; 
      float sk1(sampler2D t,vec2 c,float z){ float q=texture2D(t,c).x*2.-1.; return step(z,2.*.12*34./(.12+34.-q*(34.-.12))); }
      float lampa(int i,mat4 M,vec4 L,vec3 P,vec3 n,float a,inout float sw){ vec3 d=L.xyz-P; float l=length(d); d/=l; float w=max(dot(n,d)*.72+.28,0.)/(l*l*.35+.6); sw+=w; if(L.w<=0.) return w;
        P+=n*.02+d*.015; vec4 h=M*vec4(P,1.); if(h.w<.1) return w; vec2 g=h.xy/h.w; float kant=smoothstep(1.,.86,max(abs(g.x),abs(g.y))); if(kant<=0.) return w; float z=h.w-.025-.006*l,s=0.; vec2 o=vec2(float(i-(i/3)*3),float(i/3));
        for(int k=0;k<4;k++){ float f=sqrt((float(k)+.5)/4.),b=a+float(k)*2.4; vec2 c=clamp(g+vec2(cos(b),sin(b))*f*(.012+.05/h.w),-.995,.995); c=(o+c*.5+.5)/vec2(3.,2.); s+=min(sk1(tS,c,z),sk1(tR,c,z)); }
        return w*mix(1.,s*.25,kant*L.w); }
      vec2 sn(vec2 c){ return (floor(c/px)+.5)*px; }
      void main(){ vec2 u=sn(u); vec3 P=vp(u); if(-P.z>90.){gl_FragColor=vec4(1.);return;}
      vec3 r=vp(u+vec2(px.x,0.))-P,l=P-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-P,b=P-vp(u-vec2(0.,px.y)); vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.,R=min(.85*pr/-P.z,.24);
      for(int i=0;i<8;i++){ float f=(float(i)+.6)/8.,g=a+float(i)*2.4; vec2 o=vec2(cos(g),sin(g)*px.y/px.x)*R*f, k=sn(u+o); if(k.x<0.||k.y<0.||k.x>1.||k.y>1.) continue; vec3 v=vp(k)-P; float d=dot(v,v); s+=max(dot(v,N)-.012-.002*-P.z,0.)/(d+.03)*smoothstep(1.4,.5,sqrt(d)); }
      float sh=1.; if(lj>.5&&-P.z<34.){ if(dot(N,P)>0.) N=-N; vec3 W=(iV*vec4(P,1.)).xyz; W.z-=boj(W.x,iV[3].xy).x; vec3 n=mat3(iV[0].xyz,iV[1].xyz,iV[2].xyz)*N; float zt=abs(W.x>2100.&&W.z>8.1?W.z-16.4:W.z); if(W.y>-1.4&&W.y<LP[0].y&&!(abs(zt-6.2)<1.43&&W.y>-.05&&W.y<2.5)){ float v=0.,w=1e-4;
        v+=lampa(0,LM[0],LP[0],W,n,a,w); v+=lampa(1,LM[1],LP[1],W,n,a+1.,w); v+=lampa(2,LM[2],LP[2],W,n,a+2.,w); v+=lampa(3,LM[3],LP[3],W,n,a+3.,w); v+=lampa(4,LM[4],LP[4],W,n,a+4.,w); v+=lampa(5,LM[5],LP[5],W,n,a+5.,w); sh=mix(v/w,1.,smoothstep(20.,34.,-P.z)); } }
      gl_FragColor=vec4(clamp(1.-s*.215,0.,1.),sh,0.,1.); }`, { tD: null, iP: cam.projectionMatrixInverse, px: new T.Vector2(), pr: 1, lj: 0, iV: cam.matrixWorld, LM: lampor.map(l => l.m), LP: lampor.map(l => l.p), tS: null, tR: null });
    const mB = sm('varying vec2 u; uniform sampler2D t; uniform vec2 d; uniform float th; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float g=exp(-float(i*i)/14.); vec3 c=texture2D(t,u+d*float(i)).rgb; if(th>0.) c=max(min(c,vec3(6.))-th,0.); s+=c*g; w+=g; } gl_FragColor=vec4(s/w,1.); }', { t: null, d: new T.Vector2(), th: 1 });
    const mC = sm(REC + `uniform sampler2D tC,tA,tB; uniform vec2 px; uniform mat4 iV,VM,PM; uniform float fy,ref,qq,ex; uniform vec3 cp;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec4 c4=texture2D(tC,u); vec3 c=c4.rgb; vec3 P=vp(u);
        { vec3 a=texture2D(tC,u+vec2(px.x,0.)).rgb,b=texture2D(tC,u-vec2(px.x,0.)).rgb,d=texture2D(tC,u+vec2(0.,px.y)).rgb,e=texture2D(tC,u-vec2(0.,px.y)).rgb; vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c-(a+b+d+e)*.25)*.38*step(-P.z,240.),lo,hi); } // skarpare detaljer utan ljusa kanter
        if(qq>1.5){ vec2 s=vec2(0.); float w=0.; for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){ vec2 o=u+(vec2(float(i),float(j))+.5)*px*2.; float k=exp(-abs(vp(o).z-P.z)*6./(1.+.1*-P.z)); s+=texture2D(tA,o).xy*k; w+=k; } s/=max(w,1e-3); c*=mix(vec3(1.),s.x*mix(vec3(.4,.383,.375),vec3(1.07),mix(1.,pow(s.y,1.6),smoothstep(.55,.95,c4.a))),smoothstep(4.,1.2,max(c.r,c.g)));
          vec3 W=(iV*vec4(P,1.)).xyz; if(abs(W.y-fy)<.012+.0006*-P.z&&-P.z<45.&&ref>0.){ vec3 d=normalize(W-cp); d.y=-d.y; float cs=d.y,F=.05+.75*pow(1.-cs,4.); float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),st=.12; vec3 r=W+vec3(0.,.01,0.),hc=vec3(0.); float hit=0.,tt=st*n;
            for(int i=0;i<16;i++){ tt+=st; st*=1.3; vec3 q=(VM*vec4(r+d*tt,1.)).xyz; vec4 h=PM*vec4(q,1.); vec2 g=h.xy/h.w*.5+.5; if(g.x<0.||g.x>1.||g.y<0.||g.y>1.) break; float z=vp(g).z; if(q.z<z-.03&&q.z>z-st*1.6-.25){ vec2 e=smoothstep(vec2(0.),vec2(.12),g)*smoothstep(vec2(0.),vec2(.12),1.-g); float bl=px.x*min(tt*2.2,9.); hc=(texture2D(tC,g).rgb*2.+texture2D(tC,g+vec2(bl,0.)).rgb+texture2D(tC,g-vec2(bl,0.)).rgb+texture2D(tC,g+vec2(0.,bl*2.)).rgb+texture2D(tC,g-vec2(0.,bl*2.)).rgb)/6.; hit=e.x*e.y*exp(-tt*.05); break; } }
            hc=min(hc,vec3(2.5)); hc/=1.+.55*max(dot(hc,vec3(.3,.59,.11))-.35,0.); c=mix(c,hc,F*hit*ref); } }
        c+=texture2D(tB,u).rgb*.2; c*=ex; c=aces(c); c=mix(c,c*c*(3.-2.*c),.2); float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.16); c*=mix(vec3(.955,.99,1.05),vec3(1.025,1.,.965),smoothstep(.02,.6,g)); vec2 v=u-.5; c*=1.-dot(v,v)*.34;
        gl_FragColor=vec4(pow(c,vec3(1./2.2))+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.); }`, { tC: null, tA: null, tB: null, tD: null, px: new T.Vector2(), iP: cam.projectionMatrixInverse, iV: cam.matrixWorld, VM: cam.matrixWorldInverse, PM: cam.projectionMatrix, fy: 0, ref: 1, qq: 2, ex: .93, cp: cam.position });
    // Jämnar ut kanter och brus genom att lägga ihop bilden med de förra, flyttade dit kameran tittar nu
    const mT = sm(REC + `uniform sampler2D tC,tH; uniform vec2 px; uniform mat4 iV,PV; uniform float ny; 
      void main(){ vec3 c=texture2D(tC,u).rgb,a=c,b=c*c,lo=c,hi=c; float zn=texture2D(tD,u).x; vec2 q=u; for(int i=0;i<4;i++){ vec2 k=i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.), o=u+k*px; vec3 e=texture2D(tC,o).rgb; a+=e; b+=e*e; o=u+(k+vec2(-k.y,k.x))*px; float z=texture2D(tD,o).x; if(z<zn){zn=z;q=o;} }
        a/=5.; vec3 sg=sqrt(max(b/5.-a*a,0.))*1.1; lo=a-sg*1.15; hi=a+sg*1.15; vec4 W=iV*vec4(vp(q),1.),h=PV*W; vec2 g=h.xy/h.w*.5+.5+(u-q); if(ny>.5||g.x<0.||g.x>1.||g.y<0.||g.y>1.||h.w<0.){ gl_FragColor=vec4(c,1.); return; }
        vec2 f=g/px-.5,fl=floor(f)+.5; f=f-floor(f); vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,o12=w2/w12; vec2 p0=(fl-1.)*px,p3=(fl+2.)*px,p1=(fl+o12)*px; 
        vec3 H=texture2D(tH,vec2(p1.x,p0.y)).rgb*w12.x*w0.y+texture2D(tH,vec2(p0.x,p1.y)).rgb*w0.x*w12.y+texture2D(tH,p1).rgb*w12.x*w12.y+texture2D(tH,vec2(p3.x,p1.y)).rgb*w3.x*w12.y+texture2D(tH,vec2(p1.x,p3.y)).rgb*w12.x*w3.y; H/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
        H=clamp(H,lo,hi); float v=length((g-u)/px); gl_FragColor=vec4(mix(H,c,mix(.09,.16,clamp(v*.06,0.,1.))),1.); }`, { tC: null, tH: null, tD: null, px: new T.Vector2(), iP: cam.projectionMatrixInverse, iV: cam.matrixWorld, PV: new T.Matrix4(), ny: 1 });
    const mU = sm(`varying vec2 u; uniform sampler2D tC; uniform vec2 px; void main(){ vec3 c=texture2D(tC,u).rgb,a=texture2D(tC,u+vec2(px.x,0.)).rgb,b=texture2D(tC,u-vec2(px.x,0.)).rgb,d=texture2D(tC,u+vec2(0.,px.y)).rgb,e=texture2D(tC,u-vec2(0.,px.y)).rgb,lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e))); c=clamp(c+(c*4.-a-b-d-e)*.16,lo,hi); gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.); }`, { tC: null, px: new T.Vector2() });
    let C0, H0, H1, bildn = 0, nyH = 1; const PVn = new T.Matrix4(), PVf = new T.Matrix4(), forr = new T.Vector3(), hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r; };
    function size() { const s = ren.getDrawingBufferSize(new T.Vector2()), w = s.x, h = s.y; for (const r of [A, ao, b1, b2, C0, H0, H1]) if (r) r.dispose(); C0 = H0 = H1 = null; nyH = 1; if (q < 0) { A = ao = b1 = b2 = null; return; } if (q > 1) { const o = Object.assign({}, half, { depthBuffer: false }); C0 = new T.WebGLRenderTarget(w, h, o); H0 = C0.clone(); H1 = C0.clone(); mT.uniforms.px.value.set(1 / w, 1 / h); mU.uniforms.px.value.set(1 / w, 1 / h); } const dt = new T.DepthTexture(w, h, T.UnsignedIntType); A = gl2 && q > 0 ? new T.WebGLMultisampleRenderTarget(w, h, half) : new T.WebGLRenderTarget(w, h, half); A.samples = q > 1 || w * h > 1.7e6 ? 2 : 4; A.depthTexture = dt; A.depthBuffer = true;
      ao = new T.WebGLRenderTarget(w >> 1, h >> 1, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }); b1 = new T.WebGLRenderTarget(w >> 2, h >> 2, Object.assign({ depthBuffer: false }, half)); b2 = b1.clone(); mC.uniforms.px.value.set(1 / w, 1 / h); mAO.uniforms.px.value.set(1 / w, 1 / h); }
    // Letar upp vad som kastar skugga. Tåg, glas, lampor och platta skyltar räknas inte
    const kastar = m => { const a = m.material; return m.isMesh && a && !Array.isArray(a) && !a.transparent && a.isMeshStandardMaterial; };
    function leta() { statiska = []; rorliga = []; const tag = new Set((api.tag || []).map(t => t.G)); for (const c of scene.children) { if (tag.has(c)) continue; if (c.userData.fast) { for (const m of c.children) if (kastar(m)) statiska.push(m); continue; } if (c.isMesh) { if (kastar(c)) { if (c.isSkinnedMesh) rorliga.push(c); else statiska.push(c); } } else if (c.type === 'Group' || c.type === 'Object3D') rorliga.push(c); } rorliga.forEach(utanHar); }
    // Håret är tiotusentals trianglar och ligger tätt mot huvudet, så huvudets skugga räcker. Det ritas bara av spelets kamera (lager 1)
    cam.layers.enable(1); const klippt = new WeakSet(), utanHar = g => { if (klippt.has(g)) return; klippt.add(g); let fig = false; g.traverse(o => { if (o.isSkinnedMesh) fig = true; }); if (fig) g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && (o.geometry.index || o.geometry.attributes.position).count > 9000) o.layers.set(1); }); };
    function ruta(rt, l, sc) { const x = l.i % 3 * SB, y = (l.i / 3 | 0) * SB; rt.viewport.set(x, y, SB, SB); rt.scissor.set(x, y, SB, SB); rt.scissorTest = true; ren.setRenderTarget(rt); ren.render(sc, l.cam); }
    const riktn = new T.Vector3();
    function skuggor() { const C = cam.position, mz = C.x > 2100 && C.z > 8.1 ? 16.4 : 0, zt = Math.abs(C.z - mz), ox = C.x < 210 ? 0 : C.x < 610 ? 420 : C.x < 1000 ? 800 : C.x < 1450 ? 1200 : C.x < 2020 ? 1700 : 2300, u = mAO.uniforms;
      if (!gl2 || q < 2 || api.utanSkugga || Math.abs(C.x - ox) > 80 || C.y > 3.3 || C.y < -.3 || Math.abs(zt - 6.2) < 1.5) { u.lj.value = 0; return; }
      if (!SS) { const ny = () => { const r = new T.WebGLRenderTarget(SB * 3, SB * 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, stencilBuffer: false }); r.depthTexture = new T.DepthTexture(SB * 3, SB * 2, T.UnsignedIntType); return r; }; SS = ny(); SD = ny(); u.tS.value = SS.depthTexture; u.tR.value = SD.depthTexture; }
      if (koll-- <= 0) { leta(); koll = 90; }
      const ly = ox === 0 ? 5.1 : ox === 1700 ? 4.4 : 4.05, lz = ox === 0 ? 2.5 : ox === 1700 ? 2.3 : 2.95; cam.getWorldDirection(riktn); const fx_ = Math.max(ox - 66, Math.min(ox + 66, C.x + riktn.x * 4.5)), k0 = Math.round((fx_ - ox + 66.8) / 6);
      const ac = ren.autoClear; ren.autoClear = true; scS.environment = scD.environment = scene.environment; scS.fog = scD.fog = scene.fog; SK.value = 1; let gjord = 0;
      for (let d = -1; d < 2; d++) for (let s = 0; s < 2; s++) { const k = k0 + d, l = lampor[((k % 3) + 3) % 3 + s * 3], x = ox - 66.8 + 6 * k, id = ox + '/' + k + '/' + mz; l.p.set(x, ly - .16, mz + (s ? lz : -lz), l.id === id ? Math.min(1, Math.max(0, (9 - Math.abs(x - fx_)) / 4)) : 0);
        if (l.id !== id && gjord < 2) { gjord++; l.id = id; const c = l.cam; c.position.set(x, l.p.y, l.p.z); c.up.set(1, 0, 0); c.lookAt(x, 0, mz + (l.p.z - mz) * .7); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); l.m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); scS.children = statiska; ruta(SS, l, scS); l.p.w = Math.min(1, Math.max(0, (9 - Math.abs(x - fx_)) / 4)); l.ny = 1; } }
      const nara = []; for (const g of rorliga) if (g.visible && Math.abs(g.position.x - fx_) < 10) nara.push(g); scD.children = nara; tur++;
      for (const l of lampor) if (l.ny || (l.p.w > .02 && (l.i + tur) % 3 === 0)) { l.ny = 0; ruta(SD, l, scD); }
      ren.autoClear = ac; SK.value = 0; u.lj.value = 1; }
    const run = (m, to) => { qm.material = m; ren.setRenderTarget(to); ren.render(sc, oc); };
    function draw(floorY, ref) { try { rita(floorY, ref); } finally { bojC = null; } }
    function rita(floorY, ref) { if (q < 0) { bojC = cam.position; if (!TEL) { ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.25; } ren.setRenderTarget(null); ren.render(scene, cam); if (!TEL) ren.toneMapping = T.NoToneMapping; api.calls = ren.info.render.calls; api.tris = ren.info.render.triangles; return; } const au = scene.autoUpdate; if (q > 1) { if (au) { scene.updateMatrixWorld(); scene.autoUpdate = false; } if (!cam.parent) cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); skuggor(); }
      const pe = cam.projectionMatrix.elements, j8 = pe[8], j9 = pe[9]; if (q > 1) { PVn.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); bildn = bildn % 16 + 1; pe[8] += (hal(bildn, 2) - .5) * 2 / A.width; pe[9] += (hal(bildn, 3) - .5) * 2 / A.height; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } ren.setRenderTarget(A); bojC = cam.position; ren.render(scene, cam); bojC = null; scene.autoUpdate = au; const c = ren.info.render.calls, tr = ren.info.render.triangles; const a = mAO.uniforms, b = mB.uniforms, k = mC.uniforms;
      if (q > 1) { a.tD.value = A.depthTexture; a.pr.value = cam.projectionMatrix.elements[0] * .5; run(mAO, ao); }
      b.t.value = A.texture; b.th.value = 1.05; b.d.value.set(1 / b1.width, 0); run(mB, b1); b.t.value = b1.texture; b.th.value = 0; b.d.value.set(0, 1 / b1.height); run(mB, b2); b.t.value = b2.texture; b.d.value.set(2.2 / b1.width, 0); run(mB, b1); b.t.value = b1.texture; b.d.value.set(0, 2.2 / b1.height); run(mB, b2);
      k.tC.value = A.texture; k.tA.value = ao.texture; k.tB.value = b2.texture; k.tD.value = A.depthTexture; k.fy.value = floorY; k.ref.value = ref; k.qq.value = q;
      if (q > 1 && !api.utanMjuk) { run(mC, C0); const t = mT.uniforms; if (forr.distanceToSquared(cam.position) > 2) nyH = 1; forr.copy(cam.position); t.tC.value = C0.texture; t.tH.value = H0.texture; t.tD.value = A.depthTexture; t.PV.value.copy(PVf); t.ny.value = nyH; run(mT, H1); mU.uniforms.tC.value = H1.texture; run(mU, null); const x = H0; H0 = H1; H1 = x; PVf.copy(PVn); nyH = 0; pe[8] = j8; pe[9] = j9; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
      else { run(mC, null); pe[8] = j8; pe[9] = j9; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } api.calls = c; api.tris = tr; }
    // Det som ska byggas i förväg: spelets ytor så som de ritas just nu, och efterbehandlingens steg
    function program(mat, reserv) { const lag = q < 0 || reserv, till = (rt, ton) => { ren.setRenderTarget(rt); if (ton && !TEL) ren.toneMapping = T.ACESFilmicToneMapping; ren.compile(scene, cam); if (ton && !TEL) ren.toneMapping = T.NoToneMapping; }; till(lag ? null : A, lag);
      if (!reserv) scene.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) mat.add(m); }); const steg = TEL ? [] : reserv ? [[mC, null]] : [[mAO, ao], [mB, b1], [mC, b1], [mT, b1], [mU, null]]; for (const [m, rt] of steg) { qm.material = m; ren.setRenderTarget(rt); ren.compile(sc, oc); if (!reserv) mat.add(m); } ren.setRenderTarget(null); }
    const api = { program, size, draw, glom() { for (const l of lampor) l.id = ''; koll = 0; }, get q() { return q; }, set q(v) { q = v; size(); } }; return api;
  }
  // Bygger grafikprogrammen på flera trådar utan att låsa sidan. På Windows tar varje program lång tid att översätta, och ett i taget fick webbläsaren att tro att sidan hängt sig
  async function bygg(ren, kor, visa) { const g = ren.getContext(), ext = g.getExtension('KHR_parallel_shader_compile'); if (!ext) return 0; const fraga = g.getProgramParameter.bind(g), vila = ms => new Promise(r => setTimeout(r, ms)), fore = new Set(ren.info.programs), mat = new Set();
    g.getProgramParameter = (p, k) => k === g.ACTIVE_UNIFORMS ? 0 : fraga(p, k); try { kor(mat); for (const p of ren.info.programs) if (!fore.has(p)) p.getUniforms(); } finally { delete g.getProgramParameter; }
    const nya = ren.info.programs.filter(p => !fore.has(p)), t0 = performance.now(); let kvar = nya; while (kvar.length && !g.isContextLost()) { kvar = kvar.filter(p => !fraga(p.program, ext.COMPLETION_STATUS_KHR)); if (visa) visa(nya.length - kvar.length, nya.length); if (kvar.length) await vila(performance.now() - t0 < 1500 ? 16 : 100); }
    let t = performance.now(); for (const p of nya) { const a = p.getUniforms(), b = new a.constructor(g, p.program); a.seq = b.seq; a.map = b.map; p.usedTimes++; if (performance.now() - t > 12) { await vila(0); t = performance.now(); } }
    for (const m of mat) m.dispose(); return nya.length; }
  return { bygg, PR, SC, TEL, mat, tiles, rough, env, post, mats, wrap, cv, boj, SVANG };
})();
