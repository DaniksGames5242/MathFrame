[
description="{info}"
field width=13; field height=11; field depth=11;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.93;
float kk=1; float bb=1; float vertN=0; float cutN=1; string info="";
new UI {name="s"; type=slider; label="Коэффициент при y второй плоскости"; variable=kk; min=0; max=3; step=1; default=1}
new UI {name="b1"; type=button; label="Разные параллельные"; action="vertN=0; kk=0; bb=1"}
new UI {name="b2"; type=button; label="Совпадают"; action="vertN=0; kk=0; bb=0"}
new UI {name="b3"; type=button; label="Перпендикулярны"; action="vertN=1; bb=1"}
new UI {name="b4"; type=button; label="Наклон 45°"; action="vertN=0; kk=1; bb=1"}
new Point3D {name="O"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="X"; pos=(2,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="Y"; pos=(0,2,0); dynamic=false; collision=false; active=false; color=#64748b}
draw InfPlane {name="alpha";points=(O,X,Y);size=4.5;opacity=0.23;color=#3b82f6;active=true}
new Point3D {name="P"; pos=(0,0,1); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="Q"; pos=(2,0,1); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="R"; pos=(0,2,-1); dynamic=false; collision=false; active=false; color=#64748b}
draw InfPlane {name="beta";points=(P,Q,R);size=4.5;opacity=0.23;color=#22c55e;active=true}
new Point3D {name="N"; pos=(0,0,2); dynamic=false; collision=false; active=true; color=#f59e0b}
new Point3D {name="M"; pos=(0,0,0); dynamic=false; collision=false; active=true; color=#22c55e}
new Point3D {name="L"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="T"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Line3D {name="n1"; pos=(O,N); color=#f59e0b; thickness=4; interact=false; active=true}
new Line3D {name="n2"; pos=(P,M); color=#22c55e; thickness=4; interact=false; active=true}
new Line3D {name="cut"; pos=(L,T); color=#f59e0b; thickness=4; interact=false; active=cutN>0.5}
Update {
cutN=0;  float y=0;
if(vertN==1){P.pos.x=0; P.pos.y=bb; P.pos.z=0;Q.pos.x=2; Q.pos.y=bb; Q.pos.z=0;R.pos.x=0; R.pos.y=bb; R.pos.z=2;M.pos.x=0; M.pos.y=bb+2; M.pos.z=0; y=bb; cutN=1;  info="**Перпендикулярные плоскости.** Нормали ортогональны, угол 90°. Пересечение: y = "+format(bb,0)+", z = 0.";
} else {P.pos.x=0; P.pos.y=0; P.pos.z=bb;Q.pos.x=2; Q.pos.y=0; Q.pos.z=bb;R.pos.x=0; R.pos.y=2; R.pos.z=bb-2*kk;M.pos.x=0; M.pos.y=2*kk/sqrt(1+kk*kk); M.pos.z=bb+2/sqrt(1+kk*kk);
 if(kk==0 && bb==0){ info="**Плоскости совпадают.** Нормали параллельны, свободные члены согласованы, угол 0°."; }
 else if(kk==0){ info="**Разные параллельные плоскости.** Нормали параллельны, свободные члены различны. Угол 0°, общих точек нет."; }
 else {y=bb/kk; cutN=1;  info="**Секущиеся плоскости.** Угол между нормалями и плоскостями = "+format(acos(1/sqrt(1+kk*kk))*180/pi,2)+"°. Пересечение: y = "+format(y,2)+", z = 0.";}
}
L.pos.x=-4; L.pos.y=y; L.pos.z=0;
T.pos.x=4; if(cutN<0.5){T.pos.x=-4;} T.pos.y=y; T.pos.z=0;
}
]
