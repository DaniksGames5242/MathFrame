[
description = "{info}"
field width = 20; field height = 10; camera type = fixed;
string mode="color"; string info=""; string upper=""; string lower=""; string label1=""; string label2="";
new UI { type = select; label = "Признак"; variable = mode; options = ("color","shape"); labels = ("Цвет","Форма: круг или нет"); default = "color" }
draw Text { name = "l1"; pos = (0,3); text = label1; size = 0.85 }
draw Text { name = "group1"; pos = (0,1.3); text = upper; size = 0.95 }
draw Text { name = "l2"; pos = (0,-0.5); text = label2; size = 0.85 }
draw Text { name = "group2"; pos = (0,-2.2); text = lower; size = 0.95 }
Update {
 if(mode=="color"){
   label1="Синие"; label2="Красные";
   upper="● синий круг   ■ синий квадрат"; lower="● красный круг   ▲ красный треугольник";
   info="Признак: цвет. Синих 2, красных 2. Синий круг и синий квадрат вместе, хотя имеют разную форму.";
 } else {
   label1="Круги"; label2="Не круги";
   upper="● синий круг   ● красный круг"; lower="■ синий квадрат   ▲ красный треугольник";
   info="Признак: форма. Кругов 2, остальных фигур 2. Синий круг и красный круг вместе, хотя имеют разный цвет.";
 }
}
]
