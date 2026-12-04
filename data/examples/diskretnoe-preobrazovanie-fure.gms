[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float jj=1;float kk=1;float bb=0;float stateKey=-999;
new UI { type = slider; label = "частотный индекс входа j"; variable = jj; min = 0; max = 10; step = 1; default = 1 }
new UI { type = slider; label = "частотный индекс спектра k"; variable = kk; min = 0; max = 7; step = 1; default = 1 }
new UI { type = slider; label = "постоянный уровень B"; variable = bb; min = -2; max = 2; step = 1; default = 0 }

draw Graph {name="Bins";graph="bins";edgeColor=#22c55e;nodeRadius=0;edgeWidth=4;interactive=false;labels=false;showWeights=false}
draw Graph {name="Chosen";graph="chosen";nodeColor=#f97316;nodeRadius=8;interactive=false;labels=false;showWeights=false}
draw Text {name="Index0"; pos=(-3.5,-4.6); text="0"; size=0.8; color=#cbd5e1}
draw Text {name="Index1"; pos=(-2.5,-4.6); text="1"; size=0.8; color=#cbd5e1}
draw Text {name="Index2"; pos=(-1.5,-4.6); text="2"; size=0.8; color=#cbd5e1}
draw Text {name="Index3"; pos=(-0.5,-4.6); text="3"; size=0.8; color=#cbd5e1}
draw Text {name="Index4"; pos=(0.5,-4.6); text="4"; size=0.8; color=#cbd5e1}
draw Text {name="Index5"; pos=(1.5,-4.6); text="5"; size=0.8; color=#cbd5e1}
draw Text {name="Index6"; pos=(2.5,-4.6); text="6"; size=0.8; color=#cbd5e1}
draw Text {name="Index7"; pos=(3.5,-4.6); text="7"; size=0.8; color=#cbd5e1}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float currentKey=100*jj+10*kk+bb;
if(stateKey!=currentKey){
 stateKey=currentKey; bins=newGraph(); chosen=newGraph();
 float xre=0;float xim=0;float xmag=0;
 repeat(8){
  float kx=i;float re=0;float im=0;
  repeat(8){
   float sample=i;float v=cos(2*pi*jj*sample/8)+bb;float ang=2*pi*kx*sample/8;
   re=re+v*cos(ang);im=im-v*sin(ang);
  }
  float mag=sqrt(re*re+im*im);
  string baseTag="a"+ns(kx,0);string upTag="b"+ns(kx,0);
  addNode(bins,baseTag,[kx-3.5,-4]);addNode(bins,upTag,[kx-3.5,-4+mag*0.29]);
  if(mag>0.000001){addEdge(bins,baseTag,upTag,1);}
  if(kx==kk){addNode(chosen,"probe",[kx-3.5,-4+mag*0.29]);xre=re;xim=im;xmag=mag;}
 }
 float reduced=jj-8*floor(jj/8);
 row0="Вход j = "+ns(jj,0)+"; j по модулю 8 = "+ns(reduced,0)+". Уровень B = "+ns(bb,0)+".";
 row1="Спектр k = "+ns(kk,0)+": Re X = "+ns(xre,3)+"; Im X = "+ns(xim,3)+".";
 row2="Высота выбранного столбца |X| = "+ns(xmag,3)+".";
}

info=row0+" "+row1+" "+row2;
}
]