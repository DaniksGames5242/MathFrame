[
description="{info}"
field width=14;field height=9;camera type=fixed;show axes=true;
string info="";int mode=0;int where=0;
draw Field {name="fld";P="fp(x,y)";Q="fq(x,y)";xmin=-6;xmax=6;ymin=-4;ymax=4;grid=14;scale=1.2;color=#64748b}
Function num(v) {if(abs(v)<0.0001){return "0";} if(v<0){return "−"+format(-v,0);} return format(v,0);}
new Point {name="M";pos=(2,1);dynamic=false;collision=false;color=#f59e0b;text=true("M")}
new Point {name="T";pos=(3,1);dynamic=false;collision=false;color=#2563eb;active=false}
new Line {name="probe";pos=(M,T);interact=false;color=#2563eb;thickness=4;layer=66}
draw Vector {name="arr";edge="probe";pos=1;color=#2563eb;thickness=3;layer=67}
new UI {type=button;label="Постоянное поле";action="mode=0"}
new UI {type=button;label="Из начала наружу";action="mode=1"}
new UI {type=button;label="Вращение";action="mode=2"}
new UI {type=button;label="Точка (2; 1)";action="where=0"}
new UI {type=button;label="Точка O";action="where=1"}
Function fp(x,y){if(mode==0){return 1;}if(mode==1){return x;}return -y;}
Function fq(x,y){if(mode==0){return 0;}if(mode==1){return y;}return x;}
Update{
  M.pos.x=2;M.pos.y=1;
  if(where==1){M.pos.x=0;M.pos.y=0;}
  float x=M.pos.x;float y=M.pos.y;float vx=fp(x,y);float vy=fq(x,y);
  T.pos.x=x+vx;T.pos.y=y+vy;
  info="В точке ("+num(x)+"; "+num(y)+") получаем F = ("+num(vx)+"; "+num(vy)+").";
  if(mode==1){info=info+" Поле направлено от начала координат.";}
  if(mode==2){info=info+" Вектор перпендикулярен радиусу к точке.";}
  if(abs(vx)+abs(vy)<0.001){info=info+" Это нулевой вектор: направления нет.";}
}
]
