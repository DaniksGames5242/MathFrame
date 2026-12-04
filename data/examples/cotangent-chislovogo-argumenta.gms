[
description = "{info}"
field width = 8; field height = 6;
camera type = fixed;
string info = "";

float degrot=30;
new UI { type = slider; label = "поворот в градусах"; variable = degrot; min = -360; max = 360; step = 1; default = 30 }
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Point { name = "P"; pos = (2, 0); dynamic = false; collision = false; text = true("P"); color = #f59e0b }
new Point { name = "X"; pos = (1, 0); dynamic = false; collision = false; active = false }
new Point { name = "Y"; pos = (0, 1); dynamic = false; collision = false; active = false }
new Curve { name = "unitloop"; type = parametric; x = "2 * cos(2 * pi * t)"; y = "2 * sin(2 * pi * t)"; color = #64748b }
new Line { name = "op"; pos = (O, P); interact = false; color = #3b82f6 }
new Line { name = "projx"; pos = (O, X); interact = false; color = #16a34a }
new Line { name = "projy"; pos = (O, Y); interact = false; color = #94a3b8 }
Function sgnnum(q, d) { if (q < -0.00001) { return "−" + format(abs(q), d); } return format(abs(q), d); }
Update { float t = degrot * pi / 180; float cx = cos(t); float sy = sin(t); P.pos.x = 2*cx; P.pos.y = 2*sy; X.pos.x = P.pos.x; Y.pos.y = P.pos.y;
if (abs(sy) < 0.000001) { info = "Поворот " + sgnnum(degrot,0) + "°: sin x = 0, котангенс не определён."; } else { info = "Поворот " + sgnnum(degrot,0) + "°. ctg x = cos x / sin x = " + sgnnum(cx / sy,3) + "."; }
}
]
