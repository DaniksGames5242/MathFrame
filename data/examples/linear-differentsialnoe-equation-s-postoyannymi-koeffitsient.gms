[
description="{info}"
field width=12; field height=11; camera type=fixed;show axes=true;show grid=true;
string info=""; string line0=""; string line1="";
float q=0;
new UI {type=slider;label="Коэффициент q";variable=q;min=0;max=2;step=1;default=0}
float xx=1;
new UI {type=slider;label="Точка t";variable=xx;min=-1;max=1;step=0.5;default=1}
Function branch(t){
 if(q==0){return (exp(2*t)-1)/2;}
 if(q==1){return t*exp(t);}
 return exp(t)*sin(t);
}
func ys(t)=branch(t);
draw Function {name="Curve";f="ys";xmin=-1.8;xmax=1.8;segments=180;color=#a3e635;thickness=3}
new Point {name="Probe";pos=(0,0);color=#f97316;collision=false;dynamic=false;interact=false;text=true("y(t)")}
draw Text {name="Readout0";pos=(0,4.3);text=line0;size=1.03;color=#cbd5e1}
draw Text {name="Readout1";pos=(0,3.45);text=line1;size=1.02;color=#22c55e}
Update {
 float sample=ys(xx); Probe.pos.x=xx; Probe.pos.y=sample;
 line0="q = 0; корни 0 и 2";
 if(q==1){line0="q = 1; корень 1 кратности 2";}
 if(q==2){line0="q = 2; корни 1 ± i";}
 string ans=format(abs(sample),3);if(sample<0){ans="−"+ans;}
 line1="y("+format(xx,1)+") = "+ans;
 info=line0+". "+line1+".";
}
]
