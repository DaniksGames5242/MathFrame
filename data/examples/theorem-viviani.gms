[
description="{info}";field width=16;field height=14;camera type=fixed;
new Point{name="A";pos=(-4,-2);dynamic=false;collision=false;active=true;text=true("A")}
new Point{name="B";pos=(4,-2);dynamic=false;collision=false;active=true;text=true("B")}
new Point{name="C";pos=(0,4.928);dynamic=false;collision=false;active=true;text=true("C")}
new Point{name="M";pos=(0,0);dynamic=false;collision=false;active=true;text=true("M");color=#f97316}
new Point{name="D";pos=(0,0);dynamic=false;collision=false;active=true;text=true("D")}
new Point{name="E";pos=(0,0);dynamic=false;collision=false;active=true;text=true("E")}
new Point{name="F";pos=(0,0);dynamic=false;collision=false;active=true;text=true("F")}
new Line{name="base";pos=(A,B);color=#64748b;thickness=3;active=true}
new Line{name="middle";pos=(B,C);color=#64748b;thickness=3;active=true}
new Line{name="tail";pos=(C,A);color=#64748b;thickness=3;active=true}
new Line{name="dist1";pos=(M,D);color=#f97316;thickness=3;active=true}
new Line{name="dist2";pos=(M,E);color=#f97316;thickness=3;active=true}
new Line{name="dist3";pos=(M,F);color=#f97316;thickness=3;active=true}
new UI{type=slider;label="Вертикаль точки M";variable=v;min=-3;max=3;step=1;default=0}
float v=0;string info="";
Update{

 C.pos.y=4*sqrt(3)-2;M.pos.y=v;
 D.pos.x=0;D.pos.y=-2;
 float t=(16+(v+2)*(C.pos.y+2))/64;
 E.pos.x=4-4*t;E.pos.y=-2+(C.pos.y+2)*t;
 F.pos.x=-E.pos.x;F.pos.y=E.pos.y;
 float bd=v+2;float sd=(C.pos.y-v)/2;
 info="M внутри: расстояния "+format(bd,2)+" + "+format(sd,2)+" + "+format(sd,2)+"; сумма = "+format(bd+2*sd,2)+", как высота.";
 if(v==-2){info="M на стороне: 0 + "+format(sd,2)+" + "+format(sd,2)+"; сумма = "+format(2*sd,2)+", как высота.";}
 if(v< -2){info="M снаружи: обычные расстояния дают "+format(abs(bd)+2*sd,2)+", не высоту. Со знаком сумма = "+format(bd+2*sd,2)+".";}

}
]
