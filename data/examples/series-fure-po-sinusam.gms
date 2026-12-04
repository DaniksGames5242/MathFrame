[
description = "{info}"
field width = 8; field height = 8; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float harmonics=1; float xval=0.5;
new UI { type = slider; label = "Номер последней гармоники N"; variable = harmonics; min = 1; max = 15; step = 1; default = 1 }
new UI { type = slider; label = "Точка x"; variable = xval; min = -3; max = 3; step = 0.5; default = 0.5 }

Function partial(x) {
 float sum=0;
 repeat(harmonics) {
  float h=i+1;
  float sign=1;
  if(h%2==0){sign=-1;}
  sum=sum+2*sign*sin(h*x)/h;
 }
 return sum;
}

func approximation(x)=partial(x);
draw Function { name="Частичная сумма"; f="approximation"; xmin=-3.14; xmax=3.14; color=#1679c2; thickness=3 }
new Point { name = "Q"; pos = (0.5,0); color = #d34753; dynamic = false; collision = false; text = true("Sₙ(x)") }

Update {
 Q.pos.x=xval; Q.pos.y=partial(xval);
 info="N="+format(harmonics,0)+"; x="+ns(xval,1)+"; S_N="+ns(partial(xval),3);
}
]
