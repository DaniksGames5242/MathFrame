[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = false;
float aa = 3; float bb = 1; string rel = "both"; string old = "";
new UI { type = slider; label = "граница a в x ≥ a"; variable = aa; min = -4; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "граница b в x < b"; variable = bb; min = -4; max = 4; step = 1; default = 1 }
new UI { type = select; label = "связь условий"; variable = rel; options = ("both","either"); labels = ("Система (и)","Совокупность (или)"); default = "both" }
draw Graph { name = "separate"; graph = "parts"; nodeColor = #94a3b8; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "answer"; graph = "sol"; nodeColor = #22c55e; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
new Point { name = "End"; pos = (3,-2); color = #22c55e; dynamic = false; collision = false; active = false }
Function ray(g,name,a,b,y){addNode(g,name+"L",[a,y]);addNode(g,name+"R",[b,y]);string col="#94a3b8";if(y<0){col="#22c55e";}addEdge(g,name+"L",name+"R",1,col);}
Update {
 string state = rel+ns(aa,0)+"/"+ns(bb,0);
 if(state != old){
  old=state; parts=newGraph(); sol=newGraph(); End.active=false; End.pos.x=aa;
  ray(parts,"A",aa,8,2);ray(parts,"B",-8,bb,1);
  string solution=""; string tag="Система";
  if(rel=="both"){
   if(aa<bb){solution="["+ns(aa,0)+"; "+ns(bb,0)+")";ray(sol,"s",aa,bb,-2);End.active=true;}else{solution="∅";}
  }else{
   tag="Совокупность";
   if(aa<=bb){solution="ℝ";ray(sol,"s",-8,8,-2);}
   else{solution="(−∞; "+ns(bb,0)+") ∪ ["+ns(aa,0)+"; +∞)";ray(sol,"left",-8,bb,-2);ray(sol,"right",aa,8,-2);End.active=true;}
  }
  info=tag+": x ≥ "+ns(aa,0)+" и x < "+ns(bb,0)+" — исходные условия. Решение "+solution+". Закрашенная точка означает включённую границу.";
 }
}
]