[
description = "{info}";
field width = 17; field height = 11; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v) { if(v < 0) {return "−"+format(-v,0);} return format(v,0); }
Function dims(h,w) { return ns(h)+"×"+ns(w); }
list M = (1, -2, 0, 3, 0, 0, 0, 0, 0);

float rightCols=2; float v=5; string shape="same";
Function cellA(i,j){return M[3*i+j];}
Function cellB(i,j){ if(j==2){return i+1;} if(i==0 && j==0){return 2;} if(i==0){return 4;} if(j==0){return -1;} return v; }
Function cellC(i,j){return cellA(i,j)+cellB(i,j);}
new UI { type = select; label = "размер B"; variable = shape; options = ("same", "wide"); labels = ("B: 2×2", "B: 2×3"); default = "same" }
new UI { type = slider; label = "значение b₂₂"; variable = v; min = -5; max = 10; step = 1; default = 5 }
draw Text { name = "leftHeading"; pos = (-5.3, 3.5); text = "A"; size = 1.15; color = #2563eb }
draw Text { name = "midHeading"; pos = (0, 3.5); text = "B"; size = 1.15; color = #2563eb }
draw Text { name = "rightHeading"; pos = (5.3, 3.5); text = "A + B"; size = 1.15; color = #2563eb }
draw Text { name = "left00"; pos = (-6.55, 2.1); text = ns(cellA(0,0)); size = 1.25; color = #2563eb; active = 0 < 2 && 0 < 2 }
draw Text { name = "left01"; pos = (-5.3, 2.1); text = ns(cellA(0,1)); size = 1.25; color = #2563eb; active = 0 < 2 && 1 < 2 }
draw Text { name = "left02"; pos = (-4.05, 2.1); text = ns(cellA(0,2)); size = 1.25; color = #2563eb; active = 0 < 2 && 2 < 2 }
draw Text { name = "left10"; pos = (-6.55, 0.75); text = ns(cellA(1,0)); size = 1.25; color = #2563eb; active = 1 < 2 && 0 < 2 }
draw Text { name = "left11"; pos = (-5.3, 0.75); text = ns(cellA(1,1)); size = 1.25; color = #2563eb; active = 1 < 2 && 1 < 2 }
draw Text { name = "left12"; pos = (-4.05, 0.75); text = ns(cellA(1,2)); size = 1.25; color = #2563eb; active = 1 < 2 && 2 < 2 }
draw Text { name = "left20"; pos = (-6.55, -0.6000000000000001); text = ns(cellA(2,0)); size = 1.25; color = #2563eb; active = 2 < 2 && 0 < 2 }
draw Text { name = "left21"; pos = (-5.3, -0.6000000000000001); text = ns(cellA(2,1)); size = 1.25; color = #2563eb; active = 2 < 2 && 1 < 2 }
draw Text { name = "left22"; pos = (-4.05, -0.6000000000000001); text = ns(cellA(2,2)); size = 1.25; color = #2563eb; active = 2 < 2 && 2 < 2 }
draw Text { name = "middle00"; pos = (-1.25, 2.1); text = ns(cellB(0,0)); size = 1.25; color = #2563eb; active = 0 < 2 && 0 < rightCols }
draw Text { name = "middle01"; pos = (0, 2.1); text = ns(cellB(0,1)); size = 1.25; color = #2563eb; active = 0 < 2 && 1 < rightCols }
draw Text { name = "middle02"; pos = (1.25, 2.1); text = ns(cellB(0,2)); size = 1.25; color = #2563eb; active = 0 < 2 && 2 < rightCols }
draw Text { name = "middle10"; pos = (-1.25, 0.75); text = ns(cellB(1,0)); size = 1.25; color = #2563eb; active = 1 < 2 && 0 < rightCols }
draw Text { name = "middle11"; pos = (0, 0.75); text = ns(cellB(1,1)); size = 1.25; color = #2563eb; active = 1 < 2 && 1 < rightCols }
draw Text { name = "middle12"; pos = (1.25, 0.75); text = ns(cellB(1,2)); size = 1.25; color = #2563eb; active = 1 < 2 && 2 < rightCols }
draw Text { name = "middle20"; pos = (-1.25, -0.6000000000000001); text = ns(cellB(2,0)); size = 1.25; color = #2563eb; active = 2 < 2 && 0 < rightCols }
draw Text { name = "middle21"; pos = (0, -0.6000000000000001); text = ns(cellB(2,1)); size = 1.25; color = #2563eb; active = 2 < 2 && 1 < rightCols }
draw Text { name = "middle22"; pos = (1.25, -0.6000000000000001); text = ns(cellB(2,2)); size = 1.25; color = #2563eb; active = 2 < 2 && 2 < rightCols }
draw Text { name = "result00"; pos = (4.05, 2.1); text = ns(cellC(0,0)); size = 1.25; color = #16a34a; active = 0 < 2 && 0 < 2 && rightCols == 2 }
draw Text { name = "result01"; pos = (5.3, 2.1); text = ns(cellC(0,1)); size = 1.25; color = #16a34a; active = 0 < 2 && 1 < 2 && rightCols == 2 }
draw Text { name = "result02"; pos = (6.55, 2.1); text = ns(cellC(0,2)); size = 1.25; color = #16a34a; active = 0 < 2 && 2 < 2 && rightCols == 2 }
draw Text { name = "result10"; pos = (4.05, 0.75); text = ns(cellC(1,0)); size = 1.25; color = #16a34a; active = 1 < 2 && 0 < 2 && rightCols == 2 }
draw Text { name = "result11"; pos = (5.3, 0.75); text = ns(cellC(1,1)); size = 1.25; color = #16a34a; active = 1 < 2 && 1 < 2 && rightCols == 2 }
draw Text { name = "result12"; pos = (6.55, 0.75); text = ns(cellC(1,2)); size = 1.25; color = #16a34a; active = 1 < 2 && 2 < 2 && rightCols == 2 }
draw Text { name = "result20"; pos = (4.05, -0.6000000000000001); text = ns(cellC(2,0)); size = 1.25; color = #16a34a; active = 2 < 2 && 0 < 2 && rightCols == 2 }
draw Text { name = "result21"; pos = (5.3, -0.6000000000000001); text = ns(cellC(2,1)); size = 1.25; color = #16a34a; active = 2 < 2 && 1 < 2 && rightCols == 2 }
draw Text { name = "result22"; pos = (6.55, -0.6000000000000001); text = ns(cellC(2,2)); size = 1.25; color = #16a34a; active = 2 < 2 && 2 < 2 && rightCols == 2 }

Update {
 rightCols=2; if(shape=="wide"){rightCols=3;}
 info="A: 2×2; B: "+dims(2,rightCols)+". ";
 if(rightCols!=2){info=info+"Сумма не определена: размеры различны.";}
 else {info=info+"Сумма: [[3, 2], [2, "+ns(v)+"]]; c₂₂ = 0 + ("+ns(v)+") = "+ns(v)+".";}
}
]