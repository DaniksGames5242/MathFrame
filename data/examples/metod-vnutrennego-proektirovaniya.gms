[
description="{info}"
field width = 12; field height = 11; field depth = 11;
show grid = false; show axes = false;
camera start rot = (35, 57);
camera start zoom = 0.9;
new UI {name="sh"; type=slider; label="Высота Q"; variable=H; min=2; max=4; step=0.5; default=3}
new UI {name="b1"; type=button; label="1. Проекции на основание"; action="stepN = 1"}
new UI {name="b2"; type=button; label="2. Подъём из основания"; action="stepN = 2"}
new UI {name="b3"; type=button; label="3. Граница сечения"; action="stepN = 3"}
float H=3; float stepN=0; string info="";
new Point3D {name="A"; pos=(-2,-2,2); dynamic=false; active=false}
new Point3D {name="B"; pos=(2,-2,2); dynamic=false; active=false}
new Point3D {name="C"; pos=(2,-2,-2); dynamic=false; active=false}
new Point3D {name="D"; pos=(-2,-2,-2); dynamic=false; active=false}
new Point3D {name="A1"; pos=(-2,2,2); dynamic=false; active=false}
new Point3D {name="B1"; pos=(2,2,2); dynamic=false; active=false}
new Point3D {name="C1"; pos=(2,2,-2); dynamic=false; active=false}
new Point3D {name="D1"; pos=(-2,2,-2); dynamic=false; active=false}
new Line3D {name="edge0"; pos=(A,B); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge1"; pos=(B,C); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge2"; pos=(C,D); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge3"; pos=(D,A); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge4"; pos=(A1,B1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge5"; pos=(B1,C1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge6"; pos=(C1,D1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge7"; pos=(D1,A1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge8"; pos=(A,A1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge9"; pos=(B,B1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge10"; pos=(C,C1); color=#64748b; thickness=2; interact=false; active=true}
new Line3D {name="edge11"; pos=(D,D1); color=#64748b; thickness=2; interact=false; active=true}
new Point3D {name="P"; pos=(-2,-1,2); dynamic=false; active=true; text=true("P")}
new Point3D {name="Q"; pos=(2,1,-2); dynamic=false; active=true; text=true("Q")}
new Point3D {name="R"; pos=(2,1,2); dynamic=false; active=true; text=true("R")}
new Point3D {name="O"; pos=(0,-2,0); dynamic=false; active=stepN >= 1; text=true("O")}
new Point3D {name="M"; pos=(0,0,0); dynamic=false; active=stepN >= 2; text=true("M")}
new Point3D {name="S"; pos=(-2,-1,-2); dynamic=false; active=stepN >= 3; text=true("S")}
new Line3D {name="ac"; pos=(A,C); color=#f59e0b; thickness=4; interact=false; active=stepN >= 1}
new Line3D {name="bd"; pos=(B,D); color=#f59e0b; thickness=4; interact=false; active=stepN >= 1}
new Line3D {name="om"; pos=(O,M); color=#3b82f6; thickness=4; interact=false; active=stepN >= 2}
new Line3D {name="pq"; pos=(P,Q); color=#3b82f6; thickness=4; interact=false; active=stepN == 2}
new Line3D {name="rm"; pos=(R,M); color=#3b82f6; thickness=4; interact=false; active=stepN == 2}
new Line3D {name="rs"; pos=(R,S); color=#3b82f6; thickness=3; interact=false; active=stepN >= 3}
new Line3D {name="bound0"; pos=(P,R); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="bound1"; pos=(R,Q); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="bound2"; pos=(Q,S); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
new Line3D {name="bound3"; pos=(S,P); color=#22c55e; thickness=5; interact=false; active=stepN >= 3}
Update {
 Q.pos.y = H - 2; float m = (1 + H) / 2; float ss = H - 2; M.pos.y = m - 2; S.pos.y = ss - 2;
 info = "**Исходные точки.** P, R и Q лежат на вертикальных рёбрах куба. Их высоты: 1; 3; " + format(H,1) + ".";
 if(stepN == 1) { info = "**Шаг 1.** Проекции диагоналей сечения лежат на AC и BD. Оранжевые диагонали основания пересекаются в центре O."; }
 if(stepN == 2) { info = "**Шаг 2.** Вертикаль из O встречает PQ в середине M. Высота M = " + format(m,2) + ". Через R и M проходит прямая в вертикальной плоскости над BD."; }
 if(stepN == 3) { info = "**Шаг 3.** Продолжение RM до ребра над D даёт S. Высота S = " + format(ss,2) + ". Зелёная граница PRQS; M — общая середина диагоналей."; }
}
]
