[
description = "{info}"
field width = 15; field height = 10; camera type = fixed;
float extW = 2; float extH = 1; string info = ""; string side = "";
new UI { type = slider; label = "Ширина пристройки, см"; variable = extW; min = 1; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "Высота пристройки, см"; variable = extH; min = 1; max = 3; step = 1; default = 1 }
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
new Line { name = "cd"; pos = (C,D); color = #2563eb; thickness = 5 }
new Line { name = "da"; pos = (D,A); color = #2563eb; thickness = 5 }
new Line { name = "bg"; pos = (B,G); color = #f97316; thickness = 3 }
draw Text { name = "leftSize"; pos = (-3,0.5); text = "4 × 3"; size = 0.8 }
draw Text { name = "rightSize"; pos = (-1+extW/2,-1+extH/2); text = side; size = 0.65 }
Update {
 E.pos.x=extW-1; F.pos.x=extW-1; F.pos.y=extH-1; G.pos.y=extH-1;
 side=format(extW,0)+" × "+format(extH,0);
 info="Площадь: 12 + "+format(extW*extH,0)+" = "+format(12+extW*extH,0)+" см². Общая сторона: "+format(extH,0)+" см (оранжевая). Внешний периметр: 14 + "+format(2*(extW+extH),0)+" − "+format(2*extH,0)+" = "+format(14+2*extW,0)+" см.";
}
]
