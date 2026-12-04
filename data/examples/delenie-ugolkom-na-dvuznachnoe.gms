[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float high=0;float lowPart=697;float bb=21;float stage=6;
new UI { type = slider; label = "сколько тысяч в делимом"; variable = high; min = 0; max = 999; step = 1; default = 0 }
new UI { type = slider; label = "остальная часть делимого"; variable = lowPart; min = 0; max = 999; step = 1; default = 697 }
new UI { type = slider; label = "двузначный делитель"; variable = bb; min = 10; max = 99; step = 1; default = 21 }
new UI { type = slider; label = "рассмотреть цифру по порядку"; variable = stage; min = 1; max = 6; step = 1; default = 6 }

string viewA="";string viewB="";string viewQ="";string viewCurrent="";string viewSub="";string viewRem="";
draw Text {name="Dividend";pos=(-3.5,0.2);text=viewA;size=1.08;color=#cbd5e1}
draw Text {name="Divisor";pos=(3.2,0.2);text=viewB;size=1.08;color=#cbd5e1}
draw Text {name="Quotient";pos=(3.2,-1.05);text=viewQ;size=1.08;color=#22c55e}
draw Text {name="Current";pos=(-3.5,-1.05);text=viewCurrent;size=1.00;color=#cbd5e1}
draw Text {name="Product";pos=(-3.5,-2.05);text=viewSub;size=1.00;color=#f97316}
draw Text {name="Remainder";pos=(-3.5,-3.15);text=viewRem;size=1.00;color=#cbd5e1}
new Point {name="P0";pos=(0,0.9);active=false;dynamic=false;collision=false}
new Point {name="P1";pos=(0,-0.5);active=false;dynamic=false;collision=false}
new Point {name="P2";pos=(5,-0.5);active=false;dynamic=false;collision=false}
new Point {name="P3";pos=(-5.2,-2.55);active=false;dynamic=false;collision=false}
new Point {name="P4";pos=(-1.8,-2.55);active=false;dynamic=false;collision=false}
new Line {name="AngleVertical";pos=(P0,P1);color=#64748b;thickness=3}
new Line {name="AngleBar";pos=(P1,P2);color=#64748b;thickness=3}
new Line {name="SubtractBar";pos=(P3,P4);color=#64748b;thickness=3}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,3.8899999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,2.78); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,1.67); text = row3; size = 1.15; color = #22c55e }
Update {

float aa=1000*high+lowPart;
float unit=1;float len=1;
repeat(5){if(aa>=unit*10){unit=unit*10;len=len+1;}}
float rr=0;float pref=0;float kth=min(stage,len);string details="";string rule="";string partial="";
repeat(len){
 float j=i+1;float digit=floor(aa/unit)-10*floor(aa/(10*unit));unit=unit/10;
 float current=10*rr+digit;float curq=floor(current/bb);float sub=curq*bb;rr=current-sub;
 if(j==kth){
  viewCurrent=ns(current,0);viewSub="−"+ns(sub,0);viewRem=ns(rr,0);
  details="Снесли "+ns(digit,0)+": "+ns(current,0)+" − "+ns(sub,0)+" = "+ns(rr,0)+".";
  rule="Цифра частного: "+ns(curq,0)+".";
  if(pref==0 && curq==0 && j<len){rule="Ведущий ноль не записываем.";}
  if(pref>0 && curq==0){rule="Пишем 0 в этом разряде частного.";}
  partial=ns(10*pref+curq,0);
 }
 pref=10*pref+curq;
}
viewA=ns(aa,0);viewB=ns(bb,0);viewQ=ns(pref,0);
row0="Шаг "+ns(kth,0)+" из "+ns(len,0)+". "+details;
row1=rule+" Сейчас частное: "+partial+".";
row2=ns(aa,0)+" : "+ns(bb,0)+". Частное "+ns(pref,0)+", остаток "+ns(rr,0)+".";
row3="Проверка: "+ns(bb,0)+" × "+ns(pref,0)+" + "+ns(rr,0)+" = "+ns(aa,0)+".";

info=row0+" "+row1+" "+row2+" "+row3;
}
]