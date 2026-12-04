[
description="{info}";field width=16;field height=12;camera type=fixed;
float shape=0;float m=0;float a=4;float b=2;string info="";
new Point{name="O";pos=(0,0);dynamic=false;collision=false;text=true("O")}
new Point{name="P1";pos=(4,2);dynamic=false;collision=false;active=false}
new Point{name="Q1";pos=(4,2);dynamic=false;collision=false;active=false}
new Point{name="P2";pos=(-4,2);dynamic=false;collision=false;active=false}
new Point{name="Q2";pos=(-4,2);dynamic=false;collision=false;active=false}
new Point{name="P3";pos=(-4,-2);dynamic=false;collision=false;active=false}
new Point{name="Q3";pos=(-4,-2);dynamic=false;collision=false;active=false}
new Point{name="P4";pos=(4,-2);dynamic=false;collision=false;active=false}
new Point{name="Q4";pos=(4,-2);dynamic=false;collision=false;active=false}
new Line{name="orig1";pos=(P1,P2);color=#3b82f6;thickness=7}
new Line{name="orig2";pos=(P2,P3);color=#3b82f6;thickness=7}
new Line{name="orig3";pos=(P3,P4);color=#3b82f6;thickness=7}
new Line{name="orig4";pos=(P4,P1);color=#3b82f6;thickness=7}
new Line{name="image1";pos=(Q1,Q2);color=#f97316;thickness=3}
new Line{name="image2";pos=(Q2,Q3);color=#f97316;thickness=3}
new Line{name="image3";pos=(Q3,Q4);color=#f97316;thickness=3}
new Line{name="image4";pos=(Q4,Q1);color=#f97316;thickness=3}
new Point{name="L";pos=(0,-5);dynamic=false;collision=false;active=false}
new Point{name="R";pos=(0,5);dynamic=false;collision=false;active=false}
new Line{name="axis";pos=(L,R);color=#14b8a6;active=m<2;thickness=2}
new UI{type=button;label="Прямоугольник 8 × 4";action="shape=0"}
new UI{type=button;label="Квадрат 6 × 6";action="shape=1"}
new UI{type=button;label="Вертикальное отражение";action="m=0"}
new UI{type=button;label="Диагональное отражение";action="m=1"}
new UI{type=button;label="Поворот на 180°";action="m=2"}
new UI{type=button;label="Поворот на 90°";action="m=3"}
Update{
a=4;b=2;if(shape==1){a=3;b=3;}
L.pos.x=0;R.pos.x=0;L.pos.y=-5;R.pos.y=5;if(m==1){L.pos.x=-6;R.pos.x=6;L.pos.y=-6*b/a;R.pos.y=6*b/a;}
P1.pos.x=1*a;P1.pos.y=1*b;Q1.pos.x=-P1.pos.x;Q1.pos.y=P1.pos.y;
if(m==1){Q1.pos.x=((a*a-b*b)*P1.pos.x+2*a*b*P1.pos.y)/(a*a+b*b);Q1.pos.y=(2*a*b*P1.pos.x+(b*b-a*a)*P1.pos.y)/(a*a+b*b);}
if(m==2){Q1.pos.x=-P1.pos.x;Q1.pos.y=-P1.pos.y;}
if(m==3){Q1.pos.x=-P1.pos.y;Q1.pos.y=P1.pos.x;}
P2.pos.x=-1*a;P2.pos.y=1*b;Q2.pos.x=-P2.pos.x;Q2.pos.y=P2.pos.y;
if(m==1){Q2.pos.x=((a*a-b*b)*P2.pos.x+2*a*b*P2.pos.y)/(a*a+b*b);Q2.pos.y=(2*a*b*P2.pos.x+(b*b-a*a)*P2.pos.y)/(a*a+b*b);}
if(m==2){Q2.pos.x=-P2.pos.x;Q2.pos.y=-P2.pos.y;}
if(m==3){Q2.pos.x=-P2.pos.y;Q2.pos.y=P2.pos.x;}
P3.pos.x=-1*a;P3.pos.y=-1*b;Q3.pos.x=-P3.pos.x;Q3.pos.y=P3.pos.y;
if(m==1){Q3.pos.x=((a*a-b*b)*P3.pos.x+2*a*b*P3.pos.y)/(a*a+b*b);Q3.pos.y=(2*a*b*P3.pos.x+(b*b-a*a)*P3.pos.y)/(a*a+b*b);}
if(m==2){Q3.pos.x=-P3.pos.x;Q3.pos.y=-P3.pos.y;}
if(m==3){Q3.pos.x=-P3.pos.y;Q3.pos.y=P3.pos.x;}
P4.pos.x=1*a;P4.pos.y=-1*b;Q4.pos.x=-P4.pos.x;Q4.pos.y=P4.pos.y;
if(m==1){Q4.pos.x=((a*a-b*b)*P4.pos.x+2*a*b*P4.pos.y)/(a*a+b*b);Q4.pos.y=(2*a*b*P4.pos.x+(b*b-a*a)*P4.pos.y)/(a*a+b*b);}
if(m==2){Q4.pos.x=-P4.pos.x;Q4.pos.y=-P4.pos.y;}
if(m==3){Q4.pos.x=-P4.pos.y;Q4.pos.y=P4.pos.x;}
info="Вертикальное отражение: образ совпадает с исходной фигурой, хотя вершины меняются местами.";
if(m==1 && shape==0){info="Диагональное отражение: диагональные вершины остались на месте, но образ не совпал с прямоугольником 8 × 4.";}
if(m==1 && shape==1){info="Диагональное отражение: образ квадрата 6 × 6 совпадает с исходным квадратом.";}
if(m==2){info="Поворот на 180°: образ совпадает с исходной фигурой; центр остаётся на месте.";}
if(m==3 && shape==0){info="Поворот на 90°: ширина и высота поменялись; образ не совпал с прямоугольником.";}
if(m==3 && shape==1){info="Поворот на 90°: образ квадрата 6 × 6 совпадает с исходным квадратом.";}
}
]
