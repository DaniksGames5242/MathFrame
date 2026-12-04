[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float projectionMode = 0; float h = 2; float u = 5; float v = 3; string info = ""; string cap = ""; string dims = "";
new UI { type = button; label = "Сверху"; action = "projectionMode = 0" }
new UI { type = button; label = "Спереди"; action = "projectionMode = 1" }
new UI { type = button; label = "Справа"; action = "projectionMode = 2" }
new UI { type = slider; label = "Высота коробки, см"; variable = h; min = 1; max = 5; step = 1; default = 2 }
new Point { name = "a0"; pos = (-6,-1); dynamic = false; collision = false; active = false }
new Point { name = "a1"; pos = (-2,-1); dynamic = false; collision = false; active = false }
new Point { name = "a2"; pos = (-0.5,0.2); dynamic = false; collision = false; active = false }
new Point { name = "a3"; pos = (-4.5,0.2); dynamic = false; collision = false; active = false }
new Point { name = "b0"; pos = (-6,0.6); dynamic = false; collision = false; active = false }
new Point { name = "b1"; pos = (-2,0.6); dynamic = false; collision = false; active = false }
new Point { name = "b2"; pos = (-0.5,1.8); dynamic = false; collision = false; active = false }
new Point { name = "b3"; pos = (-4.5,1.8); dynamic = false; collision = false; active = false }
new Line { name = "e01"; pos = (a0,a1); color = #334155; thickness = 3 }
new Line { name = "e12"; pos = (a1,a2); color = #334155; thickness = 3 }
new Line { name = "e03"; pos = (a0,b0); color = #334155; thickness = 3 }
new Line { name = "e14"; pos = (a1,b1); color = #334155; thickness = 3 }
new Line { name = "e25"; pos = (a2,b2); color = #334155; thickness = 3 }
new Line { name = "t01"; pos = (b0,b1); color = #334155; thickness = 3 }
new Line { name = "t12"; pos = (b1,b2); color = #334155; thickness = 3 }
new Line { name = "t23"; pos = (b2,b3); color = #334155; thickness = 3 }
new Line { name = "t30"; pos = (b3,b0); color = #334155; thickness = 3 }
new Point { name = "p0"; pos = (1,-1); dynamic = false; collision = false; active = false }
new Point { name = "p1"; pos = (6,-1); dynamic = false; collision = false; active = false }
new Point { name = "p2"; pos = (6,2); dynamic = false; collision = false; active = false }
new Point { name = "p3"; pos = (1,2); dynamic = false; collision = false; active = false }
new Line { name = "s01"; pos = (p0,p1); color = #2563eb; thickness = 4 }
new Line { name = "s12"; pos = (p1,p2); color = #2563eb; thickness = 4 }
new Line { name = "s23"; pos = (p2,p3); color = #2563eb; thickness = 4 }
new Line { name = "s30"; pos = (p3,p0); color = #2563eb; thickness = 4 }
draw Text { name = "solidTitle"; pos = (-3.5,-2.5); text = "Коробка"; size = 0.8 }
draw Text { name = "viewTitle"; pos = (3.5,-2.5); text = cap; size = 0.8 }
draw Text { name = "measure"; pos = (3.5,-3.6); text = dims; size = 0.7 }
Update {
 b0.pos.y = -1 + h*0.8; b1.pos.y = -1 + h*0.8; b2.pos.y = 0.2 + h*0.8; b3.pos.y = 0.2 + h*0.8;
 u=5; v=3; cap="Вид сверху";
 if(projectionMode == 1){v=h;cap="Вид спереди";}
 if(projectionMode == 2){u=3; v=h;cap="Вид справа";}
 p0.pos.x=3.5-u/2; p1.pos.x=3.5+u/2; p2.pos.x=3.5+u/2; p3.pos.x=3.5-u/2; p2.pos.y=-1+v; p3.pos.y=-1+v;
 dims=format(u,0)+" × "+format(v,0)+" см";
 info=cap+": "+dims+". Высота коробки: "+format(h,0)+" см.";
 if(projectionMode == 0){info=info+" В этом виде высота не видна.";}
}
]
