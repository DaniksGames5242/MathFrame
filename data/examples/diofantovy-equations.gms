[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float nn=10;
new UI { type = slider; label = "правая часть N"; variable = nn; min = 0; max = 25; step = 1; default = 10 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float residue=nn-4*floor(nn/4);
string pairs="";float representatives=0;float total=0;
repeat(6){
 float ii=i;
 repeat(6-ii){
  float jj=ii+i;
  if(ii*ii+jj*jj==nn){
   pairs=pairs+"("+ns(ii,0)+"; "+ns(jj,0)+") ";representatives=representatives+1;
   if(ii==0){if(jj==0){total=total+1;}else{total=total+4;}}
   else{if(ii==jj){total=total+4;}else{total=total+8;}}
  }
 }
}
row0="N = "+ns(nn,0)+". Остаток по модулю 4: "+ns(residue,0)+".";
row1="Пары 0 ≤ x ≤ y: "+pairs+".";
if(representatives==0){row1="Неотрицательных пар нет.";}
row2="Всего целочисленных решений: "+ns(total,0)+".";
if(residue==3){row2=row2+" Запрещённый остаток.";}

info=row0+" "+row1+" "+row2;
}
]