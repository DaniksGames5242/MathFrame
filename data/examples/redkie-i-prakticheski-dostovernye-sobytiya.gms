[
description = "{info}"
field width = 13; field height = 13;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gR"; graph = "gr"; nodeColor = #ef4444; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Graph { name = "gB"; graph = "gb"; nodeColor = #3b82f6; nodeRadius = 7; labels = false; interactive = false; showWeights = false }
draw Text { name = "legend"; pos = (0,5.75); text = "Каждая из 100 карточек равновозможна"; size = 0.8 }
new UI { name = "rc"; type = slider; label = "красных карточек из 100"; variable = rr; min = 0; max = 100; step = 1; default = 1 }
float rr=1; float last=-1; string info="";
Update {
 if (last!=rr) {
   gr=newGraph(); gb=newGraph();
   repeat(100) {
     float row=floor(i/10); float col=i-10*row;
     if(i<rr) { addNode(gr,"r"+format(i,0),[-4.95+1.1*col,4.95-1.1*row]); }
     else { addNode(gb,"b"+format(i,0),[-4.95+1.1*col,4.95-1.1*row]); }
   }
   info="**Пара противоположных событий.** Тянем одну карточку вслепую. P(красная) = "+format(rr,0)+"/100 = "+format(rr,0)+"%, P(синяя) = "+format(100-rr,0)+"/100 = "+format(100-rr,0)+"%.";
   if (rr==0) { info=info+" Красная невозможна, синяя достоверна."; }
   else if (rr==100) { info=info+" Красная достоверна, синяя невозможна."; }
   else if (rr<=5) { info=info+" Красная маловероятна, но возможна. Синяя практически достоверна в этом примере, но не гарантирована."; }
   else if (rr>=95) { info=info+" Синяя маловероятна, но возможна. Красная практически достоверна в этом примере, но не гарантирована."; }
   else { info=info+" Возможны оба цвета; ни один не гарантирован."; }
   info=info+" Для слов «маловероятно» и «практически достоверно» нет общей числовой границы.";
   last=rr;
 }
}
]
