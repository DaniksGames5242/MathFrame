[
description="{info}"
field width=12;field height=9;camera type=fixed;
show axes=true;show grid=true;
string info="";
int mode=0;int tnow=0;float r0=.5;float eps=1;
new Point {name="O";pos=(0,0);dynamic=false;collision=false;active=false}
new Circle {name="epsBall";center=O;radius=eps;interact=false;color=#7c3aed;thickness=4}
new Point {name="A";pos=(.5,0);dynamic=false;collision=false;text=true("старт");color=#94a3b8}
new Point {name="P";pos=(.5,0);dynamic=false;collision=false;text=true("состояние");color=#2563eb;active=mode!=2}
new Point {name="Q";pos=(.5,0);dynamic=false;collision=false;text=true("состояние");color=#ea580c;active=mode==2}
new Curve {name="trace";type=parametric;x="gx(tnow*t)";y="gy(tnow*t)";segments=80;color=#2563eb;thickness=4;active=mode!=2}
new Curve {name="outTrace";type=parametric;x="gx(tnow*t)";y="gy(tnow*t)";segments=80;color=#ea580c;thickness=4;active=mode==2}
new UI {type=button;label="Центр";action="mode=0; tnow=0"}
new UI {type=button;label="Сток";action="mode=1; tnow=0"}
new UI {type=button;label="Источник";action="mode=2; tnow=0"}
new UI {type=button;label="Старт на 1/2";action="r0=.5; tnow=0"}
new UI {type=button;label="Старт на 1/4";action="r0=.25; tnow=0"}
new UI {type=button;label="Время t = 2";action="tnow=2"}
Function gx(t){if(mode==0){return r0*cos(t);}if(mode==1){return r0*exp(-t);}return r0*exp(t);}
Function gy(t){if(mode==0){return r0*sin(t);}return 0;}
Update {
  A.pos.x=r0;
  P.pos.x=gx(tnow);P.pos.y=gy(tnow);Q.pos.x=P.pos.x;Q.pos.y=P.pos.y;
  float distance=sqrt(P.pos.x*P.pos.x+P.pos.y*P.pos.y);
  string kind="Центр: устойчив, но не притягивает.";
  if(mode==1){kind="Сток: устойчив и притягивает.";}
  if(mode==2){kind="Источник: неустойчив. Момент выхода из ε-окрестности "+format(log(1/r0),3)+".";}
  string inside="внутри";
  if(distance>=eps){inside="снаружи";}
  info=kind+" ε = 1, старт "+format(r0,2)+". t = "+format(tnow,0)+"; расстояние "+format(distance,3)+"; состояние "+inside+".";
}
]
