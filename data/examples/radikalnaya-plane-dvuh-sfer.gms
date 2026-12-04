[
description="{info}"
field width=14; field height=12; field depth=12;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.95;
float dd=4; float r1=3; float r2=2; float xh=0; float ps=3.5; float rad=1; float crossN=1; float tangentN=0; string info="";
new UI {name="b1"; type=button; label="Две пересекающиеся сферы"; action="dd=4; r1=3; r2=2"}
new UI {name="b2"; type=button; label="Касание"; action="dd=5; r1=3; r2=2"}
new UI {name="b3"; type=button; label="Сферы не пересекаются"; action="dd=6; r1=3; r2=2"}
new UI {name="b4"; type=button; label="Разные концентрические"; action="dd=0; r1=3; r2=2"}
new UI {name="b5"; type=button; label="Совпадают"; action="dd=0; r1=3; r2=3"}
new Point3D {name="O1"; pos=(-2,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O1")}
new Point3D {name="O2"; pos=(2,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O2")}
new Point3D {name="T"; pos=(0,0,0); dynamic=false; collision=false; active=tangentN>0.5; color=#f59e0b; text=true("T")}
draw Surface {name="s1";type=parametric;x="-dd/2+r1*sin(pi*u)*cos(2*pi*v)";y="r1*cos(pi*u)";z="r1*sin(pi*u)*sin(2*pi*v)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.25;color=#3b82f6;active=true}
draw Surface {name="s2";type=parametric;x="dd/2+r2*sin(pi*u)*cos(2*pi*v)";y="r2*cos(pi*u)";z="r2*sin(pi*u)*sin(2*pi*v)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.25;color=#22c55e;active=true}
draw Surface {name="eq";type=parametric;x="xh";y="ps*(2*u-1)";z="ps*(2*v-1)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.24;color=#f59e0b;active=ps>0.5}
new Curve3D {name="shared";type=parametric;x="xh";y="rad*cos(2*pi*t)";z="rad*sin(2*pi*t)";segments=80;color=#f59e0b;thickness=5;active=crossN>0.5}
Update {
O1.pos.x=-dd/2; O2.pos.x=dd/2; crossN=0; tangentN=0; ps=0; rad=0;
if(dd==0 && r1==r2){info="**Сферы совпадают.** Степени совпадают во всём пространстве; отдельная радикальная плоскость не определена."; return;}
if(dd==0){info="**Разные концентрические сферы.** Степени различаются на постоянную величину, точек равных степеней нет."; return;}
xh=(r1*r1-r2*r2)/(2*dd); ps=3.5; float h2=r1*r1-(xh+dd/2)^2;
info="**Радикальная плоскость x = "+format(xh,3)+".** ";
if(h2>0.00000001){crossN=1;rad=sqrt(h2); info=info+"Сферы пересекаются по окружности радиуса "+format(rad,3)+".";}
else if(abs(h2)<0.00000001){tangentN=1;T.pos.x=xh; info=info+"Сферы касаются; одна общая точка.";}
else {info=info+"Общих точек сфер нет, но плоскость равных степеней существует.";}
}
]
