[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = true;
float c = 6; string kind = "large"; string last = "";
new UI { type = slider; label = "сумма c в x + y = c"; variable = c; min = -8; max = 8; step = 1; default = 6 }
new UI { type = select; label = "основание логарифма"; variable = kind; options = ("large","small","one"); labels = ("2","1/2","1 — недопустимо"); default = "large" }
func line(x)=c-x;
draw Function { name = "S"; f = "line"; xmin = -7; xmax = 7; color = #f97316; thickness = 3 }
draw Graph { name = "diagonal"; graph = "diag"; nodeColor = #3b82f6; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "R"; pos = (3,3); color = #22c55e; dynamic = false; collision = false; active = false }
Update {
 string now=kind+ns(c,0);
 if(now!=last){
  last=now;diag=newGraph();R.active=false;float x=c/2;R.pos.x=x;R.pos.y=x;
  if(kind=="one"){info="Основание 1: логарифмы не определены. Исходная запись не является системой над ℝ.";}
  else {
   addNode(diag,"o",[0.001,0.001]);addNode(diag,"v",[6,6]);addEdge(diag,"o","v",1,"#3b82f6");
   string label="2";if(kind=="small"){label="1/2";}
   info="Основание "+label+". Равенство логарифмов требует x = y, x > 0, y > 0. Кандидат "+xy(x,x)+".";
   if(c>0){R.active=true;info=info+" Кандидат подходит; решение единственное.";}
   else{info=info+" Кандидат вне ОДЗ: решений нет.";}
  }
 }
}
]