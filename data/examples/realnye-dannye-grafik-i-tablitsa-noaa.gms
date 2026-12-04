[
description = "{info}"
field width = 18; field height = 12;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gP"; graph = "gp"; edgeColor = #3b82f6; nodeColor = #3b82f6; edgeWidth = 4; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gS"; graph = "gs"; nodeColor = #f59e0b; nodeRadius = 9; labels = false; interactive = false; showWeights = false; layer = 5 }
draw Graph { name = "gAxis"; graph = "ga"; edgeColor = #94a3b8; edgeWidth = 2; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Text { name = "title"; pos = (0,5.45); text = "Мауна-Лоа • среднегодовой CO₂ (ppm)"; size = 0.95 }
draw Text { name = "lo"; pos = (-7.15,-4.0); text = "384"; size = 0.8 }
draw Text { name = "hi"; pos = (-7.15,4.2); text = "396"; size = 0.8 }
draw Text { name = "yr0"; pos = (-6,-4.85); text = "2008"; size = 0.72 }
draw Text { name = "yr1"; pos = (-3,-4.85); text = "2009"; size = 0.72 }
draw Text { name = "yr2"; pos = (0,-4.85); text = "2010"; size = 0.72 }
draw Text { name = "yr3"; pos = (3,-4.85); text = "2011"; size = 0.72 }
draw Text { name = "yr4"; pos = (6,-4.85); text = "2012"; size = 0.72 }
new UI { name = "yA"; type = slider; label = "первый год"; variable = ya; min = 2008; max = 2012; step = 1; default = 2008 }
new UI { name = "yB"; type = slider; label = "второй год"; variable = yb; min = 2008; max = 2012; step = 1; default = 2012 }
float ya=2008; float yb=2012; float lastA=-1; float lastB=-1; string info="";
list dataValues=[385.83,387.64,390.10,391.85,394.06];
Function yy(v) { return -4+8.2*(v-384)/12; }
Start {
 gp=newGraph(); ga=newGraph();
 addNode(ga,"a",[-6.2,-4]); addNode(ga,"b",[6.7,-4]); addNode(ga,"c",[-6.2,4.2]); addEdge(ga,"a","b"); addEdge(ga,"a","c");
 repeat(5) {
  addNode(gp,"p"+format(i,0),[-6+3*i,yy(dataValues[i])]);
  if(i>0) { addEdge(gp,"p"+format(i-1,0),"p"+format(i,0)); }
 }
}
Update {
 if(lastA!=ya || lastB!=yb) {
   float ia=ya-2008; float ib=yb-2008; float a=dataValues[ia]; float b=dataValues[ib]; gs=newGraph();
   addNode(gs,"start",[-6+3*ia,yy(a)]); addNode(gs,"finish",[-6+3*ib,yy(b)]);
   info="**Данные NOAA GML, Мауна-Лоа.** Год "+format(ya,0)+": "+format(a,2)+" ppm; год "+format(yb,0)+": "+format(b,2)+" ppm. Разность второго и первого: "+format(b,2)+" − "+format(a,2)+" = "+format(b-a,2)+" ppm.";
   info=info+" По вертикали показан участок от 384 до 396 ppm, не от нуля. Это помогает рассмотреть изменения. Линия соединяет среднегодовые наблюдения, а не показывает посуточный ход или значения вне периода.";
   lastA=ya; lastB=yb;
 }
}
]
