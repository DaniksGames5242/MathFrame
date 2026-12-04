[
description = "{info}"
field width = 16; field height = 9; camera type = fixed;
float n=4; float sizeCm=6; float visible=2; float lastN=-1; float lastSize=-1; float lastV=-1; string info="";
new UI {type=slider; label="Сантиметров в одной части"; variable=sizeCm; min=2; max=10; step=1; default=6}
new UI {type=slider; label="Сколько равных частей в целом"; variable=n; min=2; max=6; step=1; default=4}
new UI {type=button; label="Показать известную долю"; action="visible=1"}
new UI {type=button; label="Сложить всё целое"; action="visible=2"}
draw Graph {name="ribbon"; graph="g"; nodeRadius=0; edgeWidth=16; interactive=false}
draw Text {name="caption"; pos=(0,-2.6); text=cap; size=0.9}
string cap="";
Update {
 if(n!=lastN || sizeCm!=lastSize || visible!=lastV) {
   g=newGraph(); float width=sizeCm*0.19;
   repeat(n){
     float x=(-5.8)+i*width; string k=format(i,0);
     if(i == 0 || visible == 2){
       addNode(g,"a"+k,[x,0],""); addNode(g,"b"+k,[x+width-0.07,0],"");
       if(i == 0){addEdge(g,"a"+k,"b"+k,1,"#2563eb");}
       else {addEdge(g,"a"+k,"b"+k,1,"#16a34a");}
     }
   }
   lastN=n; lastSize=sizeCm; lastV=visible;
 }
 cap="Известно: одна часть "+format(sizeCm,0)+" см";
 info=cap+". Для целого таких частей нужно "+format(n,0)+".";
 if(visible == 2){
   cap="Целое: "+format(sizeCm*n,0)+" см";
   info="Целая лента: "+format(sizeCm,0)+" × "+format(n,0)+" = "+format(sizeCm*n,0)+" см. Обратная проверка: "+format(sizeCm*n,0)+" : "+format(n,0)+" = "+format(sizeCm,0)+" см.";
 }
}
]
