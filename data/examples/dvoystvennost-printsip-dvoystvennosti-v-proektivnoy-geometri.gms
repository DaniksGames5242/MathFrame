[
description="{info}"
field width=16; field height=11;
show axes=false; show grid=false;
camera type=fixed;
float cx=3; string info="";
new UI {name="r";type=slider;label="Горизонтальный сдвиг точки C";variable=cx;min=1;max=4;step=0.25;default=3}
new UI {name="m";type=button;label="Три точки на прямой";action="cx=2"}
new Point {name="O";pos=(0,0);dynamic=false;active=false}
new Circle {name="cir";center=O;radius=2;color=#64748b}
new Point {name="A";pos=(2,-2);dynamic=false;text=true("A")}
new Point {name="B";pos=(2,2);dynamic=false;text=true("B")}
new Point {name="C";pos=(3,0.5);dynamic=false;text=true("C");color=#f59e0b}
new Point {name="P";pos=(2,0);dynamic=false;text=true("P");color=#22c55e}
new Curve {name="row";type=parametric;x="2";y="10*t-5";color=#64748b;segments=40}
new Curve {name="pa";type=parametric;x="2+(10*t-5)";y="10*t-5";color=#3b82f6;thickness=3;segments=40}
new Curve {name="pb";type=parametric;x="2-(10*t-5)";y="10*t-5";color=#3b82f6;thickness=3;segments=40}
new Curve {name="pc";type=parametric;x="(4-0.5*(10*t-5))/cx";y="10*t-5";color=#f59e0b;thickness=3;segments=40}
Update {
 C.pos.x=cx;
 float res=abs(2*cx-4);
 if(res<0.000001){info="**Точки A, B, C лежат на одной прямой.** Их три поляры проходят через P = (2; 0). Остаток уравнения поляры C в P = 0.";}
 else {info="**Точка C вне прямой AB.** Синие поляры A и B пересекаются в P, но оранжевая поляра C не проходит через P. Остаток = "+format(res,2)+".";}
}
]
