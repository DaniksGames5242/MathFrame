[
description = "{info}"
field width = 13; field height = 11;
camera type = fixed;
float offset=35;float evening=0;float inited=0;string info="";string caption="";
new UI {type=slider; label="Минут после восьми"; variable=offset; min=0; max=75; step=1; default=35}
new UI {type=button; label="Утро"; action="evening=0"}
new UI {type=button; label="Вечер"; action="evening=1"}
new Point {name="O"; pos=(0,0.5); dynamic=false; collision=false; active=false}
new Point {name="M"; pos=(0,3.8); dynamic=false; collision=false; active=false}
new Point {name="H"; pos=(0,2.4); dynamic=false; collision=false; active=false}
new Circle {name="clockFace"; center="O"; radius=4.4; color=#334155; dynamic=false; interact=false}
new Line {name="hourHand"; pos=(O,H); color=#ea580c; thickness=7}
new Line {name="minHand"; pos=(O,M); color=#2563eb; thickness=4}
draw Graph {name="marks"; graph="g"; nodeRadius=0; edgeWidth=2; labels=true; interactive=false}
draw Text {name="clockText"; pos=(0,-4.55); text=caption; size=0.82}
Update {
 if(inited == 0){
  g=newGraph(); repeat(60){
    float angle=i*pi/30;string key=format(i,0);float inner=4.05;
    if(i-5*floor(i/5)==0){
       float n=i/5;if(n == 0){n=12;}
       addNode(g,"n"+key,[3.55*sin(angle),0.5+3.55*cos(angle)],format(n,0));
       inner=3.92;
    }
    addNode(g,"a"+key,[inner*sin(angle),0.5+inner*cos(angle)],"");
    addNode(g,"b"+key,[4.27*sin(angle),0.5+4.27*cos(angle)],"");
    addEdge(g,"a"+key,"b"+key,1,"#64748b");
  }
  inited=1;
 }
 float mins=offset-60*floor(offset/60); float hour=8+floor(offset/60);
 float minAngle=(mins/60)*2*pi;float hourAngle=((8+offset/60)/12)*2*pi;
 M.pos.x=3.24*sin(minAngle);M.pos.y=0.5+3.24*cos(minAngle);
 H.pos.x=2.1*sin(hourAngle);H.pos.y=0.5+2.1*cos(hourAngle);
 string m=format(mins,0);if(mins<10){m="0"+m;}
 caption=format(hour+12*evening,0)+":"+m;
 info="На часах "+caption+". Короткая стрелка прошла "+format(hour,0)+", длинная показывает "+format(mins,0)+" мин.";
 if(mins == 0){info="На часах "+caption+". Короткая стрелка у "+format(hour,0)+", длинная у 12. Начался новый час.";}
}
]
