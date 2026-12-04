[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = true;
float px = 2; float py = 0; float strict = 0; float clipY=0; string shape = "disk"; string prior="";
new UI { type = slider; label = "координата x точки"; variable = px; min = -4; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "координата y точки"; variable = py; min = -4; max = 4; step = 0.5; default = 0 }
new UI { type = slider; label = "строгая граница: 1 — не входит"; variable = strict; min = 0; max = 1; step = 1; default = 0 }
new UI { type = slider; label = "добавить условие y ≥ 1 (0/1)"; variable = clipY; min = 0; max = 1; step = 1; default = 0 }
new UI { type = select; label = "граница"; variable = shape; options = ("disk","parabola"); labels = ("Окружность","Парабола"); default = "disk" }
new Curve { name = "Circle"; type = parametric; x = "2*cos(2*pi*t)"; y = "2*sin(2*pi*t)"; segments = 200; color = #3b82f6; thickness = 3; active = shape == "disk" }
func parab(x)=x*x;
draw Function { name = "Parab"; f = "parab"; xmin = -2.4; xmax = 2.4; color = #3b82f6; thickness = 3; active = shape == "parabola" }
draw Graph { name = "gridDots"; graph = "sample"; nodeColor = #22c55e; nodeRadius = 4; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "P"; pos = (2,0); color = #f97316; dynamic = false; collision = false; text = true("P") }
func clipping(x)=1;
draw Function { name = "Limit"; f = "clipping"; xmin = -4; xmax = 4; color = #94a3b8; thickness = 2; active = clipY == 1 }
Function margin(x,y){if(shape=="disk"){return 4-x*x-y*y;}return y-x*x;}
Update {
 string key=shape+ns(strict,0)+ns(clipY,0);
 if(key!=prior){prior=key; sample=newGraph(); repeat(17){float u=(i-8)/2;repeat(17){float v=(i-8)/2;float n=margin(u,v);if((n>0 || (n==0&&strict==0))&&(clipY==0||v>=1)){addNode(sample,ns(u,1)+"/"+ns(v,1),[u,v]);}}}}
 P.pos.x=px;P.pos.y=py;float d=margin(px,py);
 string classification="Точка вне решения.";
 if(d>0){classification="Точка внутри области решений.";}
 if(d==0&&strict==0){classification="Точка на включённой границе: подходит.";}
 if(d==0&&strict==1){classification="Точка на исключённой границе: не подходит.";}
 if(clipY==1&&py<1){classification="Точка отсекается вторым условием y ≥ 1.";} else { if(clipY==1){classification=classification+" Второе условие y ≥ 1 тоже выполняется.";} }
 string title="Окружность";if(shape=="parabola"){title="Парабола";}
 info=title+". Для P "+xy(px,py)+" разность = "+ns(d,2)+". "+classification+" Синим — линия равенства; зелёным — подходящие узлы сетки.";
}
]