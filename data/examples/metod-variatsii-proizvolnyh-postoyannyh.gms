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
float b=0; float step=1;
new UI {type=slider;label="Начальная производная b";variable=b;min=-1;max=2;step=1;default=0}
new UI {type=slider;label="t в долях π/2";variable=step;min=0;max=2;step=1;default=1}
func solution(t)=(b+a*t/2)*sin(t);
draw Function {name="Curve";f="solution";xmin=0;xmax=3.15;segments=160;color=#a3e635;thickness=3}
new Point {name="Mark";pos=(0,0);color=#f97316;collision=false;dynamic=false;interact=false;text=true("y")}
draw Text {name="L0";pos=(0,-2.8);text=row0;size=0.97;color=#cbd5e1}
draw Text {name="L1";pos=(0,-3.65);text=row1;size=0.97;color=#cbd5e1}
draw Text {name="L2";pos=(0,-4.5);text=row2;size=1.1;color=#22c55e}
Update {
 float t=step*p/2;
 float c1=-a*sin(t)*sin(t)/2;
 float c2=b+a*(t/2+sin(2*t)/4);
 string sample="π/2"; if(step==0){sample="0";} if(step==2){sample="π";}
 string bs=format(abs(b),0); if(b<0){bs="−"+bs;}
 Mark.pos.x=t; Mark.pos.y=solution(t);
 row0="a = "+format(a,0)+"; y′(0) = "+bs;
 row1="c₁ = "+showNum(c1)+"; c₂ = "+showNum(c2);
 row2="y("+sample+") = "+showNum(solution(t));
 info=row0+". "+row1+". "+row2+".";
}
]
