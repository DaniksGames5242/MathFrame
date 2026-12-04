[
description="{info}"
field width = 17; field height = 11;
show grid = false; show axes = false;
camera type = fixed;
new UI {name="sn"; type=slider; label="Сколько окружностей добавлено"; variable=N; min=0; max=6; step=1; default=0}
new UI {name="sr"; type=slider; label="Один и тот же раствор циркуля, см"; variable=R; min=1; max=2.5; step=0.5; default=1.5}
float N=0; float R=1.5; string info="";
new Curve {name="center"; type=parametric; x="R*cos(2*pi*t)"; y="R*sin(2*pi*t)"; color=#64748b; active=true; thickness=3; segments=100}
draw Text {name="oc"; pos=(0,0); text="O"; size=0.8; color=#64748b}
new Curve {name="circ0"; type=parametric; x="R*cos(0*pi/3)+R*cos(2*pi*t)"; y="R*sin(0*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 0; thickness=3; segments=100}
new Curve {name="rad0"; type=parametric; x="R*t*cos(0*pi/3)"; y="R*t*sin(0*pi/3)"; color=#f59e0b; active=N == 1; thickness=3; segments=4}
new Curve {name="circ1"; type=parametric; x="R*cos(1*pi/3)+R*cos(2*pi*t)"; y="R*sin(1*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 1; thickness=3; segments=100}
new Curve {name="rad1"; type=parametric; x="R*t*cos(1*pi/3)"; y="R*t*sin(1*pi/3)"; color=#f59e0b; active=N == 2; thickness=3; segments=4}
new Curve {name="circ2"; type=parametric; x="R*cos(2*pi/3)+R*cos(2*pi*t)"; y="R*sin(2*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 2; thickness=3; segments=100}
new Curve {name="rad2"; type=parametric; x="R*t*cos(2*pi/3)"; y="R*t*sin(2*pi/3)"; color=#f59e0b; active=N == 3; thickness=3; segments=4}
new Curve {name="circ3"; type=parametric; x="R*cos(3*pi/3)+R*cos(2*pi*t)"; y="R*sin(3*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 3; thickness=3; segments=100}
new Curve {name="rad3"; type=parametric; x="R*t*cos(3*pi/3)"; y="R*t*sin(3*pi/3)"; color=#f59e0b; active=N == 4; thickness=3; segments=4}
new Curve {name="circ4"; type=parametric; x="R*cos(4*pi/3)+R*cos(2*pi*t)"; y="R*sin(4*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 4; thickness=3; segments=100}
new Curve {name="rad4"; type=parametric; x="R*t*cos(4*pi/3)"; y="R*t*sin(4*pi/3)"; color=#f59e0b; active=N == 5; thickness=3; segments=4}
new Curve {name="circ5"; type=parametric; x="R*cos(5*pi/3)+R*cos(2*pi*t)"; y="R*sin(5*pi/3)+R*sin(2*pi*t)"; color=#3b82f6; active=N > 5; thickness=3; segments=100}
new Curve {name="rad5"; type=parametric; x="R*t*cos(5*pi/3)"; y="R*t*sin(5*pi/3)"; color=#f59e0b; active=N == 6; thickness=3; segments=4}
Update {
 info = "**Один раствор циркуля.** Радиус каждой окружности = " + format(R,1) + " см. Добавлено: " + format(N,0) + " из 6.";
 if(N > 0) { info = info + " Центр новой окружности лежит на первой окружности; новая окружность проходит через O."; }
 if(N == 6) { info = info + " Узор замкнулся. Расстояние между соседними центрами = " + format(R,1) + " см."; }
}
]
