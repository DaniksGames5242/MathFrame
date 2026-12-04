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

new UI {type=button;label="Источник";action="mode=0"}
new UI {type=button;label="Сток";action="mode=1"}
new UI {type=button;label="Чистое вращение";action="mode=2"}
new UI {type=button;label="Точечный источник";action="mode=3"}
Function fp(x,y){if(mode==0){return x;}if(mode==1){return -x;}if(mode==2){return -y;}return px(x,y);}
Function fq(x,y){if(mode==0){return y;}if(mode==1){return -y;}if(mode==2){return x;}return py(x,y);}
Update {
  K.pos.x=where;
  if(mode==0){info="div F = 2. Поток наружу 2π: наружу выходит больше, чем входит.";}
  if(mode==1){info="div F = −2. Поток наружу −2π: результирующий поток направлен внутрь.";}
  if(mode==2){info="div F = 0. Поток наружу 0: вращение само по себе не создаёт поток.";}
  if(mode==3){
    info="У точечного источника div F = 0 вне O, а в O поле не определено. ";
    if(where==0){info=info+"O внутри, поток наружу 2π.";}
    if(where==1){info=info+"O на контуре, обычный поток не определён.";}
    if(where==2){info=info+"O снаружи, поток наружу 0.";}
    info=info+" Стрелки вблизи O скрыты только на рисунке.";
  }
}
]
