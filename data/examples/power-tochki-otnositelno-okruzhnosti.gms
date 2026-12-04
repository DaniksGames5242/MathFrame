[
description="{info}"
field width=18; field height=12;
show grid=false; show axes=false;
camera type=fixed;
float m=5; float r=3; float ang=0; float ph=0; float hits=1; string info="";
new UI {name="s"; type=slider; label="Положение M вдоль горизонтали"; variable=m; min=0; max=6; step=0.5; default=5}
new UI {name="z"; type=slider; label="Наклон секущей, градусы"; variable=ang; min=0; max=90; step=15; default=0}
new UI {name="b1"; type=button; label="Точка внутри"; action="m=2"}
new UI {name="b2"; type=button; label="Точка на окружности"; action="m=3"}
new UI {name="b3"; type=button; label="Точка снаружи"; action="m=5"}
new Point {name="O"; pos=(0,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O")}
new Point {name="M"; pos=(5,0); dynamic=false; collision=false; active=true; color=#f59e0b; text=true("M")}
new Point {name="P"; pos=(0,0); dynamic=false; collision=false; active=hits>0.5; color=#64748b; text=true("P")}
new Point {name="Q"; pos=(0,0); dynamic=false; collision=false; active=hits>1.5; color=#64748b; text=true("Q")}
new Circle {name="w";center=O;radius=3;color=#3b82f6;thickness=3;active=true}
new Curve {name="line";type=parametric;x="m+(18*t-9)*cos(ph)";y="(18*t-9)*sin(ph)";color=#64748b;thickness=3;segments=40;active=true}
Update {
ph=ang*pi/180; M.pos.x=m;
float p=m*m-9; float q=m*cos(ph); float disc=q*q-p;
string locus="снаружи"; if(p==0){locus="на окружности";} else if(p<0){locus="внутри";}
info="**Точка M "+locus+".** Степень MO² − r² = "+format(p,2)+". ";
hits=0; P.active=false; Q.active=false;
if(disc< -0.00000001){info=info+"Эта прямая не пересекает окружность; у неё нет действительных точек P и Q."; return;}
float dx=sqrt(max(disc,0)); float t1=-q-dx; float t2=-q+dx;
P.pos.x=m+t1*cos(ph); P.pos.y=t1*sin(ph);
Q.pos.x=m+t2*cos(ph); Q.pos.y=t2*sin(ph);
hits=2; P.active=true; Q.active=true;
if(dx<0.00000001){hits=1;Q.active=false; info=info+"Эта прямая касается окружности; корень повторяется. ";}
info=info+"Направленные параметры t₁ = "+format(t1,2)+", t₂ = "+format(t2,2)+"; их произведение = "+format(t1*t2,2)+".";
}
]
