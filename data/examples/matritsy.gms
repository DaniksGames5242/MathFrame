[
description = "{info}";
field width = 17; field height = 11; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v) { if(v < 0) {return "−"+format(-v,0);} return format(v,0); }
Function dims(h,w) { return ns(h)+"×"+ns(w); }
list M = (1, 2, 0, -1, 3, 1, 0, 0, 0);
list N = (2, 1, 0, 0, -1, 0, 4, 2, 0);

float rr=2; float cc=3; float ir=1; float jc=1;
string shape="wide";
Function cell(i,j) { if(shape=="tall") { return N[3*i+j]; } return M[3*i+j]; }
new UI { type = select; label = "форма"; variable = shape; options = ("wide", "tall"); labels = ("2×3", "3×2"); default = "wide" }
new UI { type = slider; label = "номер строки"; variable = ir; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "номер столбца"; variable = jc; min = 1; max = 3; step = 1; default = 1 }
draw Text { name = "heading"; pos = (0, 3.5); text = "Матрица A"; size = 1.15; color = #2563eb }
draw Text { name = "a00"; pos = (-1.25, 2.1); text = ns(cell(0,0)); size = 1.25; color = #2563eb; active = 0 < rr && 0 < cc && !(1 == ir && 1 == jc) }
draw Text { name = "aSel00"; pos = (-1.25, 2.1); text = ns(cell(0,0)); size = 1.25; color = #dc2626; active = 0 < rr && 0 < cc && (1 == ir && 1 == jc) }
draw Text { name = "a01"; pos = (0, 2.1); text = ns(cell(0,1)); size = 1.25; color = #2563eb; active = 0 < rr && 1 < cc && !(1 == ir && 2 == jc) }
draw Text { name = "aSel01"; pos = (0, 2.1); text = ns(cell(0,1)); size = 1.25; color = #dc2626; active = 0 < rr && 1 < cc && (1 == ir && 2 == jc) }
draw Text { name = "a02"; pos = (1.25, 2.1); text = ns(cell(0,2)); size = 1.25; color = #2563eb; active = 0 < rr && 2 < cc && !(1 == ir && 3 == jc) }
draw Text { name = "aSel02"; pos = (1.25, 2.1); text = ns(cell(0,2)); size = 1.25; color = #dc2626; active = 0 < rr && 2 < cc && (1 == ir && 3 == jc) }
draw Text { name = "a10"; pos = (-1.25, 0.75); text = ns(cell(1,0)); size = 1.25; color = #2563eb; active = 1 < rr && 0 < cc && !(2 == ir && 1 == jc) }
draw Text { name = "aSel10"; pos = (-1.25, 0.75); text = ns(cell(1,0)); size = 1.25; color = #dc2626; active = 1 < rr && 0 < cc && (2 == ir && 1 == jc) }
draw Text { name = "a11"; pos = (0, 0.75); text = ns(cell(1,1)); size = 1.25; color = #2563eb; active = 1 < rr && 1 < cc && !(2 == ir && 2 == jc) }
draw Text { name = "aSel11"; pos = (0, 0.75); text = ns(cell(1,1)); size = 1.25; color = #dc2626; active = 1 < rr && 1 < cc && (2 == ir && 2 == jc) }
draw Text { name = "a12"; pos = (1.25, 0.75); text = ns(cell(1,2)); size = 1.25; color = #2563eb; active = 1 < rr && 2 < cc && !(2 == ir && 3 == jc) }
draw Text { name = "aSel12"; pos = (1.25, 0.75); text = ns(cell(1,2)); size = 1.25; color = #dc2626; active = 1 < rr && 2 < cc && (2 == ir && 3 == jc) }
draw Text { name = "a20"; pos = (-1.25, -0.6000000000000001); text = ns(cell(2,0)); size = 1.25; color = #2563eb; active = 2 < rr && 0 < cc && !(3 == ir && 1 == jc) }
draw Text { name = "aSel20"; pos = (-1.25, -0.6000000000000001); text = ns(cell(2,0)); size = 1.25; color = #dc2626; active = 2 < rr && 0 < cc && (3 == ir && 1 == jc) }
draw Text { name = "a21"; pos = (0, -0.6000000000000001); text = ns(cell(2,1)); size = 1.25; color = #2563eb; active = 2 < rr && 1 < cc && !(3 == ir && 2 == jc) }
draw Text { name = "aSel21"; pos = (0, -0.6000000000000001); text = ns(cell(2,1)); size = 1.25; color = #dc2626; active = 2 < rr && 1 < cc && (3 == ir && 2 == jc) }
draw Text { name = "a22"; pos = (1.25, -0.6000000000000001); text = ns(cell(2,2)); size = 1.25; color = #2563eb; active = 2 < rr && 2 < cc && !(3 == ir && 3 == jc) }
draw Text { name = "aSel22"; pos = (1.25, -0.6000000000000001); text = ns(cell(2,2)); size = 1.25; color = #dc2626; active = 2 < rr && 2 < cc && (3 == ir && 3 == jc) }

Update {
 rr=2; cc=3; if(shape=="tall"){rr=3; cc=2;}
 info = "Размер "+dims(rr,cc)+". Адрес ("+ns(ir)+"; "+ns(jc)+"): ";
 if(ir<=rr && jc<=cc){info=info+"значение "+ns(cell(ir-1,jc-1))+".";}
 else {info=info+"элемент не существует: адрес за пределами таблицы.";}
}
]