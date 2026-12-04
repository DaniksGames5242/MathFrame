[
description="{info}"
field width=18; field height=12;
show grid=false; show axes=false;
camera type=fixed;
float modeN=0; float h=3; float r=2; float r3=2; float linesN=1; float y0=0; float x13=0; float x23=0; string info="";
new UI {name="b1"; type=button; label="Три неколлинеарных центра"; action="modeN=0"}
new UI {name="b2"; type=button; label="Коллинеарные: нет решения"; action="modeN=1"}
new UI {name="b3"; type=button; label="Коллинеарные: общая ось"; action="modeN=2"}
new Point {name="O1"; pos=(-3,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O1")}
new Point {name="O2"; pos=(3,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O2")}
new Point {name="O3"; pos=(0,3); dynamic=false; collision=false; active=true; color=#64748b; text=true("O3")}
new Point {name="Z"; pos=(0,0); dynamic=false; collision=false; active=linesN==1; color=#f59e0b; text=true("Z")}
new Circle {name="w1";center=O1;radius=r;color=#3b82f6;thickness=3;active=true}
new Circle {name="w2";center=O2;radius=r;color=#22c55e;thickness=3;active=true}
new Circle {name="w3";center=O3;radius=r3;color=#64748b;thickness=3;active=true}
new Curve {name="a12";type=parametric;x="0";y="12*t-6";color=#f59e0b;thickness=3;segments=40;active=true}
new Curve {name="a13";type=parametric;x="9.6*t-4.8";y="y0-9.6*(t-0.5)*3/max(h,0.001)";color=#f59e0b;thickness=3;segments=40;active=linesN==1}
new Curve {name="a23";type=parametric;x="9.6*t-4.8";y="y0+9.6*(t-0.5)*3/max(h,0.001)";color=#f59e0b;thickness=3;segments=40;active=linesN==1}
new Curve {name="v13";type=parametric;x="x13";y="12*t-6";color=#f59e0b;thickness=3;segments=40;active=linesN==2}
new Curve {name="v23";type=parametric;x="x23";y="12*t-6";color=#f59e0b;thickness=3;segments=40;active=linesN==2}
Update {
h=3; r=2; r3=2; linesN=1; Z.active=true;
if(modeN==1){h=0; linesN=2; Z.active=false;}
if(modeN==2){h=0; r=4; r3=sqrt(7); linesN=3; Z.active=false;}
O3.pos.x=0; O3.pos.y=h;
if(modeN==1){x13=-1.5; x23=1.5; info="**Три разные параллельные оси.** x = −1,5, x = 0, x = 1,5. Общей точки трёх осей нет."; return;}
if(modeN==2){info="**Все три оси совпадают с x = 0.** На этой прямой p₁ = p₂ = p₃ = y² − 7; единственной общей точки нет, одинаковую степень имеют все её точки."; return;}
y0=(h*h-9+r*r-r3*r3)/(2*h);
Z.pos.x=0; Z.pos.y=y0;
float powZ=9+y0*y0-r*r;
info="**Единственный радикальный центр Z = (0; "+format(y0,2)+").** p₁ = p₂ = p₃ = "+format(powZ,2)+". Три оси пересекаются в этой точке.";
}
]
