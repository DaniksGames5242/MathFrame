[
description = "{info}"
field width = 16; field height = 14; camera type = fixed;
string shape = "circle"; string info = ""; float degrees = 0;
new UI { type = select; label = "Фигура"; variable = shape; options = ("circle","triangle","rectangle","square","segment"); labels = ("Круг","Треугольник","Прямоугольник","Квадрат","Отрезок"); default = "circle" }
new UI { type = slider; label = "Поворот"; variable = degrees; min = 0; max = 180; step = 15; default = 0 }
new Point { name = "O"; pos = (0,0); dynamic = false; collision = false; active = false }
new Point { name = "A"; pos = (0,0); dynamic = false; collision = false; active = false }
new Point { name = "B"; pos = (0,0); dynamic = false; collision = false; active = false }
new Point { name = "C"; pos = (0,0); dynamic = false; collision = false; active = false }
new Point { name = "D"; pos = (0,0); dynamic = false; collision = false; active = false }
new Circle { name = "c"; center = O; radius = 3; color = #3b82f6; active = shape == "circle" }
new Line { name = "ab"; pos = (A,B); color = #3b82f6; active = shape != "circle" }
new Line { name = "bc"; pos = (B,C); color = #3b82f6; active = shape != "circle" && shape != "segment" }
new Line { name = "ca"; pos = (C,A); color = #3b82f6; active = shape == "triangle" }
new Line { name = "cd"; pos = (C,D); color = #3b82f6; active = shape == "square" || shape == "rectangle" }
new Line { name = "da"; pos = (D,A); color = #3b82f6; active = shape == "square" || shape == "rectangle" }
Update {
 float r = degrees * 0.0174532925199433;
 float co = cos(r); float si = sin(r);
 float w = 3; float h = 2;
 if (shape == "square") { h = 3; }
 if (shape == "segment") { h = 0; }
 A.pos.x = -w*co + h*si; A.pos.y = -w*si - h*co;
 B.pos.x = w*co + h*si; B.pos.y = w*si - h*co;
 C.pos.x = w*co - h*si; C.pos.y = w*si + h*co;
 D.pos.x = -w*co - h*si; D.pos.y = -w*si + h*co;
 if (shape == "triangle") { C.pos.x = -3*si; C.pos.y = 3*co; }
 if (shape == "circle") { info = "Круг: граница круглая, углов нет."; }
 if (shape == "triangle") { info = "Треугольник: три стороны, три угла."; }
 if (shape == "rectangle") { info = "Прямоугольник: четыре прямых угла. У этой фигуры соседние стороны разной длины."; }
 if (shape == "square") { info = "Квадрат: четыре стороны равной длины, четыре прямых угла. Это прямоугольник."; }
 if (shape == "segment") { info = "Отрезок: два конца. Он не окружает область."; }
 info = info + " Поворот: " + format(degrees,0) + "°. Признаки фигуры не изменились.";
}
]
