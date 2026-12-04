[
description="{info}"
field width=10;field height=10;camera type=fixed;
show axes=true;show grid=true;
string info="";int mode=0;float lo=0.1;float hi=4.7;
Function xn(t){return lo+(hi-lo)*t;}
new Curve {name="graph";type=parametric;x="xn(t)";y="solution(xn(t))";segments=180;color=#2563eb;thickness=4}
new Curve {name="pole";type=parametric;x="log(2)";y="10*t-5";segments=36;color=#7c3aed;thickness=3;active=mode==3}
new Point {name="P";pos=(0,.5);dynamic=false;collision=false;color=#ea580c;text=true("y(0)")}
new UI {type=button;label="y(0) = 1/2";action="mode=0"}
new UI {type=button;label="y(0) = 0";action="mode=1"}
new UI {type=button;label="y(0) = 1";action="mode=2"}
new UI {type=button;label="y(0) = −1";action="mode=3"}
Function solution(x){
 if(mode==1){return 0;}
 if(mode==2){return 1;}
 if(mode==3){return -exp(x)/(2-exp(x));}
 return 1/(1+exp(-x));
}
Update {
  lo=-4.7;hi=4.7;P.pos.y=solution(0);
  if(mode==0){info="y(0) = 1/2. Решение 1/(1+e⁻ˣ), область решения: вся числовая прямая.";}
  if(mode==1){info="y(0) = 0. Равновесие y = 0: при делении на y(1−y) оно теряется.";}
  if(mode==2){info="y(0) = 1. Равновесие y = 1: при делении на y(1−y) оно теряется.";}
  if(mode==3){hi=log(2)-0.12;info="y(0) = −1. Решение −eˣ/(2−eˣ), интервал (−∞; ln 2). В x = ln 2 знаменатель равен нулю.";}
}
]
