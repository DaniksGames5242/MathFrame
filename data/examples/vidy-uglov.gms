[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
string info = "";

float deg = 45;
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Point { name = "A"; pos = (4.5, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (4.5, 0); dynamic = false; collision = false; text = true("B") }
new Line { name = "oa"; pos = (O, A); interact = false; color = #3b82f6 }
new Line { name = "ob"; pos = (O, B); interact = false; color = #f59e0b }
new UI { type = slider; label = "поворот луча OB, °"; variable = deg; min = 0; max = 360; step = 1; default = 45 }
draw Graph { name = "trace"; graph = "gg"; nodeRadius = 0; edgeWidth = 3; color = #f59e0b }
Update {
float rad = deg * pi / 180; B.pos.x = 4.5 * cos(rad); B.pos.y = 4.5 * sin(rad);
gg = newGraph(); repeat (37) { float a = rad * i / 36; addNode(gg, "p" + format(i, 0), [2.4 * cos(a), 2.4 * sin(a)]); if (i > 0) { addEdge(gg, "p" + format(i - 1, 0), "p" + format(i, 0)); } }
string kindtxt = "острый"; if (deg == 0) { kindtxt = "нулевой"; } else if (deg == 90) { kindtxt = "прямой"; } else if (deg == 180) { kindtxt = "развёрнутый"; } else if (deg == 360) { kindtxt = "полный"; } else if (deg > 180) { kindtxt = "невыпуклый"; } else if (deg > 90) { kindtxt = "тупой"; } info = "Поворот = " + format(deg, 0) + "°. Вид: " + kindtxt + ".";
}
]
