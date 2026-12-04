[
description = "{info}"
field width = 13; field height = 11; camera type = fixed;
float d1=8; float e1=7; float d2=3; float e2=2; float stage=2;
string info=""; string ae=""; string ad=""; string be=""; string bd=""; string oe=""; string od=""; string tradeE=""; string tradeD="";
new UI {type=slider; label="Десятки первого числа"; variable=d1; min=3; max=9; step=1; default=8}
new UI {type=slider; label="Единицы первого числа"; variable=e1; min=0; max=9; step=1; default=7}
new UI {type=slider; label="Десятки второго числа"; variable=d2; min=1; max=8; step=1; default=3}
new UI {type=slider; label="Единицы второго числа"; variable=e2; min=0; max=9; step=1; default=2}
new UI {type=button; label="Столбец единиц"; action="stage=1"}
new UI {type=button; label="Столбец десятков"; action="stage=2"}
draw Text {name="a1"; pos=(1.2,2.4); text=ae; size=1.1}
draw Text {name="a2"; pos=(-1.0,2.4); text=ad; size=1.1}
draw Text {name="b1"; pos=(1.2,0.6); text=be; size=1.1}
draw Text {name="b2"; pos=(-1.0,0.6); text=bd; size=1.1}
draw Text {name="minus"; pos=(-3.6,0.6); text="−"; size=1.2}
draw Text {name="c1"; pos=(1.2,3.8); text=tradeE; color=#ea580c; size=0.8}
draw Text {name="c2"; pos=(-1.0,3.8); text=tradeD; color=#ea580c; size=0.8}
draw Text {name="r1"; pos=(1.2,-2); text=oe; size=1.1}
draw Text {name="r2"; pos=(-1.0,-2); text=od; size=1.1}
new Point {name="A"; pos=(-4.3,-0.65); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(2.5,-0.65); active=false; collision=false; dynamic=false}
new Line {name="rule"; pos=(A,B); color=#334155; thickness=3}
new Point {name="L"; pos=(0.7,-3.1); active=false; collision=false; dynamic=false}
new Point {name="R"; pos=(1.7,-3.1); active=false; collision=false; dynamic=false}
new Line {name="highlight"; pos=(L,R); color=#2563eb; thickness=4}
Update{
 float a=d1*10+e1;float b=d2*10+e2;float center=1.2;
 ae=format(e1,0);ad=format(d1,0);be=format(e2,0);bd=format(d2,0);tradeE="";tradeD="";oe="";od="";
 if(a < b){info=format(a,0)+" − "+format(b,0)+": второе число больше первого. В этой модели считаем только неотрицательные остатки.";}
 else {
   float borrow=0;
   if(e1<e2){borrow=1;}
   float ones=e1+10*borrow-e2;float tens=d1-borrow-d2;
   oe=format(ones,0);
   string step="Размен не нужен.";
   if(borrow == 1){
     tradeE=format(e1+10,0);tradeD=format(d1-1,0);
     step="Разменяли десяток: единиц стало "+tradeE+", десятков осталось "+tradeD+".";
   }
   info=step+" В единицах получаем "+oe+".";
   if(stage == 2){
     center=-1.0;
     if(tens>0){od=format(tens,0);}
     info=format(a,0)+" − "+format(b,0)+" = "+format(a-b,0)+". "+step+" Проверка: "+format(a-b,0)+" + "+format(b,0)+" = "+format(a,0)+".";
   }
 }
 L.pos.x=center-0.5;R.pos.x=center+0.5;
}
]
