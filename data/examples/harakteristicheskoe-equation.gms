[
description="{info}"
field width=12; field height=11; camera type=fixed;show axes=true;show grid=true;
string info=""; string line0=""; string line1="";
float k=-1;
new UI {type=slider;label="Коэффициент k";variable=k;min=-1;max=1;step=1;default=-1}
new Point {name="Minus";pos=(-1,0);color=#38bdf8;collision=false;dynamic=false;interact=false;active=k<0;text=true("−1")}
new Point {name="Plus";pos=(1,0);color=#38bdf8;collision=false;dynamic=false;interact=false;active=k<0;text=true("1")}
new Point {name="Double";pos=(0,0);color=#f97316;collision=false;dynamic=false;interact=false;active=k==0;text=true("0, кратность 2")}
new Point {name="ImagPlus";pos=(0,1);color=#c084fc;collision=false;dynamic=false;interact=false;active=k>0;text=true("i")}
new Point {name="ImagMinus";pos=(0,-1);color=#c084fc;collision=false;dynamic=false;interact=false;active=k>0;text=true("−i")}
draw Text {name="Readout0";pos=(0,4.3);text=line0;size=1.03;color=#cbd5e1}
draw Text {name="Readout1";pos=(0,3.45);text=line1;size=1.02;color=#22c55e}
Update {
 line0="k = −1; два вещественных корня: −1 и 1"; line1="Решения: e⁻ᵗ и eᵗ";
 if(k==0){line0="k = 0; корень 0 кратности 2";line1="Решения: 1 и t";}
 if(k>0){line0="k = 1; сопряжённые корни: −i и i";line1="Решения: cos t и sin t";}
 info=line0+". "+line1+".";
}
]
