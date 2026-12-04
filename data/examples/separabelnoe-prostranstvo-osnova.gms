[
description = "{info}"
field width=18; field height=11; camera type=fixed;
show grid=false; show axes=false;
float choice0=0; float choice1=0;
float old=-1; string info=""; string tip="";
string title0=""; string title1=""; string title2=""; string title3="";
string mark0=""; string mark1=""; string mark2=""; string mark3=""; string mark4=""; string mark5=""; string mark6=""; string mark7=""; string mark8=""; string mark9=""; string mark10=""; string mark11="";
new UI {type=button; label="Обычная ℝ, D=ℚ"; action="choice0=0"}
new UI {type=button; label="Дискретная ℝ, D=ℚ"; action="choice0=1"}
new UI {type=button; label="Коконечная ℝ, D=ℕ"; action="choice0=2"}
new UI {type=button; label="Антидискретная ℝ, D={0}"; action="choice0=3"}
new UI {type=button; label="Шаг n=2"; action="choice1=0"}
new UI {type=button; label="Шаг n=4"; action="choice1=1"}
new UI {type=button; label="Шаг n=8"; action="choice1=2"}
new Point {name="p0"; pos=(0.5,2.7); dynamic=false; collision=false; active=false}
new Point {name="p1"; pos=(2.85,2.7); dynamic=false; collision=false; active=false}
new Point {name="p2"; pos=(5.2,2.7); dynamic=false; collision=false; active=false}
new Point {name="p3"; pos=(0.5,1.1); dynamic=false; collision=false; active=false}
new Point {name="p4"; pos=(2.85,1.1); dynamic=false; collision=false; active=false}
new Point {name="p5"; pos=(5.2,1.1); dynamic=false; collision=false; active=false}
new Point {name="p6"; pos=(0.5,-0.5); dynamic=false; collision=false; active=false}
new Point {name="p7"; pos=(2.85,-0.5); dynamic=false; collision=false; active=false}
new Point {name="p8"; pos=(5.2,-0.5); dynamic=false; collision=false; active=false}
new Point {name="p9"; pos=(0.5,-2.1000000000000005); dynamic=false; collision=false; active=false}
new Point {name="p10"; pos=(2.85,-2.1000000000000005); dynamic=false; collision=false; active=false}
new Point {name="p11"; pos=(5.2,-2.1000000000000005); dynamic=false; collision=false; active=false}
new Circle {name="ring0"; center="p0"; radius=.61; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring1"; center="p1"; radius=.61; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring2"; center="p2"; radius=.61; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring3"; center="p3"; radius=.61; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring4"; center="p4"; radius=.61; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring5"; center="p5"; radius=.61; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring6"; center="p6"; radius=.61; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring7"; center="p7"; radius=.61; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring8"; center="p8"; radius=.61; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring9"; center="p9"; radius=.61; color=#be123c; dynamic=false; interact=false; active=false}
new Circle {name="ring10"; center="p10"; radius=.61; color=#be123c; dynamic=false; interact=false; active=false}
new Circle {name="ring11"; center="p11"; radius=.61; color=#be123c; dynamic=false; interact=false; active=false}
draw Text {name="caption0"; pos=(-6.25,2.7); text=title0; size=.73}
draw Text {name="cell0"; pos=(0.5,2.7); text=mark0; size=.8}
draw Text {name="cell1"; pos=(2.85,2.7); text=mark1; size=.8}
draw Text {name="cell2"; pos=(5.2,2.7); text=mark2; size=.8}
draw Text {name="caption1"; pos=(-6.25,1.1); text=title1; size=.73}
draw Text {name="cell3"; pos=(0.5,1.1); text=mark3; size=.8}
draw Text {name="cell4"; pos=(2.85,1.1); text=mark4; size=.8}
draw Text {name="cell5"; pos=(5.2,1.1); text=mark5; size=.8}
draw Text {name="caption2"; pos=(-6.25,-0.5); text=title2; size=.73}
draw Text {name="cell6"; pos=(0.5,-0.5); text=mark6; size=.8}
draw Text {name="cell7"; pos=(2.85,-0.5); text=mark7; size=.8}
draw Text {name="cell8"; pos=(5.2,-0.5); text=mark8; size=.8}
draw Text {name="caption3"; pos=(-6.25,-2.1000000000000005); text=title3; size=.73}
draw Text {name="cell9"; pos=(0.5,-2.1000000000000005); text=mark9; size=.8}
draw Text {name="cell10"; pos=(2.85,-2.1000000000000005); text=mark10; size=.8}
draw Text {name="cell11"; pos=(5.2,-2.1000000000000005); text=mark11; size=.8}
draw Text {name="tip"; pos=(0,-4.75); text=tip; size=.75}
Update {
 float key=choice0*1+choice1*10;
 if(key!=old){
   if(choice0 == 0 && choice1 == 0){ info="Обычная ℝ: в (0;½) есть рациональное ¼. ℚ плотно."; title0="В интервале"; ring0.active=false; mark0="0"; ring1.active=true; mark1="1/4"; ring2.active=false; mark2="½"; title1="Свидетель в D"; ring3.active=false; mark3="0"; ring4.active=true; mark4="1/4"; ring5.active=false; mark5="½"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="У любого непустого открытого интервала есть рациональная точка."; }
   if(choice0 == 0 && choice1 == 1){ info="Обычная ℝ: в (0;¼) есть рациональное ⅛. ℚ плотно."; title0="В интервале"; ring0.active=false; mark0="0"; ring1.active=true; mark1="1/8"; ring2.active=false; mark2="¼"; title1="Свидетель в D"; ring3.active=false; mark3="0"; ring4.active=true; mark4="1/8"; ring5.active=false; mark5="¼"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="У любого непустого открытого интервала есть рациональная точка."; }
   if(choice0 == 0 && choice1 == 2){ info="Обычная ℝ: в (0;⅛) есть рациональное 1/16. ℚ плотно."; title0="В интервале"; ring0.active=false; mark0="0"; ring1.active=true; mark1="1/16"; ring2.active=false; mark2="⅛"; title1="Свидетель в D"; ring3.active=false; mark3="0"; ring4.active=true; mark4="1/16"; ring5.active=false; mark5="⅛"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="У любого непустого открытого интервала есть рациональная точка."; }
   if(choice0 == 1 && choice1 == 0){ info="Дискретная ℝ: {√2} открыто и не пересекается с ℚ. Пространство не сепарабельно."; title0="Открытый набор"; ring0.active=false; mark0="0"; ring1.active=false; mark1="1"; ring2.active=true; mark2="√2"; title1="В D и в наборе"; ring3.active=false; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2="Точка вне D"; ring6.active=false; mark6="0"; ring7.active=false; mark7="1"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Любое счётное D пропускает какую-то вещественную точку."; }
   if(choice0 == 1 && choice1 == 1){ info="Дискретная ℝ: {√2} открыто и не пересекается с ℚ. Пространство не сепарабельно."; title0="Открытый набор"; ring0.active=false; mark0="0"; ring1.active=false; mark1="1"; ring2.active=true; mark2="√2"; title1="В D и в наборе"; ring3.active=false; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2="Точка вне D"; ring6.active=false; mark6="0"; ring7.active=false; mark7="1"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Любое счётное D пропускает какую-то вещественную точку."; }
   if(choice0 == 1 && choice1 == 2){ info="Дискретная ℝ: {√2} открыто и не пересекается с ℚ. Пространство не сепарабельно."; title0="Открытый набор"; ring0.active=false; mark0="0"; ring1.active=false; mark1="1"; ring2.active=true; mark2="√2"; title1="В D и в наборе"; ring3.active=false; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2="Точка вне D"; ring6.active=false; mark6="0"; ring7.active=false; mark7="1"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Любое счётное D пропускает какую-то вещественную точку."; }
   if(choice0 == 2 && choice1 == 0){ info="Коконечная ℝ: из ℝ удалены 1,…,2; число 3 осталось и входит в ℕ. ℕ плотно."; title0="Контрольные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="2"; ring2.active=true; mark2="3"; title1="Не удалены"; ring3.active=false; mark3="1"; ring4.active=false; mark4="2"; ring5.active=true; mark5="3"; title2="Свидетель в D"; ring6.active=false; mark6="1"; ring7.active=false; mark7="2"; ring8.active=true; mark8="3"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Конечное удаление не исчерпывает бесконечное ℕ."; }
   if(choice0 == 2 && choice1 == 1){ info="Коконечная ℝ: из ℝ удалены 1,…,4; число 5 осталось и входит в ℕ. ℕ плотно."; title0="Контрольные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="4"; ring2.active=true; mark2="5"; title1="Не удалены"; ring3.active=false; mark3="1"; ring4.active=false; mark4="4"; ring5.active=true; mark5="5"; title2="Свидетель в D"; ring6.active=false; mark6="1"; ring7.active=false; mark7="4"; ring8.active=true; mark8="5"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Конечное удаление не исчерпывает бесконечное ℕ."; }
   if(choice0 == 2 && choice1 == 2){ info="Коконечная ℝ: из ℝ удалены 1,…,8; число 9 осталось и входит в ℕ. ℕ плотно."; title0="Контрольные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="8"; ring2.active=true; mark2="9"; title1="Не удалены"; ring3.active=false; mark3="1"; ring4.active=false; mark4="8"; ring5.active=true; mark5="9"; title2="Свидетель в D"; ring6.active=false; mark6="1"; ring7.active=false; mark7="8"; ring8.active=true; mark8="9"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Конечное удаление не исчерпывает бесконечное ℕ."; }
   if(choice0 == 3 && choice1 == 0){ info="Антидискретная ℝ: единственный непустой открытый набор ℝ содержит 0. {0} плотно."; title0="Открытый набор"; ring0.active=true; mark0="0"; ring1.active=true; mark1="1"; ring2.active=true; mark2="√2"; title1="Свидетель в D"; ring3.active=true; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Плотный набор не обязан быть бесконечным."; }
   if(choice0 == 3 && choice1 == 1){ info="Антидискретная ℝ: единственный непустой открытый набор ℝ содержит 0. {0} плотно."; title0="Открытый набор"; ring0.active=true; mark0="0"; ring1.active=true; mark1="1"; ring2.active=true; mark2="√2"; title1="Свидетель в D"; ring3.active=true; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Плотный набор не обязан быть бесконечным."; }
   if(choice0 == 3 && choice1 == 2){ info="Антидискретная ℝ: единственный непустой открытый набор ℝ содержит 0. {0} плотно."; title0="Открытый набор"; ring0.active=true; mark0="0"; ring1.active=true; mark1="1"; ring2.active=true; mark2="√2"; title1="Свидетель в D"; ring3.active=true; mark3="0"; ring4.active=false; mark4="1"; ring5.active=false; mark5="√2"; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Плотный набор не обязан быть бесконечным."; }
   old=key;
 }
}
]
