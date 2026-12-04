[
description="{info}"
field width=14; field height=12; field depth=12;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.95;
float mx=0; float xx=0.625; float ps=3.5; string info="";
new UI {name="s"; type=slider; label="Положение P вдоль линии центров"; variable=mx; min=-4; max=4; step=0.5; default=0}
new UI {name="b1"; type=button; label="Проверить равенство степеней"; action="mx=0.625"}
new UI {name="b2"; type=button; label="Переместить за плоскость"; action="mx=2"}
new Point3D {name="O1"; pos=(-2,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O1")}
new Point3D {name="O2"; pos=(2,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O2")}
new Point3D {name="P"; pos=(0,1,0); dynamic=false; collision=false; active=true; color=#f59e0b; text=true("P")}
draw Surface {name="s1";type=parametric;x="-2+3*sin(pi*u)*cos(2*pi*v)";y="3*cos(pi*u)";z="3*sin(pi*u)*sin(2*pi*v)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.25;color=#3b82f6;active=true}
draw Surface {name="s2";type=parametric;x="2+2*sin(pi*u)*cos(2*pi*v)";y="2*cos(pi*u)";z="2*sin(pi*u)*sin(2*pi*v)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.25;color=#22c55e;active=true}
draw Surface {name="eq";type=parametric;x="xx";y="ps*(2*u-1)";z="ps*(2*v-1)";umin=0;umax=1;vmin=0;vmax=1;grid=26;opacity=0.24;color=#f59e0b;active=true}
Update {
P.pos.x=mx; float p1=(mx+2)^2+1-9; float p2=(mx-2)^2+1-4;
info="**Для пространственной точки P.** p₁ = "+format(p1,3)+", p₂ = "+format(p2,3)+". Разность = "+format(p1-p2,3)+". ";
if(abs(p1-p2)<0.00000001){info=info+"P лежит на радикальной плоскости x = 0,625.";}
else{info=info+"P не лежит на показанной радикальной плоскости.";}
}
]
