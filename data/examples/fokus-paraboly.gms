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
new UI {type=button;label="VF = 1/2";action="a=.5"}
new UI {type=button;label="VF = 1";action="a=1"}
new UI {type=button;label="VF = 2";action="a=2"}
new UI {type=button;label="VF = 3";action="a=3"}
new UI {type=button;label="Точка на ветви";action="u=2"}
new UI {type=button;label="Точка в вершине";action="u=0"}
Update {
 updateGeometry();
 info="Фокус F = ("+n(F.pos.x)+"; 0). VF = "+n(a)+"; от фокуса до директрисы p = "+n(2*a)+". MF = "+n(distanceF)+"; MH = "+n(distanceD)+".";
 if(u==0){info=info+" M совпала с вершиной, а не с фокусом.";}
}
]
