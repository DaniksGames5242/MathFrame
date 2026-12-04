[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float n = 3; float a = 1; float b = 1;
string info = "";
func f(x) = 0;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (8, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "показатель n"; variable = n; min = 1; max = 6; step = 1; default = 3 }
new UI { type = slider; label = "первое слагаемое a"; variable = a; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "второе слагаемое b"; variable = b; min = -3; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float coef = 1; float sum = 0; string row = ""; string terms = "";
repeat (n+1) {
  float ap = 1; float bp = 1;
  if (n-i > 0) { ap = pow(a,n-i); }
  if (i > 0) { bp = pow(b,i); }
  float v = coef*ap*bp;
  if (i > 0) { row = row + ", "; terms = terms + "; "; }
  row = row + num(coef,0); terms = terms + num(v,0); sum = sum + v;
  coef = coef*(n-i)/(i+1);
}
P.pos.x = sign(sum) * min(7,log(1+abs(sum)));
info = "Коэффициенты строки n = " + num(n,0) + ": " + row + ". Слагаемые после подстановки: " + terms + ". Сумма = " + num(sum,0) + ", (a+b)ⁿ = " + num(pow(a+b,n),0) + ".";

}
]
