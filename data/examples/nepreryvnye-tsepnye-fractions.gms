[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=43;float bb=19;
new UI { type = slider; label = "числитель"; variable = aa; min = 1; max = 50; step = 1; default = 43 }
new UI { type = slider; label = "положительный знаменатель"; variable = bb; min = 1; max = 50; step = 1; default = 19 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,-0.2500000000000009); text = row3; size = 1.15; color = #22c55e }
Update {

float ua=aa;float ub=bb;float p1=1;float p2=0;float q1=0;float q2=1;
string cf="";string ap="";float nSteps=0;string reduced="";
repeat(12){
 if(ub>0){
  float k=floor(ua/ub);float rem=ua-k*ub;
  if(nSteps==1){cf=cf+"; ";}else{if(nSteps>1){cf=cf+", ";}}
  if(nSteps>0){ap=ap+", ";}
  cf=cf+ns(k,0);
  float pp=k*p1+p2;float qq=k*q1+q2;
  string term=ns(pp,0)+"/"+ns(qq,0);
  ap=ap+term;reduced=term;
  p2=p1;p1=pp;q2=q1;q1=qq;ua=ub;ub=rem;nSteps=nSteps+1;
 }
}
row0="Исходная дробь: "+ns(aa,0)+"/"+ns(bb,0)+".";
row1="Цепная дробь: ["+cf+"].";
row2="Подходящие дроби: "+ap+".";
row3="Последняя точная дробь: "+reduced+".";

info=row0+" "+row1+" "+row2+" "+row3;
}
]