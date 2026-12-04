[
description = "{info}"
field width = 13; field height = 11;
camera type = fixed; drag smoothing = 0;
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }

float n = 3; float m = 3; float t = 5; float count = 0; float old = -1; string info = ""; string pairs = "";
draw Graph { name = "ok"; graph = "good"; nodeColor = #22c55e; nodeRadius = 19; labels = true; interactive = false; showWeights = false }
draw Graph { name = "other"; graph = "bad"; nodeColor = #94a3b8; nodeRadius = 19; labels = true; interactive = false; showWeights = false }
new UI { type = slider; label = "максимум первой команды"; variable = n; min = 2; max = 5; step = 1; default = 3 }
new UI { type = slider; label = "максимум второй команды"; variable = m; min = 2; max = 5; step = 1; default = 3 }
new UI { type = slider; label = "сумма очков"; variable = t; min = 2; max = 10; step = 1; default = 5 }
Update {
  float key = n*1000+m*100+t;
  if (key != old) {
    old = key; good = newGraph(); bad = newGraph(); count = 0; pairs = "";
    repeat(n) { float row = i+1;
      repeat(m) { float col = i+1; float v = row+col; float px = (col-(m+1)/2)*1.8; float py = ((n+1)/2-row)*1.6;
        string id = num(row,0)+":"+num(col,0);
        if (v == t) {
          addNode(good,id,[px,py],num(v,0));
          if (pairs != "") { pairs = pairs + ", "; }
          pairs = pairs + "(" + num(row,0) + "; " + num(col,0) + ")"; count = count+1;
        } else { addNode(bad,id,[px,py],num(v,0)); }
      }
    }
  }
  info = "Строки: 1…" + num(n,0) + " очков первой команды, столбцы: 1…" + num(m,0) + " очков второй. Всего проверено " + num(n*m,0) + " пар. Для суммы " + num(t,0) + " осталось " + num(count,0);
  if (count > 0) { info = info + ": " + pairs + "."; }
  else { info = info + ". Подходящих пар нет."; }
}
]