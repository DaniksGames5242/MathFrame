[
description="{info}"
field width = 25; field height = 15;
show grid=false; show axes=false;
camera type=fixed;
float tRatio=2; float offset=0.6; float cx=0; float r=2; float lineN=0; string info="";
new UI {name="r";type=slider;label="Отношение PA к PB";variable=tRatio;min=0.5;max=2.5;step=0.5;default=2}
new UI {name="p";type=slider;label="Положение P на линии";variable=offset;min=0.2;max=1.3;step=0.05;default=0.6}
new Point {name="A";pos=(-3,0);dynamic=false;text=true("A")}
new Point {name="B";pos=(3,0);dynamic=false;text=true("B")}
new Point {name="P";pos=(2,2);dynamic=false; text=true("P"); color=#f59e0b}
new Point {name="O";pos=(0,0);dynamic=false; text=true("O"); color=#3b82f6; active=lineN == 0}
new Circle {name="circle";center=O;radius=r;color=#3b82f6;thickness=3;active=lineN == 0}
new Curve {name="mid";type=parametric;x="0"; y="12*t-6"; color=#3b82f6;thickness=3;active=lineN == 1}
new Line {name="ab";pos=(A,B);interact=false;color=#64748b}
new Line {name="pa";pos=(P,A);interact=false;color=#f59e0b}
new Line {name="pb";pos=(P,B);interact=false;color=#f59e0b}
Update {
 lineN=0;
 if(tRatio==1){
   lineN=1; P.pos.x=0; P.pos.y=4*offset;
   info="**При k = 1:** серединный перпендикуляр. PA = PB = "+format(pa.length,2)+". Центра и радиуса окружности нет.";
   return;
 }
 float k2=tRatio*tRatio;
 cx=3*(1+k2)/(k2-1); r=6*tRatio/abs(k2-1);
 O.pos.x=cx;
 float dir=1; if(cx>0){ dir=-1; }
 P.pos.x=cx+dir*r*cos(offset); P.pos.y=r*sin(offset);
 float paLen=sqrt((P.pos.x+3)^2+P.pos.y^2); float pbLen=sqrt((P.pos.x-3)^2+P.pos.y^2);
 string side="правее B"; if(cx<0){side="левее A";}
 info="**При k = " + format(tRatio,2) + ":** окружность. PA / PB = "+format(paLen/pbLen,3)+". Центр "+side+", радиус = "+format(r,2)+".";
}
]
