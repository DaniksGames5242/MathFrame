[
description = "{info}"
field width = 8; field height = 8; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float harmonics=1; float xval=0.5; float u=2; float v=3; float w=-1;
new UI { type = slider; label = "Гармоника n"; variable = harmonics; min = 0; max = 4; step = 1; default = 1 }
new UI { type = slider; label = "Среднее c"; variable = u; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Вес cos x"; variable = v; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "Вес sin 2x"; variable = w; min = -3; max = 3; step = 1; default = -1 }

Function partial(x) { return u+v*cos(x)+w*sin(2*x); }

func approximation(x)=partial(x);
draw Function { name="Частичная сумма"; f="approximation"; xmin=-3.14; xmax=3.14; color=#1679c2; thickness=3 }
new Point { name = "Q"; pos = (0.5,0); color = #d34753; dynamic = false; collision = false; text = true("Sₙ(x)") }

Update {
 Q.pos.x=xval; Q.pos.y=partial(xval);
 
float ac=0; float bs=0;
if(harmonics==1){ac=v;}
if(harmonics==2){bs=w;}
info="n="+format(harmonics,0)+"; a_n="+ns(ac,0)+"; b_n="+ns(bs,0);
if(harmonics==0){info="n=0; a_0="+ns(2*u,0)+"; среднее="+ns(u,0)+"; b_0 не используется";}

}
]
