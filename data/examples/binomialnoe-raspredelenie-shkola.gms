[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
float n = 4; float p = 0.5; float k = 2; float key = -1; string info = "";
draw Graph { name = "bars"; graph = "g"; nodeRadius = 0; edgeWidth = 24; labels = false; interactive = false }
draw Graph { name = "ticks"; graph = "gTicks"; nodeRadius = 0; labels = true; interactive = false; showWeights = false }
new UI { type = slider; label = "испытаний n"; variable = n; min = 1; max = 10; step = 1; default = 4 }
new UI { type = slider; label = "шанс успеха p"; variable = p; min = 0; max = 1; step = 0.05; default = 0.5 }
new UI { type = slider; label = "выделить k успехов"; variable = k; min = 0; max = n; step = 1; default = 2 }
Function C(n,m) { float r = 1; repeat (m) { r = r * (n - i) / (i + 1); } return r; }
Function mass(n,m,p) {
 if (p <= 0) { if(m == 0) { return 1; } return 0; }
 if (p >= 1) { if(m == n) { return 1; } return 0; }
 return C(n,m) * pow(p,m) * pow(1-p,n-m);
}
Update {
 if (k > n) { k = n; }
 float tag = n * 10000 + round(100*p)*20 + k;
 if (tag != key) {
   g = newGraph(); gTicks = newGraph();
   float sum = 0;
   repeat (n + 1) {
     float prob = mass(n,i,p); sum = sum + prob;
     float x = -6.5 + 13*i/n;
     string id = format(i,0);
     if (prob > 0) {
       addNode(g,"lo"+id,[x,-4]); addNode(g,"hi"+id,[x,-4 + 8*prob]);
       addEdge(g,"lo"+id,"hi"+id,1,(i==k ? "#e78d13" : "#3478ed"));
     }
     addNode(gTicks,id,[x,-4.65],id);
   }
   info = "Число успехов X в " + format(n,0) + " независимых попытках. P(X = " + format(k,0) + ") = " + format(mass(n,k,p),4) + ". Сумма вероятностей = " + format(sum,4) + ". Среднее E(X) = " + format(n*p,2) + "; дисперсия D(X) = " + format(n*p*(1-p),2) + ".";
   key = tag;
 }
}
]
