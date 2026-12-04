[
description = "{info}"
field width = 10;
field height = 10;
field depth = 10;
show grid = false;
show axes = false;
new UI {name="w"; type=slider; label="Ширина комнаты a, м"; variable=aa; min=2; max=6; step=1; default=4}
new UI {name="l"; type=slider; label="Длина комнаты b, м"; variable=bb; min=2; max=6; step=1; default=3}
new UI {name="h"; type=slider; label="Высота потолка h, м"; variable=hh; min=2; max=4; step=1; default=2}
float aa = 4; float bb = 3; float hh = 2;
string info = "";
new Point3D {name="A"; pos=(-2,-2,-2); dynamic=false; text=true("A")}
new Point3D {name="B"; pos=(2,-2,-2); dynamic=false}
new Point3D {name="C"; pos=(2,-2,1); dynamic=false; text=true("C")}
new Point3D {name="D"; pos=(-2,-2,1); dynamic=false}
new Point3D {name="top"; pos=(2,0,1); dynamic=false; text=true("P")}
new Line3D {name="ab"; pos=(A,B); color=#64748b}
new Line3D {name="bc"; pos=(B,C); color=#64748b}
new Line3D {name="cd"; pos=(C,D); color=#64748b}
new Line3D {name="da"; pos=(D,A); color=#64748b}
new Line3D {name="ac"; pos=(A,C); color=#f59e0b; thickness=3}
new Line3D {name="cp"; pos=(C,top); color=#f59e0b; thickness=3}
new Line3D {name="ap"; pos=(A,top); color=#3b82f6; thickness=4}
Update {
 B.pos.x = aa - 2;
 C.pos.x = aa - 2; C.pos.z = bb - 2;
 D.pos.z = bb - 2;
 top.pos.x = aa - 2; top.pos.y = hh - 2; top.pos.z = bb - 2;
 float q = aa * aa + bb * bb;
 info = "**Провод по прямой.** Смещение по комнате: (" + format(aa, 0) + "; " + format(bb, 0) + "; " + format(hh, 0) + ") м. Диагональ пола AC = " + format(sqrt(q), 2) + " м. Высота CP = " + format(hh, 2) + " м. Прямая длина AP = √" + format(q + hh * hh, 0) + " ≈ " + format(sqrt(q + hh * hh), 2) + " м.";
}
]
