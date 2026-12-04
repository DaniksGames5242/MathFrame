[
description="{info}"
field width=18; field height=12;
show grid=false; show axes=false;
camera type=fixed;
float d=4; float r1=3; float r2=2; float xh=0; float act=1; float inter=2; string info="";
new UI {name="b1"; type=button; label="Две общие точки"; action="d=4; r1=3; r2=2"}
new UI {name="b2"; type=button; label="Внешнее касание"; action="d=5; r1=3; r2=2"}
new UI {name="b3"; type=button; label="Одна внутри другой"; action="d=1; r1=3; r2=1"}
new UI {name="b4"; type=button; label="Разные концентрические"; action="d=0; r1=3; r2=2"}
new UI {name="b5"; type=button; label="Совпадают"; action="d=0; r1=3; r2=3"}
new Point {name="O1"; pos=(-2,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O1")}
new Point {name="O2"; pos=(2,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O2")}
new Point {name="X"; pos=(0,0); dynamic=false; collision=false; active=inter>0.5; color=#64748b; text=true("X")}
new Point {name="Y"; pos=(0,0); dynamic=false; collision=false; active=inter>1.5; color=#64748b; text=true("Y")}
new Circle {name="w1";center=O1;radius=r1;color=#3b82f6;thickness=3;active=true}
new Circle {name="w2";center=O2;radius=r2;color=#22c55e;thickness=3;active=true}
new Curve {name="axis";type=parametric;x="xh";y="12*t-6";color=#f59e0b;thickness=3;segments=40;active=act>0.5}
Update {
O1.pos.x=-d/2; O1.pos.y=0;
O2.pos.x=d/2; O2.pos.y=0;
act=0; inter=0; X.active=false; Y.active=false;
if(d==0 && r1==r2){info="**Окружности совпадают.** Равные степени имеет каждая точка плоскости; отдельной радикальной оси нет."; return;}
if(d==0){info="**Разные концентрические окружности.** Разность степеней постоянна и ненулевая; точек с равными степенями нет."; return;}
act=1; xh=(r1*r1-r2*r2)/(2*d);
float hh=r1*r1-(xh+d/2)^2;
info="**Радикальная ось x = "+format(xh,3)+".** Она перпендикулярна линии центров. ";
if(hh > 0.00000001){inter=2; X.active=true; Y.active=true; X.pos.x=xh; X.pos.y=sqrt(hh);Y.pos.x=xh; Y.pos.y=-sqrt(hh); info=info+"Две общие точки X и Y; длина их хорды = "+format(2*sqrt(hh),3)+".";}
else if(abs(hh)<0.00000001){inter=1;X.active=true; X.pos.x=xh; X.pos.y=0; info=info+"Касание. Ось проходит через единственную общую точку.";}
else {info=info+"Общих точек окружностей нет, но ось равных степеней существует.";}
}
]
