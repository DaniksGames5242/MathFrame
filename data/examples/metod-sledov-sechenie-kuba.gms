[
description = "{info}"
field width = 16; field height = 11; field depth = 11;
show grid = false; show axes = false;
camera start rot = (35, 57);
camera start zoom = 0.9;
new UI {name="hb"; type=slider; label="Высота точки P над основанием"; variable=H; min=1; max=3; step=0.5; default=1}
new UI {name="b1"; type=button; label="1. Прямые в боковых гранях"; action="stepN = 1"}
new UI {name="b2"; type=button; label="2. След на основании"; action="stepN = 2"}
new UI {name="b3"; type=button; label="3. Граница сечения"; action="stepN = 3"}
float H = 1; float stepN = 0; string info = "";
new Point3D {name="A"; pos=(-2,-2,2); dynamic=false; active=false}
new Point3D {name="B"; pos=(2,-2,2); dynamic=false; active=false}
new Point3D {name="C"; pos=(2,-2,-2); dynamic=false; active=false}
new Point3D {name="D"; pos=(-2,-2,-2); dynamic=false; active=false}
new Point3D {name="A1"; pos=(-2,2,2); dynamic=false; active=false}
new Point3D {name="B1"; pos=(2,2,2); dynamic=false; active=false}
new Point3D {name="C1"; pos=(2,2,-2); dynamic=false; active=false}
new Point3D {name="D1"; pos=(-2,2,-2); dynamic=false; active=false}
new Point3D {name="P"; pos=(0,0,2); dynamic=false; text=true("P")}
new Point3D {name="Q"; pos=(0,0,-2); dynamic=false; text=true("Q")}
new Point3D {name="X"; pos=(0,0,2); dynamic=false; text=true("X"); active=stepN >= 2}
new Point3D {name="Y"; pos=(0,0,-2); dynamic=false; text=true("Y"); active=stepN >= 2}
new Point3D {name="U"; pos=(0,0,2); dynamic=false; active=false}
new Point3D {name="V"; pos=(0,0,-2); dynamic=false; active=false}
new Line3D {name="edge0"; pos=(A,B); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge1"; pos=(B,C); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge2"; pos=(C,D); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge3"; pos=(D,A); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge4"; pos=(A1,B1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge5"; pos=(B1,C1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge6"; pos=(C1,D1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge7"; pos=(D1,A1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge8"; pos=(A,A1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge9"; pos=(B,B1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge10"; pos=(C,C1); color=#64748b; thickness=2; interact=false}
new Line3D {name="edge11"; pos=(D,D1); color=#64748b; thickness=2; interact=false}
new Line3D {name="aux0"; pos=(P,X); color=#3b82f6; thickness=4; interact=false; active=stepN == 2}
new Line3D {name="aux1"; pos=(Q,Y); color=#3b82f6; thickness=4; interact=false; active=stepN == 2}
new Line3D {name="aux2"; pos=(P,U); color=#3b82f6; thickness=4; interact=false; active=stepN == 1}
new Line3D {name="aux3"; pos=(Q,V); color=#3b82f6; thickness=4; interact=false; active=stepN == 1}
new Line3D {name="aux4"; pos=(X,Y); color=#f59e0b; thickness=4; interact=false; active=stepN >= 2}
new Line3D {name="aux5"; pos=(P,U); color=#22c55e; thickness=4; interact=false; active=stepN >= 3}
new Line3D {name="aux6"; pos=(U,V); color=#22c55e; thickness=4; interact=false; active=stepN >= 3}
new Line3D {name="aux7"; pos=(V,Q); color=#22c55e; thickness=4; interact=false; active=stepN >= 3}
new Line3D {name="aux8"; pos=(Q,P); color=#22c55e; thickness=4; interact=false; active=stepN >= 3}
Update {
 P.pos.x = -2; Q.pos.x = -2; P.pos.y = H - 2; Q.pos.y = H - 2;
 X.pos.x = 2 * H - 2; Y.pos.x = 2 * H - 2; X.pos.y = -2; Y.pos.y = -2;
 float d = min(2 * H, 4);
 U.pos.x = d - 2; V.pos.x = d - 2; U.pos.y = H - 2 - d / 2; V.pos.y = U.pos.y;
 string loc = "внутри основания";
 if (H > 2) { loc = "вне основания"; } else if (H == 2) { loc = "на ребре основания"; }
 info = "**Исходные данные.** P и Q лежат на двух рёбрах одной вертикальной грани, высота " + format(H, 1) + ". В параллельных боковых гранях секущая линия опускается на 1 при горизонтальном шаге 2.";
 if (stepN == 1) { info = "**Шаг 1.** В двух параллельных боковых гранях прямые пересечения тоже параллельны. Синие отрезки показывают их внутри куба."; }
 if (stepN == 2) { info = "**Шаг 2.** Продлите прямые до плоскости основания. Оранжевый след XY расположен " + loc + ". Расстояние от левой грани до XY = " + format(2 * H, 1) + "."; }
 if (stepN == 3) { info = "**Шаг 3.** Зелёная граница — прямоугольное сечение. След XY расположен " + loc + ". Расстояние от левой грани до XY = " + format(2 * H, 1) + ". Ширина сечения вдоль боковой грани = " + format(sqrt(1.25) * d, 2) + "."; }
}
]
