[
description = "{info}"
field width = 12; field height = 10; camera type = fixed;
string info = "";
float n=1;
new UI {type=slider; label="Наибольшая степень N"; variable=n; min=0; max=4; step=1; default=1}
show grid=true; show axes=true;
float x=0.5;
new UI {type=slider;label="Точка x";variable=x;min=-2;max=2;step=0.5;default=0.5}
float sample=1;
Function est(t) {
  float s=1;
  if(n>=1){s=s+t;}
  if(n>=2){s=s+t*t;}
  if(n>=3){s=s+t*t*t;}
  if(n>=4){s=s+t*t*t*t;}
  return s;
}
func approx(t)=est(t);

draw Function {name="Approx";f="approx";xmin=-2;xmax=2;segments=180;color=#a3e635;thickness=3}
new Point {name="Current";pos=(0,0);color=#f97316;collision=false;dynamic=false;text=true("S")}
string row="";
draw Text {name="Readout";pos=(0,4);text=row;size=0.9;color=#cbd5e1}
Update {
  sample=est(x);
  info="N = "+format(n,0)+"; частичная сумма: "+format(sample,3);
  if(abs(x)<1){info=info+"; внутри радиуса";} if(abs(x)==1){info=info+"; граница";} if(abs(x)>1){info=info+"; вне радиуса";}

  Current.pos.x=x; Current.pos.y=sample;
  row=info;
}
]