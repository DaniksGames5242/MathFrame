[
description = "{info}"
field width = 15; field height = 11; camera type = fixed;
float a=27; float b=3; float stage=2; string info=""; string tensStr=""; string onesStr=""; string carryStr=""; string multStr=""; string ansLeft=""; string ansRight="";
new UI {type=slider; label="Двузначный множитель"; variable=a; min=12; max=32; step=1; default=27}
new UI {type=slider; label="Однозначный множитель"; variable=b; min=2; max=3; step=1; default=3}
new UI {type=button; label="1. Умножить единицы"; action="stage=1"}
new UI {type=button; label="2. Умножить десятки"; action="stage=2"}
draw Text {name="tens"; pos=(-1,1.9); text=tensStr; size=1.2}
draw Text {name="ones"; pos=(1,1.9); text=onesStr; size=1.2}
draw Text {name="carry"; pos=(-1,3.8); text=carryStr; color=#ea580c; size=0.8}
draw Text {name="multSign"; pos=(-3,0.2); text="×"; size=1.0}
draw Text {name="mult"; pos=(1,0.2); text=multStr; size=1.2}
draw Text {name="partT"; pos=(-1,-2); text=ansLeft; size=1.2}
draw Text {name="partO"; pos=(1,-2); text=ansRight; size=1.2}
new Point {name="A"; pos=(-3.6,-0.75); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(2.25,-0.75); active=false; collision=false; dynamic=false}
new Line {name="rule"; pos=(A,B); color=#334155; thickness=3}
new Point {name="C"; pos=(-1.5,3.3); active=false; collision=false; dynamic=false}
new Point {name="D"; pos=(-0.5,3.3); active=false; collision=false; dynamic=false}
new Line {name="carryMark"; pos=(C,D); color=#ea580c; thickness=4}
Update {
 float tens=floor(a/10);float units=a-10*tens;float u=units*b;float c=floor(u/10);float last=u-10*c;
 tensStr=format(tens,0);onesStr=format(units,0);multStr=format(b,0);carryStr="";
 carryMark.active=c>0;
 if(c>0){carryStr=format(c,0);}
 ansLeft="";ansRight=format(last,0);
 info="Единицы: "+format(units,0)+" × "+format(b,0)+" = "+format(u,0)+". Записываем "+ansRight+". Перенос в десятки: "+format(c,0)+".";
 if(stage == 2){
   ansLeft=format(tens*b+c,0);
   info="Десятки: "+tensStr+" × "+multStr+" + "+format(c,0)+" = "+ansLeft+". Результат: "+format(a,0)+" × "+format(b,0)+" = "+format(a*b,0)+".";
 }
}
]
