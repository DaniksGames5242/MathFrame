[
description="{info}"
field width=13; field height=11; field depth=11;
show grid=false; show axes=false;
camera start rot=(32,60);
camera start zoom=0.93;
float mm=2; float pp=0; float hasK=1; string info="";
new UI {name="s"; type=slider; label="Вертикальная компонента направления m"; variable=mm; min=-3; max=3; step=1; default=2}
new UI {name="p0"; type=button; label="Параллельная, точки нет"; action="mm=0; pp=0"}
new UI {name="p1"; type=button; label="Лежит в плоскости"; action="mm=0; pp=2"}
new UI {name="p2"; type=button; label="Вернуть пересечение"; action="mm=2; pp=0"}
new Point3D {name="R"; pos=(0,0,2); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="S"; pos=(2,0,2); dynamic=false; collision=false; active=false; color=#64748b}
new Point3D {name="T"; pos=(0,2,2); dynamic=false; collision=false; active=false; color=#64748b}
draw InfPlane {name="alpha";points=(R,S,T);size=4.5;opacity=0.23;color=#3b82f6;active=true}
new Point3D {name="P"; pos=(1,0,0); dynamic=false; collision=false; active=true; color=#3b82f6; text=true("P")}
new Point3D {name="K"; pos=(3,0,2); dynamic=false; collision=false; active=hasK>0.5; color=#f59e0b; text=true("K")}
new Point3D {name="L"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#3b82f6}
new Point3D {name="M"; pos=(0,0,0); dynamic=false; collision=false; active=false; color=#3b82f6}
new Line3D {name="line"; pos=(L,M); color=#3b82f6; thickness=4; interact=false; active=true}
Update {
P.pos.x=1; P.pos.y=0; P.pos.z=pp;
L.pos.x=1-5; L.pos.y=0; L.pos.z=pp-2.5*mm;
M.pos.x=1+5; M.pos.y=0; M.pos.z=pp+2.5*mm;
hasK=0; K.active=false;
if(mm==0 && pp==2){info="**Вся прямая лежит в плоскости.** Подстановка даёт 0·t = 0. Бесконечно много общих точек."; return;}
if(mm==0){info="**Параллельны без общих точек.** Подстановка даёт 0·t = 2. Решений нет."; return;}
float t=(2-pp)/mm; hasK=1; K.active=true;
K.pos.x=1+2*t; K.pos.y=0; K.pos.z=2;
info="**Одно пересечение.** Уравнение для t: "+format(mm,0)+"t = "+format(2-pp,0)+". t = "+format(t,2)+", K = ("+format(K.pos.x,2)+"; 0; 2).";
}
]
