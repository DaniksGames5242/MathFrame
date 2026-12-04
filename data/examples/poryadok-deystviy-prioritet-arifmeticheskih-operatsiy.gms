[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=8;float bb=4;float cc=2;string st="bare";
new UI {type=select; label="вариант"; variable=st; options=("bare","group","prod","pg"); labels=("Три действия без скобок","Три действия со скобками","Умножение без скобок","Умножение со скобками"); default="bare"}
new UI { type = slider; label = "первое изменяемое число"; variable = aa; min = 1; max = 10; step = 1; default = 8 }
new UI { type = slider; label = "второе изменяемое число"; variable = bb; min = 1; max = 10; step = 1; default = 4 }
new UI { type = slider; label = "последнее вычитаемое"; variable = cc; min = 1; max = 10; step = 1; default = 2 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,3.8899999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,2.78); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,1.67); text = row3; size = 1.15; color = #22c55e }
Update {

float out=36-aa+bb-cc;
row0="36 − "+ns(aa,0)+" + "+ns(bb,0)+" − "+ns(cc,0)+".";
row1="1. 36 − "+ns(aa,0)+" = "+ns(36-aa,0)+".";
row2="2. "+ns(36-aa,0)+" + "+ns(bb,0)+" = "+ns(36-aa+bb,0)+".";
row3="3. "+ns(36-aa+bb,0)+" − "+ns(cc,0)+" = "+ns(out,0)+".";
if(st=="group"){
 float temp=aa+bb;float mid=36-temp;
 row0="36 − ("+ns(aa,0)+" + "+ns(bb,0)+") − "+ns(cc,0)+".";
 row1="1. Скобки: "+ns(aa,0)+" + "+ns(bb,0)+" = "+ns(temp,0)+".";
 row2="2. 36 − "+ns(temp,0)+" = "+ns(mid,0)+".";
 row3="3. "+ns(mid,0)+" − "+ns(cc,0)+" = "+ns(mid-cc,0)+".";
}
if(st=="prod" || st=="pg"){
 if(st=="prod"){
  row0=ns(aa,0)+" + "+ns(bb,0)+" × 4.";
  row1="1. Умножение: "+ns(bb,0)+" × 4 = "+ns(4*bb,0)+".";
  row2="2. "+ns(aa,0)+" + "+ns(4*bb,0)+" = "+ns(aa+4*bb,0)+".";
 }else{
  row0="("+ns(aa,0)+" + "+ns(bb,0)+") × 4.";
  row1="1. Скобки: "+ns(aa,0)+" + "+ns(bb,0)+" = "+ns(aa+bb,0)+".";
  row2="2. "+ns(aa+bb,0)+" × 4 = "+ns(4*(aa+bb),0)+".";
 }
 row3="";
}

info=row0+" "+row1+" "+row2+" "+row3;
}
]