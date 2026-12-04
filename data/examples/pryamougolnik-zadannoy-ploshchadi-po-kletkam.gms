[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float n=12; float w=4; float oldN=-1; float oldW=-1; string info="";
new UI {type=button; label="6 клеток"; action="n=6"}
new UI {type=button; label="12 клеток"; action="n=12"}
new UI {type=button; label="24 клетки"; action="n=24"}
new UI {type=slider; label="Клеток в полном ряду"; variable=w; min=1; max=8; step=1; default=4}
draw Graph {name="cells"; graph="g"; nodeRadius=0; edgeWidth=2; interactive=false}
draw Text {name="label"; pos=(0,-4.15); text="Синие: полные ряды. Оранжевые: оставшиеся клетки."; size=0.76}
Update {
 float q=floor(n/w);float rem=n-w*q;float rows=q;
 if(rem>0){rows=q+1;}
 if(oldN!=n || oldW!=w){
  g=newGraph();float s=min(1.05,6.6/max(rows,1));
  repeat(n){
    float row=floor(i/w);float col=i-row*w;string key=format(i,0);
    float x0=col*s-w*s/2;float y0=3.45-row*s;
    addNode(g,"a"+key,[x0,y0],"");addNode(g,"b"+key,[x0+s,y0],"");
    addNode(g,"c"+key,[x0+s,y0-s],"");addNode(g,"d"+key,[x0,y0-s],"");
    string edge="#2563eb";if(row>=q){edge="#ea580c";}
    addEdge(g,"a"+key,"b"+key,1,edge);addEdge(g,"b"+key,"c"+key,1,edge);
    addEdge(g,"c"+key,"d"+key,1,edge);addEdge(g,"d"+key,"a"+key,1,edge);
  }
  oldN=n;oldW=w;
 }
 string nn=format(n,0);string ww=format(w,0);string qq=format(q,0);
 info="Площадь "+nn+" см². Клеток в ряду: "+ww+". Полных рядов: "+qq+". Осталось "+format(rem,0)+" клеток.";
 if(rem == 0){info=info+" Получился прямоугольник "+ww+" × "+qq+". Периметр "+format(2*(w+q),0)+" см.";}
 else {info=info+" Неполный ряд: это не прямоугольник.";}
}
]
