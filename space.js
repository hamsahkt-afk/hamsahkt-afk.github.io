// The sky, alive. Every world is a true ball drawn on the spot from maps taken out of the Blender film, so the visitor
// can turn round it and fly from one to another without a single picture being swapped.
// World: x right, y away from the first view, z up. The planet of the film stands at the origin, radius 1.
window.Space=(()=>{
const TAU=Math.PI*2,SUN=(v=>v.map(x=>-x/Math.hypot(...v)))([.74,.42,-.36]),E=[1,.95,.92].map(x=>x*5.2/Math.PI);
// name, place, radius, tilt, spin (turns a second), how near to stand, rim of air
const W=[['ground',[0,0,0],1,[16,19,40],.0016,4.3,1.052],['giant',[10.5,9.5,2.2],2.9,[24,-14,0],.0022,8.6,1.04],['ice',[-11.5,4.5,-1.6],1.7,[10,20,0],.0018,5.2,1.04],['pearl',[8.6,-9.5,2.6],1.15,[20,12,0],.002,3.6,1.04],['far',[-8.5,-10.5,3.2],1.35,[-28,16,0],.0026,5.2,1.04],['small',[-2.5,14.5,5],.95,[20,12,0],.0022,3.1,1.04],['tiny',[3.2,12,-4.6],.6,[20,12,0],.003,2.1,1.04]].map(([n,c,r,t,s,d,a])=>({n,c,r,t,s,d,a}));
const MOON=[1.95,-.9,1.02],HERO=[[0,-7,.55],[0,-9.2,.75]];
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lim=(v,a,b)=>Math.min(b,Math.max(a,v)),near0=a=>Math.atan2(Math.sin(a),Math.cos(a)),ss5=t=>t*t*t*(t*(6*t-15)+10),R=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
// rows of the turning matrix Rz*Ry*Rx (body to world)
const rot=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return[[c*e,b*d*e-a*f,a*d*e+b*f],[c*f,b*d*f+a*e,a*d*f-b*e],[-d,b*c,a*c]]},deg=t=>rot(...t.map(v=>v*Math.PI/180)),cols=a=>[a[0][0],a[1][0],a[2][0],a[0][1],a[1][1],a[2][1],a[0][2],a[1][2],a[2][2]];
const QV=`#version 300 es
precision highp float;uniform vec4 Q,Wn;uniform mat3 V;out vec3 Di;void main(){vec2 q=mix(Q.xy,Q.zw,vec2(gl_VertexID&1,gl_VertexID>>1));gl_Position=vec4(q,0,1);vec2 t=Wn.xy+q*Wn.zw;Di=V*vec3(t,1.);}`;
const HEAD=`#version 300 es
precision highp float;precision highp sampler2D;in vec3 Di;out vec4 o;uniform vec3 L,E,Am;uniform float px;uniform mat3 V;
const float PI=3.14159265,TAU=6.2831853;
float h1(vec2 v){v=fract(v*vec2(.1031,.1030));v+=dot(v,v.yx+33.33);return fract((v.x+v.y)*v.x);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
// nebula, sun and the falling star
const BF=HEAD+`uniform sampler2D N;uniform vec3 Ma,Mb;uniform float Mk,Mw,Sg;
void main(){vec3 D=normalize(Di);float w=px/length(Di);vec2 u=vec2(.5+atan(D.x,D.y)/TAU,.5-asin(clamp(D.z,-1.,1.))/PI);float c=max(length(D.xy),.02);float l=log2(max(w*2048./TAU/c*.8,1e-3));float d=textureLod(N,u,max(l,0.)).r;d*=d;
 vec3 b=mix(vec3(.00271,.00461,.02815),vec3(.11337,.0813,.17863),d*.55)*mix(1.,1.4,Sg);
 float a=max(dot(D,L),0.);b+=vec3(.92,.88,1.)*(pow(a,9000.)*22.+pow(a,700.)*.8+pow(a,40.)*.10)*Sg;
 if(Mk>0.){vec3 s=Mb-Ma;float h=clamp(dot(D-Ma,s)/dot(s,s),0.,1.),r=length(D-Ma-s*h),q=Mw*(.12+.88*h*h);float e=length(D-Mb);b+=mix(vec3(.50,.36,.71),vec3(1.,.96,1.),h*h)*pow(h,2.4)*exp(-r*r/(q*q)*2.2)*1.5*Mk+vec3(1.,.97,1.)*(exp(-e*e/(Mw*Mw)*.7)*2.2+exp(-e*e/(Mw*Mw)*.06)*.16)*Mk;}
 o=vec4(b,1);}`;
const WF=d=>HEAD+d+`
uniform vec3 C,ax;uniform float r,ra,spin,fade;uniform mat3 M;uniform sampler2D A,S;
#ifdef RING
uniform sampler2D G;uniform vec3 rn;uniform vec2 rr;
#endif
#ifdef MAIN
uniform sampler2D c1,c2,mA,mS;uniform vec3 sp2,mC;
#endif
struct Uv{vec2 u,x,y;vec3 e,n;};
vec3 bx,by;
#ifdef MAIN
const float gain=.72;
#else
const float gain=.9;
#endif
Uv at(vec3 N,mat3 m,vec3 a,float s,float rad,float t,vec3 D){Uv q;vec3 l=N*m;q.u=vec2(atan(l.y,l.x)/TAU+.5-s,.5-asin(clamp(l.z,-1.,1.))/PI);q.e=normalize(cross(a,N)+1e-6);q.n=cross(N,q.e);float nd=min(dot(D,N),-.10);vec3 dx=t*(bx-D*dot(bx,N)/nd),dy=t*(by-D*dot(by,N)/nd);float c=max(length(l.xy),.03);vec2 k=vec2(1./(rad*c*TAU),-1./(rad*PI))*.8;q.x=vec2(dot(dx,q.e),dot(dx,q.n))*k;q.y=vec2(dot(dy,q.e),dot(dy,q.n))*k;return q;}
#ifdef LITE
// a modest graphics card: one level of detail for both directions, a little on the sharp side
vec3 tx(sampler2D T,Uv q){vec2 z=vec2(textureSize(T,0));vec2 a=q.x*z,b=q.y*z;float A=dot(a,a),B=dot(b,b);return textureLod(T,q.u,max(0.,.5*log2(sqrt(A*B)+1e-9)+.15)).rgb;}
vec2 line1(sampler2D G,float u,float l){return textureLod(G,vec2(u,.5),log2(max(l*float(textureSize(G,0).x),1.))).rg;}
#else
vec3 tx(sampler2D T,Uv q){return textureGrad(T,q.u,q.x,q.y).rgb;}
vec2 line1(sampler2D G,float u,float l){return textureGrad(G,vec2(u,.5),vec2(l,0),vec2(0,0)).rg;}
#endif
vec3 bend(vec3 N,Uv q,vec2 v,float k){v=v*2.-1.0039;v=v/(1.02-abs(v))*k;return normalize(N-q.e*v.x-q.n*v.y);}
float ggx(vec3 N,vec3 D,float ro){vec3 h=normalize(L-D);float a=ro*ro,a2=a*a,nh=max(dot(N,h),0.),x=nh*nh*(a2-1.)+1.;float nv=max(-dot(N,D),.05),nl=max(dot(N,L),0.);float g=.5/(mix(2.*nv*nl,nv+nl,a)+.001);return a2/(x*x)*g*nl*(.028+.972*pow(1.-max(dot(-D,h),0.),5.));}
#ifdef RING
vec2 band(vec3 P,vec3 gx,vec3 gy){vec3 v=P-C;float q=length(v);vec3 n=v/q;float k=1./(rr.y-rr.x);return line1(G,(q-rr.x)*k,length(vec2(dot(gx,n),dot(gy,n)))*k);}
float ringShade(vec3 P,float w){float dn=dot(L,rn),s=dot(C-P,rn)/dn;if(s<=0.)return 1.;float q=length(P+L*s-C);if(q<rr.x||q>rr.y)return 1.;float k=1./(rr.y-rr.x),l=w*k+.0015;return 1.-line1(G,(q-rr.x)*k,l).g;}
#else
float ringShade(vec3 P,float w){return 1.;}
#endif
#ifdef MAIN
void sheet(sampler2D X,float R1,float s1,float tc,float d2,float bl,float w,vec3 D,inout vec3 c,inout float T){float v=clamp((R1-bl)/w+.5,0.,1.);if(v<=0.)return;float s=tc-sqrt(max(R1*R1-d2,0.));vec3 N=normalize(D*s-C);Uv q=at(N,M,ax,s1,R1,s,D);vec3 k=tx(X,q);float a=k.b*v;if(a<=.003)return;vec3 n=bend(N,q,k.xy,.5);c+=T*a*vec3(.93,.92,.95)*(E*(.78*max(dot(n,L),0.)+.22*max(-dot(n,L),0.))*smoothstep(-.15,-.08,dot(N,L))*ringShade(D*s,w)+Am);T*=1.-a;}
#endif
void main(){float dl=length(Di);vec3 D=Di/dl;bx=V[0]*px/dl;by=V[1]*px/dl;float tc=dot(C,D),d2=dot(C,C)-tc*tc,bl=sqrt(max(d2,0.)),w=px*abs(tc)/dl;
 vec3 c=vec3(0);float T=1.;
 float tp=1e9,tr=1e9,tm=1e9;if(tc>0.&&bl<ra+w)tp=tc-sqrt(max(r*r-d2,0.));
#ifdef RING
 float den=dot(D,rn);vec3 Pr=vec3(0);if(abs(den)>1e-5){float t=dot(C,rn)/den;if(t>0.){Pr=D*t;float q=length(Pr-C);if(q>rr.x&&q<rr.y)tr=t;}}
#endif
#ifdef MAIN
 float mt=dot(mC,D),m2=dot(mC,mC)-mt*mt,mb=sqrt(max(m2,0.));if(mt>0.&&mb<.105+w)tm=mt-sqrt(max(.105*.105-m2,0.));
#endif
 for(int i=0;i<3;i++){float t=min(tp,min(tr,tm));if(t>1e8||T<.004)break;
  if(t==tp){tp=1e9;
   // air, where the light of the sun grazes the rim
   float ta=tc-sqrt(max(ra*ra-d2,0.));vec3 Na=normalize(D*ta-C);float nv=abs(dot(Na,D)),dn=dot(Na,L),cv=clamp((r-bl)/w+.5,0.,1.);
#ifdef MAIN
   float x=nv/.318,day=smoothstep(-.22,.55,dn),rim=smoothstep(0.,.8,x)*pow(1.-smoothstep(.75,3.1,x),1.6);c+=T*mix(vec3(.4085,.2952,.5729),vec3(.66,.64,.98),day)*rim*day*.80;
   sheet(c2,r*1.0125,sp2.z,tc,d2,bl,w,D,c,T);sheet(c1,r*1.0075,sp2.y,tc,d2,bl,w,D,c,T);
#else
   c+=T*vec3(.70,.66,.98)*smoothstep(0.,.24,nv)*pow(1.-smoothstep(.22,.95,nv),1.8)*smoothstep(-.15,.6,dn)*.5*(2.-cv);
#endif
   if(cv>0.){vec3 P=D*t,N=normalize(P-C);Uv q=at(N,M,ax,spin,r,t,D);vec3 a=tx(A,q),s=tx(S,q),n=bend(N,q,s.xy,gain);float fc=dot(N,L),l=max(dot(n,L),0.)*smoothstep(-.03,.06,fc)*ringShade(P,w);
    vec3 k=vec3(0);
#ifdef MAIN
    if(fc>0.){Uv z=q;vec3 lo=normalize(N+L*.0075/max(fc,.16))*M;vec2 u0=vec2(atan(lo.y,lo.x)/TAU+.5,.5-asin(clamp(lo.z,-1.,1.))/PI);z.x*=1.6;z.y*=1.6;z.u=u0-vec2(sp2.y,0);float cs=tx(c1,z).b*.92;z.u=u0-vec2(sp2.z,0);cs=1.-(1.-cs)*(1.-tx(c2,z).b*.8);l*=1.-cs;k=E*ggx(n,D,s.b)*(1.-cs)*smoothstep(0.,.1,fc)*ringShade(P,w);}
#endif
    c+=T*cv*(a*(E*l+Am)+k);T*=1.-cv;}
  }
#ifdef RING
  else if(t==tr){tr=1e9;vec3 gx=t*(bx-D*dot(bx,rn)/den),gy=t*(by-D*dot(by,rn)/den);vec2 g=band(Pr,gx,gy);float wr=px*t/dl,f=smoothstep(.005,.0012,wr/rr.x*1.42);if(f>0.){vec3 q=(Pr-C)*M/rr.x*600.;g.y*=1.+(ns(q.xy)-.5)*.6*f;}
   float dn=dot(rn,L),k=dn*den<0.?.55:.45;vec3 v=C-Pr;float s=dot(v,L),sh=1.;if(s>0.)sh=smoothstep(r*1.0075-.004*s-wr,r*1.0075+.004*s+wr,length(v-L*s));
   float a=min(g.y,.94);float uq=(length(Pr-C)-rr.x)/(rr.y-rr.x),tq=exp(-pow((uq-.80)/max(.006,wr/(rr.y-rr.x)*1.5+.004),2.));a=max(a,tq*.8);c+=T*a*mix(mix(vec3(.5849,.5019,.6725),vec3(.8936,.8622,.8544),g.x),vec3(.03,.8,.68),tq*.9)*(E*abs(dn)*k*sh+Am+tq*.25);T*=1.-a;}
#endif
#ifdef MAIN
  else{tm=1e9;float cv=clamp((.105-mb)/(px*mt/dl)+.5,0.,1.);vec3 N=normalize(D*t-mC);Uv q=at(N,mat3(1),vec3(0,0,1),0.,.105,t,D);vec3 n=bend(N,q,tx(mS,q).xy,1.);c+=T*cv*tx(mA,q)*(E*max(dot(n,L),0.)*smoothstep(-.03,.1,dot(N,L))+Am);T*=1.-cv;}
#endif
 }
 o=vec4(c,1.-T)*fade;}`;
const SV=`#version 300 es
precision highp float;in vec4 a;in vec2 b;uniform mat3 V;uniform vec4 Wn;uniform float H,tm,far_,calm;out vec3 k;out float z;
void main(){vec3 q=a.xyz*V;float s=b.x,i=float(gl_VertexID);float w=sin(tm*(1.1+1.7*fract(i*.618))+fract(i*.377)*6.283);float on=0.,f=1.;bool top=i<520.;
 if(calm<.5){if(top){f=1.-smoothstep(-.05,.45,w)*.97;on=max(0.,-w-.25)/.75;}else f=.62+.38*w;}
 float pix=s/Wn.w*H,d=max(pix*2.,1.5);if(i>=far_)f*=.6;gl_Position=q.z>0.?vec4((q.xy/q.z-Wn.xy)/Wn.zw,0,1):vec4(9,9,0,1);
 float g=d+1.5;if(top)g=max(g,(5.+10.*fract(i*.271))*H/540.*(.25+on));gl_PointSize=g;z=top?on:0.;k=vec3(fract(b.y),pix*pix*3.14*floor(b.y)*.01*f,g);}`;
const SF=`#version 300 es
precision highp float;in vec3 k;in float z;out vec4 o;void main(){vec2 v=(gl_PointCoord*2.-1.);float r=length(v)*k.z*.5,s=.62;float a=exp(-r*r/(2.*s*s))/(6.283*s*s)*k.y;if(z>0.){float c=max(0.,1.-sqrt(abs(v.x))-sqrt(abs(v.y)));a+=(c*c*1.6+exp(-dot(v,v)*26.)*.7)*z*z*.9;}o=vec4(mix(vec3(1.,.95,.93),vec3(.80,.78,1.),k.x)*a,0.);}`;
const RV=`#version 300 es
precision highp float;in vec3 a,n;uniform mat3 V,M;uniform vec4 Wn;uniform vec3 C;uniform float s;out vec3 p,N,q;void main(){q=a;p=M*a*s+C;N=M*n;vec3 e=p*V;gl_Position=vec4((e.xy-Wn.xy*e.z)/Wn.zw,e.z*1.001-.1,e.z);}`;
const RF=`#version 300 es
precision highp float;in vec3 p,N,q;out vec4 o;uniform vec3 L,E,Am;uniform sampler2D A,S;uniform mat3 M;uniform float fade;void main(){vec3 n=normalize(N),d=normalize(p),l=normalize(q);vec2 u=vec2(atan(l.y,l.x)/6.2831853+.5,.5-asin(clamp(l.z,-1.,1.))/3.14159265),u2=vec2(fract(u.x+.5),u.y);vec2 gx=dFdx(u),gy=dFdy(u),hx=dFdx(u2),hy=dFdy(u2);if(abs(hx.x)<abs(gx.x))gx=hx;if(abs(hy.x)<abs(gy.x))gy=hy;vec3 a=textureGrad(A,u,gx,gy).rgb;vec2 v=textureGrad(S,u,gx,gy).xy*2.-1.0039;v=v/(1.02-abs(v))*2.2;vec3 z=M*vec3(0,0,1),e=normalize(cross(z,n)+1e-5),f=cross(n,e);vec3 m=normalize(n-e*v.x-f*v.y);float nv=-dot(n,d),c=clamp(nv/max(fwidth(nv),1e-4),0.,1.)*fade;if(c<=.003)discard;o=vec4(a*(E*max(dot(m,L),0.)*smoothstep(-.05,.15,dot(n,L))+Am)*c,c);}`;
const PV='#version 300 es\nout vec2 p;void main(){p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
const LU=`uniform highp sampler3D Lt;uniform vec3 Lr;vec3 film(vec3 c){return texture(Lt,(clamp((log2(max(c,1e-5))-Lr.x)/(Lr.y-Lr.x),0.,1.)*(Lr.z-1.)+.5)/Lr.z).rgb;}`;
const GF='#version 300 es\nprecision highp float;in vec2 p;out vec4 o;uniform sampler2D A;uniform vec2 d;uniform float m;'+LU+`void main(){if(m>.5){vec3 s=vec3(0);for(int i=0;i<4;i++)s+=max(pow(film(texture(A,p+d*(vec2(i&1,i>>1)*2.-1.)).rgb),vec3(2.2))-.80,0.);o=vec4(s*.25,1);}else{vec3 s=texture(A,p).rgb;float w=1.;for(int i=1;i<5;i++){float k=exp(-float(i*i)/4.);s+=k*(texture(A,p+d*float(i)).rgb+texture(A,p-d*float(i)).rgb);w+=2.*k;}o=vec4(s/w,1);}}`;
const FF='#version 300 es\nprecision highp float;in vec2 p;out vec4 o;uniform sampler2D A,B,C;uniform float tm;'+LU+`
float h(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 l=pow(film(texture(A,p).rgb),vec3(2.2))+(texture(B,p).rgb*.22+texture(C,p).rgb*.20)*vec3(1.05,1,.98);vec2 v=p*2.-1.;l*=1.-.19*pow(dot(v,v)*.5,1.2);vec3 c=pow(clamp(l,0.,1.),vec3(1./2.2));float g=h(gl_FragCoord.xy+tm)+h(gl_FragCoord.xy+17.3+tm)-1.;o=vec4(c+g*(.0055*(1.-.55*dot(c,vec3(.333)))+.002),1);}`;
return({canvas:c,calm,small,ui,base='sp/'})=>{
 const gl=c.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)return null;
 if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const ext=gl.getExtension('EXT_texture_filter_anisotropic'),big=!small&&gl.getParameter(gl.MAX_TEXTURE_SIZE)>=6144;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const prog=(v,f)=>{const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);return{p,a,b}};
 const fin=q=>{if(q.L)return q;if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw Error((gl.getShaderInfoLog(q.a)||'')+(gl.getShaderInfoLog(q.b)||'')+gl.getProgramInfoLog(q.p));const L={},n=gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(q.p,i).name;L[u]=gl.getUniformLocation(q.p,u)}q.L=L;return q};
 const who=gl.getExtension('WEBGL_debug_renderer_info'),card=who?String(gl.getParameter(who.UNMASKED_RENDERER_WEBGL)):'',weak=small||/Intel|Iris|UHD|Mali|Adreno|PowerVR|SwiftShader|Vega|Radeon\(TM\) Graphics/i.test(card),lite=weak?'\n#define LITE\n':'\n';
 let PG=null;const progs=()=>PG||(PG={bg:prog(QV,BF),main:prog(QV,WF(lite+'#define MAIN\n#define RING')),ring:prog(QV,WF(lite+'#define RING')),ball:prog(QV,WF(lite)),star:prog(SV,SF),rock:prog(RV,RF),blur:prog(PV,GF),out:prog(PV,FF)});
 const bmp=async b=>{try{return await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch(e){const i=new Image;i.src=URL.createObjectURL(b);await i.decode();return i}};
 const grab_=async n=>{const r=await fetch(base+n);if(!r.ok)throw Error(n);return r},breath=()=>new Promise(r=>setTimeout(r,on?30:16));
 const T={};const tex=async(k,f,srgb,wrap=1)=>{if(T[k])return;while(window.__filmOn||window.__noHi)await new Promise(r=>setTimeout(r,400));const b=await bmp(await(await grab_(f)).blob());await breath();const t=gl.createTexture(),w=b.width,h=b.height,rows=w>4000?128:256;gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(w,h)))+1,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,w,h);let t0_=performance.now();for(let y=0;y<h;y+=rows){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,w,Math.min(rows,h-y),gl.RGBA,gl.UNSIGNED_BYTE,b);gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);if(performance.now()-t0_>(on?5:9)){await new Promise(r=>document.hidden?setTimeout(r,6):requestAnimationFrame(()=>r()));t0_=performance.now()}}gl.bindTexture(gl.TEXTURE_2D,t);b.close&&b.close();gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,small?4:8);T[k]=t};
 const one=(r,g,b)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([r,g,b,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);return t};let dA,dS;
 let sky=null,star=null,rocks=null,lut=null,core=null;
 const floats=(p,n,s,d)=>{const l=gl.getAttribLocation(p,n);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0)};
 const setup=async()=>{const G=progs(),pc=gl.getExtension('KHR_parallel_shader_compile');if(pc)for(const k in G){while(!gl.getProgramParameter(G[k].p,pc.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,20))}for(const k in G){fin(G[k]);await breath()}
  dA=one(150,130,170);dS=one(128,128,160);sky=await(await grab_('sky.json')).json();const s=sky.stars,n=s.length/6,X=small?1200:3600,a=new Float32Array((n+X)*4),b=new Float32Array((n+X)*2);
  for(let i=0;i<n;i++){const j=i*6,v=nrm([s[j],s[j+1],s[j+2]]);a.set([...v,1],i*4);b.set([s[j+3]/1e4/60,s[j+4]+s[j+5]/100],i*2)}
  for(let i=0;i<X;i++){const z=2*R(i*3+2)-1,q=6.283*R(i*5+9),r=Math.sqrt(1-z*z);a.set([r*Math.cos(q),r*Math.sin(q),z,1],(n+i)*4);b.set([(.007+.006*R(i+77))/60,90+R(i+5)*.98],(n+i)*2)}
  star={n:n+X,far:n,v:gl.createVertexArray()};gl.bindVertexArray(star.v);floats(G.star.p,'a',4,a);floats(G.star.p,'b',2,b);
  const V=sky.v,N=V.length/3,ix=new Uint16Array(sky.f),ib=gl.createBuffer(),shapes=sky.r.map(r=>{const p=new Float32Array(N*3),nn=new Float32Array(N*3);for(let i=0;i<N;i++){const k=r[i]/1e3/9999;p[i*3]=V[i*3]*k;p[i*3+1]=V[i*3+1]*k;p[i*3+2]=V[i*3+2]*k*.74}for(let f=0;f<ix.length;f+=3){const q=[ix[f],ix[f+1],ix[f+2]],[A,B,C]=q.map(i=>[p[i*3],p[i*3+1],p[i*3+2]]),m=cross(sub(B,A),sub(C,A));q.forEach(i=>{nn[i*3]+=m[0];nn[i*3+1]+=m[1];nn[i*3+2]+=m[2]})}for(let i=0;i<N;i++){const l=Math.hypot(nn[i*3],nn[i*3+1],nn[i*3+2])||1;nn[i*3]/=l;nn[i*3+1]/=l;nn[i*3+2]/=l}
   const v=gl.createVertexArray();gl.bindVertexArray(v);floats(G.rock.p,'a',3,p);floats(G.rock.p,'n',3,nn);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);return v});gl.bindVertexArray(shapes[0]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
  rocks=sky.st.map((q,i)=>({v:shapes[q.m],p:q.p,s:q.s,r:q.r,w:(R(i+3)-.5)*.16,n:ix.length}));
  for(const w of W){const d=sky.d.find(d=>Math.hypot(d[0]-w.c[0],d[1]-w.c[1],d[2]-w.c[2])<.01);w.M=deg(w.t);if(d){w.rn=[d[3],d[4],d[5]];w.rr=[d[6],d[7]]}w.R=w.rr?w.rr[1]:w.r*w.a}
  W[0].R=2.48;W.forEach((w,i)=>{w.max=Math.min(w.d*(tall()?2:1.75),...W.filter((_,j)=>j!==i).map(q=>len(sub(q.c,w.c))-1.7*q.r));w.min=w.r*1.42});
  const l=await bmp(await(await grab_('lut.png')).blob()),cv=document.createElement('canvas'),Nn=sky.lut[2];cv.width=Nn;cv.height=Nn*Nn;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(l,0,0);lut=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,lut);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,Nn,Nn,Nn,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(x.getImageData(0,0,Nn,Nn*Nn).data.buffer));for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,q,gl.LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,q,gl.CLAMP_TO_EDGE)};
 let base0=null,more=null;const m=k=>big&&k?'':'_m';
 const load=()=>core||(core=(async()=>{await(base0||(base0=setup().catch(e=>{base0=null;throw e})));await tex('ring','ring.png',0,0);await tex('neb','neb.jpg',0);await tex('ground_a',`ground_a${m(1)}.jpg`,1);await tex('ground_s',`ground_s${m(1)}.jpg`,0);await tex('c1',`c1${m(1)}.jpg`,0);await tex('c2',`c2${m(0)}.jpg`,0);await tex('moon_a',`moon_a${m(1)}.jpg`,1);await tex('moon_s',`moon_s${m(1)}.jpg`,0);
  more=(async()=>{await tex('rock_a',`rock_a${m(1)}.jpg`,1);await tex('rock_s',`rock_s${m(0)}.jpg`,0);for(const[n,a,s]of[['giant',1,0],['small',1,1],['ice',1,1],['tiny',1,1],['pearl',1,1],['far',1,0]]){await tex(n+'_a',`${n}_a${m(a)}.jpg`,1);await tex(n+'_s',`${n}_s${m(s)}.jpg`,0)}})().catch(()=>{});return true})().catch(e=>{core=null;throw e}));
 // once the visitor has gone down to the palace the graphics card gets its room back
 const release=()=>{if(on||!core)return;const p=core;p.then(()=>more).then(()=>{if(on||core!==p)return;for(const k in T){gl.deleteTexture(T[k]);delete T[k]}W.forEach(w=>w.f=0);core=null;if(rt)drop()}).catch(()=>{})};
 // ---- where the light is gathered before the film sees it
 let rt=null;const target=(w,h,z)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d=null;if(z){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d)}return{t,f,d,w,h}};
 const drop=()=>{Object.values(rt).forEach(r=>{gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f);r.d&&gl.deleteRenderbuffer(r.d)});rt=null};
 const targets=()=>{if(rt&&rt.m.w===c.width&&rt.m.h===c.height)return rt;if(rt)drop();const w=c.width,h=c.height,q=n=>[Math.max(1,Math.round(w/n)),Math.max(1,Math.round(h/n))];return rt={m:target(w,h,1),a:target(...q(4)),b:target(...q(4)),d:target(...q(16)),e:target(...q(16))}};
 // ---- the eye
 let on=0,foc=0,az=0,el=0,dist=7,win=[0,0,1,1],pos=[0,-7,0],look=[0,1,0],H0=1,drag=0,va=0,ve=0,hold=0,zh=0,dT=0,job=null,idle=0,auto=0,ql=1,last=0,w0=1,h0=1,clock=0,spinK=0;
 const tall=()=>innerWidth/innerHeight<.8,view0=()=>{const a=innerWidth/innerHeight,h=tall()?.58:a<1.3?.46:.37;return[0,0,h*a,h]},near_=i=>Math.min(W[i].max,W[i].d*(tall()?1.34:1));
 const place=(i,a,e,d)=>[W[i].c[0]+Math.sin(a)*Math.cos(e)*d,W[i].c[1]-Math.cos(a)*Math.cos(e)*d,W[i].c[2]+Math.sin(e)*d];
 const polar=(i,p)=>{const v=sub(p,W[i].c),d=len(v);return[Math.atan2(v[0],-v[1]),Math.asin(v[2]/d),d]};
 const size=()=>{const d=Math.min(devicePixelRatio||1,small?2:3);w0=innerWidth;h0=innerHeight;const cap=weak?Math.sqrt(1.15e6*w0/h0):3840;c.width=Math.max(2,Math.round(Math.min(cap,w0*d)*ql));c.height=Math.max(2,Math.round(c.width*h0/w0));if(!job&&H0<.5)win=view0()};
 const axes=f=>{const r=nrm(cross(f,[0,0,1]));return[r,cross(r,f),f]};
 let met=null;const meteor=(t,v)=>{const T0=4.6,k=Math.floor(t/T0);if(!met||met.k!==k){const b=k%3===0,s=R(k*7+3)>.5?1:-1,x=(R(k*5+1)-.5)*1.2,y=.25+.55*R(k*9+2),g=(b?.16:.35)+.3*R(k*11),p=(x,y)=>nrm(add(add(v[2],v[0],x*win[2]),v[1],y*win[3]));met={k,b,d:b?2.4:.9+.4*R(k),o:.2+1.2*R(k*13),a:p(x-s*(b?1.4:.5),y+.1),z:p(x+s*(b?1.5:.9),y-g*(b?2:1.6)),L:b?.30:.17}}const f=(t-k*T0-met.o)/met.d;if(f<=0||f>=1)return 0;const e=met.b?f:1-Math.pow(1-f,1.5),h=nrm(add(met.a.map(v=>v*(1-e)),met.z,e)),u=nrm(sub(met.z,met.a));return{h,t:add(h,u,-met.L*Math.min(1,f*5)-1e-3),w:met.b?.0075:.0042,k:Math.min(1,f*7)*Math.min(1,(1-f)*3)}};
 const bind=(n,t,l,k=gl.TEXTURE_2D)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(k,t);gl.uniform1i(l,n)};
 // the part of the screen a ball can touch
 const span=(x,z,r)=>{const a=Math.atan2(x,z),d=Math.hypot(x,z);if(d<=r*1.01)return null;const b=Math.asin(r/d),q=1.45;return[Math.tan(lim(a-b,-q,q)),Math.tan(lim(a+b,-q,q)),a-b>q||a+b<-q]};
 const box=(q,r)=>{if(q[2]<-r)return null;const x=span(q[0],q[2],r),y=span(q[1],q[2],r);if(x&&x[2]||y&&y[2])return null;const p=3/c.width,b=[x?(x[0]-win[0])/win[2]-p:-1,y?(y[0]-win[1])/win[3]-p:-1,x?(x[1]-win[0])/win[2]+p:1,y?(y[1]-win[1])/win[3]+p:1].map(v=>lim(v,-1,1));return b[0]<b[2]&&b[1]<b[3]?b:null};
 let dt_=0;const draw=()=>{const G=progs(),r=targets(),v=axes(look),vm=v.flat(),t=clock,px=2*win[3]/c.height,Am=[.075,.07,.14].map((x,i)=>x*1.4*(1-H0)+[.02,.022,.05][i]*H0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,r.m.f);gl.viewport(0,0,c.width,c.height);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(null);
  const common=q=>{gl.useProgram(q.p);const L=q.L;gl.uniformMatrix3fv(L.V,false,vm);gl.uniform4fv(L.Wn,win);if(L.L)gl.uniform3fv(L.L,SUN);if(L.E)gl.uniform3fv(L.E,E);if(L.Am)gl.uniform3fv(L.Am,Am);if(L.px)gl.uniform1f(L.px,px);return L};
  let L=common(G.bg);gl.uniform4f(L.Q,-1,-1,1,1);bind(0,T.neb,L.N);gl.uniform1f(L.Sg,1-H0);const mt=calm?0:meteor(t,v);gl.uniform1f(L.Mk,mt?mt.k:0);if(mt){gl.uniform3fv(L.Ma,mt.t);gl.uniform3fv(L.Mb,mt.h);gl.uniform1f(L.Mw,mt.w*(tall()?1.5:1))}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);L=common(G.star);gl.uniform1f(L.H,c.height*.5);gl.uniform1f(L.tm,t);gl.uniform1f(L.far_,star.far);gl.uniform1f(L.calm,calm?1:0);gl.bindVertexArray(star.v);gl.drawArrays(gl.POINTS,0,star.n);gl.bindVertexArray(null);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const items=[];W.forEach((w,i)=>{const q=sub(w.c,pos);items.push({d:len(q),w,i,q})});if(T.rock_s)rocks.forEach(k=>{const q=sub(k.p,pos),d=len(q);if(dot(q,look)>0)items.push({d,k,q})});items.sort((a,b)=>b.d-a.d);
  for(const it of items){
   if(it.k){const k=it.k,f=lim((it.d-.7)/1.1,0,1)*(1-H0);if(f<=0)continue;L=common(G.rock);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.uniformMatrix3fv(L.M,false,cols(rot(k.r[0]+t*k.w,k.r[1]+t*k.w*.7,k.r[2])));gl.uniform3fv(L.C,it.q);gl.uniform1f(L.s,k.s);gl.uniform1f(L.fade,f);bind(0,T.rock_a,L.A);bind(1,T.rock_s,L.S);gl.bindVertexArray(k.v);gl.drawElements(gl.TRIANGLES,k.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindVertexArray(null);continue}
   const w=it.w,e=v.map(a=>dot(a,it.q)),b=box(e,w.R);if(!b)continue;const main=!it.i;if(!main&&T[w.n+'_s'])w.f=Math.min(1,(w.f||0)+dt_*.9);const f=main?1:(1-H0)*ss5(w.f||0);if(f<=0)continue;L=common(main?G.main:w.rr?G.ring:G.ball);gl.uniform4fv(L.Q,b);gl.uniform3fv(L.C,it.q);gl.uniform1f(L.r,w.r);gl.uniform1f(L.ra,w.r*w.a);gl.uniform1f(L.fade,f);gl.uniformMatrix3fv(L.M,false,cols(w.M));gl.uniform3f(L.ax,w.M[0][2],w.M[1][2],w.M[2][2]);const s=spinK*w.s;gl.uniform1f(L.spin,s%1);
   bind(0,T[w.n+'_a']||dA,L.A);bind(1,T[w.n+'_s']||dS,L.S);if(w.rr){bind(2,T.ring,L.G);gl.uniform3fv(L.rn,w.rn);gl.uniform2fv(L.rr,w.rr)}if(main){bind(3,T.c1,L.c1);bind(4,T.c2,L.c2);bind(5,T.moon_a,L.mA);bind(6,T.moon_s,L.mS);gl.uniform3f(L.sp2,0,(s*2)%1,(s*3)%1);gl.uniform3fv(L.mC,sub(MOON,pos))}gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  // the lens and the film
  gl.disable(gl.BLEND);const B=G.blur,pass=(dst,src,x,y,m)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.useProgram(B.p);bind(0,src.t,B.L.A);bind(1,lut,B.L.Lt,gl.TEXTURE_3D);gl.uniform3fv(B.L.Lr,sky.lut);gl.uniform2f(B.L.d,x,y);gl.uniform1f(B.L.m,m);gl.drawArrays(gl.TRIANGLES,0,3)},cw=c.width;
  pass(r.a,r.m,1/r.m.w,1/r.m.h,1);const k=Math.max(.6,.0015*cw/4/1.414),q=Math.max(.6,.010*cw/16/1.414);pass(r.d,r.a,.3/r.d.w,.3/r.d.h,0);pass(r.b,r.a,k/r.a.w,0,0);pass(r.a,r.b,0,k/r.a.h,0);pass(r.e,r.d,q/r.d.w,0,0);pass(r.d,r.e,0,q/r.d.h,0);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,c.width,c.height);const O=G.out;gl.useProgram(O.p);bind(0,r.m.t,O.L.A);bind(1,lut,O.L.Lt,gl.TEXTURE_3D);bind(2,r.a.t,O.L.B);bind(3,r.d.t,O.L.C);gl.uniform3fv(O.L.Lr,sky.lut);gl.uniform1f(O.L.tm,calm?0:(t*60|0)%97);gl.drawArrays(gl.TRIANGLES,0,3)};
 // ---- moving
 const heroLook=()=>nrm(sub([0,0,0],pos)),orbit=()=>{pos=place(foc,az,el,dist);look=nrm(sub(W[foc].c,pos))};
 // a smooth line from here to there that bows out round any world in its way
 const line=(a,b)=>{const off=[],at=t=>{let p=add(a.map(v=>v*(1-t)),b,t);for(const[v,tc]of off){const u=t<tc?.5*t/tc:.5+.5*(t-tc)/(1-tc);p=add(p,v,Math.sin(Math.PI*u)**2)}return p};for(let n=0;n<4;n++){let worst=null;for(const w of W){const need=w.R*1.12+.35,q=Math.min(need,Math.min(len(sub(a,w.c)),len(sub(b,w.c)))*.96);for(let i=2;i<39;i++){const t=i/40,v=sub(at(t),w.c),d=len(v);if(d<q&&(!worst||q-d>worst.m))worst={m:q-d,v,t:lim(t,.15,.85)}}}if(!worst)break;const dir=nrm(sub(b,a));let u=sub(worst.v,dir.map(x=>x*dot(worst.v,dir)));if(len(u)<.15)u=cross(dir,[0,0,1]);u=nrm(u);off.push([u.map(x=>x*(worst.m*1.5+.2)),worst.t])}return at};
 const K_={m:1.3,r:.5,s:.8,t:.35,w:.38};
 // from world to world: swing round this one until the next shows beside it, then pass it and go; one of the two is always in the picture
 const way=(A,B)=>{const ang=(p)=>{const a=nrm(sub(W[A].c,p)),b=nrm(sub(W[B].c,p));return Math.acos(lim(dot(a,b),-1,1))},most=K_.m*Math.atan(view0()[2])+K_.r*Math.asin(W[A].r/Math.max(dist*1.12,W[A].d)),d1=Math.max(dist*1.12,W[A].d),e1=lim(el,-.12,.34);let k=0;for(;k<3.2;k+=.04){if(ang(place(A,az+k,e1,d1))<most)break;if(ang(place(A,az-k,e1,d1))<most){k=-k;break}}if(Math.abs(k)>3.15)k=Math.PI;const a0=az,e0=el,d0=dist;return{k,arc:e=>place(A,a0+k*e,e0+(e1-e0)*e,d0+(d1-d0)*e)}};
 const go=(i,goal,ms,w1,h1)=>new Promise(res=>{const p0=[...pos],w_=[...win],H1=H0,A=foc,far=i!==A&&H0<.5,wy=far?way(A,i):null,Q=far?wy.arc(1):p0,at=line(Q,goal),t0=performance.now(),me=job={},sK=spinK,ang=v=>[Math.atan2(v[0],v[1]),Math.asin(lim(v[2]/len(v),-1,1))],A0=ang(look);let wrap=null,wrap0=null;if(far)ms+=Math.abs(wy.k)*800+400;const s1=Math.min(.6,(Math.abs(wy?wy.k:0)*1000+700)/ms),s0=s1*K_.s;idle=0;auto=0;va=ve=0;ui.busy(true);
   const spinTo=h1?Math.round(sK*W[0].s)/W[0].s:null;
   me.step=n=>{const t=calm?1:lim((n-t0)/ms,0,1),e=ss5(t),a=far?ss5(lim((t-s1*K_.t)/K_.w,0,1)):ss5(lim(t/.78,0,1)),p=far?add(wy.arc(ss5(lim(t/s1,0,1))),sub(at(ss5(lim((t-s0)/(1-s0),0,1))),Q)):at(e),A1=ang(sub(W[i].c,p));let d=near0(A1[0]-A0[0]);if(wrap!==null)d=wrap+near0(d-wrap);wrap=d;let y0=A0[0],q0=A0[1];if(far){const z=ang(sub(W[A].c,p));let o=near0(z[0]-y0);if(wrap0!==null)o=wrap0+near0(o-wrap0);if(a<1){wrap0=o;me.o=o;me.q=z[1]}y0+=me.o;q0=me.q;d=near0(A1[0]-y0)}const y=y0+d*a,q=q0+(A1[1]-q0)*a;pos=p;look=[Math.sin(y)*Math.cos(q),Math.cos(y)*Math.cos(q),Math.sin(q)];win=w1.map((v,k)=>w_[k]+(v-w_[k])*e);H0=H1+(h1-H1)*ss5(lim(h1?t*1.15-.15:t*1.6,0,1));if(spinTo!==null)spinK=sK+(spinTo-sK)*e;
    if(t>=1){foc=i;[az,el,dist]=polar(i,pos);dT=dist;job=null;ui.busy(false);res(true)}}});
 const fly=i=>{if(job||!on||i===foc||!W[i])return Promise.resolve(false);const w=W[i],v=sub(pos,w.c),d=len(v),e=lim(Math.asin(v[2]/d)*.5,-.35,.42),a=Math.atan2(v[0],-v[1])+.35*(R(i*3+foc)>.5?1:-1),g=place(i,a,e,near_(i));return go(i,g,2300+len(sub(g,pos))*135,view0(),0)};
 const home=w1=>{const wait=()=>{if(!on)return Promise.resolve(false);if(job)return new Promise(r=>setTimeout(()=>r(wait()),60));const g=HERO[tall()?1:0];return go(0,g,Math.min(4200,1500+len(sub(g,pos))*190),w1,1)};return wait()};
 // ---- hands
 const P=new Map();let moved=0,pinch=0,pt=0,tapAt=[0,0];
 const ray=(x,y)=>{const v=axes(look),a=win[0]+(x/w0*2-1)*win[2],b=win[1]+(1-y/h0*2)*win[3];return nrm(add(add(v[2],v[0],a),v[1],b))};
 const hit=(x,y)=>{const d=ray(x,y);let best=-1,bt=1e9;W.forEach((w,i)=>{const q=sub(w.c,pos),t=dot(q,d),b=Math.sqrt(Math.max(0,dot(q,q)-t*t)),r=Math.max(w.r*1.25,t*win[3]*(small?.09:.05));if(t>0&&b<r&&t<bt){bt=t;best=i}});return best};
 const down=e=>{if(!on)return;P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){moved=0;tapAt=[e.clientX,e.clientY];va=ve=0;pt=performance.now()}else{moved=99;pinch=0}idle=0;auto=0;if(e.target===c)try{c.setPointerCapture(e.pointerId)}catch(_){}};
 const move=e=>{if(!on)return;const o=P.get(e.pointerId);if(!o){if(e.pointerType==='mouse'&&!job&&e.target===c){const h=hit(e.clientX,e.clientY);c.style.cursor=h>=0&&h!==foc?'pointer':''}return}const dx=e.clientX-o[0],dy=e.clientY-o[1];if(P.size===2){P.set(e.pointerId,[e.clientX,e.clientY]);const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&!job)dT=lim(dT*pinch/d,W[foc].min,W[foc].max);pinch=d;return}
  if(!drag){moved=Math.max(moved,Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1]));if(moved<7)return;drag=1;P.set(e.pointerId,[e.clientX,e.clientY]);return}
  P.set(e.pointerId,[e.clientX,e.clientY]);if(job)return;const k=(e.pointerType==='touch'?3.7:3.1)/Math.min(w0*.8,h0*1.25),n=performance.now(),dt=Math.max(6,n-pt)/1000;pt=n;az-=dx*k;el=lim(el+dy*k,-1.22,1.22);va=va*.55-dx*k/dt*.45;ve=ve*.55+dy*k/dt*.45};
 const up=e=>{if(!P.delete(e.pointerId)||P.size)return;idle=0;if(drag){drag=0;if(performance.now()-pt>90)va=ve=0;va=lim(va,-4,4);ve=lim(ve,-3,3);ui.turned();return}if(e.type==='pointercancel'||moved>7||job||!on)return;const i=hit(e.clientX,e.clientY);if(i>=0&&i!==foc){ui.turned();fly(i)}};
 c.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const keys={},KY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'f',ArrowDown:'b'};addEventListener('keydown',e=>{if(!on||e.ctrlKey||e.metaKey||e.altKey||!KY[e.key])return;e.preventDefault();keys[KY[e.key]]=1;idle=0});addEventListener('keyup',e=>{if(KY[e.key])keys[KY[e.key]]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
 addEventListener('wheel',e=>{if(!on||job)return;idle=0;dT=lim(dT*Math.exp(lim(e.deltaY,-120,120)*.0016),W[foc].min,W[foc].max)},{passive:true});
 let qn=0,qs=0;const pace=dt=>{if(document.hidden||!document.hasFocus()||dt>.12){qn=qs=0;return}qs+=dt;if(++qn<40)return;const a=qs/qn;qn=qs=0;if(a>.0235&&ql>.66){ql=Math.max(.66,ql*.86);size()}};
 const tick=(n,dt)=>{clock+=dt;if(!calm)spinK+=dt;
  if(job)job.step(n);else if(H0<.5){const t=(keys.r||0)-(keys.l||0)+hold,z=(keys.f||0)-(keys.b||0)+zh;if(t){va+=(t*.95-va)*(1-Math.exp(-dt*7));idle=0}else if(!drag){va*=Math.exp(-dt*2.1);ve*=Math.exp(-dt*2.6)}if(z){dT=lim(dT*Math.exp(-z*dt*.75),W[foc].min,W[foc].max);idle=0}
   if(!drag&&!t){idle+=dt;auto+=((idle>1.2&&!calm?1:0)-auto)*(1-Math.exp(-dt*.9))}else auto=0;if(!drag){az+=(va+.085*auto)*dt;el=lim(el+ve*dt,-1.22,1.22)}dist+=(dT-dist)*(1-Math.exp(-dt*4.5));orbit()}else look=heroLook()};
 const loop=n=>{if(!on)return;const raw=(n-last)/1000;pace(raw);last=n;dt_=Math.max(0,Math.min(.05,raw));tick(n,dt_);draw();requestAnimationFrame(loop)};
 addEventListener('resize',()=>on&&size());
 return{W,get on(){return!!on},get busy(){return!!job},get focus(){return foc},load,release,fly,home,hold:k=>{hold=k},zoom:k=>{zh=k},
  // opens exactly on the first picture, so the picture can melt into the living sky
  async open(w){await load();pos=[...HERO[tall()?1:0]];look=heroLook();win=[...w];H0=1;foc=0;[az,el,dist]=polar(0,pos);dT=dist;spinK=0;va=ve=hold=zh=0;P.clear();drag=0;idle=auto=0;job=null;on=1;size();last=performance.now();clock=last/1000%3600;draw();gl.finish();requestAnimationFrame(loop)},
  start(ms=3000){return go(0,place(0,.42,.20,near_(0)),ms,view0(),0)},
  grab(e){down(e);moved=8;drag=1},
  close(){on=0;job=null;P.clear();drag=0;ui.busy(false)},
  // for checking only: stand anywhere, draw once, hand the picture back
  still(o){if(o.foc!==undefined)foc=o.foc;az=o.az??az;el=o.el??el;dist=dT=o.d??dist;win=o.win||view0();H0=o.h||0;job=null;idle=-1e9;auto=0;va=ve=0;spinK=o.spin??spinK;if(o.h){pos=[...HERO[tall()?1:0]];look=heroLook()}else orbit();draw();const q=document.createElement('canvas');q.width=o.w||1600;q.height=Math.round(q.width*c.height/c.width);q.getContext('2d').drawImage(c,0,0,q.width,q.height);return q},
  state:()=>({foc,az,el,dist,pos,look,win,H0,ql,job:!!job,tex:Object.keys(T).length})}}
})();
