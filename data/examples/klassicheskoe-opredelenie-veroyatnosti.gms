[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
float n=10; float m=3; string mode="equal"; string event="six"; string key=""; string info="";
draw Graph { name = "gAll"; graph = "ga"; nodeRadius = 9; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gFav"; graph = "gf"; nodeRadius = 9; nodeColor = #f59e0b; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gMass"; graph = "gm"; nodeRadius = 0; edgeWidth = 26; edgeCap = butt; labels = false; interactive = false; showWeights = false }
new UI { name = "model"; type = select; label = "модель опыта"; variable = mode; options = ("equal","weighted"); labels = ("Равновозможные жетоны","Кубик с разными шансами"); default = "equal" }
new UI { type = slider; label = "всего жетонов n"; variable = n; min = 2; max = 20; step = 1; default = 10 }
new UI { type = slider; label = "подходящих жетонов m"; variable = m; min = 0; max = n; step = 1; default = 3 }
new UI { name = "choice"; type = select; label = "событие для кубика"; variable = event; options = ("six","even"); labels = ("Выпала шестёрка","Чётное число"); default = "six" }
Update {
 if (m>n) { m=n; }
 string next=mode+event+format(n,0)+":"+format(m,0);
 if(next!=key) {
   ga=newGraph(); gf=newGraph(); gm=newGraph();
   if(mode=="equal") {
     repeat(n) {
       float r=floor(i/10); float c=i-10*r; float x=-6.3+1.4*c; float y=1.1-2.2*r;
       if(i<m) { addNode(gf,"p"+format(i,0),[x,y]); }
       else { addNode(ga,"p"+format(i,0),[x,y]); }
     }
     info="Всего n = "+format(n,0)+" равновозможных исходов (точки на поле), из них m = "+format(m,0)+" благоприятных (оранжевые). По классическому определению P = m/n = "+format(m,0)+"/"+format(n,0)+" = **"+format(m/n,3)+"**.";
   } else {
     float prob=0; float count=0; string mass="";
     repeat(6) {
       float k=i+1; float q=0.1; if(k==6) { q=0.5; }
       float x=-6+2.4*i; string col="#3b82f6";
       bool good=false;
       if(event=="six") { good=k==6; }
       else { good=k-2*floor(k/2)==0; }
       if(good) {
         col="#f59e0b"; prob=prob+q; count=count+1;
         if(mass!=""){ mass=mass+" + "; } mass=mass+format(q,1);
       }
       addNode(gm,"a"+format(k,0),[x,-3.8]); addNode(gm,"b"+format(k,0),[x,-3.8+14*q]); addEdge(gm,"a"+format(k,0),"b"+format(k,0),1,col);
     }
     string lab="выпала шестёрка"; if(event=="even") { lab="выпало чётное число"; }
     info="**Учебная модель кубика.** У граней 1–5 вероятность 0,1 для каждой, у 6 — 0,5. Событие: "+lab+". Подходящих граней "+format(count,0)+" из 6, но грани не равновозможны. Складываем вероятности: "+mass+" = "+format(prob,2)+".";
   }
   key=next;
 }
}
]
