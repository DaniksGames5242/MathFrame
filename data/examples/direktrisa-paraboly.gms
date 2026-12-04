[
description="{info}"
field width=16;field height=10;camera type=fixed;
show axes=true;show grid=true;
string info="";float a=1;float h=0;float k=0;float dx=1;float dy=0;float u=2;int valid=1;
Function n(z){if(abs(z)<.0001){return "0,00";}if(z<0){return "−"+format(-z,2);}return format(z,2);}
Function cx(t){float s=8*t-4;return h+dx*s*s/(4*a)+abs(dy)*s;}
Function cy(t){float s=8*t-4;return k+dy*s*s/(4*a)+abs(dx)*s;}
new Curve {name="parabola";type=parametric;x="cx(t)";y="cy(t)";segments=150;color=#2563eb;thickness=4;active=valid==1}
new Curve {name="directrix";type=parametric;x="h-dx*a+abs(dy)*(16*t-8)";y="k-dy*a+abs(dx)*(10*t-5)";segments=85;color=#7c3aed;thickness=4;active=valid==1}
new Point {name="F";pos=(1,0);dynamic=false;collision=false;color=#ea580c;text=true("F")}
new Point {name="V";pos=(0,0);dynamic=false;collision=false;color=#64748b;text=true("V");active=valid==1}
new Point {name="M";pos=(1,2);dynamic=false;collision=false;color=#2563eb;text=true("M");active=valid==1}
new Point {name="H";pos=(-1,2);dynamic=false;collision=false;color=#16a34a;text=true("H");active=valid==1}
new Line {name="MF";pos=(M,F);interact=false;color=#16a34a;thickness=3;active=valid==1}
new Line {name="MH";pos=(M,H);interact=false;color=#16a34a;thickness=3;active=valid==1}
float distanceF=0;float distanceD=0;
Function updateGeometry(){
 V.pos.x=h;V.pos.y=k;F.pos.x=h+dx*a;F.pos.y=k+dy*a;
 float long=u*u/(4*a);
 M.pos.x=h+dx*long+abs(dy)*u;M.pos.y=k+dy*long+abs(dx)*u;
 H.pos.x=h-dx*a+abs(dy)*u;H.pos.y=k-dy*a+abs(dx)*u;
 distanceF=sqrt((M.pos.x-F.pos.x)^2+(M.pos.y-F.pos.y)^2);
 distanceD=sqrt((M.pos.x-H.pos.x)^2+(M.pos.y-H.pos.y)^2);
 return 0;
}
float direct=-2;
new Curve {name="degenerateDirectrix";type=parametric;x="2";y="10*t-5";segments=50;color=#7c3aed;thickness=4;active=valid==0}
new Curve {name="locus";type=parametric;x="16*t-8";y="0";segments=70;color=#ea580c;thickness=4;active=valid==0}
new UI {type=button;label="Директриса x = −2";action="direct=-2"}
new UI {type=button;label="Директриса x = 1";action="direct=1"}
new UI {type=button;label="Директриса x = 3";action="direct=3"}
new UI {type=button;label="Фокус на директрисе";action="direct=2"}
Update {
 h=(2+direct)/2;u=1;valid=1;dx=1;
 if(direct>2){dx=-1;}
 a=abs(2-direct)/2;
 if(a<.001){
   valid=0;a=1;F.pos.x=2;F.pos.y=0;
   info="Фокус F лежит на директрисе x = 2. Невырожденной параболы нет: равноудалённые точки образуют прямую y = 0.";
 }else{
   updateGeometry();
   string side="вправо";
   if(dx<0){side="влево";}
   info="Фокус (2; 0); директриса x = "+n(direct)+". Вершина V = ("+n(h)+"; 0), ветвь "+side+". MF = "+n(distanceF)+"; MH = "+n(distanceD)+".";
 }
}
]
