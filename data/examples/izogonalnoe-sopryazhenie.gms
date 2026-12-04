[
description="{info}";field width=16;field height=14;camera type=fixed;
new Point{name="A";pos=(-1,4);dynamic=false;collision=false;active=true;text=true("A")}
new Point{name="B";pos=(-4,0);dynamic=false;collision=false;active=true;text=true("B")}
new Point{name="C";pos=(4,0);dynamic=false;collision=false;active=true;text=true("C")}
new Point{name="P";pos=(0,0);dynamic=false;collision=false;active=true;text=true("P");color=#3b82f6}
new Point{name="Q";pos=(0,0);dynamic=false;collision=false;active=true;text=true("Q");color=#f97316}
new Point{name="M0";pos=(0,0);dynamic=false;collision=false;active=false;text=true("M0");color=#3b82f6}
new Point{name="N0";pos=(0,0);dynamic=false;collision=false;active=false;text=true("N0");color=#f97316}
new Point{name="M1";pos=(0,0);dynamic=false;collision=false;active=false;text=true("M1");color=#3b82f6}
new Point{name="N1";pos=(0,0);dynamic=false;collision=false;active=false;text=true("N1");color=#f97316}
new Point{name="M2";pos=(0,0);dynamic=false;collision=false;active=false;text=true("M2");color=#3b82f6}
new Point{name="N2";pos=(0,0);dynamic=false;collision=false;active=false;text=true("N2");color=#f97316}
new Line{name="base";pos=(A,B);color=#64748b;thickness=3;active=true}
new Line{name="middle";pos=(B,C);color=#64748b;thickness=3;active=true}
new Line{name="tail";pos=(C,A);color=#64748b;thickness=3;active=true}
new Line{name="Mlink0";pos=(A,M0);color=#3b82f6;thickness=3;active=true}
new Line{name="Nlink0";pos=(A,N0);color=#f97316;thickness=3;active=true}
new Line{name="Mlink1";pos=(B,M1);color=#3b82f6;thickness=3;active=true}
new Line{name="Nlink1";pos=(B,N1);color=#f97316;thickness=3;active=true}
new Line{name="Mlink2";pos=(C,M2);color=#3b82f6;thickness=3;active=true}
new Line{name="Nlink2";pos=(C,N2);color=#f97316;thickness=3;active=true}
new UI{type=slider;label="Вес вершины C";variable=w;min=1;max=4;step=1;default=2}
new UI{type=button;label="Вписанный центр";action="mode=1"}
new UI{type=button;label="Вернуться к подвижной точке";action="mode=0"}
float w=2;float mode=0;string info="";
Update{

 float u=1;float v=1;float z=w;
 if(mode==1){u=8;v=sqrt(41);z=5;}
 if(mode==2){z=1;}
 float a=u+v+z; P.pos.x=(-u-4*v+4*z)/a; P.pos.y=4*u/a;
float x=64/u;float y=41/v;float zz=25/z;
 Q.pos.x=(-x-4*y+4*zz)/(x+y+zz);Q.pos.y=4*x/(x+y+zz);
M0.pos.x=(-4*v+4*z)/(v+z);M0.pos.y=0;M1.pos.x=(-u+4*z)/(u+z);M1.pos.y=4*u/(u+z);M2.pos.x=(-u-4*v)/(u+v);M2.pos.y=4*u/(u+v);N0.pos.x=(-4*y+4*zz)/(y+zz);N0.pos.y=0;N1.pos.x=(-x+4*zz)/(x+zz);N1.pos.y=4*x/(x+zz);N2.pos.x=(-x-4*y)/(x+y);N2.pos.y=4*x/(x+y);
 info="P и Q — две точки пересечения отражённых чевиан. На стороне BC отношения BD:DC = "+format(z/v,2)+" и BE:EC = "+format(zz/y,2)+". Их произведение = "+format((z/v)*(zz/y),3)+".";
 if(mode==1){info="Вписанный центр: три биссектрисы не меняются при отражении, P совпала с Q.";}

}
]
