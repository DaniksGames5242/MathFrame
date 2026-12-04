[
description = "{info}"
field width=3.5; field height=8.4; camera type=fixed;
show axes=true; show grid=true;
float n=4; float value=0.5; int mode=0; string info="";
new UI {type=slider;label="Число слагаемых N";variable=n;min=1;max=16;step=1;default=4}
new UI {type=button;label="x = 1/2";action="mode = 0; value = 0.5"}
new UI {type=button;label="x = 1";action="mode = 1; value = 1"}
new UI {type=button;label="x = −1";action="mode = 2; value = -1"}
Function logSum(t) {
  float sum=0; float power=1; float sign=1;
  repeat (16) {
    float index=i+1;
    power=power*t;
    if(index<=n){sum=sum+sign*power/index;}
    sign=-sign;
  }
  return sum;
}
func finite(t)=logSum(t);
func exact(t)=log(1+t);
draw Function {name="Approx";f="finite";xmin=-1;xmax=1;segments=160;color=#2563eb;thickness=4}
draw Function {name="Exact";f="exact";xmin=-0.98;xmax=1;segments=160;color=#ea580c;thickness=3}
new Point {name="P";pos=(0,0);dynamic=false;collision=false;text=true("Sₙ");color=#2563eb}
new Point {name="Q";pos=(0,0);dynamic=false;collision=false;text=true("ln(1+x)");color=#7c3aed;active=mode!=2}
Update {
  float s=logSum(value);
  P.pos.x=value; P.pos.y=s;
  if(mode==2){
    info="x = −1, N = "+format(n,0)+": Sₙ = −"+format(-s,6)+". Логарифм не определён; ряд расходится к −∞.";
  } else {
    float f=log(1+value);
    Q.pos.x=value; Q.pos.y=f;
    string label="1/2";
    if(mode==1){label="1";}
    info="x = "+label+", N = "+format(n,0)+": Sₙ = "+format(s,6)+"; ошибка = "+format(abs(f-s),9)+".";
    if(mode==1){info=info+" При x = 1 сходимость условная.";}
    else{info=info+" Внутри радиуса сходимость абсолютная.";}
  }
}
]
