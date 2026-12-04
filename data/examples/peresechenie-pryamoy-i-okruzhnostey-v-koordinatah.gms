[
description="{info}";field width=24;field height=14;camera type=fixed;
float mode=0;float level=3;float count=2;float circleShift=0;string info="";
new Point{name="O";pos=(0,0);dynamic=false;collision=false;text=true("O")}
new Point{name="P";pos=(0,0);dynamic=false;collision=false; active=mode==1;text=true("P")}
new Point{name="L";pos=(-8,3);dynamic=false;collision=false;active=false}
new Point{name="R";pos=(8,3);dynamic=false;collision=false;active=false}
new Point{name="A";pos=(-4,3);dynamic=false;collision=false;active=count>0;color=#f97316;text=true("A")}
new Point{name="B";pos=(4,3);dynamic=false;collision=false;active=count>1;color=#f97316;text=true("B")}
new Point{name="U";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="V";pos=(0,0);dynamic=false;collision=false;active=false}
new Circle{name="w1";center=O;radius=5;thickness=3;color=#3b82f6}
new Circle{name="w2";center=P;radius=5;active=mode==1;thickness=3;color=#14b8a6}
new Line{name="l";pos=(L,R);active=mode==0;color=#14b8a6;thickness=3}
new Line{name="neck";pos=(U,V);active=count>1;color=#f97316;thickness=3}
new UI{type=button;label="Прямая и окружность";action="mode=0"}
new UI{type=button;label="Две окружности";action="mode=1"}
new UI{type=slider;label="k в y = k";variable=level;min=3;max=6;step=1;default=3}
new UI{type=slider;label="d между центрами";variable=circleShift;min=0;max=12;step=1;default=0}
Update{
count=0;
if(mode==0){
 O.pos.x=0;L.pos.y=level;R.pos.y=level;
 float d2=25-level*level;
 info="Подстановка y = "+format(level,0)+" даёт x² = "+format(d2,0)+". Отрицательный квадрат невозможен: общих точек нет.";
 if(d2>=0){
  float w=sqrt(d2);count=2;A.pos.x=-w;B.pos.x=w;A.pos.y=level;B.pos.y=level;
  info="Подстановка y = "+format(level,0)+" даёт x² = "+format(d2,0)+". Две точки: x = ±"+format(w,0)+".";
  if(d2==0){count=1;info="Подстановка y = 5 даёт x² = 0. Одна общая точка (0; 5): касание.";}
 }
}
else{
 O.pos.x=-circleShift/2;P.pos.x=circleShift/2;
 info="d = 0: уравнения совпадают, общих точек бесконечно много.";
 if(circleShift>0){
  float q=25-circleShift*circleShift/4;
  info="При d = "+format(circleShift,0)+" вычитание уравнений даёт x = 0. Подстановка даёт y² = "+format(q,0)+"; общих точек нет.";
  if(q>=0){
   float w=sqrt(q);count=2;A.pos.x=0;B.pos.x=0;A.pos.y=-w;B.pos.y=w;
   info="При d = "+format(circleShift,0)+" вычитание уравнений даёт x = 0. Подстановка даёт y² = "+format(q,0)+"; две точки с y = ±"+format(w,2)+".";
   if(q==0){count=1;info="При d = 10 получаем x = 0 и y² = 0. Одна общая точка (0; 0): касание.";}
  }
 }
}
U.pos.x=A.pos.x;U.pos.y=A.pos.y;V.pos.x=B.pos.x;V.pos.y=B.pos.y;
}
]
