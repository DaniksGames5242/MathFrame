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
new Curve {name="segment";type=parametric;x="a*(2*t-1)";y="0";segments=60;color=#16a34a;thickness=4;active=deg==1}
new UI {type=button;label="a = 5, b = 4";action="a=5;b=4;deg=0"}
new UI {type=button;label="Масштаб 1/2";action="a=2.5;b=2;deg=0"}
new UI {type=button;label="Круг";action="a=5;b=5;deg=0"}
new UI {type=button;label="Узкий эллипс";action="a=5;b=1;deg=0"}
new UI {type=button;label="Предел b = 0";action="a=5;b=0;deg=1"}
Update{
 phase=pi/4; updateEllipse();
 info="a = "+n(a)+", b = "+n(b)+"; c = "+n(c)+"; e = "+format(c/a,3)+".";
 if(roundShape==1){info=info+" Это окружность: e = 0 и фокусы совпадают.";}
 if(deg==1){info=info+" Это предельный отрезок, а не невырожденный эллипс.";}
}
]
