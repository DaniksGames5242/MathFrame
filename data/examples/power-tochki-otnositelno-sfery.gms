[
description="{info}"
field width=14; field height=12; field depth=12;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.95;
float m=4; float tc=2.25; float rr=1.98; float ext=1; float on=0; float ps=0; string info="";
new UI {name="s"; type=slider; label="Расстояние OM"; variable=m; min=0; max=5; step=0.5; default=4}
new UI {name="b1"; type=button; label="Точка на сфере"; action="m=3"}
new UI {name="b2"; type=button; label="Точка внутри"; action="m=2"}
new UI {name="b3"; type=button; label="Точка снаружи"; action="m=4"}
new Point3D {name="O"; pos=(0,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O")}
new Point3D {name="M"; pos=(4,0,0); dynamic=false; collision=false; active=true; color=#f59e0b; text=true("M")}
draw Surface {name="sphere";type=parametric;x="0+3*sin(pi*u)*cos(2*pi*v)";y="3*cos(pi*u)";z="3*sin(pi*u)*sin(2*pi*v)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.25;color=#3b82f6;active=true}
new Curve3D {name="contact";type=parametric;x="tc";y="rr*cos(2*pi*t)";z="rr*sin(2*pi*t)";segments=80;color=#22c55e;thickness=4;active=ext>0.5}
draw Surface {name="tg";type=parametric;x="3";y="ps*(2*u-1)";z="ps*(2*v-1)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.24;color=#f59e0b;active=on>0.5}
new Curve3D {name="ty";type=parametric;x="3";y="ps*(2*t-1)";z="0";segments=80;color=#f59e0b;thickness=3;active=on>0.5}
new Curve3D {name="tz";type=parametric;x="3";y="0";z="ps*(2*t-1)";segments=80;color=#f59e0b;thickness=3;active=on>0.5}
new Curve3D {name="ray0";type=parametric;x="m+(tc-m)*t";y="rr*t*cos(2*pi*0/3)";z="rr*t*sin(2*pi*0/3)";segments=80;color=#f59e0b;thickness=4;active=ext>0.5}
new Curve3D {name="ray1";type=parametric;x="m+(tc-m)*t";y="rr*t*cos(2*pi*1/3)";z="rr*t*sin(2*pi*1/3)";segments=80;color=#f59e0b;thickness=4;active=ext>0.5}
new Curve3D {name="ray2";type=parametric;x="m+(tc-m)*t";y="rr*t*cos(2*pi*2/3)";z="rr*t*sin(2*pi*2/3)";segments=80;color=#f59e0b;thickness=4;active=ext>0.5}
Update {
M.pos.x=m; ext=0; on=0; rr=0; ps=0; tc=m; float p=m*m-9;
info="**Степень точки M = "+format(p,2)+".** ";
if(m>3){ext=1; tc=9/m; rr=sqrt(9-tc*tc); info=info+"M снаружи. Длина каждой касательной до сферы = "+format(sqrt(p),3)+". Точки касания образуют окружность радиуса "+format(rr,3)+".";}
else if(m==3){on=1; ps=2; info=info+"M на сфере. Через M в касательной плоскости проходит бесконечно много касательных прямых. Их общая точка касания — M.";}
else {info=info+"M внутри шара. Реальных касательных прямых через M нет.";}
}
]
