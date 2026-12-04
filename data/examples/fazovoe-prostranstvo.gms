[
description="{info}"
field width=12;field height=9;camera type=fixed;
show axes=true;show grid=true;
string info="";
float r=1;float sign=1;int next=0;
new Point {name="O";pos=(0,0);dynamic=false;collision=false;active=false}
new Circle {name="orbit";center=O;radius=r;interact=false;color=#2563eb;thickness=4}
new Point {name="S";pos=(0,1);dynamic=false;collision=false;text=true("состояние (x; v)");color=#ea580c}
new Point {name="T";pos=(.5,1);dynamic=false;collision=false;active=false}
new Line {name="flow";pos=(S,T);interact=false;color=#7c3aed;thickness=4;layer=65}
draw Vector {name="arrow";edge="flow";pos=1;color=#7c3aed;thickness=3;layer=66}
new UI {type=button;label="x = 0, v = 1";action="r=1; sign=1; next=0"}
new UI {type=button;label="x = 0, v = −1";action="r=1; sign=-1; next=0"}
new UI {type=button;label="x = 0, v = 2";action="r=2; sign=1; next=0"}
new UI {type=button;label="Четверть периода";action="next=1"}
Function n(v){if(abs(v)<0.001){return "0";}if(v<0){return "−"+format(-v,0);}return format(v,0);}
Update {
 float x=0;float v=sign*r;
 if(next==1){x=sign*r;v=0;}
 S.pos.x=x;S.pos.y=v;T.pos.x=x+.58*v;T.pos.y=v-.58*x;
 string t="В начале";
 if(next==1){t="Через четверть периода";}
 info=t+": x = "+n(x)+", v = "+n(v)+".  x² + v² = "+n(r*r)+". Синяя окружность — траектория в координатах (x; v).";
 if(next==0&&sign<0){info=info+" Координата та же, что при v = 1, но движение начинается в другую сторону.";}
}
]
