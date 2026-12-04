[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
float orangeShape=0; float number=2; string info=""; string orangeGlyph=""; string totalText="";
new UI {type=button; label="Оранжевый круг"; action="orangeShape=0"}
new UI {type=button; label="Оранжевый квадрат"; action="orangeShape=1"}
new UI {type=slider; label="Синих квадратов"; variable=number; min=1; max=4; step=1; default=2}
draw Text {name="statement"; pos=(0,3.3); text="«Все квадраты синие»"; size=0.84}
draw Text {name="sample"; pos=(-3,0.6); text="■"; size=2.1; color=#2563eb}
draw Text {name="count"; pos=(-3,-1.7); text=totalText; size=0.8}
draw Text {name="orange"; pos=(3,0.6); text=orangeGlyph; size=2.1; color=#ea580c}
new Point {name="mark"; pos=(3,0.45); active=false; dynamic=false; collision=false}
new Circle {name="bad"; center="mark"; radius=1.28; color=#dc2626; dynamic=false; interact=false; active=false}
Update {
 totalText="Синих квадратов: "+format(number,0);
 if(orangeShape == 0){
   orangeGlyph="●"; bad.active=false;
   info="Синих квадратов: "+format(number,0)+". Оранжевый круг не квадрат. Утверждение верно для этого набора.";
 }else{
   orangeGlyph="■"; bad.active=true;
   info="Синих квадратов: "+format(number,0)+". Оранжевый квадрат — контрпример. Утверждение ложно, хотя синие квадраты тоже есть.";
 }
}
]
