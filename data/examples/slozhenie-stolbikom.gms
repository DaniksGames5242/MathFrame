[
description = "{info}"
field width = 13; field height = 11; camera type = fixed;
float e1=3; float d1=2; float e2=4; float d2=3; float stage=2;
string info=""; string ae=""; string ad=""; string be=""; string bd=""; string oe=""; string od=""; string oh=""; string carry="";
new UI {type=slider; label="Единицы первого числа"; variable=e1; min=0; max=9; step=1; default=3}
new UI {type=slider; label="Десятки первого числа"; variable=d1; min=0; max=9; step=1; default=2}
new UI {type=slider; label="Единицы второго числа"; variable=e2; min=0; max=9; step=1; default=4}
new UI {type=slider; label="Десятки второго числа"; variable=d2; min=0; max=9; step=1; default=3}
new UI {type=button; label="Столбец единиц"; action="stage=1"}
new UI {type=button; label="Столбец десятков"; action="stage=2"}
draw Text {name="a1"; pos=(1.1,2.4); text=ae; size=1.1}
draw Text {name="a2"; pos=(-0.8,2.4); text=ad; size=1.1}
draw Text {name="b1"; pos=(1.1,0.6); text=be; size=1.1}
draw Text {name="b2"; pos=(-0.8,0.6); text=bd; size=1.1}
draw Text {name="plus"; pos=(-4,0.6); text="+"; size=1.2}
draw Text {name="c"; pos=(-0.8,4.0); text=carry; color=#ea580c; size=0.86}
draw Text {name="r1"; pos=(1.1,-2); text=oe; size=1.1}
draw Text {name="r2"; pos=(-0.8,-2); text=od; size=1.1}
draw Text {name="r3"; pos=(-2.7,-2); text=oh; size=1.1}
new Point {name="A"; pos=(-4.65,-0.65); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(2.25,-0.65); active=false; collision=false; dynamic=false}
new Line {name="rule"; pos=(A,B); color=#334155; thickness=3}
new Point {name="L"; pos=(0.6,-3.1); active=false; collision=false; dynamic=false}
new Point {name="R"; pos=(1.6,-3.1); active=false; collision=false; dynamic=false}
new Line {name="highlight"; pos=(L,R); color=#2563eb; thickness=4}
Update {
 float sumU=e1+e2;float carryT=floor(sumU/10);float units=sumU%10;
 float sumT=d1+d2+carryT;float h=floor(sumT/10);float tens=sumT%10;
 float a=d1*10+e1;float b=d2*10+e2;float total=a+b;
 float center=1.1;
 ae=format(e1,0);ad=format(d1,0);be=format(e2,0);bd=format(d2,0);
 oe=format(units,0);od="";oh="";carry="";
 if(carryT>0){carry=format(carryT,0);}
 info="Единицы: "+ae+"+"+be+"="+format(sumU,0)+", перенос в десятки: "+format(carryT,0)+".";
 if(stage == 2){
   center=-0.8;od=format(tens,0);
   if(h>0){oh=format(h,0);}
   info=format(a,0)+" + "+format(b,0)+" = "+format(total,0)+". "+info+" Десятки с переносом: "+format(sumT,0)+", перенос в сотни: "+format(h,0)+".";
 }
 L.pos.x=center-0.5;R.pos.x=center+0.5;
}
]
