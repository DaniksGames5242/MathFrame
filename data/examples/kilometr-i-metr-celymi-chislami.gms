[
description = "{info}"
field width = 17; field height = 10; camera type = fixed;
float km=1;float rest=200;float alternative=1150;string info="";string c1="";string c2="";
new UI {type=slider; label="Первый путь: полных километров"; variable=km; min=0; max=3; step=1; default=1}
new UI {type=slider; label="Первый путь: ещё метров"; variable=rest; min=0; max=950; step=50; default=200}
new UI {type=slider; label="Второй путь, метров"; variable=alternative; min=50; max=3950; step=50; default=1150}
new Point {name="A"; pos=(-6,1.5); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(-3,1.5); active=false; collision=false; dynamic=false}
new Point {name="C"; pos=(-2.4,1.5); active=false; collision=false; dynamic=false}
new Point {name="D"; pos=(-6,-0.4); active=false; collision=false; dynamic=false}
new Point {name="E"; pos=(-2.55,-0.4); active=false; collision=false; dynamic=false}
new Line {name="whole"; pos=(A,B); color=#16a34a; thickness=8}
new Line {name="restBar"; pos=(B,C); color=#2563eb; thickness=8}
new Line {name="other"; pos=(D,E); color=#ea580c; thickness=8}
draw Text {name="one"; pos=(0,3.55); text=c1; size=0.8}
draw Text {name="two"; pos=(0,-2.05); text=c2; size=0.8}
Update{
 float length=1000*km+rest;
 B.pos.x=-6+0.003*(1000*km);C.pos.x=-6+0.003*length;E.pos.x=-6+0.003*alternative;
 whole.active=km>0;restBar.active=rest>0;
 c1="Первый: "+format(km,0)+" км "+format(rest,0)+" м = "+format(length,0)+" м";
 c2="Второй: "+format(alternative,0)+" м";
 info=c1+". "+c2+". Маршруты равны.";
 if(length>alternative){info=c1+". "+c2+". Первый длиннее на "+format(length-alternative,0)+" м.";}
 if(length<alternative){info=c1+". "+c2+". Первый короче на "+format(alternative-length,0)+" м.";}
}
]
