[
description="{info}";field width=16;field height=14;camera type=fixed;
float mode=1;float ra=1;float rb=2;float rc=1.5;float rd=0.5;string info="";
new Point{name="O";pos=(0,0);dynamic=false;collision=false}
new Point{name="A";pos=(4,0);dynamic=false;collision=false;text=true("1")}
new Point{name="B";pos=(0,3);dynamic=false;collision=false;text=true("2")}
new Point{name="C";pos=(-3.5,0);dynamic=false;collision=false;text=true("3")}
new Point{name="D";pos=(0,-4.5);dynamic=false;collision=false;text=true("4")}
new Point{name="U";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="V";pos=(0,0);dynamic=false;collision=false;active=false}
new Circle{name="outer";center=O;radius=5;color=#3b82f6;thickness=3}
new Circle{name="q1";center=A;radius=ra;color=#14b8a6;active=mode>0;thickness=3}
new Circle{name="q2";center=B;radius=rb;color=#14b8a6;active=mode>0;thickness=3}
new Circle{name="q3";center=C;radius=rc;color=#14b8a6;active=mode>0;thickness=3}
new Circle{name="q4";center=D;radius=rd;color=#14b8a6;active=mode>0;thickness=3}
new Line{name="tangent12";pos=(U,V);color=#f97316;thickness=4}
new UI{type=button;label="Все окружности касаются";action="mode=1"}
new UI{type=button;label="Заменить окружности точками";action="mode=0"}
new UI{type=button;label="Вторая не касается";action="mode=2"}
Function t(x1,y1,r1,x2,y2,r2){return sqrt((x1-x2)^2+(y1-y2)^2-(r1-r2)^2);}
Update{
 ra=1;rb=2;rc=1.5;rd=0.5;
 if(mode==0){ra=0;rb=0;rc=0;rd=0;}
 A.pos.x=5-ra;B.pos.y=5-rb;C.pos.x=-5+rc;D.pos.y=-5+rd;
 if(mode==2){B.pos.y=4-rb;}
 float x=A.pos.x;float y=B.pos.y;float z=C.pos.x;float w=D.pos.y;
 float l=t(x,0,ra,z,0,rc)*t(0,y,rb,0,w,rd);
 float r=t(x,0,ra,0,y,rb)*t(z,0,rc,0,w,rd)+t(0,y,rb,z,0,rc)*t(x,0,ra,0,w,rd);
 float n=sqrt(x*x+y*y);float co=(ra-rb)/n;float si=sqrt(1-co*co);
 float nx=-x*co/n+y*si/n;float ny=y*co/n+x*si/n;
 U.pos.x=x+ra*nx;U.pos.y=ra*ny;V.pos.x=rb*nx;V.pos.y=y+rb*ny;
 info="Четыре внутренние окружности касаются общей: "+format(l,2)+" = "+format(r,2)+". Оранжевый отрезок — внешняя касательная между 1 и 2.";
 if(mode==0){info="Радиусы нулевые: остались четыре точки окружности, общая формула стала равенством Птолемея "+format(l,2)+" = "+format(r,2)+".";}
 if(mode==2){info="Вторая окружность не касается общей: "+format(l,2)+" и "+format(r,2)+" не равны. Условие Кэзи нарушено.";}
}
]
