[
description = "{info}"
field width = 17; field height = 10;
camera type = fixed;
float a=12; float b=5; float mode=0; string info=""; string problem=""; string step="";
new UI {type=slider; label="Первая часть"; variable=a; min=5; max=22; step=1; default=12}
new UI {type=slider; label="Вторая часть"; variable=b; min=1; max=8; step=1; default=5}
new UI {type=button; label="Неизвестно слагаемое"; action="mode=0"}
new UI {type=button; label="Неизвестно, сколько было"; action="mode=1"}
new UI {type=button; label="Неизвестно, сколько убрали"; action="mode=2"}
draw Text {name="equation"; pos=(0,3.8); text=problem; size=1}
draw Text {name="solution"; pos=(0,-2.9); text=step; size=0.88}
new Point {name="L"; pos=(-6,1.3); active=false; collision=false; dynamic=false}
new Point {name="M"; pos=(0,1.3); active=false; collision=false; dynamic=false}
new Point {name="R"; pos=(2.5,1.3); active=false; collision=false; dynamic=false}
new Point {name="topL"; pos=(-6,0.15); active=false; collision=false; dynamic=false}
new Point {name="topR"; pos=(2.5,0.15); active=false; collision=false; dynamic=false}
new Line {name="partA"; pos=(L,M); color=#2563eb; thickness=8}
new Line {name="partB"; pos=(M,R); color=#ea580c; thickness=8}
new Line {name="whole"; pos=(topL,topR); color=#334155; thickness=4}
Update {
 float sum=a+b;
 M.pos.x=-6+0.38*a;R.pos.x=-6+0.38*sum;topR.pos.x=-6+0.38*sum;
 string aa=format(a,0);string bb=format(b,0);string ss=format(sum,0);string check="";
 partA.active=mode != 0;partB.active=mode != 2;whole.active=mode != 1;
 problem="□ + "+bb+" = "+ss;
 step="Из целого вычитаем часть: "+ss+" − "+bb+" = "+aa;
 check=aa+" + "+bb+" = "+ss;
 if(mode == 1){problem="□ − "+bb+" = "+aa;step="Складываем части: "+aa+" + "+bb+" = "+ss;check=ss+" − "+bb+" = "+aa;}
 if(mode == 2){problem=ss+" − □ = "+aa;step="Из прежнего вычитаем остаток: "+ss+" − "+aa+" = "+bb;check=ss+" − "+bb+" = "+aa;}
 info=problem+". "+step+". Проверка: "+check+".";
}
]
