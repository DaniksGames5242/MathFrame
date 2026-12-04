[
description="{info}"
field width=14;field height=9;camera type=fixed;show axes=true;
string info="";int mode=0;int where=0;
draw Field {name="fld";P="fp(x,y)";Q="fq(x,y)";xmin=-6;xmax=6;ymin=-4;ymax=4;grid=14;scale=1.2;color=#64748b}
Function num(v) {if(abs(v)<0.0001){return "0";} if(v<0){return "−"+format(-v,0);} return format(v,0);}
float rho=1;
new Point {name="K";pos=(0,0);dynamic=false;collision=false;color=#f59e0b;text=true("K")}
new Circle {name="positive";center=K;radius=rho;interact=false;color=#ea580c;thickness=4;active=mode==0}
new Circle {name="negative";center=K;radius=rho;interact=false;color=#2563eb;thickness=4;active=mode==1}
new Circle {name="neutral";center=K;radius=rho;interact=false;color=#7c3aed;thickness=4;active=mode==2}
new Circle {name="singular";center=K;radius=rho;interact=false;color=#16a34a;thickness=4;active=mode==3}
new UI {type=button;label="O внутри";action="where=0"}
new UI {type=button;label="O на контуре";action="where=1"}
new UI {type=button;label="O снаружи";action="where=2"}
Function px(x,y){float z=x*x+y*y;if(z<0.04){return 0;}return x/z;}
Function py(x,y){float z=x*x+y*y;if(z<0.04){return 0;}return y/z;}

new UI {type=button;label="Против часовой";action="mode=0; a=0"}
new UI {type=button;label="По часовой";action="mode=1; a=0"}
new UI {type=button;label="Прямой сдвиг";action="mode=2; a=0"}
new UI {type=button;label="Точечный вихрь";action="mode=3; a=0"}
float a=0;float omega=0;
new Point {name="A";pos=(0,0);dynamic=false;collision=false;active=false}
new Point {name="B";pos=(0,0);dynamic=false;collision=false;active=false}
new Point {name="C";pos=(0,0);dynamic=false;collision=false;active=false}
new Point {name="D";pos=(0,0);dynamic=false;collision=false;active=false}
new Line {name="paddle1";pos=(A,B);interact=false;active=mode!=3;color=#16a34a;thickness=4;layer=60}
new Line {name="paddle2";pos=(C,D);interact=false;active=mode!=3;color=#16a34a;thickness=4;layer=60}
Function fp(x,y){if(mode==0){return -y;}if(mode==1){return y;}if(mode==2){return y;}return -py(x,y);}
Function fq(x,y){if(mode==0){return x;}if(mode==1){return -x;}if(mode==2){return 0;}return px(x,y);}
Update {
  K.pos.x=where;omega=0;
  if(mode==0){omega=1;info="rot F = 2. Вращение против часовой стрелки; циркуляция 2π.";}
  if(mode==1){omega=-1;info="rot F = −2. Вращение по часовой стрелке; циркуляция −2π.";}
  if(mode==2){omega=-0.5;info="rot F = −1. Стрелки горизонтальны, но сдвиг вращает колёсико по часовой стрелке; циркуляция −π.";}
  if(mode==3){
    info="У точечного вихря rot F = 0 вне O, а в O поле не определено. ";
    if(where==0){info=info+"O внутри, циркуляция 2π.";}
    if(where==1){info=info+"O на контуре, обычная циркуляция не определена.";}
    if(where==2){info=info+"O снаружи, циркуляция 0.";}
    info=info+" Стрелки вблизи O скрыты только на рисунке.";
  }
  a=a+omega*0.055;
  A.pos.x=K.pos.x+cos(a);A.pos.y=sin(a);
  B.pos.x=K.pos.x-cos(a);B.pos.y=-sin(a);
  C.pos.x=K.pos.x-sin(a);C.pos.y=cos(a);
  D.pos.x=K.pos.x+sin(a);D.pos.y=-cos(a);
}
]
