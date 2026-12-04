[
description = "{info}"
field width = 17; field height = 8; camera type = fixed; drag smoothing = 0;
float m=3; float n=5; float a=2; float b=3; float old=0;
string info="";
Function num(v){if(v<0){return "−"+format(-v,0);}return format(v,0);}
Function md(x,d){return x-d*floor(x/d);}
Function gd(x,y){float u=x; float v=y; repeat(12){if(v>0){float t=md(u,v);u=v;v=t;}} return u;}
draw Graph { name = "first"; graph = "gm"; nodeColor = #2563eb; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
draw Graph { name = "second"; graph = "gn"; nodeColor = #f97316; nodeRadius = 5; labels = false; interactive = false; showWeights = false }
draw Graph { name = "matches"; graph = "gc"; nodeColor = #16a34a; nodeRadius = 7; labels = true; interactive = false; showWeights = false }
draw Text { name = "rowA"; pos = (0, 3.1); text = "Первое сравнение"; size = 1.1; color = #2563eb }
draw Text { name = "rowB"; pos = (0, 0.9); text = "Второе сравнение"; size = 1.1; color = #f97316 }
draw Text { name = "rowC"; pos = (0, -1.3); text = "Общий остаток x"; size = 1.1; color = #16a34a }
new UI { type = slider; label = "модуль m"; variable = m; min = 2; max = 9; step = 1; default = 3 }
new UI { type = slider; label = "модуль n"; variable = n; min = 2; max = 9; step = 1; default = 5 }
new UI { type = slider; label = "правый остаток a"; variable = a; min = -8; max = 12; step = 1; default = 2 }
new UI { type = slider; label = "правый остаток b"; variable = b; min = -8; max = 12; step = 1; default = 3 }
Update{
 float key = m*1000000+n*10000+(a+8)*100+(b+8);
 if(key!=old){
   old=key; gm=newGraph(); gn=newGraph(); gc=newGraph();
   float d=gd(m,n); float l=m*n/d; float aa=md(a,m); float bb=md(b,n); float sol=-1;
   repeat(l){float z=i; float px=-7+14*z/max(1,l-1); string tag=num(z);
      if(md(z,m)==aa){addNode(gm,"m"+tag,[px,2]);}
      if(md(z,n)==bb){addNode(gn,"n"+tag,[px,-0.2]);}
      if(md(z,m)==aa && md(z,n)==bb){sol=z; addNode(gc,"c"+tag,[px,-2.4],tag);}
   }
   info="Остатки после нормализации: "+num(aa)+" по модулю "+num(m)+", "+num(bb)+" по модулю "+num(n)+". НОД = "+num(d)+", НОК = "+num(l)+". ";
   if(sol<0){info=info+"Решений нет: остатки не совпадают по модулю НОД.";}
   else {info=info+"Все решения: x ≡ "+num(sol)+" (mod "+num(l)+"); на отрезке [0; "+num(l-1)+"] решение единственно.";}
 }
}
]