[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
float each=4; float times=3; float key=-1; float other=-1; string info=""; string lA=""; string lB="";
new UI {type=slider; label="Книг в маленькой группе"; variable=each; min=1; max=5; step=1; default=4}
new UI {type=slider; label="Сколько таких групп в большой"; variable=times; min=1; max=4; step=1; default=3}
draw Graph {name="groups"; graph="g"; nodeRadius=0; edgeWidth=12; interactive=false}
draw Text {name="small"; pos=(-6,2.5); text=lA; size=0.72}
draw Text {name="big"; pos=(-6,-0.2); text=lB; size=0.72}
Update{
 float large=each*times;
 if(each!=key || times!=other) {
   g=newGraph();float w=each*0.56;
   addNode(g,"s0",[-6,1.3],"");addNode(g,"s1",[-6+w-0.11,1.3],"");addEdge(g,"s0","s1",1,"#2563eb");
   repeat(times){
    string k=format(i,0);float x=-6+w*i;
    addNode(g,"a"+k,[x,-1.4],"");addNode(g,"b"+k,[x+w-0.11,-1.4],"");
    if(i == 0){addEdge(g,"a"+k,"b"+k,1,"#2563eb");}
    else{addEdge(g,"a"+k,"b"+k,1,"#ea580c");}
   }
   key=each;other=times;
 }
 lA="Маленькая: "+format(each,0);
 lB="Большая: "+format(large,0);
 info="На сколько: "+format(large,0)+" − "+format(each,0)+" = "+format(large-each,0)+". Во сколько раз: "+format(large,0)+" : "+format(each,0)+" = "+format(times,0)+".";
 if(times == 1){info=info+" В группах поровну.";}
}
]
