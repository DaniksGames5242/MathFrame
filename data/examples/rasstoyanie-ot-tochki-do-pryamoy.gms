[
description = "{info}"
field width = 15; field height = 10;
camera type = fixed;
string info = ""; float h = 3; float x = 4;
new Point { name = "L"; pos = (-6,-2); dynamic = false; collision = false }
new Point { name = "R"; pos = (6,-2); dynamic = false; collision = false }
new Point { name = "M"; pos = (0,1); dynamic = false; collision = false; text = true("M") }
new Point { name = "H"; pos = (0,-2); dynamic = false; collision = false; text = true("H") }
new Point { name = "X"; pos = (4,-2); dynamic = false; collision = false; text = true("X") }
new Line { name = "base"; pos = (L,R); color = #64748b }
new Line { name = "perpendicular"; pos = (M,H); active = h > 0; color = #3b82f6; thickness = 3 }
new Line { name = "inclined"; pos = (M,X); active = x != 0; color = #f97316; thickness = 3 }
new UI { type = slider; label = "Положение X на прямой"; variable = x; min = 0; max = 5; step = 1; default = 4 }
new UI { type = button; label = "Точка M на прямой"; action = "h = 0" }
new UI { type = button; label = "Точка M вне прямой"; action = "h = 3" }
Update {
  M.pos.y = -2 + h; X.pos.x = x;
  info = "Перпендикуляр MH = " + format(h,0) + ". Наклонная MX = " + format(sqrt(x*x+h*h),2) + " длиннее: она лежит напротив прямого угла.";
  if(x==0 && h>0){info = "X совпадает с H: MX = MH = 3. Это уже не наклонная, а перпендикуляр.";}
  if(h==0){info = "M лежит на прямой: расстояние равно 0. Отрезок MX длиной " + format(x,0) + " лежит вдоль прямой, а не наклонён к ней.";}
}
]
