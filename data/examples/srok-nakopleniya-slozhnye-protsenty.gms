[
description = "{info}"
field width = 28; field height = 14; camera type = fixed; drag smoothing = 0;
float rate = 10; float goal = 1300; float key = -1; string info = "";
show axes = true; show grid = true;
draw Graph { name = "acc"; graph = "balances"; nodeRadius = 4; nodeColor = #3b82f6; labels = false; interactive = false; showWeights = false }
func target(x) = goal/250;
draw Function { name = "aim"; f = "target"; xmin = 0; xmax = 13; color = #f97316; thickness = 2 }
new UI { type = slider; label = "процент за период"; variable = rate; min = 0; max = 20; step = 1; default = 10 }
new UI { type = slider; label = "цель при начальных 1000"; variable = goal; min = 800; max = 1500; step = 100; default = 1300 }
Update {
  float token = rate*2000+goal;
  if (key != token) {
    key = token; balances = newGraph(); float balance = 1000; float previous = 1000; float reached = -1; float lastBelow = 1000; float firstAt = 1000;
    repeat (14) {
      addNode(balances,"n"+format(i,0),[i,balance/250]);
      if (reached < 0 && balance + 0.000000001 >= goal) { reached = i; lastBelow = previous; firstAt = balance; }
      previous = balance; balance = balance*(1+rate/100);
    }
    if (goal <= 1000) { info = "Цель уже достигнута: 0 начислений; начальная сумма 1000."; }
    else {
      if (rate == 0) { info = "Ставка 0%: сумма остаётся 1000; цель " + format(goal,0) + " недостижима без пополнений."; }
      else {
        if (reached < 0) {
          balance = 1000; repeat (100) {
            if (reached < 0 && balance + 0.000000001 >= goal) { reached = i; lastBelow = previous; firstAt = balance; }
            previous = balance; balance = balance*(1+rate/100);
          }
        }
        info = "Минимум " + format(reached,0) + " — число начислений. До этого " + format(lastBelow,2) + " < " + format(goal,0) + "; затем " + format(firstAt,2) + " ≥ " + format(goal,0) + ". По горизонтали — номер начисления; по вертикали — сумма в делениях по 250.";
      }
    }
  }
}
]
