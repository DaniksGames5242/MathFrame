[
description = "{info}"
field width = 16; field height = 11; camera type = fixed;
float rate=4; float h=3; float mode=0; float oldR=-1; float oldH=-1; float oldM=-1; string info=""; string caption="";
new UI {type=slider; label="Коробок за час"; variable=rate; min=1; max=6; step=1; default=4}
new UI {type=slider; label="Часов работы"; variable=h; min=1; max=5; step=1; default=3}
new UI {type=button; label="Сколько сделали"; action="mode=0"}
new UI {type=button; label="Сколько за час"; action="mode=1"}
new UI {type=button; label="Сколько часов"; action="mode=2"}
draw Graph {name="boxes"; graph="g"; nodeRadius=9; labels=true; interactive=false}
draw Text {name="caption"; pos=(0,-4.05); text=caption; size=0.82}
Update {
 float total=rate*h;
 if(oldR!=rate || oldH!=h || oldM!=mode){
  g=newGraph();
  repeat(h){
    float row=i;float y=3-1.42*row;
    addNode(g,"label"+format(row,0),[-5.7,y],format(row+1,0)+" ч");
    repeat(rate){
       float col=i;string k=format(row,0)+"_"+format(col,0);
       addNode(g,"box"+k,[-3.4+1.4*col,y],"■");
    }
  }
  oldR=rate;oldH=h;oldM=mode;
 }
 caption="Один ряд — коробки за один час";
 info="Всего коробок: "+format(rate,0)+" × "+format(h,0)+" = "+format(total,0)+".";
 if(mode == 1){info="Производительность: "+format(total,0)+" : "+format(h,0)+" = "+format(rate,0)+" коробок за час.";}
 if(mode == 2){info="Время работы: "+format(total,0)+" : "+format(rate,0)+" = "+format(h,0)+" ч.";}
}
]
