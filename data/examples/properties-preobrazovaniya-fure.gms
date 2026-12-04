[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float delay=0;float jj=1;
new UI { type = slider; label = "задержка τ"; variable = delay; min = -2; max = 2; step = 0.5; default = 0 }
new UI { type = slider; label = "пробная частота: кратность π/2"; variable = jj; min = -2; max = 2; step = 1; default = 1 }
show axes=true; show grid=true;
func pr(w)=exp(-w*w/2)*cos(w*delay);
func piPart(w)=-exp(-w*w/2)*sin(w*delay);
draw Function { name="Real"; f="pr"; xmin=-6; xmax=6; segments=240; color=#3b82f6; thickness=3 }
draw Function { name="Imag"; f="piPart"; xmin=-6; xmax=6; segments=240; color=#22c55e; thickness=3 }
new Point {name="Probe"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("P")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float w=jj*pi/2;float gain=exp(-w*w/2);
float re=gain*cos(w*delay);float im=-gain*sin(w*delay);
Probe.pos.x=w;Probe.pos.y=im;
row0="Задержка τ = "+ns(delay,3)+"; ω = "+ns(w,3)+".";
row1="Части F(ω): "+"("+ns(re,3)+"; "+ns(im,3)+")"+".";
row2="Модуль спектра = "+ns(gain,3)+".";

info=row0+" "+row1+" "+row2;
}
]