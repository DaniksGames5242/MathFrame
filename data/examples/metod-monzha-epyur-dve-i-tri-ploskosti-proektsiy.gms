[
description="{info}";field width=20;field height=12;camera type=fixed;
float pair=0;string info="";
new Point{name="F1";pos=(-6,1);dynamic=false;collision=false;color=#3b82f6;text=true("z=1")}
new Point{name="F2";pos=(-6,3);dynamic=false;collision=false;color=#3b82f6;text=true("z=3")}
new Point{name="T1";pos=(-1,0);dynamic=false;collision=false;color=#14b8a6;text=true("y=−1")}
new Point{name="T2";pos=(1,0);dynamic=false;collision=false;color=#14b8a6;text=true("y=1")}
new Point{name="S1";pos=(5,1);dynamic=false;collision=false;color=#f97316;text=true("P")}
new Point{name="S2";pos=(7,3);dynamic=false;collision=false;color=#f97316;text=true("Q")}
new Line{name="front";pos=(F1,F2);color=#3b82f6;thickness=3}
new Line{name="top";pos=(T1,T2);color=#14b8a6;thickness=3}
new Line{name="side";pos=(S1,S2);color=#f97316;thickness=3}
new UI{type=button;label="Первая пара точек";action="pair=0"}
new UI{type=button;label="Поменять соответствие";action="pair=1"}
Update{
 S1.pos.y=1;S2.pos.y=3;
 info="Синий фронтальный вид: (0; 1), (0; 3). Зелёный вид сверху: (0; −1), (0; 1). Оранжевый профиль: P(−1; 1), Q(1; 3).";
 if(pair==1){S1.pos.y=3;S2.pos.y=1;info="Те же фронтальный вид и вид сверху. Оранжевый профиль теперь P(−1; 3), Q(1; 1): другое соответствие высот и глубин.";}
}
]
