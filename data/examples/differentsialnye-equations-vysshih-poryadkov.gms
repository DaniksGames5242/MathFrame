[
description="{info}"
field width=12; field height=11; camera type=fixed;show axes=true;show grid=true;
string info=""; string line0=""; string line1="";
float b=0;
new UI {type=slider;label="Начальная вторая производная b";variable=b;min=-1;max=2;step=1;default=0}
float xx=1;
new UI {type=slider;label="Точка t";variable=xx;min=-1;max=1;step=0.5;default=1}
func ys(t)=1+(exp(t)-exp(-t))/2+b*((exp(t)+exp(-t))/2-1);
draw Function {name="Curve";f="ys";xmin=-1.8;xmax=1.8;segments=180;color=#a3e635;thickness=3}
new Point {name="Probe";pos=(0,0);color=#f97316;collision=false;dynamic=false;interact=false;text=true("y(t)")}
draw Text {name="Readout0";pos=(0,4.3);text=line0;size=1.03;color=#cbd5e1}
draw Text {name="Readout1";pos=(0,3.45);text=line1;size=1.02;color=#22c55e}
Update {
 float sample=ys(xx); Probe.pos.x=xx; Probe.pos.y=sample;
 string bstr=format(abs(b),0); if(b<0){bstr="−"+bstr;}
 line0="y(0) = 1; y′(0) = 1; y″(0) = "+bstr;
 line1="y("+format(xx,1)+") = "+format(sample,3);
 info=line0+". "+line1+".";
}
]
