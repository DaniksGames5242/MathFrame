[
description = "{info}"
field width = 18; field height = 11; camera type = fixed;
float a=697; float b=21; float stage=2; string info=""; string dividend=""; string divisor=""; string quotient=""; string leftSub=""; string leftNext=""; string leftSub2=""; string leftRest="";
new UI {type=slider; label="Трёхзначное делимое"; variable=a; min=600; max=799; step=1; default=697}
new UI {type=slider; label="Двузначный делитель"; variable=b; min=15; max=29; step=1; default=21}
new UI {type=button; label="1. Первая цифра частного"; action="stage=1"}
new UI {type=button; label="2. Снести последнюю цифру"; action="stage=2"}
draw Text {name="dividend"; pos=(-4,3.7); text=dividend; size=0.89}
draw Text {name="divisor"; pos=(3.5,3.7); text=divisor; size=0.89}
draw Text {name="q"; pos=(3.5,2.1); text=quotient; size=0.85}
draw Text {name="sub1"; pos=(-4,2.15); text=leftSub; size=0.78}
draw Text {name="next"; pos=(-4,0.2); text=leftNext; size=0.78; color=#ea580c}
draw Text {name="sub2"; pos=(-4,-1.55); text=leftSub2; size=0.78}
draw Text {name="remainder"; pos=(-4,-3.3); text=leftRest; size=0.78}
new Point {name="A"; pos=(1,4.6); active=false; dynamic=false; collision=false}
new Point {name="B"; pos=(1,2.75); active=false; dynamic=false; collision=false}
new Point {name="C"; pos=(6.3,2.75); active=false; dynamic=false; collision=false}
new Line {name="vertical"; pos=(A,B); color=#334155; thickness=3}
new Line {name="bar"; pos=(B,C); color=#334155; thickness=3}
Update{
 float first=floor(a/10); float last=a-10*first; float q1=floor(first/b); float r1=first-q1*b;
 float brought=10*r1+last; float q2=floor(brought/b); float r2=brought-q2*b; float finalQ=10*q1+q2;
 dividend=format(a,0);divisor=format(b,0);quotient=format(q1,0)+"…";
 leftSub="−"+format(q1*b,0)+" (из "+format(first,0)+")";
 leftNext="Остаток: "+format(r1,0)+" дес.";leftSub2="";leftRest="";
 info="Первая часть "+format(first,0)+". Берём "+format(q1,0)+" × "+format(b,0)+" = "+format(q1*b,0)+". Остаётся "+format(r1,0)+" дес.";
 if(stage == 2) {
   quotient=format(finalQ,0);leftNext="Снесли: "+format(brought,0);
   leftSub2="−"+format(q2*b,0);leftRest="Остаток: "+format(r2,0);
   info="Сносим "+format(last,0)+": получаем "+format(brought,0)+". Цифра единиц частного: "+format(q2,0)+". Частное "+quotient+", остаток "+format(r2,0)+". Проверка: "+format(b,0)+" × "+quotient+" + "+format(r2,0)+" = "+dividend+".";
 }
}
]
