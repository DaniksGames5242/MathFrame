[
description="{info}"
field width=14; field height=9; camera type=fixed;
string info=""; int mode=0; float a=2; float b=1; float ax=2; float by=1; float jac=2;
new UI {type=button;label="Сдвиг и растяжение";action="a=2; b=1; mode=0"}
new UI {type=button;label="Смена ориентации";action="a=-2; b=1; mode=1"}
new UI {type=button;label="Растяжение по y";action="a=2; b=2; mode=2"}
new UI {type=button;label="Схлопывание";action="a=2; b=0; mode=3"}
new Point { name="U"; pos=(-4,-1); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(0; 0)") }
new Point { name="V"; pos=(-2,-1); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(1; 0)") }
new Point { name="W"; pos=(-2,1); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(1; 1)") }
new Point { name="X"; pos=(-4,1); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(0; 1)") }
new Point { name="A"; pos=(1.6,-1); dynamic=false; collision=false; color=#2563eb; active=true; text=true("A") }
new Point { name="B"; pos=(3.6,-1); dynamic=false; collision=false; color=#2563eb; active=true; text=true("B") }
new Point { name="C"; pos=(4.6,0); dynamic=false; collision=false; color=#2563eb; active=true; text=true("C") }
new Point { name="D"; pos=(2.6,0); dynamic=false; collision=false; color=#2563eb; active=true; text=true("D") }
new Point { name="Q"; pos=(1.6,-1); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="R"; pos=(4.6,-1); dynamic=false; collision=false; color=#94a3b8; active=false }
new Line { name="square0"; pos=(U,V); interact=false; color=#94a3b8; thickness=3; active=true }
new Line { name="square1"; pos=(V,W); interact=false; color=#94a3b8; thickness=3; active=true }
new Line { name="square2"; pos=(W,X); interact=false; color=#94a3b8; thickness=3; active=true }
new Line { name="square3"; pos=(X,U); interact=false; color=#94a3b8; thickness=3; active=true }
new Line { name="mapped0"; pos=(A,B); interact=false; color=#2563eb; thickness=4; active=mode != 3 }
new Line { name="mapped1"; pos=(B,C); interact=false; color=#2563eb; thickness=4; active=mode != 3 }
new Line { name="mapped2"; pos=(C,D); interact=false; color=#2563eb; thickness=4; active=mode != 3 }
new Line { name="mapped3"; pos=(D,A); interact=false; color=#2563eb; thickness=4; active=mode != 3 }

new Curve {name="collapsed";type=parametric;x="1.6+3*t";y="-1";segments=40;color=#ea580c;thickness=5;active=mode==3;layer=60}
Update {
  B.pos.x=1.6+a; C.pos.x=1.6+a+1; C.pos.y=-1+b; D.pos.y=-1+b;
  jac=a*b;
  if(jac>0){info="det J = "+format(jac,0)+"; |det J| = "+format(abs(jac),0)+". Ориентация сохранена. Площадь образа "+format(abs(jac),0)+".";}
  if(jac<0){info="det J = −"+format(-jac,0)+"; |det J| = "+format(abs(jac),0)+". Ориентация меняется, но площадь образа "+format(abs(jac),0)+".";}
  if(jac==0){info="det J = 0. Квадрат сжимается в отрезок. Это не допустимая замена координат; площадь образа 0.";}
}
]
