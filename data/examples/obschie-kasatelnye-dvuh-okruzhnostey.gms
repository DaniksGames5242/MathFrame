[
description="{info}"; field width=18; field height=13; camera type=fixed;
string info=""; float d=6; float r2=2; float ext=0; float inner=0;
new Point{name="O";pos=(-3,0);dynamic=false;collision=false;text=true("O")}
new Point{name="P";pos=(3,0);dynamic=false;collision=false;text=true("P")}
new Circle{name="w1";center=O;radius=3;color=#3b82f6;thickness=3}
new Circle{name="w2";center=P;radius=r2;color=#64748b;thickness=3}
new UI{type=slider;label="Расстояние между центрами d";variable=d;min=0;max=7;step=1;default=6}
new UI{type=button;label="Радиусы 3 и 2";action="r2=2"}
new UI{type=button;label="Радиусы 3 и 3";action="r2=3"}
new Point{name="EA1";pos=(0,0);dynamic=false;collision=false; active=false}
new Point{name="EB1";pos=(0,0);dynamic=false;collision=false; active=false}
new Line{name="Eline1";pos=(EA1,EB1);color=#14b8a6;thickness=3;active=ext>0}
new Point{name="EA2";pos=(0,0);dynamic=false;collision=false; active=false}
new Point{name="EB2";pos=(0,0);dynamic=false;collision=false; active=false}
new Line{name="Eline2";pos=(EA2,EB2);color=#14b8a6;thickness=3;active=ext>1}
new Point{name="IA1";pos=(0,0);dynamic=false;collision=false; active=false}
new Point{name="IB1";pos=(0,0);dynamic=false;collision=false; active=false}
new Line{name="Iline1";pos=(IA1,IB1);color=#f97316;thickness=3;active=inner>0}
new Point{name="IA2";pos=(0,0);dynamic=false;collision=false; active=false}
new Point{name="IB2";pos=(0,0);dynamic=false;collision=false; active=false}
new Line{name="Iline2";pos=(IA2,IB2);color=#f97316;thickness=3;active=inner>1}
Update{
O.pos.x=-d/2; P.pos.x=d/2; ext=0; inner=0;
if(d==0 && r2==3){info="Совпадающие окружности. Общих касательных бесконечно много."; return;}
float diff=3-r2; float sum=3+r2;
if(d>diff){ext=2;} else if(d==diff){ext=1;}
if(d>sum){inner=2;} else if(d==sum){inner=1;}
string kind="Одна окружность строго внутри другой."; 
if(d==diff){kind="Внутреннее касание окружностей.";}
if(d>diff && d<sum){kind="Окружности пересекаются в двух точках.";}
if(d==sum){kind="Внешнее касание окружностей.";}
if(d>sum){kind="Окружности раздельны снаружи.";}
info="d = "+format(d,0)+". "+kind+" Внешних касательных: "+format(ext,0)+"; внутренних: "+format(inner,0)+"; всего "+format(ext+inner,0)+".";
if(ext>0){float nx=diff/d; float ny=sqrt(max(0,1-nx*nx));
EA1.pos.x=O.pos.x+3*nx+13*(ny);
EA1.pos.y=3*(ny-13*nx/3);
EB1.pos.x=O.pos.x+3*nx-13*(ny);
EB1.pos.y=3*(ny+13*nx/3);
EA2.pos.x=O.pos.x+3*nx+13*(-ny);
EA2.pos.y=3*(-ny-13*nx/3);
EB2.pos.x=O.pos.x+3*nx-13*(-ny);
EB2.pos.y=3*(-ny+13*nx/3);
}
if(inner>0){float nx=sum/d; float ny=sqrt(max(0,1-nx*nx));
IA1.pos.x=O.pos.x+3*nx+13*(ny);
IA1.pos.y=3*(ny-13*nx/3);
IB1.pos.x=O.pos.x+3*nx-13*(ny);
IB1.pos.y=3*(ny+13*nx/3);
IA2.pos.x=O.pos.x+3*nx+13*(-ny);
IA2.pos.y=3*(-ny-13*nx/3);
IB2.pos.x=O.pos.x+3*nx-13*(-ny);
IB2.pos.y=3*(-ny+13*nx/3);
}
}
]
