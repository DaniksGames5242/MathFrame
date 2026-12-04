[
description = "{info}"
field width = 22; field height = 9;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gAll"; graph = "ga"; nodeColor = #64748b; nodeRadius = 5; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "gL"; graph = "gl"; nodeColor = #3b82f6; nodeRadius = 10; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Graph { name = "gR"; graph = "gr"; nodeColor = #f59e0b; nodeRadius = 10; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "head"; pos = (0,3.8); text = "Кружки: A — робототехника, B — шахматы, C — рисование"; size = 0.8 }
draw Text { name = "left"; pos = (0,0.7); text = "Левая часть"; size = 0.75 }
draw Text { name = "right"; pos = (0,-3.3); text = "Правая часть"; size = 0.75 }
draw Text { name = "n1"; pos = (-8.4,2.4); text = "1"; size = 0.75 }
draw Text { name = "n2"; pos = (-6.0,2.4); text = "2"; size = 0.75 }
draw Text { name = "n3"; pos = (-3.6,2.4); text = "3"; size = 0.75 }
draw Text { name = "n4"; pos = (-1.2,2.4); text = "4"; size = 0.75 }
draw Text { name = "n5"; pos = (1.2,2.4); text = "5"; size = 0.75 }
draw Text { name = "n6"; pos = (3.6,2.4); text = "6"; size = 0.75 }
draw Text { name = "n7"; pos = (6.0,2.4); text = "7"; size = 0.75 }
draw Text { name = "n8"; pos = (8.4,2.4); text = "8"; size = 0.75 }
new UI { name = "law"; type = select; label = "распределительное свойство"; variable = mode; options = ("meet","join"); labels = ("Пересечение относительно объединения","Объединение относительно пересечения"); default = "meet" }
string mode="meet"; string last=""; string info="";
Start {
 ga=newGraph();
 repeat(8) {
   float x=-8.4+2.4*i;
   addNode(ga,"l"+format(i+1,0),[x,1.35]);
   addNode(ga,"r"+format(i+1,0),[x,-1.7]);
 }
}
Update {
 if (last!=mode) {
   gl=newGraph(); gr=newGraph(); string l=""; string r="";
   repeat(8) {
     float a=floor(i/4); float b=floor(i/2)-2*a; float c=i-2*floor(i/2);
     bool lhs=false; bool rhs=false; string label=format(i+1,0); float x=-8.4+2.4*i;
     if(mode=="meet") { lhs=a==1 && (b==1 || c==1); rhs=(a==1 && b==1) || (a==1 && c==1); }
     else { lhs=a==1 || (b==1 && c==1); rhs=(a==1 || b==1) && (a==1 || c==1); }
     if(lhs) { if(l!="") { l=l+", "; } l=l+label; addNode(gl,"l"+label,[x,1.35]); }
     if(rhs) { if(r!="") { r=r+", "; } r=r+label; addNode(gr,"r"+label,[x,-1.7]); }
   }
   info="**Восемь учеников записаны в разные кружки.** A={5,6,7,8}, B={3,4,7,8}, C={2,4,6,8}.

";
   if(mode=="meet") { info=info+"Пересечение относительно объединения: A∩(B∪C) = (A∩B)∪(A∩C)."; }
   else { info=info+"Объединение относительно пересечения: A∪(B∩C) = (A∪B)∩(A∪C)."; }
   info=info+" Левая часть: {"+l+"}; правая часть: {"+r+"}. Отмечены одни и те же ученики.";
   last=mode;
 }
}
]
