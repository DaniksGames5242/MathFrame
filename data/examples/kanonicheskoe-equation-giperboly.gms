[
description="{info}"
field width=22;field height=18;camera type=fixed;
show axes=true;show grid=true;
float a=3;float b=4;float h=0;float k=0;float ax=1;float ay=0;float c=5;float slope=1.3333333;
float pick=0;float side=1;string info="";
Function n(z){if(abs(z)<.000001){return "0,00";}if(z<0){return "−"+format(-z,2);}return format(z,2);}
Function ch(s){return (exp(s)+exp(-s))/2;}
Function sh(s){return (exp(s)-exp(-s))/2;}
Function bx(s,sign){return h+ax*sign*a*ch(s)+ay*b*sh(s);}
Function by(s,sign){return k+ay*sign*a*ch(s)+ax*b*sh(s);}
new Curve {name="b1";type=parametric;x="bx(3.5*t-1.75,1)";y="by(3.5*t-1.75,1)";segments=150;color=#2563eb;thickness=4}
new Curve {name="b2";type=parametric;x="bx(3.5*t-1.75,-1)";y="by(3.5*t-1.75,-1)";segments=150;color=#2563eb;thickness=4}
new Curve {name="up";type=parametric;x="h+22*t-11";y="k+slope*(22*t-11)";segments=80;color=#7c3aed;thickness=3}
new Curve {name="down";type=parametric;x="h+22*t-11";y="k-slope*(22*t-11)";segments=80;color=#7c3aed;thickness=3}
new Point {name="O";pos=(0,0);dynamic=false;collision=false;color=#64748b;text=true("O")}
new Point {name="F1";pos=(-5,0);dynamic=false;collision=false;color=#ea580c;text=true("F₁")}
new Point {name="F2";pos=(5,0);dynamic=false;collision=false;color=#ea580c;text=true("F₂")}
new Point {name="M";pos=(3,0);dynamic=false;collision=false;color=#2563eb;text=true("M")}
Function updateGeometry(){
 c=sqrt(a*a+b*b);slope=b/a;if(ay==1){slope=a/b;}
 O.pos.x=h;O.pos.y=k;
 F1.pos.x=h-ax*c;F1.pos.y=k-ay*c;F2.pos.x=h+ax*c;F2.pos.y=k+ay*c;
 M.pos.x=bx(pick,side);M.pos.y=by(pick,side);
 return 0;
}
int vertical=0;int shifted=0;int sym=0;
new Point {name="V1";pos=(-3,0);dynamic=false;collision=false;color=#16a34a;text=true("V₁")}
new Point {name="V2";pos=(3,0);dynamic=false;collision=false;color=#16a34a;text=true("V₂")}
new UI {type=button;label="Действительная ось горизонтальна";action="vertical=0"}
new UI {type=button;label="Действительная ось вертикальна";action="vertical=1"}
new UI {type=button;label="Центр (−1; 1)";action="shifted=1"}
new UI {type=button;label="Центр (0; 0)";action="shifted=0"}
new UI {type=button;label="a = b = 3";action="sym=1"}
new UI {type=button;label="a = 3, b = 4";action="sym=0"}
Update {
 a=3;b=4;ax=1;ay=0;h=0;k=0;pick=log(2);
 if(sym==1){b=3;}
 if(vertical==1){ax=0;ay=1;}
 if(shifted==1){h=-1;k=1;}
 updateGeometry();
 V1.pos.x=h-ax*a;V1.pos.y=k-ay*a;V2.pos.x=h+ax*a;V2.pos.y=k+ay*a;
 string eq="X²/9 − Y²/16 = 1";
 if(vertical==1){eq="Y²/9 − X²/16 = 1";}
 if(sym==1&&vertical==0){eq="X²/9 − Y²/9 = 1";}
 if(sym==1&&vertical==1){eq="Y²/9 − X²/9 = 1";}
 info=eq+". Центр ("+n(h)+"; "+n(k)+"). Вершины ("+n(V1.pos.x)+"; "+n(V1.pos.y)+") и ("+n(V2.pos.x)+"; "+n(V2.pos.y)+"). Фокусы ("+n(F1.pos.x)+"; "+n(F1.pos.y)+") и ("+n(F2.pos.x)+"; "+n(F2.pos.y)+"). Наклоны асимптот +"+n(slope)+" и −"+n(slope)+".";
}
]
