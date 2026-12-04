[
description = "{info}"
field width = 18; field height = 11;
camera type = fixed;
float a=604;float b=278;float mode=1;float step=1;string info="";string formula="";string sign="";string which="";
string aD0="";string bD0="";string cD0="";string carryD0="";
string aD1="";string bD1="";string cD1="";string carryD1="";
string aD2="";string bD2="";string cD2="";string carryD2="";
string aD3="";string bD3="";string cD3="";string carryD3="";
string aD4="";string bD4="";string cD4="";string carryD4="";
string aD5="";string bD5="";string cD5="";string carryD5="";
new UI {type=slider; label="Первое число"; variable=a; min=0; max=499999; step=1; default=604}
new UI {type=slider; label="Второе число"; variable=b; min=0; max=499999; step=1; default=278}
new UI {type=slider; label="Сколько разрядов обработали"; variable=step; min=1; max=6; step=1; default=1}
new UI {type=button; label="Сложить"; action="mode=0"}
new UI {type=button; label="Вычесть"; action="mode=1"}
new UI {type=button; label="Переносы: 999 + 1"; action="a=999; b=1; mode=0"}
new UI {type=button; label="Через нули: 1000 − 1"; action="a=1000; b=1; mode=1"}

draw Text {name="top0"; pos=(6.25,2.3); text=aD0; size=1}
draw Text {name="bottom0"; pos=(6.25,0.52); text=bD0; size=1}
draw Text {name="answer0"; pos=(6.25,-2.0); text=cD0; size=1}
draw Text {name="carry0"; pos=(6.25,3.85); text=carryD0; size=0.83; color=#ea580c}

draw Text {name="top1"; pos=(3.97,2.3); text=aD1; size=1}
draw Text {name="bottom1"; pos=(3.97,0.52); text=bD1; size=1}
draw Text {name="answer1"; pos=(3.97,-2.0); text=cD1; size=1}
draw Text {name="carry1"; pos=(3.97,3.85); text=carryD1; size=0.83; color=#ea580c}

draw Text {name="top2"; pos=(1.6900000000000004,2.3); text=aD2; size=1}
draw Text {name="bottom2"; pos=(1.6900000000000004,0.52); text=bD2; size=1}
draw Text {name="answer2"; pos=(1.6900000000000004,-2.0); text=cD2; size=1}
draw Text {name="carry2"; pos=(1.6900000000000004,3.85); text=carryD2; size=0.83; color=#ea580c}

draw Text {name="top3"; pos=(-0.5899999999999999,2.3); text=aD3; size=1}
draw Text {name="bottom3"; pos=(-0.5899999999999999,0.52); text=bD3; size=1}
draw Text {name="answer3"; pos=(-0.5899999999999999,-2.0); text=cD3; size=1}
draw Text {name="carry3"; pos=(-0.5899999999999999,3.85); text=carryD3; size=0.83; color=#ea580c}

draw Text {name="top4"; pos=(-2.869999999999999,2.3); text=aD4; size=1}
draw Text {name="bottom4"; pos=(-2.869999999999999,0.52); text=bD4; size=1}
draw Text {name="answer4"; pos=(-2.869999999999999,-2.0); text=cD4; size=1}
draw Text {name="carry4"; pos=(-2.869999999999999,3.85); text=carryD4; size=0.83; color=#ea580c}

draw Text {name="top5"; pos=(-5.149999999999999,2.3); text=aD5; size=1}
draw Text {name="bottom5"; pos=(-5.149999999999999,0.52); text=bD5; size=1}
draw Text {name="answer5"; pos=(-5.149999999999999,-2.0); text=cD5; size=1}
draw Text {name="carry5"; pos=(-5.149999999999999,3.85); text=carryD5; size=0.83; color=#ea580c}
draw Text {name="operation"; pos=(-7.4,0.52); text=sign; size=1.12}
draw Text {name="calc"; pos=(0,-4.55); text=formula; size=0.75}
new Point {name="A"; pos=(-7.7,-0.65); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(7.1,-0.65); active=false; collision=false; dynamic=false}
new Line {name="rule"; pos=(A,B); color=#334155; thickness=3}
new Point {name="L"; pos=(5.65,-3.15); active=false; collision=false; dynamic=false}
new Point {name="R"; pos=(6.85,-3.15); active=false; collision=false; dynamic=false}
new Line {name="mark"; pos=(L,R); color=#2563eb; thickness=5}
Update{
 float total=a+b;sign="+";
 if(mode == 1){total=a-b;sign="−";}
 float p=pow(10,step-1);
 float da=floor(a/p)%10;float db=floor(b/p)%10;
 float inCarry=0;float outCarry=0;float raw=0;float outDigit=0;
 which="";
  if(step == 1){which="единицы";}
 if(step == 2){which="десятки";}
 if(step == 3){which="сотни";}
 if(step == 4){which="тысячи";}
 if(step == 5){which="десятки тысяч";}
 if(step == 6){which="сотни тысяч";}
  aD0=""; bD0=""; cD0=""; carryD0="";
 if(a >= 1 || 0 == 0){aD0=format(floor(a/1)%10,0);}
 if(b >= 1 || 0 == 0){bD0=format(floor(b/1)%10,0);}
 if(total >= 0 && step > 0 && (total>=1 || 0==0)){cD0=format(floor(total/1)%10,0);}
 if(step > 0 && 0>0 && total>=0){
    if(mode == 0 && (a%1)+(b%1)>=1){carryD0="+1";}
    if(mode == 1 && (a%1)<(b%1)){carryD0="−1";}
 }
 aD1=""; bD1=""; cD1=""; carryD1="";
 if(a >= 10 || 1 == 0){aD1=format(floor(a/10)%10,0);}
 if(b >= 10 || 1 == 0){bD1=format(floor(b/10)%10,0);}
 if(total >= 0 && step > 1 && (total>=10 || 1==0)){cD1=format(floor(total/10)%10,0);}
 if(step > 1 && 1>0 && total>=0){
    if(mode == 0 && (a%10)+(b%10)>=10){carryD1="+1";}
    if(mode == 1 && (a%10)<(b%10)){carryD1="−1";}
 }
 aD2=""; bD2=""; cD2=""; carryD2="";
 if(a >= 100 || 2 == 0){aD2=format(floor(a/100)%10,0);}
 if(b >= 100 || 2 == 0){bD2=format(floor(b/100)%10,0);}
 if(total >= 0 && step > 2 && (total>=100 || 2==0)){cD2=format(floor(total/100)%10,0);}
 if(step > 2 && 2>0 && total>=0){
    if(mode == 0 && (a%100)+(b%100)>=100){carryD2="+1";}
    if(mode == 1 && (a%100)<(b%100)){carryD2="−1";}
 }
 aD3=""; bD3=""; cD3=""; carryD3="";
 if(a >= 1000 || 3 == 0){aD3=format(floor(a/1000)%10,0);}
 if(b >= 1000 || 3 == 0){bD3=format(floor(b/1000)%10,0);}
 if(total >= 0 && step > 3 && (total>=1000 || 3==0)){cD3=format(floor(total/1000)%10,0);}
 if(step > 3 && 3>0 && total>=0){
    if(mode == 0 && (a%1000)+(b%1000)>=1000){carryD3="+1";}
    if(mode == 1 && (a%1000)<(b%1000)){carryD3="−1";}
 }
 aD4=""; bD4=""; cD4=""; carryD4="";
 if(a >= 10000 || 4 == 0){aD4=format(floor(a/10000)%10,0);}
 if(b >= 10000 || 4 == 0){bD4=format(floor(b/10000)%10,0);}
 if(total >= 0 && step > 4 && (total>=10000 || 4==0)){cD4=format(floor(total/10000)%10,0);}
 if(step > 4 && 4>0 && total>=0){
    if(mode == 0 && (a%10000)+(b%10000)>=10000){carryD4="+1";}
    if(mode == 1 && (a%10000)<(b%10000)){carryD4="−1";}
 }
 aD5=""; bD5=""; cD5=""; carryD5="";
 if(a >= 100000 || 5 == 0){aD5=format(floor(a/100000)%10,0);}
 if(b >= 100000 || 5 == 0){bD5=format(floor(b/100000)%10,0);}
 if(total >= 0 && step > 5 && (total>=100000 || 5==0)){cD5=format(floor(total/100000)%10,0);}
 if(step > 5 && 5>0 && total>=0){
    if(mode == 0 && (a%100000)+(b%100000)>=100000){carryD5="+1";}
    if(mode == 1 && (a%100000)<(b%100000)){carryD5="−1";}
 }
 float cx=6.25-2.28*(step-1);L.pos.x=cx-0.60;R.pos.x=cx+0.60;
 if(mode == 0){
    if((a%p)+(b%p)>=p){inCarry=1;}
    raw=da+db+inCarry;outCarry=floor(raw/10);outDigit=raw%10;
    formula=format(da,0)+" + "+format(db,0)+" + "+format(inCarry,0)+" = "+format(raw,0);
    info="Разряд: "+which+". "+formula+". Пишем "+format(outDigit,0)+", перенос дальше: "+format(outCarry,0)+".";
 }else{
    if(a%p<b%p){inCarry=1;}
    if(da-inCarry<db){outCarry=1;}
    raw=da-inCarry+outCarry*10;outDigit=raw-db;
    formula=format(da,0)+" − "+format(inCarry,0)+" + "+format(outCarry*10,0)+" − "+format(db,0)+" = "+format(outDigit,0);
    info="Разряд: "+which+". "+formula+". Размен сверху: "+format(outCarry,0)+". Пишем "+format(outDigit,0)+".";
 }
 if(total<0){formula="Второе число больше первого.";info="Второе число больше первого. Здесь рассматриваем только неотрицательную разность.";}
 else if(p*10>total){info=info+" В результате: "+format(total,0)+".";}
}
]
