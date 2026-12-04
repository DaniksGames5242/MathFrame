[
description = "{info}";
field width = 17; field height = 11; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v) { if(v < 0) {return "−"+format(-v,0);} return format(v,0); }
Function dims(h,w) { return ns(h)+"×"+ns(w); }
list W = (1, 2, 3, 4, 5, 6, 0, 0, 0);
list V = (1, 4, 0, 2, 5, 0, 3, 6, 0);

float rr=2; float cc=3; float ir=1; float jc=1;
string shape="wide";
Function cell(i,j){if(shape=="tall"){return V[3*i+j];} return W[3*i+j];}
Function tr(i,j){return cell(j,i);}
new UI { type = select; label = "форма A"; variable = shape; options = ("wide", "tall"); labels = ("A: 2×3", "A: 3×2"); default = "wide" }
new UI { type = slider; label = "номер строки"; variable = ir; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "номер столбца"; variable = jc; min = 1; max = 3; step = 1; default = 1 }
draw Text { name = "leftHeading"; pos = (-3.8, 3.5); text = "A"; size = 1.15; color = #2563eb }
draw Text { name = "rightHeading"; pos = (3.8, 3.5); text = "Aᵀ"; size = 1.15; color = #2563eb }
draw Text { name = "left00"; pos = (-5.05, 2.1); text = ns(cell(0,0)); size = 1.25; color = #2563eb; active = 0 < rr && 0 < cc && !(1 == ir && 1 == jc) }
draw Text { name = "leftSel00"; pos = (-5.05, 2.1); text = ns(cell(0,0)); size = 1.25; color = #dc2626; active = 0 < rr && 0 < cc && (1 == ir && 1 == jc) }
draw Text { name = "left01"; pos = (-3.8, 2.1); text = ns(cell(0,1)); size = 1.25; color = #2563eb; active = 0 < rr && 1 < cc && !(1 == ir && 2 == jc) }
draw Text { name = "leftSel01"; pos = (-3.8, 2.1); text = ns(cell(0,1)); size = 1.25; color = #dc2626; active = 0 < rr && 1 < cc && (1 == ir && 2 == jc) }
draw Text { name = "left02"; pos = (-2.55, 2.1); text = ns(cell(0,2)); size = 1.25; color = #2563eb; active = 0 < rr && 2 < cc && !(1 == ir && 3 == jc) }
draw Text { name = "leftSel02"; pos = (-2.55, 2.1); text = ns(cell(0,2)); size = 1.25; color = #dc2626; active = 0 < rr && 2 < cc && (1 == ir && 3 == jc) }
draw Text { name = "left10"; pos = (-5.05, 0.75); text = ns(cell(1,0)); size = 1.25; color = #2563eb; active = 1 < rr && 0 < cc && !(2 == ir && 1 == jc) }
draw Text { name = "leftSel10"; pos = (-5.05, 0.75); text = ns(cell(1,0)); size = 1.25; color = #dc2626; active = 1 < rr && 0 < cc && (2 == ir && 1 == jc) }
draw Text { name = "left11"; pos = (-3.8, 0.75); text = ns(cell(1,1)); size = 1.25; color = #2563eb; active = 1 < rr && 1 < cc && !(2 == ir && 2 == jc) }
draw Text { name = "leftSel11"; pos = (-3.8, 0.75); text = ns(cell(1,1)); size = 1.25; color = #dc2626; active = 1 < rr && 1 < cc && (2 == ir && 2 == jc) }
draw Text { name = "left12"; pos = (-2.55, 0.75); text = ns(cell(1,2)); size = 1.25; color = #2563eb; active = 1 < rr && 2 < cc && !(2 == ir && 3 == jc) }
draw Text { name = "leftSel12"; pos = (-2.55, 0.75); text = ns(cell(1,2)); size = 1.25; color = #dc2626; active = 1 < rr && 2 < cc && (2 == ir && 3 == jc) }
draw Text { name = "left20"; pos = (-5.05, -0.6000000000000001); text = ns(cell(2,0)); size = 1.25; color = #2563eb; active = 2 < rr && 0 < cc && !(3 == ir && 1 == jc) }
draw Text { name = "leftSel20"; pos = (-5.05, -0.6000000000000001); text = ns(cell(2,0)); size = 1.25; color = #dc2626; active = 2 < rr && 0 < cc && (3 == ir && 1 == jc) }
draw Text { name = "left21"; pos = (-3.8, -0.6000000000000001); text = ns(cell(2,1)); size = 1.25; color = #2563eb; active = 2 < rr && 1 < cc && !(3 == ir && 2 == jc) }
draw Text { name = "leftSel21"; pos = (-3.8, -0.6000000000000001); text = ns(cell(2,1)); size = 1.25; color = #dc2626; active = 2 < rr && 1 < cc && (3 == ir && 2 == jc) }
draw Text { name = "left22"; pos = (-2.55, -0.6000000000000001); text = ns(cell(2,2)); size = 1.25; color = #2563eb; active = 2 < rr && 2 < cc && !(3 == ir && 3 == jc) }
draw Text { name = "leftSel22"; pos = (-2.55, -0.6000000000000001); text = ns(cell(2,2)); size = 1.25; color = #dc2626; active = 2 < rr && 2 < cc && (3 == ir && 3 == jc) }
draw Text { name = "right00"; pos = (2.55, 2.1); text = ns(tr(0,0)); size = 1.25; color = #2563eb; active = 0 < cc && 0 < rr && !(1 == jc && 1 == ir) }
draw Text { name = "rightSel00"; pos = (2.55, 2.1); text = ns(tr(0,0)); size = 1.25; color = #dc2626; active = 0 < cc && 0 < rr && (1 == jc && 1 == ir) }
draw Text { name = "right01"; pos = (3.8, 2.1); text = ns(tr(0,1)); size = 1.25; color = #2563eb; active = 0 < cc && 1 < rr && !(1 == jc && 2 == ir) }
draw Text { name = "rightSel01"; pos = (3.8, 2.1); text = ns(tr(0,1)); size = 1.25; color = #dc2626; active = 0 < cc && 1 < rr && (1 == jc && 2 == ir) }
draw Text { name = "right02"; pos = (5.05, 2.1); text = ns(tr(0,2)); size = 1.25; color = #2563eb; active = 0 < cc && 2 < rr && !(1 == jc && 3 == ir) }
draw Text { name = "rightSel02"; pos = (5.05, 2.1); text = ns(tr(0,2)); size = 1.25; color = #dc2626; active = 0 < cc && 2 < rr && (1 == jc && 3 == ir) }
draw Text { name = "right10"; pos = (2.55, 0.75); text = ns(tr(1,0)); size = 1.25; color = #2563eb; active = 1 < cc && 0 < rr && !(2 == jc && 1 == ir) }
draw Text { name = "rightSel10"; pos = (2.55, 0.75); text = ns(tr(1,0)); size = 1.25; color = #dc2626; active = 1 < cc && 0 < rr && (2 == jc && 1 == ir) }
draw Text { name = "right11"; pos = (3.8, 0.75); text = ns(tr(1,1)); size = 1.25; color = #2563eb; active = 1 < cc && 1 < rr && !(2 == jc && 2 == ir) }
draw Text { name = "rightSel11"; pos = (3.8, 0.75); text = ns(tr(1,1)); size = 1.25; color = #dc2626; active = 1 < cc && 1 < rr && (2 == jc && 2 == ir) }
draw Text { name = "right12"; pos = (5.05, 0.75); text = ns(tr(1,2)); size = 1.25; color = #2563eb; active = 1 < cc && 2 < rr && !(2 == jc && 3 == ir) }
draw Text { name = "rightSel12"; pos = (5.05, 0.75); text = ns(tr(1,2)); size = 1.25; color = #dc2626; active = 1 < cc && 2 < rr && (2 == jc && 3 == ir) }
draw Text { name = "right20"; pos = (2.55, -0.6000000000000001); text = ns(tr(2,0)); size = 1.25; color = #2563eb; active = 2 < cc && 0 < rr && !(3 == jc && 1 == ir) }
draw Text { name = "rightSel20"; pos = (2.55, -0.6000000000000001); text = ns(tr(2,0)); size = 1.25; color = #dc2626; active = 2 < cc && 0 < rr && (3 == jc && 1 == ir) }
draw Text { name = "right21"; pos = (3.8, -0.6000000000000001); text = ns(tr(2,1)); size = 1.25; color = #2563eb; active = 2 < cc && 1 < rr && !(3 == jc && 2 == ir) }
draw Text { name = "rightSel21"; pos = (3.8, -0.6000000000000001); text = ns(tr(2,1)); size = 1.25; color = #dc2626; active = 2 < cc && 1 < rr && (3 == jc && 2 == ir) }
draw Text { name = "right22"; pos = (5.05, -0.6000000000000001); text = ns(tr(2,2)); size = 1.25; color = #2563eb; active = 2 < cc && 2 < rr && !(3 == jc && 3 == ir) }
draw Text { name = "rightSel22"; pos = (5.05, -0.6000000000000001); text = ns(tr(2,2)); size = 1.25; color = #dc2626; active = 2 < cc && 2 < rr && (3 == jc && 3 == ir) }

Update {
 rr=2; cc=3; if(shape=="tall"){rr=3; cc=2;}
 info="Размер "+dims(rr,cc)+" → "+dims(cc,rr)+". ";
 if(ir<=rr && jc<=cc){info=info+"Адрес ("+ns(ir)+"; "+ns(jc)+") → ("+ns(jc)+"; "+ns(ir)+"); значение "+ns(cell(ir-1,jc-1))+".";}
 else {info=info+"Элемент ("+ns(ir)+"; "+ns(jc)+") не существует в A.";}
}
]