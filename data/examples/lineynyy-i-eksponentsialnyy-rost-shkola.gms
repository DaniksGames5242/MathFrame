[
description = "{info}"
field width = 21; field height = 14;
camera type = fixed; drag smoothing = 0;
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }

show axes = true; show grid = true;
float n = 0; float rate = 10; string info = ""; float key = -1;
draw Graph { name = "l"; graph = "lin"; nodeColor = #3b82f6; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
draw Graph { name = "e"; graph = "expo"; nodeColor = #f97316; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
new Point { name = "L"; pos = (0,1); color = #3b82f6; dynamic = false; collision = false }
new Point { name = "E"; pos = (0,1); color = #f97316; dynamic = false; collision = false }
new UI { type = slider; label = "номер шага n"; variable = n; min = 0; max = 8; step = 1; default = 0 }
new UI { type = slider; label = "процент роста за шаг"; variable = rate; min = 5; max = 20; step = 1; default = 10 }
Update {
  float q = 1+rate/100;
  if (rate != key) { key = rate; lin = newGraph(); expo = newGraph();
    repeat(9) { addNode(lin,"l"+num(i,0),[i,1+i/10]); addNode(expo,"e"+num(i,0),[i,pow(q,i)]); }
  }
  L.pos.x = n; L.pos.y = 1+n/10; E.pos.x = n; E.pos.y = pow(q,n);
  info = "Шаг n = " + num(n,0) + ": постоянное прибавление 100 даёт " + num(L.pos.y*1000,2) + "; рост на " + num(rate,0) + "% от текущего даёт " + num(E.pos.y*1000,2) + ". По вертикали значения в тысячах.";
}
]