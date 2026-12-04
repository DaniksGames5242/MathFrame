[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed;
float c = 1; float cp = 1; string mode = "square"; string info = "";
float showSquare = 1; float showLog = 0;
func F(x) = x * x + c;
func L(x) = log(abs(x)) + c;
func R(x) = log(abs(x)) + cp;
draw Function { name = "gF"; f = "F"; xmin = -6; xmax = 6; grid = true; color = #3b82f6; thickness = 3; active = showSquare }
draw Function { name = "gL"; f = "L"; xmin = -6; xmax = -0.02; color = #3b82f6; thickness = 3; active = showLog }
draw Function { name = "gR"; f = "R"; xmin = 0.02; xmax = 6; color = #f59e0b; thickness = 3; active = showLog }
new UI { type = select; label = "подынтегральная функция"; variable = mode; options = ("square", "log"); labels = ("2x: один интервал", "1/x: два интервала"); default = "square" }
new UI { type = slider; label = "C для 2x или C₋ для 1/x"; variable = c; min = -4; max = 4; step = 0.5; default = 1 }
new UI { type = slider; label = "C₊ для 1/x"; variable = cp; min = -4; max = 4; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Update {
  showSquare = 0; showLog = 0;
  if (mode == "square") {
    showSquare = 1;
    info = "**∫2x dx = x² + C** на всей числовой прямой. При C = " + num(c, 1) + " график сдвигается, производная остаётся 2x.";
  } else {
    showLog = 1;
    info = "**∫dx/x = ln|x| + C.** При x < 0 берём C₋ = " + num(c, 1) + ", при x > 0 берём C₊ = " + num(cp, 1) + ". Эти постоянные независимы: участок x = 0 не входит в область определения.";
  }
}
]
