[
description = "{info}"
field width = 15; field height = 11; camera type = fixed;
float capacity=5; float poured=4; float oldC=-1; float oldP=-1; string info=""; string cap="";
new UI {type=slider; label="Вместимость сосуда, л"; variable=capacity; min=2; max=8; step=1; default=5}
new UI {type=slider; label="Сколько литровых кувшинов вылили"; variable=poured; min=0; max=10; step=1; default=4}
draw Graph {name="tank"; graph="g"; nodeRadius=0; edgeWidth=3; interactive=false; labels=true}
draw Graph {name="water"; graph="waterGraph"; nodeRadius=0; edgeWidth=11; interactive=false}
draw Text {name="caption"; pos=(0,-4.35); text=cap; size=0.82}
Update {
 float filled=min(capacity,poured); float overflow=max(0,poured-capacity);
 if(capacity!=oldC || poured!=oldP){
   g=newGraph();waterGraph=newGraph();
   addNode(g,"la",[-3,-3],"");addNode(g,"ra",[2,-3],"");addEdge(g,"la","ra",1,"#334155");
   addNode(g,"lb",[-3,-3+0.8*capacity],"");addNode(g,"rb",[2,-3+0.8*capacity],"");
   addEdge(g,"la","lb",1,"#334155");addEdge(g,"ra","rb",1,"#334155");
   repeat(capacity){
      string k=format(i+1,0);float y=-3+(i+1)*0.8;
      addNode(g,"tA"+k,[2,y],"");addNode(g,"tB"+k,[2.65,y],"");
      addNode(g,"tC"+k,[3.55,y],k+" л");addEdge(g,"tA"+k,"tB"+k,1,"#334155");
   }
   repeat(filled){
      string k=format(i,0);float y=-3+(i+0.5)*0.8;
      addNode(waterGraph,"a"+k,[-2.8,y],"");addNode(waterGraph,"b"+k,[1.8,y],"");
      addEdge(waterGraph,"a"+k,"b"+k,1,"#2563eb");
   }
   oldC=capacity;oldP=poured;
 }
 cap="Налито в сосуд: "+format(filled,0)+" л";
 info="Налили "+format(poured,0)+" л. В сосуде: "+format(filled,0)+" л из "+format(capacity,0)+". Свободно: "+format(capacity-filled,0)+" л.";
 if(overflow>0){info=info+" Перелилось: "+format(overflow,0)+" л.";}
}
]
