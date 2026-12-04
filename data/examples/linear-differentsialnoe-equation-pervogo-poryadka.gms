[
description="{info}"
field width=10;field height=10;camera type=fixed;
show axes=true;show grid=true;
string info="";int mode=0;float lo=0.1;float hi=4.7;
Function xn(t){return lo+(hi-lo)*t;}
new Curve {name="graph";type=parametric;x="xn(t)";y="solution(xn(t))";segments=170;color=#2563eb;thickness=4}
new Curve {name="domainBreak";type=parametric;x="0";y="10*t-5";segments=36;color=#7c3aed;thickness=3}
float c=2;
new Point {name="P";pos=(2,2);dynamic=false;collision=false;color=#ea580c;text=true("P")}
new UI {type=button;label="y(2) = 2";action="mode=0"}
new UI {type=button;label="y(2) = 1";action="mode=1"}
new UI {type=button;label="y(−2) = 0";action="mode=2"}
Function solution(x){return x/2+c/x;}
Update {
 lo=0.035;hi=4.7;c=2;P.pos.x=2;
 if(mode==0){lo=0.45;info="y(2) = 2: C = 2; y = x/2 + 2/x. Интервал x > 0; x = 0 исключён.";}
 if(mode==1){c=0;info="y(2) = 1: C = 0; y = x/2. Формула гладкая в нуле, но исходное уравнение в x = 0 не определено.";}
 if(mode==2){lo=-4.7;hi=-0.45;P.pos.x=-2;c=-2;info="y(−2) = 0: C = −2; y = x/2 − 2/x. Интервал x < 0; x = 0 исключён.";}
 P.pos.y=solution(P.pos.x);
}
]
