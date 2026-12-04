[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid = false; show axes = false;
float v=3; float nt=20; string mode="num"; string key=""; string info="";
list values=[2,3,3,4,4,4,5,7];
list sa=[1,1,1,1,0,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1];
list sb=[0,0,0,1,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,0];
draw Graph { name = "gBars"; graph = "g"; nodeRadius = 0; edgeWidth = 26; edgeCap = butt; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gLines"; graph = "gg"; nodeRadius = 0; edgeWidth = 3; edgeCap = butt; labels = false; interactive = false; showWeights = false; layer = 6 }
draw Graph { name = "gHeads"; graph = "gh"; nodeColor = #3b82f6; nodeRadius = 6; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gTails"; graph = "gt"; nodeColor = #64748b; nodeRadius = 6; labels = false; interactive = false; showWeights = false }
new UI { name = "view"; type = select; label = "наблюдения"; variable = mode; options = ("num","ca","cb"); labels = ("Набор чисел","Монета: серия A","Монета: серия B"); default = "num" }
new UI { type = slider; label = "значение v (набор чисел)"; variable = v; min = 1; max = 7; step = 1; default = 3 }
new UI { type = slider; label = "сколько бросков взять из серии"; variable = nt; min = 1; max = 20; step = 1; default = 20 }
Function bar(id,x,base,dy,col) {
 addNode(g,"a"+id,[x,base]); addNode(g,"b"+id,[x,base+dy]); addEdge(g,"a"+id,"b"+id,1,col);
}
Update {
 string next=mode+format(v,0)+":"+format(nt,0);
 if(next!=key) {
   g=newGraph(); gg=newGraph(); gh=newGraph(); gt=newGraph();
   if(mode=="num") {
     float hits=0;
     repeat(7) {
       float z=i+1; float count=0; repeat(8) { if(values[i]==z){ count=count+1; } }
       string col="#3b82f6"; if(z==v){ col="#f59e0b"; hits=count; }
       bar(format(z,0),-6+2*(z-1),-4,2*count,col);
     }
     info="Выборка объёма n = 8. Относительная частота значения v = "+format(v,0)+" равна w = m/n = "+format(hits,0)+"/8 = **"+format(hits/8,3)+"**.";
   } else {
     float heads=0; string row=""; string lab="A"; if(mode=="cb"){ lab="B"; }
     repeat(nt) {
       float h=sa[i]; if(mode=="cb"){ h=sb[i]; } heads=heads+h;
       float r=floor(i/10); float x=-6.75+1.5*(i-10*r); float y=4.5-1.0*r;
       if(i>0) { row=row+" "; }
       if(h==1) { addNode(gh,"h"+format(i,0),[x,y]); row=row+"О"; }
       else { addNode(gt,"t"+format(i,0),[x,y]); row=row+"Р"; }
     }
     bar("obs",-2.5,-4,6*heads/nt,"#3b82f6");
     bar("ref",2.5,-4,3,"#f59e0b");
     addNode(gg,"base1",[-5,-4]); addNode(gg,"base2",[5,-4]); addEdge(gg,"base1","base2",1,"#64748b");
     info="**Монета: серия "+lab+".** Первые "+format(nt,0)+" результатов: "+row+". Орлов "+format(heads,0)+", относительная частота "+format(heads,0)+"/"+format(nt,0)+" = "+format(heads/nt,2)+" (синий столбец). Вероятность орла у честной монеты = 0,50 (оранжевый столбец).";
     info=info+" Частота зависит от того, какие броски попали в серию; вероятность модели остаётся прежней.";
   }
   key=next;
 }
}
]
