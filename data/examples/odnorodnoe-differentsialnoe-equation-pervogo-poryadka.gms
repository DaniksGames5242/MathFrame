[
description="{info}"
field width=10;field height=10;camera type=fixed;
show axes=true;show grid=true;
string info="";int mode=0;float lo=0.1;float hi=4.7;
Function xn(t){return lo+(hi-lo)*t;}
new Curve {name="graph";type=parametric;x="xn(t)";y="solution(xn(t))";segments=180;color=#2563eb;thickness=4}
new Curve {name="pole";type=parametric;x="2";y="10*t-5";segments=36;color=#7c3aed;thickness=3;active=mode==0}
new Point {name="P";pos=(1,2);dynamic=false;collision=false;color=#ea580c;text=true("P")}
new UI {type=button;label="Ветвь при x > 0";action="mode=0"}
new UI {type=button;label="Ветвь при x < 0";action="mode=1"}
new UI {type=button;label="Постоянное v = 0";action="mode=2"}
new UI {type=button;label="Постоянное v = 1";action="mode=3"}
Function solution(x){
  if(mode==2){return 0;}
  if(mode==3){return x;}
  return x/(1-x/2);
}
Update {
  lo=0.035;hi=4.7;P.pos.x=1;
  if(mode==0){hi=1.7;info="v = y/x. y(1) = 2; ветвь 0 < x < 2. x = 2 — полюс, x = 0 — исключение в исходном уравнении.";}
  if(mode==1){lo=-4.7;hi=-0.035;P.pos.x=-1;info="v = y/x. y(−1) = −2/3; ветвь x < 0. Через x = 0 нельзя продолжить решение исходного уравнения.";}
  if(mode==2){info="v = 0 даёт y = 0. При делении на v(v−1) это решение нужно вернуть.";}
  if(mode==3){info="v = 1 даёт y = x. При делении на v(v−1) это решение нужно вернуть.";}
  P.pos.y=solution(P.pos.x);
}
]
