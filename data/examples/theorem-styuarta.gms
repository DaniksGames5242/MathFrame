[
description="{info}";field width=16;field height=14;camera type=fixed;
new Point{name="A";pos=(-1,4);dynamic=false;collision=false;active=true;text=true("A")}
new Point{name="B";pos=(-4,0);dynamic=false;collision=false;active=true;text=true("B")}
new Point{name="C";pos=(4,0);dynamic=false;collision=false;active=true;text=true("C")}
new Point{name="D";pos=(-2,0);dynamic=false;collision=false;active=true;text=true("D");color=#f97316}
new Line{name="base";pos=(A,B);color=#64748b;thickness=3;active=true}
new Line{name="middle";pos=(B,C);color=#64748b;thickness=3;active=true}
new Line{name="tail";pos=(C,A);color=#64748b;thickness=3;active=true}
new Line{name="cevian";pos=(A,D);color=#f97316;thickness=3;active=true}
new Line{name="bd";pos=(B,D);color=#3b82f6;thickness=3;active=true}
new Line{name="dc";pos=(D,C);color=#14b8a6;thickness=3;active=true}
new UI{type=slider;label="Отрезок BD";variable=m;min=0;max=8;step=1;default=2}
float m=2;string info="";
Update{

 D.pos.x=-4+m;float n=8-m;float p2=(D.pos.x+1)*(D.pos.x+1)+16;
 float left=41*m+25*n;float right=8*(p2+m*n);
 info="BD = "+format(m,0)+", DC = "+format(n,0)+". AD² = "+format(p2,0)+". Обе части равны: "+format(left,0)+" = "+format(right,0)+".";
 if(m==0){info="D совпала с B: AD² = AB² = 25. Обе части равны 200; это граничный случай.";}
 if(m==8){info="D совпала с C: AD² = AC² = 41. Обе части равны 328; это граничный случай.";}

}
]
