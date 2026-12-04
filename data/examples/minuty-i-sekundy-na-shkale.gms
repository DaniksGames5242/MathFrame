[
description="{info}"
field width=18; field height=10;
camera type=fixed;
float amin=1; float asec=20; float b=95; float bmode=0; float done=0;
string info=""; string first=""; string second="";
new UI {type=slider; label="Первый результат: целых минут"; variable=amin; min=0; max=2; step=1; default=1}
new UI {type=slider; label="Первый результат: секунд сверх минут"; variable=asec; min=0; max=59; step=1; default=20}
new UI {type=slider; label="Второй результат: всего секунд"; variable=b; min=0; max=179; step=1; default=95}
new UI {type=button; label="Представить второй результат минутами и секундами"; action="bmode=1"}
new UI {type=button; label="Показать оба результата в секундах"; action="bmode=0"}
new Point {name="A0"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="A1"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="B0"; pos=(-6,-0.6); active=false; collision=false; dynamic=false}
new Point {name="B1"; pos=(-6,-0.6); active=false; collision=false; dynamic=false}
new Line {name="aSpan"; pos=(A0,A1); color=#2563eb; thickness=10}
new Line {name="bSpan"; pos=(B0,B1); color=#ea580c; thickness=10}
draw Graph {name="axis"; graph="g"; nodeRadius=0; edgeWidth=2; labels=true; interactive=false}
draw Text {name="line1"; pos=(0,2.4); text=first; size=0.93}
draw Text {name="line2"; pos=(0,-1.7); text=second; size=0.93}
Update{
 if(done==0){
   g=newGraph(); addNode(g,"L",[-6,-2.4],"");addNode(g,"R",[6,-2.4],"");addEdge(g,"L","R",1,"#475569");
   repeat(4){
     float x=-6+4*i;string j=format(i,0);addNode(g,"t"+j,[x,-2.4],"");addNode(g,"u"+j,[x,-2.7],"");
     addEdge(g,"t"+j,"u"+j,1,"#475569");addNode(g,"l"+j,[x,-3.3],format(60*i,0)+" с");
   }
   done=1;
 }
 float a=60*amin+asec;
 A1.pos.x=-6+a/15; B1.pos.x=-6+b/15;
 aSpan.active=a>0; bSpan.active=b>0;
 first="Первый: "+format(amin,0)+" мин "+format(asec,0)+" с = "+format(a,0)+" с";
 second="Второй: "+format(b,0)+" с";
 if(bmode==1){
   float m=floor(b/60);second=second+" = "+format(m,0)+" мин "+format(b-60*m,0)+" с";
 }
 info=first+". "+second+".";
 if(a==b){info=info+" Время одинаковое.";}
 if(a<b){info=info+" Первый быстрее на "+format(b-a,0)+" с.";}
 if(a>b){info=info+" Второй быстрее на "+format(a-b,0)+" с.";}
}
]
