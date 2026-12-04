[
description = "{info}"
field width = 18; field height = 16; camera type = fixed;
string info = ""; string axis = "horizontal"; float move = 0;
new UI { type = select; label = "Вид"; variable = axis; options = ("horizontal","depth"); labels = ("Слева и справа","Глубина"); default = "horizontal" }
new UI { type = slider; label = "Положение мяча"; variable = move; min = -6; max = 6; step = 1; default = 0 }
new Point { name = "ball"; pos = (0,0); size = 14; dynamic = false; collision = false; color = #f59e0b; text = true("Мяч") }
new Point { name = "bookP"; pos = (-3,-0.6); size = 10; dynamic = false; collision = false; color = #3b82f6; text = true("Книга") }
new Point { name = "cubeP"; pos = (3,-0.6); size = 10; dynamic = false; collision = false; color = #22c55e; text = true("Кубик") }
draw Text { name = "you"; pos = (0,-7); text = "Наблюдатель ↑"; size = 0.9; active = axis == "depth" }
draw Text { name = "left"; pos = (-6,2.4); text = "слева"; size = 0.9; active = axis == "horizontal" }
draw Text { name = "right"; pos = (6,2.4); text = "справа"; size = 0.9; active = axis == "horizontal" }
Update {
  if (axis == "horizontal") {
    ball.pos.x = move; ball.pos.y = 0;
    bookP.pos.x = -3; bookP.pos.y = -0.6; cubeP.pos.x = 3; cubeP.pos.y = -0.6;
    if (move < -3) { info = "Мяч слева от книги и кубика. Книга между мячом и кубиком."; }
    if (move == -3) { info = "Мяч и книга на одном месте по горизонтали. Оба слева от кубика."; }
    if (move > -3 && move < 3) { info = "Мяч между книгой и кубиком: справа от книги, слева от кубика."; }
    if (move == 3) { info = "Мяч и кубик на одном месте по горизонтали. Оба справа от книги."; }
    if (move > 3) { info = "Мяч справа от книги и кубика. Кубик между книгой и мячом."; }
  } else {
    ball.pos.x = 0.3; ball.pos.y = move;
    bookP.pos.x = -0.3; bookP.pos.y = -3; cubeP.pos.x = -0.3; cubeP.pos.y = 3;
    if (move < -3) { info = "Мяч ближе всех к наблюдателю: он перед книгой и кубиком."; }
    if (move == -3) { info = "Мяч и книга на одинаковой глубине. Они перед кубиком."; }
    if (move > -3 && move < 3) { info = "Мяч за книгой, но перед кубиком: он между ними по глубине."; }
    if (move == 3) { info = "Мяч и кубик на одинаковой глубине. Они за книгой."; }
    if (move > 3) { info = "Мяч дальше всех от наблюдателя: он за книгой и кубиком."; }
  }
}
]
