[
description="{info}";field width=16;field height=14;camera type=fixed;
new Point{name="O";pos=(0,0);dynamic=false;collision=false;active=true;text=true("O")}
new Point{name="A";pos=(0,3);dynamic=false;collision=false;active=true;text=true("A")}
new Point{name="B";pos=(-2.598,-1.5);dynamic=false;collision=false;active=true;text=true("B")}
new Point{name="C";pos=(2.598,-1.5);dynamic=false;collision=false;active=true;text=true("C")}
new Point{name="P";pos=(0,-2);dynamic=false;collision=false;active=true;text=true("P")}
new Point{name="Q";pos=(0,0);dynamic=false;collision=false;active=true;text=true("Q");color=#f97316}
new Line{name="base";pos=(A,B);color=#64748b;thickness=3;active=true}
new Line{name="middle";pos=(B,C);color=#64748b;thickness=3;active=true}
new Line{name="tail";pos=(C,A);color=#64748b;thickness=3;active=true}
new Circle{name="circ";center=O;radius=3;color=#3b82f6;thickness=2}
new Line{name="pq";pos=(P,Q);color=#f97316;thickness=3;active=true}
new Line{name="cq";pos=(C,Q);color=#f97316;thickness=3;active=true}
new Line{name="pc";pos=(P,C);color=#f97316;thickness=3;active=true}
new UI{type=slider;label="Высота точки P";variable=v;min=-4;max=0;step=1;default=-2}
float v=-2;string info="";
Update{

 B.pos.x=-3*sqrt(3)/2;C.pos.x=-B.pos.x;P.pos.y=v;
 Q.pos.x=(3-v)*sqrt(3)/2;Q.pos.y=3+(v-3)/2;
 float pa=3-v;float pc=sqrt(6.75+(v+1.5)*(v+1.5));
 info="PA = "+format(pa,2)+", PB = PC = "+format(pc,2)+"; PB + PC = "+format(2*pc,2)+". Оранжевый треугольник PCQ не вырожден.";
 if(v==-3){info="P на окружности: PA = 6, PB + PC = 3 + 3 = 6. P, C, Q лежат на одной прямой.";}
 if(v==-4){info="P снаружи окружности: PA = 7, PB + PC ≈ 7.21. Оранжевый треугольник снова не вырожден.";}

}
]
