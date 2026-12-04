[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float t=1; float b=1;
new UI { type = slider; label = "коэффициент t в последнем уравнении"; variable = t; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "правая часть b после исключения"; variable = b; min = -2; max = 2; step = 1; default = 1 }
string row1=""; string row2=""; string row3=""; string conclusion="";

float stepNo=0;
new UI { type = slider; label = "шаг: исходные строки → исключение x → исключение y"; variable = stepNo; min = 0; max = 2; step = 1; default = 0 }

draw Text { name = "rowA"; pos = (0,3); text = row1; size = 1.15; color = #3b82f6 }
draw Text { name = "rowB"; pos = (0,1.3); text = row2; size = 1.15; color = #3b82f6 }
draw Text { name = "rowC"; pos = (0,-0.5); text = row3; size = 1.15; color = #f97316 }
draw Text { name = "conclusionT"; pos = (0,-3); text = conclusion; size = 1.15; color = #22c55e }

Update {
 if(stepNo==0){ row1="x + y + z = 3"; row2="2x + 3y + 3z = 7"; row3="x + 2y + ("+ns(2+t,0)+")z = "+ns(4+b,0); conclusion="Исходная система."; }
 if(stepNo==1){ row1="x + y + z = 3"; row2="y + z = 1"; row3="y + ("+ns(1+t,0)+")z = "+ns(1+b,0); conclusion="Исключён x."; }
 if(stepNo==2){
  row1="x + y + z = 3"; row2="y + z = 1"; row3=ns(t,0)+"z = "+ns(b,0);
  if(t==0 && b==0){conclusion="Свободно z; x = 2, y = 1 − z.";}
  if(t==0 && b!=0){conclusion="Противоречие: решений нет.";}
  if(t!=0){float z=b/t;conclusion="x = 2, y = "+ns(1-z,2)+", z = "+ns(z,2)+".";}
 }
 info="Строки: "+row1+"; "+row2+"; "+row3+". "+conclusion;
}
]