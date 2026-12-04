[
description="{info}"
field width=13; field height=11; field depth=11;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.93;
float vv=2; float modeN=0; float hx=3; float projN=1; string info="";
new UI {name="s"; type=slider; label="Вертикальная компонента u"; variable=vv; min=0; max=4; step=1; default=2}
new UI {name="b1"; type=button; label="Наклон 3–4–5"; action="modeN=0; vv=4"}
new UI {name="b2"; type=button; label="Параллельное направление"; action="modeN=1"}
new UI {name="b3"; type=button; label="Перпендикулярное направление"; action="modeN=2"}
new Point3D {name="O"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="X"; pos=(2,0,0); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="Y"; pos=(0,2,0); dynamic=false; collision=false; active=false; color=#64748b}
draw InfPlane {name="alpha";points=(O,X,Y);size=4.5;opacity=0.23;color=#3b82f6;active=true}
new Point3D {name="A"; pos=(0,0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("A")}
new Point3D {name="B"; pos=(3,0,2); dynamic=false; collision=false; active=true; color=#3b82f6; text=true("B")}
new Point3D {name="H"; pos=(3,0,0); dynamic=false; collision=false; active=projN>0.5; color=#22c55e; text=true("H")}
new Point3D {name="N"; pos=(0,0,3); dynamic=false; collision=false; active=true; color=#f59e0b; text=true("N")}
new Line3D {name="ab"; pos=(A,B); color=#3b82f6; thickness=4; interact=false; active=true}
new Line3D {name="ah"; pos=(A,H); color=#22c55e; thickness=3; interact=false; active=projN>0.5}
new Line3D {name="an"; pos=(A,N); color=#f59e0b; thickness=3; interact=false; active=true}
Update {
float zz=vv; hx=3; projN=1;
if(modeN==1){zz=0;} if(modeN==2){hx=0; zz=3; projN=0;}
B.pos.x=hx; B.pos.y=0; B.pos.z=zz;
H.pos.x=hx; H.pos.y=0; H.pos.z=0;
float ratio=zz/sqrt(hx*hx+zz*zz); float aa=asin(min(1,ratio))*180/pi; float nn=acos(min(1,ratio))*180/pi;
info="**Угол с плоскостью = "+format(aa,2)+"°.** Меньший угол с прямой нормали = "+format(nn,2)+"°. Доля |u·n|/(|u||n|) = "+format(ratio,3)+". Эти углы дополняют друг друга до 90°.";
if(modeN==2){info=info+" Проекция прямой — одна точка.";}
}
]
