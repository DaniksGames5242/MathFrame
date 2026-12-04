[
description="{info}"
field width=13; field height=8; camera type=fixed;
string info=""; float inner=0; float R=2; float theta=pi/2; float s=1.5; int wider=0;
new UI {type=button;label="Четверть диска";action="inner=0; theta=pi/2; wider=0"}
new UI {type=button;label="Четверть кольца";action="inner=1; theta=pi/2; wider=0"}
new UI {type=button;label="Половина кольца";action="inner=1; theta=pi; wider=1"}
new Point {name="O";pos=(0,-2);dynamic=false;collision=false;color=#94a3b8;text=true("O")}
new Point {name="A";pos=(R*s,-2);dynamic=false;collision=false;active=false}
new Point {name="B";pos=(0,1);dynamic=false;collision=false;active=false}
new Point {name="C";pos=(0,-2);dynamic=false;collision=false;active=false}
new Point {name="D";pos=(0,-2);dynamic=false;collision=false;active=false}
new Point {name="L";pos=(0,-2);dynamic=false;collision=false;color=#ea580c;text=true("r");active=inner>0.5}
new Curve {name="outerArc";type=parametric;x="s*R*cos(theta*t)";y="-2+s*R*sin(theta*t)";segments=90;color=#2563eb;thickness=4}
new Curve {name="innerArc";type=parametric;x="s*inner*cos(theta*t)";y="-2+s*inner*sin(theta*t)";segments=90;color=#ea580c;thickness=4;active=inner>0.5}
new Line {name="edge1";pos=(C,A);interact=false;color=#2563eb;thickness=4}
new Line {name="edge2";pos=(D,B);interact=false;color=#2563eb;thickness=4}
Update {
  B.pos.x=s*R*cos(theta); B.pos.y=-2+s*R*sin(theta);
  C.pos.x=s*inner; D.pos.x=s*inner*cos(theta); D.pos.y=-2+s*inner*sin(theta);
  L.pos.x=s*inner*cos(theta/2); L.pos.y=-2+s*inner*sin(theta/2);
  float area=theta*(R*R-inner*inner)/2;
  string symbol="π";
  if(inner>0.5){symbol="3π/4";}
  if(wider==1){symbol="3π/2";}
  info="Радиусы "+format(inner,0)+"…"+format(R,0)+"; угол "+format(theta*180/pi,0)+"°. Площадь "+symbol+" ≈ "+format(area,4)+".";
  info=info+" Якобиан r: площадь тонкой ячейки растёт с расстоянием до центра.";
  if(inner==0){info=info+" При r = 0 все углы дают одну точку, не область."; }
}
]
