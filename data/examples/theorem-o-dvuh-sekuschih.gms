[
description="{info}";field width=14;field height=11;camera type=fixed;
float h=2;float cnt=2;string info="";
new Point{name="O";pos=(0,0);dynamic=false;collision=false;text=true("O")}
new Circle{name="w";center=O;radius=3;color=#3b82f6;thickness=3}
new Point{name="P";pos=(5,0);dynamic=false;collision=false;text=true("P")}
new Point{name="A";pos=(3,0);dynamic=false;collision=false;text=true("A")}
new Point{name="B";pos=(-3,0);dynamic=false;collision=false;text=true("B")}
new Point{name="C";pos=(0,0);dynamic=false;collision=false;active=cnt>0;text=true("C")}
new Point{name="D";pos=(0,0);dynamic=false;collision=false;active=cnt>1;text=true("D")}
new Point{name="Q";pos=(-4,3);dynamic=false;collision=false;active=false}
new Line{name="base";pos=(P,B);color=#14b8a6;thickness=3}
new Line{name="test";pos=(P,Q);color=#64748b}
new Line{name="exteriorSegment";pos=(P,C);active=cnt>0;color=#f97316;thickness=3}
new Line{name="interiorSegment";pos=(C,D);active=cnt>1;color=#f97316;thickness=3}
new UI{type=slider;label="Расстояние от O до второй прямой";variable=h;min=1;max=4;step=1;default=2}
Update{
 float k=h/5;float u=sqrt(1-k*k);Q.pos.x=5-11*u;Q.pos.y=11*k;cnt=0;
 info="При расстоянии "+format(h,0)+" вторая прямая проходит мимо окружности. Точек C и D нет; произведение для этой прямой не определено.";
 if(h<=3){
  float w=sqrt(9-h*h);float a=5*u-w;float b=5*u+w;
  C.pos.x=5-a*u;C.pos.y=a*k;D.pos.x=5-b*u;D.pos.y=b*k;cnt=2;
  info="При расстоянии "+format(h,0)+" две точки. PA · PB = 2 · 8 = 16. PC ≈ "+format(a,2)+", PD ≈ "+format(b,2)+"; PC · PD = "+format(a*b,0)+".";
  if(h==3){cnt=1;info="При расстоянии 3 вместо двух точек одна: касание в C (точка T). PT = 4, PT² = 16 = PA · PB.";}
 }
}
]
