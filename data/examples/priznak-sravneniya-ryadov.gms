[
description = "{info}"
field width = 16;
field height = 10;
camera type = fixed;
draw Graph { name = "gAx"; graph = "axes"; edgeColor = #6b7280; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gA"; graph = "ga"; edgeColor = #2563eb; nodeColor = #2563eb; edgeWidth = 2; nodeRadius = 3; labels = false; interactive = false; showWeights = false; layer = 10 }
draw Graph { name = "gB"; graph = "gb"; edgeColor = #d97706; nodeColor = #d97706; edgeWidth = 2; nodeRadius = 3; labels = false; interactive = false; showWeights = false; layer = 10 }
draw Text { name = "up"; pos = (-7.3,4.55); text = "меньшая сумма = " + format(lastA, 4); size = 0.9; align = left; color = #2563eb }
draw Text { name = "dn"; pos = (-7.3,-0.05); text = "большая сумма = " + format(lastB, 4); size = 0.9; align = left; color = #d97706 }
new UI { name = "u"; type = select; label = "Случай"; variable = model; options = ("small", "large"); labels = ("сходимость: 1/n² и телескопическая граница", "расходимость: 1/n и 1/√n"); default = "small" }
new UI { name = "uN"; type = slider; label = "Число членов N"; variable = N; min = 1; max = 96; step = 1; default = 6 }

float N = 6; string model = "small"; float lastA = 0; float lastB = 0; string info = ""; float oldN = -1; float oldX = 0; string oldModel = "";
Function a(n) { if(model=="large"){return 1/n;}return 1/(n*n); }
Function b(n) { if(model=="large"){return 1/sqrt(n);}if(n==1){return 1;}return 1/((n-1)*n); }
Function squash(v) { return 2.45 * v / (1 + abs(v)); }
Update {
  if (N != oldN || model != oldModel ) {
    oldN = N; oldModel = model; 
    axes = newGraph(); ga = newGraph(); gb = newGraph();
    addNode(axes, "u1", [-7.4,2.1]); addNode(axes, "u2", [7.4,2.1]); addEdge(axes, "u1", "u2");
    addNode(axes, "d1", [-7.4,-2.55]); addNode(axes, "d2", [7.4,-2.55]); addEdge(axes, "d1", "d2");
    float sa = 0; float sb = 0;
    repeat (N) {
      float n = i + 1; float aa = a(n); float bb = b(n); sa = sa + aa; sb = sb + bb;
      lastA = sa; lastB = sb;
      float px = -7.2 + 14.4 * (n - 1) / max(N - 1, 1);
      addNode(ga, "n" + format(n,0), [px,2.1+squash(lastA)]);
      addNode(gb, "n" + format(n,0), [px,-2.55+squash(lastB)]);
      if (n > 1) { addEdge(ga, "n"+format(n-1,0), "n"+format(n,0)); addEdge(gb, "n"+format(n-1,0), "n"+format(n,0)); }
    }
    info = "N = " + format(N,0) + ". меньшая сумма = " + format(lastA,4) + "; большая сумма = " + format(lastB,4) + ". " + 
       "Точки соответствуют индексам от 1 до N; вертикальная шкала сжата, нулевые линии показаны серым. Конечный график не доказывает сходимость. ";
    
    if(model=="large"){info=info+"Меньший гармонический ряд расходится. Больший поэтому тоже расходится.";}else{info=info+"Большая сумма равна 2 − 1/N (телескопирование). Меньшая возрастает и ограничена сверху числом 2.";}
  }
}
]
