[
description="{info}"
field width = 15; field height = 13;
show grid=false; show axes=false;
camera type=fixed;
float r=4; float modeN=0; string info="";
Function diskFn(x,y) {return x*x+y*y-r*r;}
draw Region {name="inside"; f="diskFn"; op="<"; level=0; color=#3b82f6; opacity=0.25; quality=2; layer=0}
new Point {name="O"; pos=(0,0); dynamic=false; collision=false; text=true("O")}
new Circle {name="border"; center=O; radius=r; color=#3b82f6; thickness=3; layer=1}
new Point {name="P"; pos=(2,0); dynamic=false; collision=false; text=true("P"); color=#f59e0b; layer=3}
new Line {name="op"; pos=(O,P); color=#f59e0b; thickness=3; layer=2}
new UI {type=slider; label="Раствор циркуля (радиус), см"; variable=r; min=1; max=5.5; step=0.5; default=4}
new UI {type=button; label="Точка внутри"; action="modeN = 0"}
new UI {type=button; label="Точка на окружности"; action="modeN = 1"}
new UI {type=button; label="Точка снаружи"; action="modeN = 2"}
Update {
 P.pos.x = r/2;
 string kind = "P внутри круга, но не на окружности.";
 if(modeN == 1) { P.pos.x=r; kind="P на окружности и принадлежит кругу."; }
 if(modeN == 2) { P.pos.x=r+1; kind="P снаружи: не принадлежит ни кругу, ни окружности."; }
 info="Синий контур — окружность: он проведён циркулем, раскрытым на радиус r = "+format(r,1)+" см. Вся закрашенная область вместе с контуром — круг. OP = "+format(P.pos.x,2)+" см. "+kind;
}
]
