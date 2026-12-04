[
description = "{info}"
field width = 16; field height = 11;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gV"; graph = "gv"; edgeColor = #3b82f6; edgeWidth = 28; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 3 }
draw Graph { name = "gM"; graph = "gm"; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 8 }
draw Text { name = "caption"; pos = (0,5.1); text = "Время на дорогу, минуты"; size = 1.0 }
draw Text { name = "legend"; pos = (0,-5.22); text = "Оранжевая линия: среднее за 6 дней"; size = 0.8 }
draw Text { name = "h0"; pos = (-6.6,-4.4); text = "0"; size = 0.7 }
draw Text { name = "h1"; pos = (-6.6,-1.6); text = "5"; size = 0.7 }
draw Text { name = "h2"; pos = (-6.6,1.2); text = "10"; size = 0.7 }
draw Text { name = "h3"; pos = (-6.6,4.0); text = "15"; size = 0.7 }
draw Text { name = "d0"; pos = (-5,-4.72); text = "1"; size = 0.65 }
draw Text { name = "d1"; pos = (-3,-4.72); text = "2"; size = 0.65 }
draw Text { name = "d2"; pos = (-1,-4.72); text = "3"; size = 0.65 }
draw Text { name = "d3"; pos = (1,-4.72); text = "4"; size = 0.65 }
draw Text { name = "d4"; pos = (3,-4.72); text = "5"; size = 0.65 }
draw Text { name = "d5"; pos = (5,-4.72); text = "6"; size = 0.65 }
new UI { name = "block"; type = select; label = "набор наблюдений"; variable = mode; options = ("A","B"); labels = ("Неделя A","Неделя B"); default = "A" }
string mode="A"; string last=""; string info="";
Function obs(i) {
  if(mode=="A") { return 10+floor(i/2); }
  if(i==0) { return 7; }
  if(i==1) { return 9; }
  if(i==2) { return 10; }
  if(i==3) { return 12; }
  if(i==4) { return 13; }
  return 15;
}
Update {
 if(last!=mode) {
   gv=newGraph(); gm=newGraph(); float total=0; float lo=20; float hi=0; string listText="";
   repeat(6) {
     float v=obs(i); float x=-5+2*i;
     total=total+v; lo=min(lo,v); hi=max(hi,v);
     if(i>0) { listText=listText+", "; } listText=listText+format(v,0);
     addNode(gv,"a"+format(i,0),[x,-4.4]); addNode(gv,"b"+format(i,0),[x,-4.4+0.56*v]); addEdge(gv,"a"+format(i,0),"b"+format(i,0));
   }
   float mid=total/6; addNode(gm,"a",[-6,-4.4+0.56*mid]); addNode(gm,"b",[6,-4.4+0.56*mid]); addEdge(gm,"a","b");
   info="**Учебные наблюдения за временем дороги.** Неделя "+mode+": "+listText+" минут. Среднее = "+format(total,0)+"/6 = "+format(mid,0)+" мин. Размах = "+format(hi,0)+" − "+format(lo,0)+" = "+format(hi-lo,0)+" мин. Высоты столбцов показывают отдельные дни, оранжевая линия — среднее.";
   info=info+" Один и тот же маршрут не гарантирует одинаковое время; совпадение средних не гарантирует одинаковый разброс.";
   last=mode;
 }
}
]
