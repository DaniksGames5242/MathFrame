[
description="{info}"
field width=20; field height=13;
show grid=false; show axes=false;
camera type=fixed;
float p=0.3; string info="";
new UI {name="s"; type=slider; label="Смещение пятого касания, радианы"; variable=p; min=0; max=0.5; step=0.05; default=0.3}
new UI {name="regular"; type=button; label="Симметричное касание"; action="p=0"}
new UI {name="moving"; type=button; label="Сместить касание"; action="p=0.3"}
float tx=0; float ty=0; float tw=0;
Function cross(x1,y1,w1,x2,y2,w2){ tx=y1*w2-y2*w1; ty=w1*x2-w2*x1; tw=x1*y2-x2*y1; }
new Point {name="O";pos=(0,0);dynamic=false;active=false}
new Circle {name="cc";center=O;radius=3.2;color=#64748b;thickness=2}
new Point {name="A"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("A"); color=#64748b}
new Point {name="B"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("B"); color=#64748b}
new Point {name="C"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("C"); color=#64748b}
new Point {name="D"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("D"); color=#64748b}
new Point {name="E"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("E"); color=#64748b}
new Point {name="F"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("F"); color=#64748b}
new Point {name="P"; pos=(0,0); dynamic=false; collision=false; active=true; text=true("P"); color=#f59e0b}
new Line {name="s0"; pos=(A,B); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s1"; pos=(B,C); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s2"; pos=(C,D); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s3"; pos=(D,E); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s4"; pos=(E,F); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="s5"; pos=(F,A); color=#64748b; thickness=2; interact=false; active=true}
new Line {name="ad"; pos=(A,D); color=#3b82f6; thickness=3; interact=false; active=true}
new Line {name="be"; pos=(B,E); color=#f59e0b; thickness=3; interact=false; active=true}
new Line {name="cf"; pos=(C,F); color=#22c55e; thickness=3; interact=false; active=true}
Update {
float t0x=cos(0*pi/3); float t0y=sin(0*pi/3); float t0w=-3.2;
float t1x=cos(1*pi/3); float t1y=sin(1*pi/3); float t1w=-3.2;
float t2x=cos(2*pi/3); float t2y=sin(2*pi/3); float t2w=-3.2;
float t3x=cos(3*pi/3); float t3y=sin(3*pi/3); float t3w=-3.2;
float t4x=cos(4*pi/3+p); float t4y=sin(4*pi/3+p); float t4w=-3.2;
float t5x=cos(5*pi/3); float t5y=sin(5*pi/3); float t5w=-3.2;
cross(t0x,t0y,t0w,t1x,t1y,t1w); float v0x=tx; float v0y=ty; float v0w=tw;
A.pos.x=v0x/v0w; A.pos.y=v0y/v0w;
cross(t1x,t1y,t1w,t2x,t2y,t2w); float v1x=tx; float v1y=ty; float v1w=tw;
B.pos.x=v1x/v1w; B.pos.y=v1y/v1w;
cross(t2x,t2y,t2w,t3x,t3y,t3w); float v2x=tx; float v2y=ty; float v2w=tw;
C.pos.x=v2x/v2w; C.pos.y=v2y/v2w;
cross(t3x,t3y,t3w,t4x,t4y,t4w); float v3x=tx; float v3y=ty; float v3w=tw;
D.pos.x=v3x/v3w; D.pos.y=v3y/v3w;
cross(t4x,t4y,t4w,t5x,t5y,t5w); float v4x=tx; float v4y=ty; float v4w=tw;
E.pos.x=v4x/v4w; E.pos.y=v4y/v4w;
cross(t5x,t5y,t5w,t0x,t0y,t0w); float v5x=tx; float v5y=ty; float v5w=tw;
F.pos.x=v5x/v5w; F.pos.y=v5y/v5w;
cross(A.pos.x,A.pos.y,1,D.pos.x,D.pos.y,1); float ux=tx; float uy=ty; float uw=tw;
cross(B.pos.x,B.pos.y,1,E.pos.x,E.pos.y,1); float vx=tx; float vy=ty; float vw=tw;
cross(C.pos.x,C.pos.y,1,F.pos.x,F.pos.y,1); float zx=tx; float zy=ty; float zw=tw;
cross(ux,uy,uw,vx,vy,vw); float hx=tx; float hy=ty; float hw=tw;
P.pos.x=hx/hw; P.pos.y=hy/hw;
float err=abs(zx*P.pos.x+zy*P.pos.y+zw)/sqrt(zx*zx+zy*zy);
float dist=sqrt(P.pos.x^2+P.pos.y^2);
info="**Большие диагонали AD, BE, CF пересекаются в одной точке.** Расстояние от пересечения AD и BE до CF = "+format(err,6)+". Расстояние от P до центра окружности = "+format(dist,3)+".";
if(p==0){info=info+" В симметричном режиме P совпадает с центром окружности.";}
else{info=info+" После сдвига касания P уходит от центра, но остаётся на всех трёх диагоналях.";}
}
]
