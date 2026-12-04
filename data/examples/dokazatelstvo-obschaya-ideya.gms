[
description = "{info}"
field width = 21; field height = 10;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gRaw"; graph = "ga"; nodeColor = #64748b; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gPair"; graph = "gp"; nodeColor = #22c55e; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Text { name = "up"; pos = (-8.7,1.8); text = "n"; size = 1.0 }
draw Text { name = "down"; pos = (-8.7,-1.7); text = "n + 1"; size = 1.0 }
new UI { name = "s"; type = slider; label = "первое число n"; variable = n; min = 1; max = 14; step = 1; default = 6 }
float n=6; float key=-1; string info="";
Function xpos(i) { return -7.3+1.12*i; }
Update {
 if (key!=n) {
  ga=newGraph(); gp=newGraph(); float half=floor(n/2); float flag=n-2*half;
  float even=n; float ey=1.8; float oy=-1.7; float odd=n+1;
  if (flag==1) { even=n+1; ey=-1.7; oy=1.8; odd=n; }
  repeat(odd) { addNode(ga,"o"+format(i,0),[xpos(i),oy]); }
  repeat(even) {
    addNode(gp,"p"+format(i,0),[xpos(i),ey]);
    if(i-2*floor(i/2)==1){ addEdge(gp,"p"+format(i-1,0),"p"+format(i,0)); }
  }
  info="**Доказательство делением на случаи.** Для любого целого n либо n=2k, либо n=2k+1. В первом случае n(n+1)=2·k(n+1), во втором n+1=2(k+1), так что произведение снова кратно 2. Случаи исчерпывают все целые числа.\n\n";
  info=info+"**Пример в модели:** n = "+format(n,0)+". ";
  if(flag==0){ info=info+"Верхний ряд n = 2 · "+format(half,0)+"; пары образуются без остатка."; }
  else { info=info+"Нижний ряд n + 1 = "+format(n+1,0)+"; он разбивается на пары."; }
  info=info+" "+format(n,0)+" · "+format(n+1,0)+" = "+format(n*(n+1),0)+". Ряды показывают пример каждого из случаев.";
  key=n;
 }
}
]
