[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float part=4; float mode=0; float lastPart=-1; float lastMode=-1; string info=""; string notes=""; string actionLine="";
new UI { type = button; label = "Сколько стало?"; action = "mode=0" }
new UI { type = button; label = "Сколько осталось?"; action = "mode=1" }
new UI { type = slider; label = "Наклеек во второй группе"; variable = part; min=1; max=7; step=1; default=4 }
draw Graph { name="firstSet"; graph="g"; nodeColor=#2563eb; nodeRadius=9; labels=false; interactive=false }
draw Graph { name="secondSet"; graph="h"; nodeColor=#ea580c; nodeRadius=9; labels=false; interactive=false }
draw Text { name="blueNote"; pos=(-4,2.9); text="12 наклеек"; size=0.8 }
draw Text { name="orangeNote"; pos=(3.8,2.9); text=notes; size=0.8 }
draw Text { name="answer"; pos=(0,-3.3); text=actionLine; size=1 }
Update {
 float total=12+part;
 if(lastPart != part || lastMode != mode) {
   g=newGraph(); h=newGraph();
   repeat(12){addNode(g,"g"+format(i,0),[-6+1.35*(i-4*floor(i/4)),1.6-1.15*floor(i/4)],"");}
   repeat(part){addNode(h,"h"+format(i,0),[1.8+1.35*(i-4*floor(i/4)),1.6-1.15*floor(i/4)],"");}
   lastPart=part; lastMode=mode;
 }
 notes=format(part,0)+" накл.";
 if(mode == 0) {
  actionLine="12 + "+format(part,0)+" = "+format(total,0);
  info="Условие: было 12 наклеек, добавили "+format(part,0)+". Вопрос: сколько стало? Решение: "+actionLine+".";
 } else {
  actionLine=format(total,0)+" − "+format(part,0)+" = 12";
  info="Условие: было "+format(total,0)+" наклеек, раздали "+format(part,0)+". Вопрос: сколько осталось? Решение: "+actionLine+".";
 }
}
]
