[
description="{info}"
field width=38; field height=27;
show grid=false; show axes=false;
camera type=fixed;
float p=0.85; float showAx=1; float ax0=0; float ay0=0; float axd=1; float ayd=0; string info="";
new UI {name="s"; type=slider; label="Смещение вершины E, радианы"; variable=p; min=0; max=0.95; step=0.05; default=0.85}
new UI {name="regular"; type=button; label="Правильный шестиугольник"; action="p=0"}
new UI {name="moving"; type=button; label="Сместить E"; action="p=0.9"}
float tx=0; float ty=0; float tw=0;
Function cross(x1,y1,w1,x2,y2,w2){ tx=y1*w2-y2*w1; ty=w1*x2-w2*x1; tw=x1*y2-x2*y1; }
new Point {name="O";pos=(0,0);dynamic=false;active=false}
new Circle {name="cc";center=O;radius=3.5;color=#64748b;thickness=2}
new Point {name="A"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("A"); color=#64748b}
new Point {name="B"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("B"); color=#64748b}
new Point {name="C"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("C"); color=#64748b}
new Point {name="D"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("D"); color=#64748b}
new Point {name="E"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("E"); color=#64748b}
new Point {name="F"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("F"); color=#64748b}
new Point {name="X"; pos=(0,0); dynamic=false; collision=false; active=showAx>0.5; text=true("X"); color=#f59e0b}
new Point {name="Y"; pos=(0,0); dynamic=false; collision=false; active=showAx>0.5; text=true("Y"); color=#f59e0b}
new Point {name="Z"; pos=(0,0); dynamic=false; collision=false; active=false; text=true("Z"); color=#f59e0b}
new Line {name="s0"; pos=(A,B); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s1"; pos=(B,C); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s2"; pos=(C,D); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s3"; pos=(D,E); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s4"; pos=(E,F); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s5"; pos=(F,A); color=#64748b; thickness=2; interact=false; active=true}
new Curve {name="pas";type=parametric;x="ax0+(100*t-50)*axd";y="ay0+(100*t-50)*ayd";color=#3b82f6;thickness=3;segments=40;active=showAx>0.5}
new Line {name="exa";pos=(A,X);color=#94a3b8;thickness=1;interact=false;active=showAx>0.5}
new Line {name="exd";pos=(D,X);color=#94a3b8;thickness=1;interact=false;active=showAx>0.5}
new Line {name="exb";pos=(B,Y);color=#94a3b8;thickness=1;interact=false;active=showAx>0.5}
new Line {name="exe";pos=(E,Y);color=#94a3b8;thickness=1;interact=false;active=showAx>0.5}
Update {
A.pos.x=3.5*cos(0*pi/3); A.pos.y=3.5*sin(0*pi/3);
B.pos.x=3.5*cos(1*pi/3); B.pos.y=3.5*sin(1*pi/3);
C.pos.x=3.5*cos(2*pi/3); C.pos.y=3.5*sin(2*pi/3);
D.pos.x=3.5*cos(3*pi/3); D.pos.y=3.5*sin(3*pi/3);
E.pos.x=3.5*cos(4*pi/3+p); E.pos.y=3.5*sin(4*pi/3+p);
F.pos.x=3.5*cos(5*pi/3); F.pos.y=3.5*sin(5*pi/3);
cross(A.pos.x,A.pos.y,1,B.pos.x,B.pos.y,1); float l0x=tx; float l0y=ty; float l0w=tw;
cross(B.pos.x,B.pos.y,1,C.pos.x,C.pos.y,1); float l1x=tx; float l1y=ty; float l1w=tw;
cross(C.pos.x,C.pos.y,1,D.pos.x,D.pos.y,1); float l2x=tx; float l2y=ty; float l2w=tw;
cross(D.pos.x,D.pos.y,1,E.pos.x,E.pos.y,1); float l3x=tx; float l3y=ty; float l3w=tw;
cross(E.pos.x,E.pos.y,1,F.pos.x,F.pos.y,1); float l4x=tx; float l4y=ty; float l4w=tw;
cross(F.pos.x,F.pos.y,1,A.pos.x,A.pos.y,1); float l5x=tx; float l5y=ty; float l5w=tw;
cross(l0x,l0y,l0w,l3x,l3y,l3w); float xx=tx; float xy=ty; float xw=tw;
cross(l1x,l1y,l1w,l4x,l4y,l4w); float yx=tx; float yy=ty; float yw=tw;
cross(l2x,l2y,l2w,l5x,l5y,l5w); float zx=tx; float zy=ty; float zw=tw;
showAx=0; X.active=false; Y.active=false; X.pos.x=0; X.pos.y=0; Y.pos.x=0; Y.pos.y=0;
if(abs(xw)<0.000001 && abs(yw)<0.000001 && abs(zw)<0.000001) {
 axd=0; ayd=0;
 info="**Правильный шестиугольник.** Противоположные стороны попарно параллельны. X, Y, Z — три разные точки на бесконечности. Прямая Паскаля: W = 0."; return;
}
X.pos.x=xx/xw; X.pos.y=xy/xw; Y.pos.x=yx/yw; Y.pos.y=yy/yw; X.active=true; Y.active=true;
ax0=X.pos.x; ay0=X.pos.y; float dx=Y.pos.x-ax0; float dy=Y.pos.y-ay0; float norm=sqrt(dx*dx+dy*dy);
axd=dx/norm; ayd=dy/norm; showAx=1;
float res=abs(xx*(yy*zw-zy*yw)-xy*(yx*zw-zx*yw)+xw*(yx*zy-zx*yy));
info="**Две конечные точки X и Y.** Третья Z остаётся на бесконечности: CD и FA параллельны. Синяя линия проходит через X и Y и имеет направление Z. Определитель трёх однородных точек = "+format(res,6)+".";
}
]
