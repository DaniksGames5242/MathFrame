[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float more=4; float step=1; string info=""; string lineA=""; string lineB=""; string lineC="";
new UI {type=button; label="1. Узнать, сколько на второй"; action="step=1"}
new UI {type=button; label="2. Найти число книг на обеих"; action="step=2"}
new UI {type=slider; label="На сколько больше на второй полке"; variable=more; min=1; max=8; step=1; default=4}
new Point {name="A"; pos=(-6,2.4); dynamic=false; collision=false; active=false}
new Point {name="B"; pos=(1.2,2.4); dynamic=false; collision=false; active=false}
new Point {name="C"; pos=(-6,-0.5); dynamic=false; collision=false; active=false}
new Point {name="D"; pos=(1.2,-0.5); dynamic=false; collision=false; active=false}
new Point {name="E"; pos=(3.6,-0.5); dynamic=false; collision=false; active=false}
new Line {name="firstShelf"; pos=(A,B); color=#2563eb; thickness=10}
new Line {name="samePart"; pos=(C,D); color=#2563eb; thickness=10}
new Line {name="additivePart"; pos=(D,E); color=#ea580c; thickness=10}
draw Text {name="firstCaption"; pos=(-2,3.8); text="Первая полка: 12"; size=0.82}
draw Text {name="secondCaption"; pos=(-1,0.9); text=lineA; size=0.8}
draw Text {name="stepOne"; pos=(0,-2.1); text=lineB; size=0.8}
draw Text {name="stepTwo"; pos=(0,-3.65); text=lineC; size=0.88}
Update{
 float second=12+more;
 E.pos.x=1.2+0.6*more;
 lineA="Вторая: столько же и ещё "+format(more,0);
 lineB="1. Вторая полка: 12 + "+format(more,0)+" = "+format(second,0)+".";
 lineC="Следом найдём, сколько на обеих полках.";
 if(step == 2){lineC="2. На обеих: 12 + "+format(second,0)+" = "+format(12+second,0)+".";}
 info=lineB+" "+lineC;
}
]
