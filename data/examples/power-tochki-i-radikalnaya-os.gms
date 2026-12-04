[
description="{info}"
field width=18; field height=12;
show grid=false; show axes=false;
camera type=fixed;
float mx=0; float ax=0.625; string info="";
new UI {name="s"; type=slider; label="Горизонтальное положение M"; variable=mx; min=-4; max=4; step=0.5; default=0}
new UI {name="b1"; type=button; label="На радикальной оси"; action="mx=0.625"}
new UI {name="b2"; type=button; label="Справа от оси"; action="mx=2"}
new UI {name="b3"; type=button; label="Слева от оси"; action="mx=-2"}
new Point {name="O1"; pos=(-2,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O1")}
new Point {name="O2"; pos=(2,0); dynamic=false; collision=false; active=true; color=#64748b; text=true("O2")}
new Point {name="M"; pos=(0,1); dynamic=false; collision=false; active=true; color=#f59e0b; text=true("M")}
new Circle {name="w1";center=O1;radius=3;color=#3b82f6;thickness=3;active=true}
new Circle {name="w2";center=O2;radius=2;color=#22c55e;thickness=3;active=true}
new Curve {name="axis";type=parametric;x="ax";y="12*t-6";color=#f59e0b;thickness=3;segments=40;active=true}
Update {
M.pos.x=mx; M.pos.y=1;
float p1=(mx+2)^2+1-9; float p2=(mx-2)^2+1-4; float delta=p1-p2;
info="**Степени одной точки.** p₁ = "+format(p1,3)+", p₂ = "+format(p2,3)+", p₁ − p₂ = "+format(delta,3)+". ";
if(abs(delta)<0.00000001){info=info+"M лежит на оси x = 0,625; степени равны.";}
else if(delta>0){info=info+"M справа от оси: p₁ > p₂.";} else {info=info+"M слева от оси: p₁ < p₂.";}
}
]
