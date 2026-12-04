[
description = "{info}"
field width = 16; field height = 11; camera type = fixed;
float w=4; float h=3; float oldW=-1; float oldH=-1; string info=""; string caption="";
new UI {type=slider; label="Клеток в ряду"; variable=w; min=1; max=8; step=1; default=4}
new UI {type=slider; label="Число рядов"; variable=h; min=1; max=6; step=1; default=3}
draw Graph {name="gridView"; graph="g"; nodeRadius=0; edgeWidth=2; interactive=false}
draw Text {name="caption"; pos=(0,-4.5); text=caption; size=0.93}
Update{
 if(oldW!=w || oldH!=h) {
   g=newGraph(); float y0=3.0; float x0=-w/2;
   repeat(w+1){
      float x=x0+i; string k=format(i,0);
      addNode(g,"vA"+k,[x,y0],"");addNode(g,"vB"+k,[x,y0-h],"");
      addEdge(g,"vA"+k,"vB"+k,1,"#2563eb");
   }
   repeat(h+1){
      float y=y0-i; string k=format(i,0);
      addNode(g,"hA"+k,[x0,y],"");addNode(g,"hB"+k,[x0+w,y],"");
      addEdge(g,"hA"+k,"hB"+k,1,"#2563eb");
   }
   repeat(w){
      float x=x0+i; string k=format(i,0);
      addNode(g,"mA"+k,[x+0.2,y0-0.5],"");addNode(g,"mB"+k,[x+0.8,y0-0.5],"");
      addEdge(g,"mA"+k,"mB"+k,1,"#ea580c");
   }
   oldW=w;oldH=h;
 }
 caption=format(w,0)+" клеток в каждом из "+format(h,0)+" рядов";
 info="Клеток в ряду: "+format(w,0)+". Рядов: "+format(h,0)+". Площадь: "+format(w,0)+" × "+format(h,0)+" = "+format(w*h,0)+" см². Периметр: "+format(2*(w+h),0)+" см.";
}
]
