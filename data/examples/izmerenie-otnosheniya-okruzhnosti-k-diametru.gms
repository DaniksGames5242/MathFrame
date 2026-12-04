[
description="{info}"
field width = 15; field height = 11;
show grid=false; show axes=false;
camera type=fixed;
new UI {name="sd"; type=slider; label="Диаметр, см"; variable=dd; min=4; max=10; step=2; default=8}
new UI {name="sn"; type=slider; label="Сколько прямых отрезков"; variable=nn; min=6; max=48; step=6; default=6}
float dd=8; float nn=6; float rr=4; string info="";
new Curve {name="circ";type=parametric;x="rr*cos(2*pi*t)";y="rr*sin(2*pi*t)";segments=240;color=#64748b;thickness=3}
new Curve {name="diam";type=parametric;x="rr*(2*t-1)";y="0";segments=4;color=#f59e0b;thickness=4}
new Curve {name="poly";type=parametric;x="vx(t)";y="vy(t)";segments=480;color=#3b82f6;thickness=3}
Function vx(t) {float k = floor(nn*t); float f = nn*t-k; return rr*((1-f)*cos(2*pi*k/nn)+f*cos(2*pi*(k+1)/nn));}
Function vy(t) {float k = floor(nn*t); float f = nn*t-k; return rr*((1-f)*sin(2*pi*k/nn)+f*sin(2*pi*(k+1)/nn));}
Update {
 rr = dd/2;
 float total = nn*dd*sin(pi/nn);
 info = "**Сумма длин отрезков.** Диаметр = " + format(dd,0) + " см. Отрезков = " + format(nn,0) + ". Их общая длина = " + format(total,2) + " см. Отношение к диаметру = " + format(total/dd,4) + ".";
}
]
