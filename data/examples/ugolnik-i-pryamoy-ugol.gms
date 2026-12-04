[
description = "{info}"
field width = 16; field height = 11; camera type = fixed;
float turn=60; float origin=-2.3; string info="";
new UI {type=button; label="Меньше прямого"; action="turn=60"}
new UI {type=button; label="Совпадает с угольником"; action="turn=90"}
new UI {type=button; label="Больше прямого"; action="turn=120"}
new Point {name="O"; pos=(0,-2.3); dynamic=false; collision=false; active=false}
new Point {name="A"; pos=(4,-2.3); dynamic=false; collision=false; active=false}
new Point {name="B"; pos=(2,1.16); dynamic=false; collision=false; active=false}
new Point {name="U"; pos=(0,2); dynamic=false; collision=false; active=false}
new Point {name="X"; pos=(0.7,-2.3); dynamic=false; collision=false; active=false}
new Point {name="Y"; pos=(0.7,-1.6); dynamic=false; collision=false; active=false}
new Point {name="Z"; pos=(0,-1.6); dynamic=false; collision=false; active=false}
new Line {name="bottom"; pos=(O,A); color=#334155; thickness=4}
new Line {name="squareSide"; pos=(O,U); color=#2563eb; thickness=6}
new Line {name="mark1"; pos=(X,Y); color=#2563eb; thickness=3}
new Line {name="mark2"; pos=(Y,Z); color=#2563eb; thickness=3}
new Line {name="ray"; pos=(O,B); color=#ea580c; thickness=4}
draw Text {name="guide"; pos=(0,-4); text="Синий край угольника, оранжевый луч"; size=0.66}
Update{
 B.pos.x=3.8*cos(turn*pi/180); B.pos.y=origin+3.8*sin(turn*pi/180);
 info="Синий край задаёт прямой угол. Оранжевый луч внутри: угол меньше прямого.";
 if(turn == 90){info="Второй луч совпадает с краем угольника: угол прямой.";}
 if(turn > 90){info="Оранжевый луч вышел за край угольника: угол больше прямого.";}
}
]
