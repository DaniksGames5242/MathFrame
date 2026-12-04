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
new Line {name="ray1";pos=(F1,M);interact=false;color=#16a34a;thickness=3}
new Line {name="ray2";pos=(F2,M);interact=false;color=#16a34a;thickness=3}
new UI {type=button;label="Эллипс a = 5, b = 4";action="a=5;b=4"}
new UI {type=button;label="Окружность радиуса 5";action="a=5;b=5"}
new UI {type=button;label="Эллипс a = 4, b = 3";action="a=4;b=3"}
new UI {type=button;label="Вершина большой оси";action="phase=0"}
new UI {type=button;label="Вершина малой оси";action="phase=pi/2"}
new UI {type=button;label="Промежуточная точка";action="phase=pi/3"}
Update{
 updateEllipse();
 float d1=sqrt((M.pos.x-F1.pos.x)^2+(M.pos.y-F1.pos.y)^2);
 float d2=sqrt((M.pos.x-F2.pos.x)^2+(M.pos.y-F2.pos.y)^2);
 info="a = "+n(a)+", b = "+n(b)+", c = "+n(c)+". MF₁ = "+n(d1)+"; MF₂ = "+n(d2)+". Сумма "+n(d1+d2)+" = 2a.";
 if(roundShape==1){info=info+" Фокусы совпали в центре.";}
}
]
