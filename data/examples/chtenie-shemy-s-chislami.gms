[
description = "{info}"
field width = 17; field height = 8; camera type = fixed;
float red = 4; float blue = 3; string info = "";
string redLabel = ""; string blueLabel = ""; string wholeLabel = "";
new UI { type = slider; label = "Красная лента, см"; variable = red; min = 1; max = 6; step = 1; default = 4 }
new UI { type = slider; label = "Синяя лента, см"; variable = blue; min = 1; max = 6; step = 1; default = 3 }
new Point { name = "start"; pos = (-6,0); active = false; dynamic = false; collision = false }
new Point { name = "join"; pos = (-2,0); active = false; dynamic = false; collision = false }
new Point { name = "finish"; pos = (1,0); active = false; dynamic = false; collision = false }
new Line { name = "redLine"; pos = (start,join); color = #dc2626; thickness = 10 }
new Line { name = "blueLine"; pos = (join,finish); color = #2563eb; thickness = 10 }
draw Text { name = "redText"; pos = (-6 + red / 2,1.3); text = redLabel; size = 0.75 }
draw Text { name = "blueText"; pos = (-6 + red + blue / 2,-1.3); text = blueLabel; size = 0.75 }
draw Text { name = "wholeText"; pos = (0,-2.8); text = wholeLabel; size = 0.95 }
Update {
 join.pos.x = -6 + red;
 finish.pos.x = -6 + red + blue;
 redLabel = format(red,0) + " см";
 blueLabel = format(blue,0) + " см";
 wholeLabel = "Вся полоса: " + format(red+blue,0) + " см";
 info = "Красная часть — " + redLabel + ", синяя — " + blueLabel + ". Вся полоса: " + format(red,0) + " + " + format(blue,0) + " = " + format(red+blue,0) + " см.";
}
]
