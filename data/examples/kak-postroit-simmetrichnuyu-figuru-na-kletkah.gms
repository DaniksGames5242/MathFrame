[
description="{info}"
field width = 17; field height = 11;
show grid=true; show axes=false;
camera type=fixed;
float modeS=0; float d=3; string info="";
new UI {name="sh"; type=slider; label="Сдвиг исходного треугольника"; variable=d; min=2; max=5; step=1; default=3}
new UI {name="ax"; type=button; label="Относительно прямой"; action="modeS = 0"}
new UI {name="ce"; type=button; label="Относительно точки"; action="modeS = 1"}
new Point {name="A"; pos=(-3,-2); dynamic=false; collision=false; active=true; color=#3b82f6; text=true("A")}
new Point {name="B"; pos=(-2,1); dynamic=false; collision=false; active=true; color=#3b82f6; text=true("B")}
new Point {name="C"; pos=(-4,2); dynamic=false; collision=false; active=true; color=#3b82f6; text=true("C")}
new Point {name="AP"; pos=(3,-2); dynamic=false; collision=false; active=true; color=#22c55e; text=true("A′")}
new Point {name="BP"; pos=(2,1); dynamic=false; collision=false; active=true; color=#22c55e; text=true("B′")}
new Point {name="CP"; pos=(4,2); dynamic=false; collision=false; active=true; color=#22c55e; text=true("C′")}
new Point {name="t1"; pos=(0,-4); dynamic=false; collision=false; active=false; color=#64748b}
new Point {name="t2"; pos=(0,4); dynamic=false; collision=false; active=false; color=#64748b}
new Point {name="H"; pos=(0,-2); dynamic=false; collision=false; active=modeS == 0; color=#f59e0b; text=true("H")}
new Point {name="O"; pos=(0,0); dynamic=false; collision=false; active=modeS == 1; color=#f59e0b; text=true("O")}
new Line {name="axl"; pos=(t1,t2); color=#64748b; thickness=3; active=modeS == 0; interact=false}
new Line {name="l1"; pos=(A,B); color=#3b82f6; thickness=4; active=true; interact=false}
new Line {name="l2"; pos=(B,C); color=#3b82f6; thickness=4; active=true; interact=false}
new Line {name="l3"; pos=(C,A); color=#3b82f6; thickness=4; active=true; interact=false}
new Line {name="r1"; pos=(AP,BP); color=#22c55e; thickness=4; active=true; interact=false}
new Line {name="r2"; pos=(BP,CP); color=#22c55e; thickness=4; active=true; interact=false}
new Line {name="r3"; pos=(CP,AP); color=#22c55e; thickness=4; active=true; interact=false}
new Line {name="seg"; pos=(A,AP); color=#f59e0b; thickness=3; active=true; interact=false}
new Curve {name="right"; type=parametric; x="0.35*min(2*t,1)"; y="-2+0.35*min(2-2*t,1)"; color=#f59e0b; thickness=2; segments=4; active=modeS == 0}
Update {
 A.pos.x=-d; B.pos.x=1-d; C.pos.x=-1-d;
 string cells = " клетки"; if(d == 5) { cells = " клеток"; }
 AP.pos.x=d; BP.pos.x=d-1; CP.pos.x=d+1;
 if(modeS == 0) {
 AP.pos.y=-2; BP.pos.y=1; CP.pos.y=2;
 info="**Осевая симметрия.** Вершина A: "+format(d,0)+cells+" слева, A′: "+format(d,0)+cells+" справа на той же горизонтали. H — середина AA′, угол с осью 90°.";
 } else {
 AP.pos.y=2; BP.pos.y=-1; CP.pos.y=-2;
 info="**Центральная симметрия.** От A до O: "+format(d,0)+cells+" вправо и 2 вверх. От O до A′ — столько же вправо и вверх. O — середина AA′.";
 }
}
]
