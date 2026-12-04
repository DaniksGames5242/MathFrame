[
description = "{info}"
field width = 14; field height = 10; camera type = fixed;
string info=""; int wide=0; float n=3; float a=0.75; float xmax=0.75;
new UI {type=slider;label="Последний индекс N";variable=n;min=1;max=15;step=1;default=3}
new UI {type=button;label="Отрезок [0; 0,75]";action="wide = 0"}
new UI {type=button;label="Полуинтервал [0; 1)";action="wide = 1"}
new Point {name="A";pos=(-5,-3);dynamic=false;collision=false;text=true("0")}
new Point {name="B";pos=(5,-3);dynamic=false;collision=false;text=true("1")}
new Point {name="T";pos=(-5,3);dynamic=false;collision=false;text=true("ошибка 1")}
new Line {name="axisX";pos=(A,B);interact=false;color=#94a3b8}
new Line {name="axisY";pos=(A,T);interact=false;color=#94a3b8}
new Curve {name="errorGraph";type=parametric;x="-5 + 10*xmax*t";y="-3 + 6*(xmax*t)^(n+1)";segments=110;color=#2563eb;thickness=4}
new Point {name="U";pos=(5,3);dynamic=false;collision=false;active=false}
float holeR=0.14;
new Circle {name="hole";center=U;radius=holeR;interact=false;active=wide>0.5;color=#7c3aed;thickness=3}
new Point {name="P";pos=(2.5,-1);dynamic=false;collision=false;text=true("макс.");active=wide<0.5;color=#2563eb}
new Point {name="Q";pos=(1,0);dynamic=false;collision=false;text=true("ошибка 1/2");active=wide>0.5;color=#ea580c}
Update {
  xmax=a;
  if(wide>0.5){xmax=0.998;}
  float peak=a^(n+1); P.pos.y=-3+6*peak;
  float witness=0.5^(1/(n+1)); Q.pos.x=-5+10*witness;
  info="N = "+format(n,0)+". Отрезок [0; 0,75]: наибольшая ошибка = "+format(peak,4)+". Равномерная сходимость: да.";
  if(wide>0.5){
    info="N = "+format(n,0)+". Полуинтервал [0; 1): супремум ошибки = 1, не достигается. При x = "+format(witness,4)+" ошибка ровно 1/2. Равномерная сходимость: нет.";
  }
}
]
