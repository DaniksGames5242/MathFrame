[
description="{info}"
field width=20; field height=13;
show grid=false; show axes=false;
camera type=fixed;
float v=0.75; float wx=0; float axisN=1; string info="";
new UI {name="s"; type=slider; label="Изменение масштаба для C′"; variable=v; min=0; max=1; step=0.25; default=0.75}
new UI {name="h"; type=button; label="Единая гомотетия"; action="v=0"}
new UI {name="n"; type=button; label="Разные масштабы"; action="v=0.75"}
float tx=0; float ty=0; float tw=0;
Function cross(x1,y1,w1,x2,y2,w2){ tx=y1*w2-y2*w1; ty=w1*x2-w2*x1; tw=x1*y2-x2*y1; }
new Point {name="A"; pos=(-3,-2); dynamic=false; collision=false; active=true; text=true("A")}
new Point {name="B"; pos=(3,-2); dynamic=false; collision=false; active=true; text=true("B")}
new Point {name="C"; pos=(-1,3); dynamic=false; collision=false; active=true; text=true("C")}
new Point {name="O"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("O")}
new Point {name="Ap"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("Ap"); color=#22c55e}
new Point {name="Bp"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("Bp"); color=#22c55e}
new Point {name="Cp"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("Cp"); color=#22c55e}
new Point {name="Y"; pos=(0,0); dynamic=false; collision=false; active=axisN > 0.5; text=true("Y"); color=#f59e0b}
new Point {name="Z"; pos=(0,0); dynamic=false; collision=false; active=axisN > 0.5; text=true("Z"); color=#f59e0b}
new Line {name="s0"; pos=(A,B); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="p0"; pos=(Ap,Bp); color=#22c55e; thickness=2; interact=false; active=true}
new Line {name="ray0"; pos=(O,A); color=#94a3b8; thickness=1; interact=false; active=true}
new Line {name="s1"; pos=(B,C); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="p1"; pos=(Bp,Cp); color=#22c55e; thickness=2; interact=false; active=true}
new Line {name="ray1"; pos=(O,B); color=#94a3b8; thickness=1; interact=false; active=true}
new Line {name="s2"; pos=(C,A); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="p2"; pos=(Cp,Ap); color=#22c55e; thickness=2; interact=false; active=true}
new Line {name="ray2"; pos=(O,C); color=#94a3b8; thickness=1; interact=false; active=true}
new Curve {name="axis";type=parametric;x="20*t-10";y="wx";color=#3b82f6;thickness=3;segments=40;active=axisN>0.5}
Update {
Ap.pos.x=-1.8; Ap.pos.y=-1.2; Bp.pos.x=1.8; Bp.pos.y=-1.2;
Cp.pos.x=-(0.6+v); Cp.pos.y=3*(0.6+v);
cross(B.pos.x,B.pos.y,1,C.pos.x,C.pos.y,1); float ax=tx; float ay=ty; float aw=tw;
cross(Bp.pos.x,Bp.pos.y,1,Cp.pos.x,Cp.pos.y,1); float bx=tx; float by=ty; float bw=tw;
cross(C.pos.x,C.pos.y,1,A.pos.x,A.pos.y,1); float cx=tx; float cy=ty; float cw=tw;
cross(Cp.pos.x,Cp.pos.y,1,Ap.pos.x,Ap.pos.y,1); float dx=tx; float dy=ty; float dw=tw;
cross(ax,ay,aw,bx,by,bw); float yx=tx; float yy=ty; float yw=tw;
cross(cx,cy,cw,dx,dy,dw); float zx=tx; float zy=ty; float zw=tw;
axisN=0; Y.active=false; Z.active=false;
if(v==0){info="**Единая гомотетия.** Все три пары соответствующих сторон параллельны. Три точки пересечения лежат на прямой на бесконечности W = 0."; return;}
axisN=1; Y.active=true; Z.active=true; Y.pos.x=yx/yw; Y.pos.y=yy/yw; Z.pos.x=zx/zw; Z.pos.y=zy/zw; wx=Y.pos.y;
info="**Треугольники перспективны из O.** X — горизонтальное направление пары AB и A′B′. Высоты двух конечных пересечений: Y = "+format(Y.pos.y,2)+", Z = "+format(Z.pos.y,2)+". Разность = "+format(abs(Y.pos.y-Z.pos.y),6)+". Ось перспективности горизонтальна.";
}
]
