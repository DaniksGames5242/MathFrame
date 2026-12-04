[
description="{info}"
field width = 13; field height = 8;
show grid=false; show axes=false;
camera type=fixed;
new UI {name="rs"; type=button; label="Прямоугольник 4 × 2"; action="H = 2"}
new UI {name="ss"; type=button; label="Квадрат 4 × 4"; action="H = 4"}
float H=4; string info="";
new Curve {name="rect"; type=parametric; x="xx(t)"; y="yy(t)"; color=#3b82f6; thickness=4; segments=80}
Function xx(t) { if(t <= 0.25) {return 16*t-2;} if(t <= 0.5){return 2;} if(t <= 0.75){return 10-16*t;} return -2; }
Function yy(t) { if(t <= 0.25){return -H/2;} if(t <= 0.5){return H*(4*t-1.5);} if(t <= 0.75){return H/2;} return H*(3.5-4*t); }
new Curve {name="m1"; type=parametric; x="-2+0.38*min(2*t,1)"; y="-H/2+0.38*min(2-2*t,1)"; color=#f59e0b; thickness=3; segments=4}
new Curve {name="m2"; type=parametric; x="2-0.38*min(2*t,1)"; y="-H/2+0.38*min(2-2*t,1)"; color=#f59e0b; thickness=3; segments=4}
new Curve {name="m3"; type=parametric; x="2-0.38*min(2*t,1)"; y="H/2-0.38*min(2-2*t,1)"; color=#f59e0b; thickness=3; segments=4}
new Curve {name="m4"; type=parametric; x="-2+0.38*min(2*t,1)"; y="H/2-0.38*min(2-2*t,1)"; color=#f59e0b; thickness=3; segments=4}
Update {
 if (H == 4) { info = "**Квадрат 4 × 4.** Все углы 90°. Стороны равны. У квадрата действительно четыре прямых угла."; }
 else { info = "**Прямоугольник 4 × 2.** Все углы 90°. Соседние стороны не равны. Это контрпример к обратному утверждению: четырёх прямых углов недостаточно."; }
}
]
