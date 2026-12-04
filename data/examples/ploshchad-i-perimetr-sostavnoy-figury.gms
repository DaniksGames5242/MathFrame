[
description = "{info}"
field width = 15; field height = 10; camera type = fixed;
float extra=0; float topH=1; string up=""; float extW = 2; float extH = 1; string info = ""; string side = "";
new UI { type = slider; label = "Ширина пристройки, см"; variable = extW; min = 1; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "Высота пристройки, см"; variable = extH; min = 1; max = 3; step = 1; default = 1 }
new UI {type=button;label="Две части";action="extra=0"}
new UI {type=button;label="Три части";action="extra=1"}
new UI {type=slider;label="Высота верхней части, см";variable=topH;min=1;max=2;step=1;default=1}
new Point { name = "A"; pos = (-5,-1); active = false; dynamic = false; collision = false }
new Point { name = "B"; pos = (-1,-1); active = false; dynamic = false; collision = false }
new Point { name = "C"; pos = (-1,2); active = false; dynamic = false; collision = false }
new Point { name = "D"; pos = (-5,2); active = false; dynamic = false; collision = false }
new Point { name = "E"; pos = (1,-1); active = false; dynamic = false; collision = false }
new Point { name = "F"; pos = (1,0); active = false; dynamic = false; collision = false }
new Point { name = "G"; pos = (-1,0); active = false; dynamic = false; collision = false }
new Line { name = "ab"; pos = (A,B); color = #2563eb; thickness = 5 }
new Line { name = "be"; pos = (B,E); color = #2563eb; thickness = 5 }
new Line { name = "ef"; pos = (E,F); color = #2563eb; thickness = 5 }
new Line { name = "fg"; pos = (F,G); color = #2563eb; thickness = 5 }
new Line { name = "gc"; pos = (G,C); color = #2563eb; thickness = 5 }
new Line {name="cd";pos=(C,D);color=#2563eb;thickness=5;active=extra==0}
new Point {name="U";pos=(-4,2);active=false;dynamic=false;collision=false}
new Point {name="V";pos=(-2,2);active=false;dynamic=false;collision=false}
new Point {name="UT";pos=(-4,3);active=false;dynamic=false;collision=false}
new Point {name="VT";pos=(-2,3);active=false;dynamic=false;collision=false}
new Line {name="leftR";pos=(D,U);color=#2563eb;thickness=5;active=extra==1}
new Line {name="rightR";pos=(C,V);color=#2563eb;thickness=5;active=extra==1}
new Line {name="u0";pos=(U,UT);color=#2563eb;thickness=5;active=extra==1}
new Line {name="u1";pos=(UT,VT);color=#2563eb;thickness=5;active=extra==1}
new Line {name="u2";pos=(VT,V);color=#2563eb;thickness=5;active=extra==1}
new Line {name="uShared";pos=(U,V);color=#c026d3;thickness=4;active=extra==1}
draw Text {name="third";pos=(-3,2+topH/2);text=up;size=0.64}
new Line { name = "da"; pos = (D,A); color = #2563eb; thickness = 5 }
new Line { name = "bg"; pos = (B,G); color = #f97316; thickness = 3 }
draw Text { name = "leftSize"; pos = (-3,0.5); text = "4 × 3"; size = 0.8 }
draw Text { name = "rightSize"; pos = (-1+extW/2,-1+extH/2); text = side; size = 0.65 }
Update {
 E.pos.x=extW-1; F.pos.x=extW-1; F.pos.y=extH-1; G.pos.y=extH-1;
 UT.pos.y=2+topH; VT.pos.y=2+topH; up="";
 side=format(extW,0)+" × "+format(extH,0);
 info="Площадь: 12 + "+format(extW*extH,0)+" = "+format(12+extW*extH,0)+" см². Общая сторона: "+format(extH,0)+" см (оранжевая). Внешний периметр: 14 + "+format(2*(extW+extH),0)+" − "+format(2*extH,0)+" = "+format(14+2*extW,0)+" см.";
 if(extra==1){
   float pRight=2*(extW+extH);float pTop=2*(2+topH);
   up="2 × "+format(topH,0);
   info="Площадь: 12 + "+format(extW*extH,0)+" + "+format(2*topH,0)+" = "+format(12+extW*extH+2*topH,0)+" см². Общие границы: "+format(extH,0)+" см и 2 см. Внешний периметр: 14 + "+format(pRight,0)+" + "+format(pTop,0)+" − "+format(2*(2+extH),0)+" = "+format(14+2*extW+2*topH,0)+" см.";
 }

}
]
