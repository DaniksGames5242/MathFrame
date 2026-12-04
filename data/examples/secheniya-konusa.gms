[
description="{info}";field width=23;field height=16;camera type=fixed;
float mode=0;float d=3;float k=3;float kind=3;float rad=0;string info="";
new Point{name="O";pos=(-5,0);dynamic=false;collision=false;text=true("O")}
new Circle{name="base";center=O;radius=4;color=#3b82f6;thickness=3}
new Point{name="L";pos=(-2,-5);dynamic=false;collision=false;active=false}
new Point{name="R";pos=(-2,5);dynamic=false;collision=false;active=false}
new Line{name="trace";pos=(L,R);active=mode==0;color=#64748b}
new Point{name="A";pos=(-2,0);dynamic=false;collision=false;active=false}
new Point{name="B";pos=(-2,0);dynamic=false;collision=false;active=false}
new Line{name="chord";pos=(A,B);active=kind==3;color=#14b8a6;thickness=3}
new Point{name="S";pos=(4,4);dynamic=false;collision=false;color=#f97316;text=true("S");active=mode==0 || k==0}
new Point{name="P";pos=(4,-3);dynamic=false;collision=false;active=false}
new Point{name="Q";pos=(4,-3);dynamic=false;collision=false;active=false}
new Line{name="sp";pos=(S,P);color=#f97316;thickness=3;active=kind>=2 && mode==0}
new Line{name="sq";pos=(S,Q);color=#f97316;thickness=3;active=kind==3}
new Line{name="pq";pos=(P,Q);color=#f97316;thickness=3;active=kind==3}
new Point{name="C";pos=(4,0);dynamic=false;collision=false;text=true("C");active=mode==1 && k>0}
new Circle{name="cut";center=C;radius=rad;color=#f97316;active=mode==1 && k>0;thickness=3}
new UI{type=button;label="Плоскость через вершину";action="mode=0"}
new UI{type=button;label="Параллельно основанию";action="mode=1"}
new UI{type=slider;label="Сдвиг следа d";variable=d;min=0;max=5;step=1;default=3}
new UI{type=slider;label="Расстояние от вершины k";variable=k;min=0;max=6;step=1;default=3}
Update{
 L.pos.x=-5+d;R.pos.x=-5+d;kind=0;rad=0;S.pos.y=4;
 info="d = "+format(d,0)+": след вне круга основания. Общая часть — только вершина S.";
 if(mode==0 && d<=4){
   float w=sqrt(16-d*d);float h=sqrt(36+d*d);
   A.pos.x=-5+d;A.pos.y=-w;B.pos.x=-5+d;B.pos.y=w;
   P.pos.x=4-w;P.pos.y=4-h;Q.pos.x=4+w;Q.pos.y=4-h;
   if(d==4){kind=2;info="d = 4: касание круга основания. Сечение — образующая длиной "+format(h,2)+", площадь 0.";}
   else{kind=3;info="d = "+format(d,0)+": сечение — равнобедренный треугольник. Основание "+format(2*w,2)+", высота "+format(h,2)+", площадь "+format(w*h,2)+".";}
 }
 if(mode==1){
   rad=4*k/6;
   info="Параллельно основанию: от вершины "+format(k,0)+", сечение — круг радиуса "+format(rad,2)+".";
   if(k==0){S.pos.y=0;info="Параллельно основанию через вершину: сечение — одна точка S.";}
 }
}
]
