[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float third=3; float count=3; float initialized=0; string info=""; string notes="";
new UI {type=button; label="Два звена"; action="count=2"}
new UI {type=button; label="Три звена"; action="count=3"}
new UI {type=slider; label="Клеток в третьем звене"; variable=third; min=1; max=6; step=1; default=3}
new Point {name="A"; pos=(-6,-1); dynamic=false; collision=false; active=false}
new Point {name="B"; pos=(-2,-1); dynamic=false; collision=false; active=false}
new Point {name="C"; pos=(-2,1); dynamic=false; collision=false; active=false}
new Point {name="D"; pos=(1,1); dynamic=false; collision=false; active=false}
new Line {name="first"; pos=(A,B); color=#2563eb; thickness=5}
new Line {name="second"; pos=(B,C); color=#ea580c; thickness=5}
new Line {name="thirdLine"; pos=(C,D); color=#16a34a; thickness=5}
draw Graph {name="gridView"; graph="g"; nodeRadius=0; edgeWidth=1; interactive=false}
draw Text {name="firstLen"; pos=(-4,-2.5); text="4 см"; size=0.8}
draw Text {name="secondLen"; pos=(-4,0); text="2 см"; size=0.8}
draw Text {name="measure"; pos=(0,-4); text=notes; size=0.8}
Update {
 if(initialized == 0){
  g=newGraph();
  repeat(13){
   string n=format(i,0); addNode(g,"a"+n,[i-7,-3],""); addNode(g,"b"+n,[i-7,3],"");
   addEdge(g,"a"+n,"b"+n,1,"#a5b4c7");
  }
  repeat(7){
   string n=format(i,0); addNode(g,"c"+n,[-7,i-3],""); addNode(g,"d"+n,[5,i-3],"");
   addEdge(g,"c"+n,"d"+n,1,"#a5b4c7");
  }
  initialized=1;
 }
 D.pos.x=-2+third;
 thirdLine.active=count == 3;
 notes="Длина пути: 4 + 2 = 6 см.";
 if(count == 3){notes="Длина пути: 4 + 2 + "+format(third,0)+" = "+format(6+third,0)+" см.";}
 info = notes + " Длина звена — число клеток между его концами.";
}
]
