[
description="{info}"
field width = 25; field height = 13;
show grid=false; show axes=false;
camera type=fixed;
float k=1.5; float modeN=0; float aX=0; float ra=1; float theta=0.8; string info="";
new UI {name="normal";type=button;label="Неравные стороны";action="modeN = 0"}
new UI {name="equal";type=button;label="Равные стороны";action="modeN = 1"}
new UI {name="ratio";type=slider;label="Отношение AB к AC при неравных сторонах";variable=k;min=1.5;max=3;step=0.5;default=1.5}
new UI {name="posp";type=slider;label="Положение P на линии";variable=theta;min=0.45;max=1.05;step=0.05;default=0.8}
new Point {name="B";pos=(-2,0);dynamic=false; text=true("B")}
new Point {name="C";pos=(2,0);dynamic=false; text=true("C")}
new Point {name="A";pos=(1,3);dynamic=false; text=true("A")}
new Point {name="P";pos=(1,-2);dynamic=false; color=#f59e0b; text=true("P")}
new Point {name="D";pos=(0,0);dynamic=false; color=#64748b; text=true("D")}
new Point {name="E";pos=(6,0);dynamic=false; active=modeN==0; color=#64748b; text=true("E")}
new Point {name="J";pos=(4,0);dynamic=false; active=modeN==0; color=#3b82f6; text=true("J")}
new Line {name="ab";pos=(A,B);interact=false}
new Line {name="ac";pos=(A,C);interact=false}
new Line {name="bc";pos=(B,C);interact=false}
new Line {name="diam";pos=(D,E);interact=false;color=#3b82f6; thickness=2; active=modeN==0}
new Circle {name="w";center=J;radius=ra;color=#3b82f6;thickness=3;active=modeN==0}
new Curve {name="bis";type=parametric;x="0"; y="9*t-4.5";color=#3b82f6;thickness=3;active=modeN==1}
Update {
 if(modeN == 1) {
   A.pos.x=0; A.pos.y=3; P.pos.x=0; P.pos.y=-4*theta; D.pos.x=0;
   info="**AB = AC.** Искомые точки равноудалены от B и C: PB / PC = 1. Вместо окружности получается серединный перпендикуляр к BC."; return;
 }
 float k2=k*k;
 aX=2*(1+k2)/(k2-1);
 ra=4*k/(k2-1);
 J.pos.x=aX; D.pos.x=aX-ra; E.pos.x=aX+ra;
 A.pos.x=aX-ra*cos(0.65); A.pos.y=ra*sin(0.65);
 P.pos.x=aX-ra*cos(theta); P.pos.y=-ra*sin(theta);
 float pb=sqrt((P.pos.x+2)^2+P.pos.y^2);
 float pc=sqrt((P.pos.x-2)^2+P.pos.y^2);
 info="**Окружность для B и C.** AB / AC = "+format(k,3)+", PB / PC = "+format(pb/pc,3)+". Внутреннее деление в D, внешнее в E. Радиус = "+format(ra,2)+". J — середина диаметра DE.";
}
]
