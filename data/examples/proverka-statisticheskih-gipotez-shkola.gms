[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gOther"; graph = "gother"; edgeColor = #64748b; edgeWidth = 21; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gTail"; graph = "gtail"; edgeColor = #f59e0b; edgeWidth = 21; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gHeads"; graph = "gh"; nodeColor = #3b82f6; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gTails"; graph = "gt"; nodeColor = #94a3b8; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gBase"; graph = "gbase"; edgeColor = #94a3b8; edgeWidth = 2; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
draw Text { name = "hdr"; pos = (0,5.0); text = "Наблюдения: синие — орлы, серые — решки"; size = 0.9 }
draw Text { name = "cap"; pos = (0,2.4); text = "Вероятности при честной монете. Оранжевый — хвост."; size = 0.85 }
draw Text { name = "x0"; pos = (-7.0,-4.9); text = "0"; size = 0.8 }
draw Text { name = "x5"; pos = (0,-4.9); text = "5"; size = 0.8 }
draw Text { name = "x8"; pos = (4.2,-4.9); text = "8"; size = 0.8 }
draw Text { name = "x9"; pos = (5.6,-4.9); text = "9"; size = 0.8 }
draw Text { name = "x10"; pos = (7.0,-4.9); text = "10"; size = 0.8 }
new UI { name = "obs"; type = select; label = "наблюдаемая серия"; variable = sample; options = ("A","B"); labels = ("Серия A","Серия B"); default = "A" }
new UI { name = "alpha"; type = select; label = "заранее выбранный порог"; variable = cutoff; options = ("5","1"); labels = ("5%","1%"); default = "5" }
string sample="A"; string cutoff="5"; string prevSample=""; string prevCutoff=""; string info="";
Function heads(i) { if (i == 7) { return 0; } if (i == 2 && sample == "A") { return 0; } return 1; }
Function ways(k) {
   float small=min(k,10-k); float c=1;
   repeat(small) { c=c*(10-i)/(i+1); }
   return round(c);
}
Update {
 if (prevSample != sample || prevCutoff != cutoff) {
   float count=0; string observed=""; gh=newGraph(); gt=newGraph();
   repeat(10) {
     float h=heads(i); count=count+h;
     if (i > 0) { observed=observed+" "; }
     if (h == 1) { addNode(gh, "h"+format(i,0), [-6.3+1.4*i,3.65]); observed=observed+"О"; }
     else { addNode(gt, "t"+format(i,0), [-6.3+1.4*i,3.65]); observed=observed+"Р"; }
   }
   gother=newGraph(); gtail=newGraph(); gbase=newGraph();
   addNode(gbase,"l",[-7.4,-4.3]); addNode(gbase,"r",[7.4,-4.3]); addEdge(gbase,"l","r");
   float tail=0; string bins="";
   repeat(11) {
     float x=-7+1.4*i; float c=ways(i); float ht=24*c/1024;
     if (i >= count) {
       addNode(gtail,"a"+format(i,0),[x,-4.3]); addNode(gtail,"b"+format(i,0),[x,-4.3+ht]); addEdge(gtail,"a"+format(i,0),"b"+format(i,0));
       if (i > count) { bins=bins+" + "; } bins=bins+format(c,0);
       tail=tail+c;
     }
     else { addNode(gother,"a"+format(i,0),[x,-4.3]); addNode(gother,"b"+format(i,0),[x,-4.3+ht]); addEdge(gother,"a"+format(i,0),"b"+format(i,0)); }
   }
   float val=tail/1024; float alph=0.05; if (cutoff == "1") { alph=0.01; }
   info="**Точный односторонний тест.** До просмотра данных фиксируем H₀: монета честная, и альтернативу: орёл выпадает чаще 1/2. Десять бросков считаем независимыми.

";
   info=info+"Серия "+sample+": "+observed+". Орлов k = "+format(count,0)+". При H₀ все 1024 последовательности равновероятны. Складываем все случаи от k до 10: ("+bins+")/1024 = "+format(tail,0)+"/1024 ≈ "+format(val,4)+".";
   info=info+" Порог α = "+cutoff+"%. ";
   if (val <= alph) { info=info+"Хвост не больше порога: отвергаем H₀ в пользу выбранной альтернативы."; }
   else { info=info+"Хвост больше порога: не отвергаем H₀. Это не доказывает, что монета честная."; }
   prevSample=sample; prevCutoff=cutoff;
 }
}
]
