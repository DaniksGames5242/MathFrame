[
description="{info}"
field width=12;field height=9;camera type=fixed;
show axes=true;show grid=true;
string info="";
int mode=0;int go=0;float tmax=2*pi;
draw Field {name="f";P="fp(x,y)";Q="fq(x,y)";xmin=-5;xmax=5;ymin=-4;ymax=4;grid=13;scale=1.25;color=#64748b}
new Curve {name="trajectory";type=parametric;x="tx(tmax*t)";y="ty(tmax*t)";segments=150;color=#2563eb;thickness=4}
new Point {name="M";pos=(1,1);dynamic=false;collision=false;text=true("M");color=#ea580c}
new Point {name="O";pos=(0,0);dynamic=false;collision=false;text=true("O");color=#64748b}
new UI {type=button;label="Центр";action="mode=0; go=0"}
new UI {type=button;label="Сток";action="mode=1; go=0"}
new UI {type=button;label="Седло вне оси";action="mode=2; go=0"}
new UI {type=button;label="Седло на устойчивой оси";action="mode=3; go=0"}
new UI {type=button;label="Состояние при t = 1";action="go=1"}
Function fp(x,y){if(mode==0){return -y;}if(mode==1){return -x;}return x;}
Function fq(x,y){if(mode==0){return x;}return -y;}
Function tx(t){if(mode==0){return cos(t)-sin(t);}if(mode==1){return exp(-t);}if(mode==2){return exp(t);}return 0;}
Function ty(t){if(mode==0){return sin(t)+cos(t);}return exp(-t);}
Update {
  tmax=2*pi;
  if(mode==1||mode==3){tmax=3.2;}
  if(mode==2){tmax=1.55;}
  M.pos.x=tx(go);M.pos.y=ty(go);
  string msg="Центр: траектория замкнута.";
  if(mode==1){msg="Сток: движение к началу координат.";}
  if(mode==2){msg="Седло вне устойчивой оси: x растёт, y убывает, xy = 1.";}
  if(mode==3){msg="На устойчивой оси седла x = 0: движение к началу координат.";}
  info=msg+" t = "+format(go,0)+". x = "+format(M.pos.x,3)+"; y = "+format(M.pos.y,3)+".";
}
]
