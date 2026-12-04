[
description="{info}";field width=15;field height=12;camera type=fixed;
float widthCells=4;float heightCells=2;float lengthY=2;float stage=1;float square=0;string info="";
new Point{name="A";pos=(-4,-3);dynamic=false;collision=false;text=true("A")}
new Point{name="B";pos=(0,-3);dynamic=false;collision=false;text=true("B")}
new Point{name="C";pos=(0,-1);dynamic=false;collision=false;text=true("C");active=stage>=2}
new Point{name="D";pos=(-4,-1);dynamic=false;collision=false;text=true("D");active=stage>=3}
new Line{name="edge1";pos=(A,B);color=#3b82f6;thickness=4}
new Line{name="edge2";pos=(B,C);active=stage>=2;color=#14b8a6;thickness=4}
new Line{name="edge3";pos=(C,D);active=stage>=3;color=#3b82f6;thickness=4}
new Line{name="edge4";pos=(D,A);active=stage>=4;color=#14b8a6;thickness=4}
new UI{type=button;label="Прямоугольник";action="square=0"}
new UI{type=button;label="Квадрат";action="square=1"}
new UI{type=slider;label="Длина нижней стороны, клетки";variable=widthCells;min=2;max=6;step=1;default=4}
new UI{type=slider;label="Высота прямоугольника, клетки";variable=heightCells;min=1;max=5;step=1;default=2}
new UI{type=slider;label="Шаг рисования";variable=stage;min=1;max=4;step=1;default=1}
Update{
 lengthY=heightCells;if(square==1){lengthY=widthCells;}
 B.pos.x=-4+widthCells;C.pos.x=-4+widthCells;C.pos.y=-3+lengthY;D.pos.y=-3+lengthY;
 info="Шаг 1. От A вправо "+format(widthCells,0)+" клеток: получается сторона AB.";
 if(stage==2){info="Шаг 2. От B вверх "+format(lengthY,0)+" клеток: получается сторона BC.";}
 if(stage==3){info="Шаг 3. От C влево "+format(widthCells,0)+" клеток: получается сторона CD. Контур ещё открыт.";}
 if(stage==4){
   info="Шаг 4. От D вниз "+format(lengthY,0)+" клеток: вернулись в A. Прямоугольник "+format(widthCells,0)+" × "+format(lengthY,0)+".";
   if(widthCells==lengthY){info="Шаг 4. Контур замкнут. Квадрат: все четыре стороны по "+format(widthCells,0)+" клеток.";}
 }
}
]
