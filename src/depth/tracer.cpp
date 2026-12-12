// CPU ray tracer for Lantern Depths. No platform imports. Each worker owns a
// separate BVH. World units are metres, radiance is linear until display().
using U=unsigned;
struct V{
 float x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
 V operator*(float b)const{return {x*b,y*b,z*b};}
 float at(int i)const{return i==0?x:i==1?y:z;}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float root(float a){return __builtin_sqrtf(a);}
float sq(float a){return a*a;}
float absf(float a){return __builtin_fabsf(a);}
V norm(V a){return a*(1/root(dot(a,a)+1.e-19f));}
float lo(float a,float b){return a<b?a:b;}
float hi(float a,float b){return a>b?a:b;}
float sat(float x){return lo(hi(x,0),1);}
V minv(V a,V b){return {lo(a.x,b.x),lo(a.y,b.y),lo(a.z,b.z)};}
V maxv(V a,V b){return {hi(a.x,b.x),hi(a.y,b.y),hi(a.z,b.z)};}
V mix(V a,V b,float f){return a+(b-a)*f;}
V white={1,1,1};
U seed;
U hash(U v){v=(v^(v>>16))*0x7feb352d;v=(v^(v>>15))*0x846ca68b;return v^(v>>16);}
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return float(seed>>8)/16777216;}
V jitter(){return {rnd()-.5f,rnd()-.5f,rnd()-.5f};}
float nz(U a){return float(hash(a)>>8)/16777216;}
float noise(float x,float y){
 float i=__builtin_floorf(x),j=__builtin_floorf(y);x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
 U k=U(int(i))+U(int(j))*17881u;
 return (nz(k)*(1-x)+nz(k+1)*x)*(1-y)+(nz(k+17881)*(1-x)+nz(k+17882)*x)*y;
}
float fb(float x,float y){return noise(x,y)*.53f+noise(x*2.7f,y*2.7f)*.27f+noise(x*6.4f,y*6.4f)*.14f+noise(x*16,y*16)*.06f;}
struct Tri{V a,b,c,color;float mat;};
struct Node{V l,h;int first,count;};
const int cap=210000;
Tri tri[cap];Node tree[cap*2];int used;
int build(int start,int n,int level=0){
 int id=used++;Node& b=tree[id];
 b.l=white*1e8f;b.h=white*-1e8f;
 for(int i=start;i<start+n;i++){
  Tri&t=tri[i];b.l=minv(b.l,minv(t.a,minv(t.b,t.c)));b.h=maxv(b.h,maxv(t.a,maxv(t.b,t.c)));
 }
 b.l=b.l-white*.0001f;b.h=b.h+white*.0001f;
 if(n>5&&level<38){
  V d=b.h-b.l;int ax=d.x>d.y?(d.x>d.z?0:2):(d.y>d.z?1:2);
  float split=(b.h.at(ax)+b.l.at(ax))*1.5f;
  int m=start;
  for(int j=start;j<start+n;j++)if((tri[j].a+tri[j].b+tri[j].c).at(ax)<split){
    Tri tmp=tri[j];tri[j]=tri[m];tri[m++]=tmp;
  }
  if(m==start||m==start+n)m=start+n/2;
  b.count=-ax;build(start,m-start,level+1);b.first=build(m,start+n-m,level+1);
 }else{
  b.first=start;b.count=n;
  for(int i=start;i<start+n;i++){tri[i].b=tri[i].b-tri[i].a;tri[i].c=tri[i].c-tri[i].a;}
 }
 return id;
}
struct Hit{int id;float t;};
template<bool shadow=false>
Hit cast(V o,V r,float far){
 V inv={1/(r.x+1e-18f),1/(r.y+1e-18f),1/(r.z+1e-18f)};
 int stack[48],sp=0;stack[sp++]=0;int id=-1;
 while(sp){
  int ix=stack[--sp];Node& b=tree[ix];
  V a=(b.l-o)*inv,h=(b.h-o)*inv,l=minv(a,h),u=maxv(a,h);
  if(hi(hi(l.x,l.y),hi(0,l.z))>lo(lo(u.x,u.y),lo(far,u.z)))continue;
  if(b.count<=0){
   bool neg=r.at(-b.count)<0;stack[sp++]=neg?ix+1:b.first;stack[sp++]=neg?b.first:ix+1;continue;
  }
  for(int i=b.first;i<b.first+b.count;i++){
   Tri&t=tri[i];V p=cross(r,t.c);float det=dot(t.b,p);if(absf(det)<1e-10f)continue;
   V s=o-t.a;float invDet=1/det,x=dot(s,p)*invDet;if(x<0||x>1)continue;
   V q=cross(s,t.b);float y=dot(r,q)*invDet;if(y<0||x+y>1)continue;
   float z=dot(t.c,q)*invDet;if(z<.001f||z>=far)continue;
   if(shadow) {if(t.mat==4)continue;return {i,z};}
   far=z;id=i;
  }
 }
 return {id,far};
}
struct Light{V pos,col;float radius;};
Light lights[12];int nl,mode;
V moon,eye,right,up,forward;
V sky(V r){
 float f=hi(.01f,r.y+.24f),x=r.x/f,y=r.z/f;
 float cloud=fb(x*2.5f,y*5+4);
 float k=1/(.003f+dot(r-moon,r-moon));
 V c=mix({.28f,.56f,.76f},{.012f,.04f,.107f},sat(r.y*1.65f+.14f));
 c=c*(.35f+cloud*.95f)+V{.61f,.93f,1.1f}*(k*.010f*(.36f+cloud));
 if(k>202)c=V{2.8f,3.8f,4.1f}*(.75f+fb(r.x*65,r.y*65));
 if(noise(x*520,y*520)>.966f)c=c+white*.5f;
 return c;
}
V shade(V r,Hit hit,int bounce,bool refine){
 if(hit.id<0)return mode==0?sky(r):V{.004f,.008f,.016f};
 Tri&t=tri[hit.id];V p=eye+r*hit.t;
 V n=norm(cross(t.b,t.c));if(dot(n,r)>0)n=n*-1;
 V al=t.color;int mat=int(t.mat);
 float x=p.x+p.z*.62f,y=p.y+p.z*.43f;
 float a=fb(x*2.6f,y*2.6f);
 float grain=noise(x*170,y*170);
 if(mat==1||mat==2){
  float u=mat==1?x:p.y,v=mat==1?p.y:p.x+p.z;
  al=al*(.32f+fb(u*2,v*93+noise(u*2,v*3)*3)*.84f+a*.42f+grain*.22f);
 }else if(mat==3||mat==7){
  float b=fb(x*18,y*18);al=al*(.14f+a*.85f+b*.62f+grain*.32f);
  n=norm(n+V{a-.5f,grain-.5f,b-.5f}*(mat==7?.024f:.27f));
 }else if(mat==5){
  al=al*(.61f+.8f*a);
 }else al=al*(.53f+a*.75f+grain*.24f);
 V org=p+n*.002f;
 float ao=1;
 if(refine&&!bounce){
  V dir=norm(n+norm(jitter())*.96f);
  auto near=cast<true>(org,dir,1.15f);
  if(near.id>=0)ao=.28f+.72f*near.t/1.15f;
 }
 V c=al*(mode==0?V{.17f,.315f,.47f}:mode==1?V{.172f,.187f,.22f}:V{.078f,.121f,.164f})*((.64f+.31f*n.y)*ao);
 if(mode==0){
  V l=norm(V{-.42f,.78f,.42f}+(refine?jitter()*.065f:V{}));
  float lam=dot(n,l);
  if(lam>0&&cast<true>(org,l,45).id<0)c=c+al*V{.44f,.645f,.93f}*lam;
 }
 for(int i=0;i<nl;i++){
  Light L=lights[i];V v=L.pos-org;float d2=dot(v,v);
  if(d2>L.radius*L.radius)continue;
  if(refine)v=v+jitter()*.105f;
  float dist=root(dot(v,v));V l=v*(1/dist);
  float lam=dot(n,l);if(lam<0)continue;
  float att=sq(1-d2/(L.radius*L.radius))/(.32f+d2);
  bool clear=cast<true>(org,l,dist-.035f).id<0;
  float spec=hi(0,dot(n,norm(l-r)));spec=sq(sq(sq(sq(spec))));
  c=c+(al*(clear?lam:.082f*ao)+white*(clear?spec*(mat==6?.7f:mat==7?.32f:.03f):0))*L.col*att;
 }
 if(mat==4)c=al*4;
 if(mat==7&&!bounce){
  V refl=norm(r-n*(2*dot(n,r))+V{a-.5f,0,grain-.5f}*.022f);
  V old=eye;eye=org;V mirror=shade(refl,cast(org,refl,90),1,false);eye=old;
  c=mix(c,mirror,.32f+.54f*sq(1+dot(n,r)));
 }
 if(mode==0){
  float depth=hi(0,hit.t-5);
  float mist=(.48f+1.12f*sat(1-p.y*.24f))*(.58f+.83f*fb(p.x*.22f+p.z*.12f,p.y*.98f));
  float density=depth*(.010f+.00083f*depth)*mist;
  float haze=1-1/sq(1+density*.66f);
  V fog={.084f,.24f,.37f};
  float glow=1/(.021f+dot(r-moon,r-moon));
  c=mix(c,fog*(.78f+glow*.043f),haze);
 }else c=mix(c,{.043f,.096f,.148f},sat((hit.t-4)*.045f));
 return c;
}
int display(float f){f=hi(0,f);return int(255*root(sat((f*(2.51f*f+.03f))/(f*(2.43f*f+.59f)+.14f))));}
U pixels[3000000];float params[128];
extern "C" {
void* geometry(){return tri;}
void* settings(){return params;}
void init(int count){
 used=0;build(0,count);
 mode=int(params[0]);nl=int(params[1]);moon=norm({params[2],params[3],params[4]});
 for(int i=0;i<nl;i++){
  float* s=params+5+i*7;lights[i]={{s[0],s[1],s[2]},{s[3],s[4],s[5]},s[6]};
 }
}
void* render(int w,int h,int start,int stop,int passes,int frame){
 V* view=(V*)(params+96);eye=view[0];forward=view[1];right=view[2];up=view[3];
 const int fixed=nl;
 if(params[108]>0 && nl<12)lights[nl++]={eye+V{0,-.32f,0},{3.8f,1.75f,.53f},7};
 int idx=0;
 for(int j=start;j<stop;j++)for(int i=0;i<w;i++){
  seed=hash(1+i+w*j+frame*331819u);
  V color={};
  for(int s=0;s<passes;s++){
   float x=(i+(passes>1||frame?rnd():.5f))*2/w-1,y=1-(j+(passes>1||frame?rnd():.5f))*2/h;
   V r=norm(forward+right*x+up*y);auto hit=cast(eye,r,90);
   V c=shade(r,hit,0,passes>1||frame);
   for(int k=0;k<nl;k++){
    V d=lights[k].pos-eye;float z=dot(r,d);if(lights[k].radius>=7||z<0||z>hit.t+.32f)continue;
    float dist=dot(d,d)-z*z;
    c=c+lights[k].col*(.006f/(.024f+hi(0,dist))+.005f/(.3f+hi(0,dist)));
   }
   color=color+c*((1-.17f*(x*x+y*y))/passes);
  }
  pixels[idx++]=0xff000000u|(display(color.z)<<16)|(display(color.y)<<8)|display(color.x);
 }
 nl=fixed;
 return pixels;
}
}
