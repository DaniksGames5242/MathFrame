[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float de=2;float capY=2;
new UI { type = slider; label = "коэффициент D"; variable = de; min = 2; max = 13; step = 1; default = 2 }
new UI { type = slider; label = "проверяем y не больше"; variable = capY; min = 1; max = 180; step = 1; default = 2 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,-0.2500000000000009); text = row3; size = 1.15; color = #22c55e }
Update {

float dr=floor(sqrt(de));float found=0;float fx=0;float fy=0;
repeat(capY){ float ii=i+1;
 if(ii<=capY){
  float v=1+de*ii*ii;float root=floor(sqrt(v)+0.5);
  if(root*root==v){found=found+1;if(fy==0){fy=ii;fx=root;}}
 }
}
row0="D = "+ns(de,0)+". Проверены y от 1 до "+ns(capY,0)+".";
row1="Число положительных решений в диапазоне: "+ns(found,0)+".";
row2="Положительных решений в этом диапазоне не найдено."; row3="";
if(dr*dr==de){row2="D — квадрат: только x = ±1, y = 0.";}
else{if(found>0){
 row2="Первое решение: ("+ns(fx,0)+"; "+ns(fy,0)+"). Проверка x²−Dy² = "+ns(fx*fx-de*fy*fy,0)+".";
 row3="Следующее: ("+ns(fx*fx+de*fy*fy,0)+"; "+ns(2*fx*fy,0)+").";
}}

info=row0+" "+row1+" "+row2+" "+row3;
}
]