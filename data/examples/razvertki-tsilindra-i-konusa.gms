[
description = "{info}"
field width = 24;
field height = 25;
show grid = false;
show axes = false;
camera type = fixed;

new UI {name = "cyl"; type = button; label = "Цилиндр"; action = "modeN = 0"}
new UI {name = "con"; type = button; label = "Конус"; action = "modeN = 1"}
new UI {name = "baseR"; type = slider; label = "Радиус основания r"; variable = rr; min = 1; max = 3; step = 0.5; default = 2}
new UI {name = "bodyH"; type = slider; label = "Высота тела h"; variable = hh; min = 2; max = 6; step = 1; default = 3}

float rr = 2; float hh = 3; float modeN = 0;
float ww = 2 * pi * rr;
float ell = sqrt(rr * rr + hh * hh);
float phi = 2 * pi * rr / ell;
string info = "";

new Curve { name="rect"; type=parametric; x="rw(t)"; y="rh(t)"; segments=120; color=#3b82f6; thickness=3; active=modeN < 0.5 }
Function rw(t) {
 if (t <= 0.25) { return ww * (4 * t - 0.5); }
 if (t <= 0.5) { return ww / 2; }
 if (t <= 0.75) { return ww * (2.5 - 4 * t); }
 return -ww / 2;
}
Function rh(t) {
 if (t <= 0.25) { return -hh / 2; }
 if (t <= 0.5) { return hh * (4 * t - 1.5); }
 if (t <= 0.75) { return hh / 2; }
 return hh * (3.5 - 4 * t);
}
new Curve {name="upper"; type=parametric; x="rr * cos(2 * pi * t)"; y="hh / 2 + rr + rr * sin(2 * pi * t)"; segments=96; color=#f59e0b; thickness=3; active=modeN < 0.5}
new Curve {name="lower"; type=parametric; x="rr * cos(2 * pi * t)"; y="-hh / 2 - rr + rr * sin(2 * pi * t)"; segments=96; color=#f59e0b; thickness=3; active=modeN < 0.5}
new Curve {name="sector"; type=parametric; x="sx(t)"; y="sy(t)"; segments=180; color=#3b82f6; thickness=3; active=modeN > 0.5}
Function sx(t) {
 if (t <= 0.25) { return -3.4 - 4 * t * ell * sin(phi / 2); }
 if (t <= 0.75) { return -3.4 + ell * sin(phi * (2 * t - 1)); }
 return -3.4 + 4 * (1 - t) * ell * sin(phi / 2);
}
Function sy(t) {
 if (t <= 0.25) { return -3.5 + 4 * t * ell * cos(phi / 2); }
 if (t <= 0.75) { return -3.5 + ell * cos(phi * (2 * t - 1)); }
 return -3.5 + 4 * (1 - t) * ell * cos(phi / 2);
}
new Curve {name="cap"; type=parametric; x="-3.4 + rr * cos(2 * pi * t)"; y="-3.5 + ell + rr + rr * sin(2 * pi * t)"; segments=96; color=#f59e0b; thickness=3; active=modeN > 0.5}

Update {
 ww = 2 * pi * rr; ell = sqrt(rr * rr + hh * hh);
 phi = 2 * pi * rr / ell;
 if (modeN < 0.5) {
  info = "**Цилиндр.** Синяя полоса: прямоугольник " + format(ww, 2) + " × " + format(hh, 2) + ". Два оранжевых круга: основания радиуса " + format(rr, 2) + ". Длина окружности = " + format(ww, 2) + ". Боковая площадь = " + format(ww * hh, 2) + ".";
 } else {
  info = "**Конус.** Синяя фигура: сектор радиуса l = " + format(ell, 2) + ". Угол сектора = " + format(360 * rr / ell, 2) + "°. Дуга = " + format(phi * ell, 2) + " и окружность основания = " + format(ww, 2) + ". Оранжевый круг: основание. Боковая площадь = " + format(pi * rr * ell, 2) + ".";
 }
}
]
