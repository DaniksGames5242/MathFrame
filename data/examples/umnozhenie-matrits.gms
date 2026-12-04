[
description = "{info}";
field width = 17; field height = 11; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v) { if(v < 0) {return "−"+format(-v,0);} return format(v,0); }
Function dims(h,w) { return ns(h)+"×"+ns(w); }
list RA = (1, 2, 0, -1, 3, 1, 0, 0, 0);
list RB = (2, 1, 0, 0, -1, 0, 4, 2, 0);
list SA = (1, 1, 0, 0, 1, 0, 0, 0, 0);
list SB = (1, 0, 0, 1, 1, 0, 0, 0, 0);

float ah=2; float aw=3; float bh=3; float bw=2;
float lr=2; float lc=3; float rr=3; float rc=2;
float ok=1;
string model="rect"; string order="ab";
Function cellA(i,j){if(model=="square"){return SA[3*i+j];} return RA[3*i+j];}
Function cellB(i,j){if(model=="square" || model=="bad"){return SB[3*i+j];} return RB[3*i+j];}
Function cellL(i,j){if(order=="ba"){return cellB(i,j);} return cellA(i,j);}
Function cellR(i,j){if(order=="ba"){return cellA(i,j);} return cellB(i,j);}
Function out(row,col){float ans=0; repeat(lc){ans=ans+cellL(row,i)*cellR(i,col);} return ans;}
Function chain(row,col){string text=""; repeat(lc){if(i>0){text=text+" + ";} text=text+ns(cellL(row,i))+"·("+ns(cellR(i,col))+")";}return text;}
Function rowText(row){string text="[";repeat(rc){if(i>0){text=text+", ";}text=text+ns(out(row,i));}return text+"]";}
new UI { type = select; label = "матрицы"; variable = model; options = ("rect", "square", "bad"); labels = ("Прямоугольные", "Квадратные", "Разные внутренние размеры"); default = "rect" }
new UI { type = select; label = "порядок"; variable = order; options = ("ab", "ba"); labels = ("A × B", "B × A"); default = "ab" }
draw Text { name = "leftHeading"; pos = (-5.5, 3.5); text = "Первая"; size = 1.15; color = #2563eb }
draw Text { name = "midHeading"; pos = (0, 3.5); text = "Вторая"; size = 1.15; color = #2563eb }
draw Text { name = "rightHeading"; pos = (5.5, 3.5); text = "Произведение"; size = 1.15; color = #2563eb }
draw Text { name = "left00"; pos = (-6.75, 2.1); text = ns(cellL(0,0)); size = 1.25; color = #2563eb; active = 0 < lr && 0 < lc }
draw Text { name = "left01"; pos = (-5.5, 2.1); text = ns(cellL(0,1)); size = 1.25; color = #2563eb; active = 0 < lr && 1 < lc }
draw Text { name = "left02"; pos = (-4.25, 2.1); text = ns(cellL(0,2)); size = 1.25; color = #2563eb; active = 0 < lr && 2 < lc }
draw Text { name = "left10"; pos = (-6.75, 0.75); text = ns(cellL(1,0)); size = 1.25; color = #2563eb; active = 1 < lr && 0 < lc }
draw Text { name = "left11"; pos = (-5.5, 0.75); text = ns(cellL(1,1)); size = 1.25; color = #2563eb; active = 1 < lr && 1 < lc }
draw Text { name = "left12"; pos = (-4.25, 0.75); text = ns(cellL(1,2)); size = 1.25; color = #2563eb; active = 1 < lr && 2 < lc }
draw Text { name = "left20"; pos = (-6.75, -0.6000000000000001); text = ns(cellL(2,0)); size = 1.25; color = #2563eb; active = 2 < lr && 0 < lc }
draw Text { name = "left21"; pos = (-5.5, -0.6000000000000001); text = ns(cellL(2,1)); size = 1.25; color = #2563eb; active = 2 < lr && 1 < lc }
draw Text { name = "left22"; pos = (-4.25, -0.6000000000000001); text = ns(cellL(2,2)); size = 1.25; color = #2563eb; active = 2 < lr && 2 < lc }
draw Text { name = "middle00"; pos = (-1.25, 2.1); text = ns(cellR(0,0)); size = 1.25; color = #2563eb; active = 0 < rr && 0 < rc }
draw Text { name = "middle01"; pos = (0, 2.1); text = ns(cellR(0,1)); size = 1.25; color = #2563eb; active = 0 < rr && 1 < rc }
draw Text { name = "middle02"; pos = (1.25, 2.1); text = ns(cellR(0,2)); size = 1.25; color = #2563eb; active = 0 < rr && 2 < rc }
draw Text { name = "middle10"; pos = (-1.25, 0.75); text = ns(cellR(1,0)); size = 1.25; color = #2563eb; active = 1 < rr && 0 < rc }
draw Text { name = "middle11"; pos = (0, 0.75); text = ns(cellR(1,1)); size = 1.25; color = #2563eb; active = 1 < rr && 1 < rc }
draw Text { name = "middle12"; pos = (1.25, 0.75); text = ns(cellR(1,2)); size = 1.25; color = #2563eb; active = 1 < rr && 2 < rc }
draw Text { name = "middle20"; pos = (-1.25, -0.6000000000000001); text = ns(cellR(2,0)); size = 1.25; color = #2563eb; active = 2 < rr && 0 < rc }
draw Text { name = "middle21"; pos = (0, -0.6000000000000001); text = ns(cellR(2,1)); size = 1.25; color = #2563eb; active = 2 < rr && 1 < rc }
draw Text { name = "middle22"; pos = (1.25, -0.6000000000000001); text = ns(cellR(2,2)); size = 1.25; color = #2563eb; active = 2 < rr && 2 < rc }
draw Text { name = "result00"; pos = (4.25, 2.1); text = ns(out(0,0)); size = 1.25; color = #16a34a; active = 0 < lr && 0 < rc && ok == 1 }
draw Text { name = "result01"; pos = (5.5, 2.1); text = ns(out(0,1)); size = 1.25; color = #16a34a; active = 0 < lr && 1 < rc && ok == 1 }
draw Text { name = "result02"; pos = (6.75, 2.1); text = ns(out(0,2)); size = 1.25; color = #16a34a; active = 0 < lr && 2 < rc && ok == 1 }
draw Text { name = "result10"; pos = (4.25, 0.75); text = ns(out(1,0)); size = 1.25; color = #16a34a; active = 1 < lr && 0 < rc && ok == 1 }
draw Text { name = "result11"; pos = (5.5, 0.75); text = ns(out(1,1)); size = 1.25; color = #16a34a; active = 1 < lr && 1 < rc && ok == 1 }
draw Text { name = "result12"; pos = (6.75, 0.75); text = ns(out(1,2)); size = 1.25; color = #16a34a; active = 1 < lr && 2 < rc && ok == 1 }
draw Text { name = "result20"; pos = (4.25, -0.6000000000000001); text = ns(out(2,0)); size = 1.25; color = #16a34a; active = 2 < lr && 0 < rc && ok == 1 }
draw Text { name = "result21"; pos = (5.5, -0.6000000000000001); text = ns(out(2,1)); size = 1.25; color = #16a34a; active = 2 < lr && 1 < rc && ok == 1 }
draw Text { name = "result22"; pos = (6.75, -0.6000000000000001); text = ns(out(2,2)); size = 1.25; color = #16a34a; active = 2 < lr && 2 < rc && ok == 1 }

Update {
 ah=2; aw=3; bh=3; bw=2;
 if(model=="square"){aw=2;bh=2;}
 if(model=="bad"){bh=2;}
 lr=ah; lc=aw; rr=bh; rc=bw;
 string chosen="AB"; if(order=="ba"){lr=bh;lc=bw;rr=ah;rc=aw;chosen="BA";}
 ok=0; if(lc==rr){ok=1;}
 info=chosen+": "+dims(lr,lc)+" · "+dims(rr,rc)+". ";
 if(ok==0){info=info+"Произведение не определено: "+ns(lc)+" ≠ "+ns(rr)+".";}
 else {
   string outText="["; repeat(lr){if(i>0){outText=outText+", ";}outText=outText+rowText(i);}
   info=info+"Размер результата "+dims(lr,rc)+": "+outText+"]. Элемент (1; 2): "+chain(0,1)+" = "+ns(out(0,1))+".";
 }
}
]