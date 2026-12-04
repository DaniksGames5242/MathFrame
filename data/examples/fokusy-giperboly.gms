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
new Line {name="mf1";pos=(F1,M);interact=false;color=#16a34a;thickness=3}
new Line {name="mf2";pos=(F2,M);interact=false;color=#16a34a;thickness=3}
new UI {type=button;label="Правая вершина";action="side=1;pick=0"}
new UI {type=button;label="Точка справа";action="side=1;pick=log(2)"}
new UI {type=button;label="Точка слева";action="side=-1;pick=log(2)"}
new UI {type=button;label="a = 3, b = 4";action="a=3;b=4"}
new UI {type=button;label="a = 4, b = 3";action="a=4;b=3"}
Update {
 updateGeometry();
 float d1=sqrt((M.pos.x-F1.pos.x)^2+(M.pos.y-F1.pos.y)^2);
 float d2=sqrt((M.pos.x-F2.pos.x)^2+(M.pos.y-F2.pos.y)^2);
 info="a = "+n(a)+", b = "+n(b)+", c = "+n(c)+". MF₁ = "+n(d1)+"; MF₂ = "+n(d2)+": |MF₁ − MF₂| = "+n(abs(d1-d2))+" = 2a.";
 if(side>0){info=info+" Справа MF₁ > MF₂.";}
 else{info=info+" Слева MF₁ < MF₂.";}
}
]
