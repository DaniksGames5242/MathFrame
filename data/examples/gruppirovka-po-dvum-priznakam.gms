[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float shape=0; float hue=0; string info=""; string caption=""; string updatedChoice="";
new UI {type=button; label="Круги"; action="shape=0"}
new UI {type=button; label="Квадраты"; action="shape=1"}
new UI {type=button; label="Синие"; action="hue=0"}
new UI {type=button; label="Оранжевые"; action="hue=1"}
draw Text {name="r0"; pos=(-5.8,1.3); text="Круги"; size=0.82}
draw Text {name="r1"; pos=(-5.8,-1.2); text="Квадраты"; size=0.82}
draw Text {name="c0"; pos=(-0.7,3.8); text="Синие"; size=0.8}
draw Text {name="c1"; pos=(4.8,3.8); text="Оранжевые"; size=0.8}
draw Text {name="x0"; pos=(-0.7,1.3); text="● ● ●"; size=0.82; color=#2563eb}
draw Text {name="x1"; pos=(4.8,1.3); text="●"; size=0.82; color=#ea580c}
draw Text {name="x2"; pos=(-0.7,-1.2); text="—"; size=0.82}
draw Text {name="x3"; pos=(4.8,-1.2); text="■ ■"; size=0.82; color=#ea580c}
draw Text {name="caption"; pos=(0,-3.5); text=caption; size=0.83}
new Point {name="anchor"; pos=(-0.7,1.3); active=false; collision=false; dynamic=false}
new Circle {name="selection"; center="anchor"; radius=1; color=#16a34a; dynamic=false; interact=false}
Update {
 float n=3;string typeName="Круги";string colorName="синие";
 anchor.pos.x=-0.7;anchor.pos.y=1.3;
 if(shape == 1){anchor.pos.y=-1.2; typeName="Квадраты"; n=0;}
 if(hue == 1){anchor.pos.x=4.8;colorName="оранжевые";if(shape == 1){n=2;}else{n=1;}}
 updatedChoice=typeName+" и цвет "+colorName;
 caption="В выбранной группе: "+format(n,0);
 info=typeName+", цвет: "+colorName+". Подходят по двум признакам: "+format(n,0)+". Во всём наборе: 6.";
 if(n == 0){info=info+" В этой клетке нет фигур.";}
}
]
