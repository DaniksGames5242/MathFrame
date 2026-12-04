[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float a = 1; float b = -1; float c = -2; float D = 0; string info = "";
func f(x) = a * x * x + b * x + c;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = abs(a) > 0.0001 && D >= -0.000001 }
new Point { name = "R2"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = abs(a) > 0.0001 && D > 0.000001 }
new UI { type = slider; label = "a"; variable = a; min = -3; max = 3; step = 0.1; default = 1 }
new UI { type = slider; label = "b"; variable = b; min = -6; max = 6; step = 0.1; default = -1 }
new UI { type = slider; label = "c"; variable = c; min = -6; max = 6; step = 0.1; default = -2 }
float inequalityKind = 1;
new UI { type = select; label = "Знак"; variable = inequalityKind; options = (0,1,2,3); labels = ("> 0", "≥ 0", "< 0", "≤ 0"); default = "ge" }
Function num(x,d) { if(x<0) { return "−"+format(-x,d); } return format(x,d); }
Update {
  D=b*b-4*a*c;
  string result = "";
  float wantPositive = 0; float includeEnds = 0;
  if (inequalityKind == 0 || inequalityKind == 1) { wantPositive = 1; }
  if (inequalityKind == 1 || inequalityKind == 3) { includeEnds = 1; }
  float outside = 0;
  if ((a > 0 && wantPositive > 0) || (a < 0 && wantPositive == 0)) { outside = 1; }
  if (abs(a)<0.0001) { info="При a = 0 неравенство уже не квадратное."; }
  else {
    if (D < -0.000001) {
      if (outside > 0) { result="все действительные числа"; } else { result="решений нет"; }
    } else if (abs(D) <= 0.000001) {
      float r=-b/(2*a); R1.pos.x=r;
      if (outside > 0) {
        if (includeEnds > 0) { result="все действительные числа"; }
        else { result="все действительные числа, кроме "+num(r,2); }
      } else {
        if (includeEnds > 0) { result="только x = "+num(r,2); }
        else { result="решений нет"; }
      }
    } else {
      float u=(-b-sqrt(D))/(2*a); float v=(-b+sqrt(D))/(2*a);
      float l=min(u,v); float r=max(u,v); R1.pos.x=l; R2.pos.x=r;
      string x1=num(l,2); string x2=num(r,2);
      if (outside > 0) {
        if (includeEnds > 0) { result="(−∞; "+x1+"] ∪ ["+x2+"; +∞)"; }
        else { result="(−∞; "+x1+") ∪ ("+x2+"; +∞)"; }
      } else {
        if (includeEnds > 0) { result="["+x1+"; "+x2+"]"; }
        else { result="("+x1+"; "+x2+")"; }
      }
    }
    info="Решение: "+result+". Границы, если есть, показаны до сотых. Неравенство строгое, если знак не содержит равенства.";
  }
}
]
