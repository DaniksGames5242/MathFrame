[
description="{info}"
field width=10; field height=12; camera type=fixed;show axes=true;show grid=true;
string info=""; string row0=""; string row1=""; string row2="";
float a=2; float p=3.141592653589793;
new UI {type=slider;label="Амплитуда правой части";variable=a;min=1;max=4;step=1;default=2}
Function showNum(x) {
 if(abs(x)<0.00000001){return format(0,3);}
 if(x<0){return "−"+format(-x,3);}
 return format(x,3);
}
float w=0;
new UI {type=slider;label="Частота правой части ω";variable=w;min=0;max=2;step=1;default=0}
Function solved(t) {
 if(w==1){return a*t*sin(t)/2;}
 return a*(cos(w*t)-cos(t))/(1-w*w);
}
func solution(t)=solved(t);
draw Function {name="Curve";f="solution";xmin=0;xmax=3.15;segments=160;color=#a3e635;thickness=3}
new Point {name="Mark";pos=(0,0);color=#f97316;collision=false;dynamic=false;interact=false;text=true("y")}
draw Text {name="L0";pos=(0,-2.8);text=row0;size=0.97;color=#cbd5e1}
draw Text {name="L1";pos=(0,-3.65);text=row1;size=0.97;color=#cbd5e1}
draw Text {name="L2";pos=(0,-4.5);text=row2;size=1.1;color=#22c55e}
Update {
 float t=p/2;
 Mark.pos.x=t; Mark.pos.y=solution(t);
 row0="A = "+format(a,0)+"; ω = "+format(w,0);
 row1="Без резонанса: частное K cos(ωt)";
 if(w==1){row1="Резонанс: нужна форма Kt sin t";}
 row2="y(π/2) = "+showNum(solution(t));
 info=row0+". "+row1+". "+row2+".";
}
]
