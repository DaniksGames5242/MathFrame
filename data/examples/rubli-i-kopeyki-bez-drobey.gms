[
description="{info}"
field width=18; field height=10;
camera type=fixed;
float rub=1; float kop=35; float other=105; float mode=0; float done=0; string info=""; string labelA=""; string labelB="";
new UI {type=slider; label="Целых рублей в первой сумме"; variable=rub; min=0; max=2; step=1; default=1}
new UI {type=slider; label="Остаток копеек в первой сумме"; variable=kop; min=0; max=99; step=1; default=35}
new UI {type=slider; label="Вторая сумма, копеек"; variable=other; min=0; max=299; step=1; default=105}
new UI {type=button; label="Разменять вторую сумму на рубли и копейки"; action="mode=1"}
new UI {type=button; label="Показать вторую сумму только в копейках"; action="mode=0"}
new Point {name="A0"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="A1"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="B0"; pos=(-6,-0.55); active=false; collision=false; dynamic=false}
new Point {name="B1"; pos=(-6,-0.55); active=false; collision=false; dynamic=false}
new Line {name="sumA";pos=(A0,A1);color=#2563eb;thickness=10}
new Line {name="sumB";pos=(B0,B1);color=#ea580c;thickness=10}
draw Graph {name="axis";graph="g";nodeRadius=0;edgeWidth=2;labels=true;interactive=false}
draw Text {name="line1";pos=(0,2.35);text=labelA;size=0.9}
draw Text {name="line2";pos=(0,-1.6);text=labelB;size=0.9}
Update{
 if(done==0){
   g=newGraph();addNode(g,"L",[-6,-2.45],"");addNode(g,"R",[6,-2.45],"");addEdge(g,"L","R",1,"#475569");
   repeat(4){
     float x=-6+4*i;string j=format(i,0);addNode(g,"t"+j,[x,-2.45],"");addNode(g,"u"+j,[x,-2.8],"");
     addEdge(g,"t"+j,"u"+j,1,"#475569");addNode(g,"l"+j,[x,-3.4],format(100*i,0)+" к.");
   }
   done=1;
 }
 float a=100*rub+kop; A1.pos.x=-6+a/25; B1.pos.x=-6+other/25;
 sumA.active=a>0;sumB.active=other>0;
 labelA="Первая: "+format(rub,0)+" р. "+format(kop,0)+" к. = "+format(a,0)+" к.";
 labelB="Вторая: "+format(other,0)+" к.";
 if(mode==1){float whole=floor(other/100);labelB=labelB+" = "+format(whole,0)+" р. "+format(other-100*whole,0)+" к.";}
 info=labelA+" "+labelB;
 if(a==other){info=info+" Суммы равны.";}
 if(a>other){info=info+" Первая больше на "+format(a-other,0)+" к.";}
 if(a<other){info=info+" Вторая больше на "+format(other-a,0)+" к.";}
}
]
