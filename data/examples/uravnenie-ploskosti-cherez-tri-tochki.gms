[
description="{info}"
field width=13; field height=11; field depth=11;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.93;
float hh=2; float flatN=0; float actN=1; string info="";
new UI {name="s"; type=slider; label="Высота z точки C"; variable=hh; min=1; max=4; step=1; default=2}
new UI {name="b1"; type=button; label="Три точки на прямой"; action="flatN=1"}
new UI {name="b2"; type=button; label="Независимые направления"; action="flatN=0"}
new Point3D {name="A"; pos=(0,0,1); dynamic=false; collision=false; active=true; color=#64748b; text=true("A")}
new Point3D {name="B"; pos=(2,0,2); dynamic=false; collision=false; active=true; color=#64748b; text=true("B")}
new Point3D {name="C"; pos=(0,2,2); dynamic=false; collision=false; active=true; color=#64748b; text=true("C")}
new Point3D {name="N"; pos=(0,0,1); dynamic=false; collision=false; active=actN>0.5; color=#f59e0b; text=true("N")}
draw InfPlane {name="alpha";points=(A,B,C);size=4.5;opacity=0.23;color=#3b82f6;active=actN>0.5}
new Line3D {name="ab"; pos=(A,B); color=#22c55e; thickness=3; interact=false; active=true}
new Line3D {name="ac"; pos=(A,C); color=#22c55e; thickness=3; interact=false; active=true}
new Line3D {name="normal"; pos=(A,N); color=#f59e0b; thickness=4; interact=false; active=actN>0.5}
Update {
actN=1;
if(flatN>0.5){actN=0; C.pos.x=4; C.pos.y=0; C.pos.z=3;N.pos.x=0; N.pos.y=0; N.pos.z=1; info="**Плоскость не единственна.** C лежит на AB: AC = 2AB. Независимых направлений нет: условие не выделяет единственное направление нормали."; return;}
C.pos.x=0; C.pos.y=2; C.pos.z=hh;
float ny=hh-1; float norm=sqrt(5+ny*ny);
N.pos.x=2/norm; N.pos.y=2*ny/norm; N.pos.z=1-4/norm;
info="**Из трёх точек получена плоскость.** Нормаль n = (1; "+format(ny,0)+"; −2). Уравнение: x + "+format(ny,0)+"y − 2z + 2 = 0. Скалярные произведения n·AB = "+format(2-2,0)+", n·AC = "+format(2*ny-2*(hh-1),0)+".";
}
]
