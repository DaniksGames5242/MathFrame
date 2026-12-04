[
description="{info}";field width=20;field height=14;camera type=fixed;show grid=false;
float arm=2;float step=1;string info="";
new Point{name="A";pos=(-3,-2);dynamic=false;collision=false;text=true("A")}
new Point{name="B";pos=(2,-2);dynamic=false;collision=false;text=true("B")}
new Point{name="C";pos=(2,0);dynamic=false;collision=false;text=true("C")}
new Point{name="D";pos=(0,0);dynamic=false;collision=false;text=true("D")}
new Point{name="E";pos=(0,2);dynamic=false;collision=false;text=true("E")}
new Point{name="F";pos=(-3,2);dynamic=false;collision=false;text=true("F")}
new Line{name="edge1";pos=(A,B);color=#64748b;thickness=3}
new Line{name="current1";pos=(A,B);color=#f97316;thickness=5;active=step==1}
new Line{name="edge2";pos=(B,C);color=#64748b;thickness=3}
new Line{name="current2";pos=(B,C);color=#f97316;thickness=5;active=step==2}
new Line{name="edge3";pos=(C,D);color=#64748b;thickness=3}
new Line{name="current3";pos=(C,D);color=#f97316;thickness=5;active=step==3}
new Line{name="edge4";pos=(D,E);color=#64748b;thickness=3}
new Line{name="current4";pos=(D,E);color=#f97316;thickness=5;active=step==4}
new Line{name="edge5";pos=(E,F);color=#64748b;thickness=3}
new Line{name="current5";pos=(E,F);color=#f97316;thickness=5;active=step==5}
new Line{name="edge6";pos=(F,A);color=#64748b;thickness=3}
new Line{name="current6";pos=(F,A);color=#f97316;thickness=5;active=step==6}
new Point{name="R0";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T0";pos=(0,0);dynamic=false;collision=false;active=true;text=true("0")}
new Line{name="tick0";pos=(R0,T0);color=#3b82f6;thickness=2}
new Point{name="R1";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T1";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="tick1";pos=(R1,T1);color=#3b82f6;thickness=2}
new Point{name="R2";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T2";pos=(0,0);dynamic=false;collision=false;active=true;text=true("2")}
new Line{name="tick2";pos=(R2,T2);color=#3b82f6;thickness=2}
new Point{name="R3";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T3";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="tick3";pos=(R3,T3);color=#3b82f6;thickness=2}
new Point{name="R4";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T4";pos=(0,0);dynamic=false;collision=false;active=true;text=true("4")}
new Line{name="tick4";pos=(R4,T4);color=#3b82f6;thickness=2}
new Point{name="R5";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T5";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="tick5";pos=(R5,T5);color=#3b82f6;thickness=2}
new Point{name="R6";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T6";pos=(0,0);dynamic=false;collision=false;active=true;text=true("6")}
new Line{name="tick6";pos=(R6,T6);color=#3b82f6;thickness=2}
new Point{name="R7";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T7";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="tick7";pos=(R7,T7);color=#3b82f6;thickness=2}
new Point{name="R8";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T8";pos=(0,0);dynamic=false;collision=false;active=true;text=true("8")}
new Line{name="tick8";pos=(R8,T8);color=#3b82f6;thickness=2}
new Line{name="rule";pos=(R0,R8);color=#3b82f6;thickness=2}
new UI{type=slider;label="Номер стороны по порядку";variable=step;min=1;max=6;step=1;default=1}
new UI{type=slider;label="Правый выступ, см";variable=arm;min=2;max=3;step=1;default=2}
Update{
B.pos.x=arm;C.pos.x=arm;float x=-3;float y=-2;float ux=1;float uy=0;float n=arm+3;float acc=n;string side="AB";
if(step==2){x=arm;ux=0;uy=1;n=2;acc=arm+5;side="BC";}
if(step==3){x=arm;y=0;ux=-1;n=arm;acc=2*arm+5;side="CD";}
if(step==4){x=0;y=0;ux=0;uy=1;n=2;acc=2*arm+7;side="DE";}
if(step==5){x=0;y=2;ux=-1;n=3;acc=2*arm+10;side="EF";}
if(step==6){y=2;ux=0;uy=-1;n=4;acc=2*arm+14;side="FA";}
R0.pos.x=x+(0-2)*ux+0.65*uy;R0.pos.y=y+(0-2)*uy-0.65*ux;
T0.pos.x=R0.pos.x+0.22*uy;T0.pos.y=R0.pos.y-0.22*ux;
R1.pos.x=x+(1-2)*ux+0.65*uy;R1.pos.y=y+(1-2)*uy-0.65*ux;
T1.pos.x=R1.pos.x+0.22*uy;T1.pos.y=R1.pos.y-0.22*ux;
R2.pos.x=x+(2-2)*ux+0.65*uy;R2.pos.y=y+(2-2)*uy-0.65*ux;
T2.pos.x=R2.pos.x+0.22*uy;T2.pos.y=R2.pos.y-0.22*ux;
R3.pos.x=x+(3-2)*ux+0.65*uy;R3.pos.y=y+(3-2)*uy-0.65*ux;
T3.pos.x=R3.pos.x+0.22*uy;T3.pos.y=R3.pos.y-0.22*ux;
R4.pos.x=x+(4-2)*ux+0.65*uy;R4.pos.y=y+(4-2)*uy-0.65*ux;
T4.pos.x=R4.pos.x+0.22*uy;T4.pos.y=R4.pos.y-0.22*ux;
R5.pos.x=x+(5-2)*ux+0.65*uy;R5.pos.y=y+(5-2)*uy-0.65*ux;
T5.pos.x=R5.pos.x+0.22*uy;T5.pos.y=R5.pos.y-0.22*ux;
R6.pos.x=x+(6-2)*ux+0.65*uy;R6.pos.y=y+(6-2)*uy-0.65*ux;
T6.pos.x=R6.pos.x+0.22*uy;T6.pos.y=R6.pos.y-0.22*ux;
R7.pos.x=x+(7-2)*ux+0.65*uy;R7.pos.y=y+(7-2)*uy-0.65*ux;
T7.pos.x=R7.pos.x+0.22*uy;T7.pos.y=R7.pos.y-0.22*ux;
R8.pos.x=x+(8-2)*ux+0.65*uy;R8.pos.y=y+(8-2)*uy-0.65*ux;
T8.pos.x=R8.pos.x+0.22*uy;T8.pos.y=R8.pos.y-0.22*ux;
info="Сторона "+side+": отметки 2 и "+format(n+2,0)+". Длина "+format(n,0)+" см; сумма пройденных сторон "+format(acc,0)+" см.";
if(step==6){info=info+" Вернулись в A: периметр "+format(acc,0)+" см.";}
}
]
