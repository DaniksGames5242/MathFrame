[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gObs"; graph = "go"; edgeColor = #3b82f6; edgeWidth = 28; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gRef"; graph = "gr"; edgeColor = #94a3b8; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "gMean"; graph = "gm"; edgeColor = #f59e0b; edgeWidth = 4; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 8 }
draw Text { name = "h1"; pos = (0,5.1); text = "Значения выбранных наблюдений"; size = 1 }
draw Text { name = "h2"; pos = (0,-5.1); text = "Оранжевая линия: выборочное среднее"; size = 0.9 }
draw Text { name = "y0"; pos = (-7.2,-4.2); text = "0"; size = 0.8 }
draw Text { name = "y4"; pos = (-7.2,-0.2); text = "4"; size = 0.8 }
draw Text { name = "y8"; pos = (-7.2,3.8); text = "8"; size = 0.8 }
new UI { name = "sel"; type = select; label = "наблюдения"; variable = sample; options = ("A","B","C"); labels = ("Наблюдения 2, 4, 6, 8","Наблюдения 4, 6, 6, 8","Одно наблюдение: 8"); default = "A" }
string sample = "A"; string last = ""; string info = "";
Function value(i) {
  if (sample == "C") { return 8; }
  if (sample == "B") { if (i == 0) { return 4; } if (i < 3) { return 6; } return 8; }
  return 2+2*i;
}
Update {
 if (last != sample) {
   float n=4; if (sample == "C") { n=1; }
   float total=0; float hits=0; string vals="";
   go=newGraph(); gr=newGraph(); gm=newGraph();
   addNode(gr, "a", [-6,-4.2]); addNode(gr,"b",[6,-4.2]); addEdge(gr,"a","b");
   repeat(n) {
     float x=-4.5+3*i; float v=value(i); total=total+v;
     if (v >= 6) { hits=hits+1; }
     if (i > 0) { vals=vals+", "; } vals=vals+format(v,0);
     addNode(go,"a"+format(i,0),[x,-4.2]); addNode(go,"b"+format(i,0),[x,v-4.2]); addEdge(go,"a"+format(i,0),"b"+format(i,0));
   }
   float mean=total/n; float sq=0; repeat(n) { sq=sq+pow(value(i)-mean,2); }
   addNode(gm,"a",[-6,mean-4.2]); addNode(gm,"b",[6,mean-4.2]); addEdge(gm,"a","b");
   info="**Оценивание параметров.** Для сравнения в модели известна учебная совокупность: значения 2, 4, 6, 8 равновероятны. Её среднее — 5, дисперсия — 5, вероятность значения не меньше 6 — 1/2.

";
   info=info+"**Данные:** "+vals+". Среднее: "+format(total,0)+"/"+format(n,0)+" = "+format(mean,2)+". Значений не меньше 6: "+format(hits,0)+"/"+format(n,0)+"; оценка вероятности = "+format(hits/n,2)+".";
   if (n > 1) { info=info+" Сумма квадратов отклонений от выборочного среднего = "+format(sq,0)+". Исправленная оценка дисперсии: "+format(sq,0)+"/"+format(n-1,0)+" = "+format(sq/(n-1),3)+"."; }
   else { info=info+" При одном наблюдении исправленная дисперсия не определена: n − 1 = 0."; }
   info=info+" Это оценки по данным, не обязательно точные значения параметров.";
   last=sample;
 }
}
]
