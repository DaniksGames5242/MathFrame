[
description = "{info}"
field width = 17; field height = 8;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gPick"; graph = "gp"; nodeColor = #38bdf8; nodeRadius = 13; labels = false; interactive = false; showWeights = false; layer = 2 }
draw Graph { name = "gYes"; graph = "gy"; nodeColor = #22c55e; nodeRadius = 7; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Graph { name = "gNo"; graph = "gn"; nodeColor = #64748b; nodeRadius = 7; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "tA"; pos = (-4,3.35); text = "Группа A"; size = 1 }
draw Text { name = "tB"; pos = (4,3.35); text = "Группа B"; size = 1 }
draw Text { name = "tKey"; pos = (0,-3.3); text = "Зелёные: «да». Голубая рамка: в выборке."; size = 0.8 }
new UI { name = "mode"; type = select; label = "способ отбора"; variable = mode; options = ("random", "nearby"); labels = ("Из общего списка", "Только из группы A"); default = "random" }
new UI { name = "nn"; type = slider; label = "число выбранных n"; variable = nn; min = 5; max = 20; step = 1; default = 20 }
new UI { name = "seed"; type = slider; label = "номер случайной выборки"; variable = sd; min = 1; max = 30; step = 1; default = 1 }
float nn = 20; float sd = 1; string mode = "random"; string info = "";
float lastN = -1; float lastS = -1; string lastMode = "";
list perm = [0];
Function xx(j) {
  float g = floor(j/20); float k = j-20*g;
  return -6.4 + 8*g + 1.2*(k-5*floor(k/5));
}
Function yy(j) { float k = j-20*floor(j/20); return 1.9-1.2*floor(k/5); }
Function yes(j) { if (j < 16 || (j >= 20 && j < 24)) { return 1; } return 0; }

Start {
  gy = newGraph(); gn = newGraph();
  repeat (39) { push(perm, 0); }
  repeat (40) {
    if (yes(i) == 1) { addNode(gy, "u"+format(i,0), [xx(i),yy(i)]); }
    else { addNode(gn, "u"+format(i,0), [xx(i),yy(i)]); }
  }
}

Update {
  if (lastN != nn || lastS != sd || lastMode != mode) {
    repeat (40) { perm[i] = i; }
    float state = sd; float nA = 0; float nYes = 0; gp = newGraph();
    repeat (nn) {
      float limit = 40; if (mode == "nearby") { limit = 20; }
      float prod = state*25173+13849;
      state = prod-65536*floor(prod/65536);
      float j = i + floor(state*(limit-i)/65536);
      float k = perm[i]; perm[i] = perm[j]; perm[j] = k;
      float selected = perm[i];
      nYes = nYes + yes(selected);
      if (selected < 20) { nA = nA + 1; }
      addNode(gp, "s"+format(selected,0), [xx(selected),yy(selected)]);
    }
    info = "**Выборочный метод.** В учебной совокупности 40 человек, доля ответов «да» известна: 20/40 = 50%. В группе A ответили «да» 16 из 20, в группе B — 4 из 20.

";
    info = info + "Выборка №" + format(sd,0) + ": из A — " + format(nA,0) + ", из B — " + format(nn-nA,0) + ". Доля по выборке: " + format(nYes,0) + "/" + format(nn,0) + " = " + format(100*nYes/nn,0) + "%; доля в совокупности 50%.";
    if (mode == "nearby") { info = info + " Группа B вообще не попадает в отбор: эта ошибка отбора не исчезнет, если опросить больше людей только из A."; }
    else { info = info + " Отбор идёт без повторов из общего списка. Разные выборки могут давать разные оценки, хотя способ отбора не исключает ни одну группу."; }
    lastN = nn; lastS = sd; lastMode = mode;
  }
}
]
