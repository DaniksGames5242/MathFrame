[
description="{info}"
field width=18;field height=14;camera type=fixed;
show axes=true;show grid=true;
float a=5;float b=4;float c=3;float h=0;float k=0;float px=1;float py=0;
float phase=0;int roundShape=0;int deg=0;string info="";
Function n(z){if(abs(z)<.000001){return "0,00";}if(z<0){return "−"+format(-z,2);}return format(z,2);}
Function ex(t){return h+px*a*cos(t)+py*b*sin(t);}
Function ey(t){return k+py*a*cos(t)+px*b*sin(t);}
new Curve {name="el";type=parametric;x="ex(2*pi*t)";y="ey(2*pi*t)";segments=180;color=#2563eb;thickness=4;active=deg==0}
new Point {name="F1";pos=(-3,0);dynamic=false;collision=false;color=#ea580c;text=true("F₁");active=roundShape==0}
new Point {name="F2";pos=(3,0);dynamic=false;collision=false;color=#ea580c;text=true("F₂");active=roundShape==0}
new Point {name="F0";pos=(0,0);dynamic=false;collision=false;color=#7c3aed;text=true("F₁=F₂");active=roundShape==1;layer=75}
new Point {name="M";pos=(5,0);dynamic=false;collision=false;color=#2563eb;text=true("M");active=deg==0}
Function updateEllipse(){
 c=sqrt((a-b)*(a+b));roundShape=0;if(c<.0001){roundShape=1;}
 F1.pos.x=h-px*c;F1.pos.y=k-py*c;F2.pos.x=h+px*c;F2.pos.y=k+py*c;
 F0.pos.x=h;F0.pos.y=k;M.pos.x=ex(phase);M.pos.y=ey(phase);
 return 0;
}
int vertical=0;int shifted=0;int circle=0;
new Point {name="O";pos=(0,0);dynamic=false;collision=false;color=#64748b;text=true("O");active=roundShape==0}
new Point {name="A";pos=(5,0);dynamic=false;collision=false;color=#16a34a;text=true("A")}
new Point {name="B";pos=(0,3);dynamic=false;collision=false;color=#16a34a;text=true("B")}
new Line {name="Aseg";pos=(O,A);interact=false;color=#16a34a;thickness=4}
new Line {name="Bseg";pos=(O,B);interact=false;color=#16a34a;thickness=4}
new UI {type=button;label="Большая ось горизонтальна";action="vertical=0;circle=0"}
new UI {type=button;label="Большая ось вертикальна";action="vertical=1;circle=0"}
new UI {type=button;label="Центр (−1; 1)";action="shifted=1"}
new UI {type=button;label="Центр (0; 0)";action="shifted=0"}
new UI {type=button;label="Окружность";action="circle=1"}
Update{
 h=0;k=0;a=5;b=3;px=1;py=0;phase=pi/3;
 if(circle==1){b=5;}
 if(shifted==1){h=-1;k=1;}
 if(vertical==1){px=0;py=1;}
 updateEllipse();
 O.pos.x=h;O.pos.y=k;A.pos.x=h+px*a;A.pos.y=k+py*a;B.pos.x=h+py*b;B.pos.y=k+px*b;
 string equation="X²/25 + Y²/9 = 1";
 if(vertical==1){equation="X²/9 + Y²/25 = 1";}
 if(roundShape==1){equation="X²/25 + Y²/25 = 1";}
 info=equation+". Центр ("+n(h)+"; "+n(k)+"), a = 5, b = "+n(b)+". Фокусы ("+n(F1.pos.x)+"; "+n(F1.pos.y)+") и ("+n(F2.pos.x)+"; "+n(F2.pos.y)+").";
 if(roundShape==1){info=info+" У окружности нет выделенной большой оси.";}
}
]
