[
description = "{info}"
field width=18; field height=11; camera type=fixed;
show grid=false; show axes=false;
float choice0=0; float choice1=0;
float old=-1; string info=""; string tip="";
string title0=""; string title1=""; string title2=""; string title3="";
string mark0=""; string mark1=""; string mark2=""; string mark3=""; string mark4=""; string mark5=""; string mark6=""; string mark7=""; string mark8=""; string mark9=""; string mark10=""; string mark11="";
new UI {type=button; label="Обычная ℝ"; action="choice0=0"}
new UI {type=button; label="Дискретная ℝ"; action="choice0=1"}
new UI {type=button; label="Коконечная ℝ"; action="choice0=2"}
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
   if(choice0 == 0 && choice1 == 0){ info="Обычная ℝ: U2=(−½;½). В (−¼;¼) не входит."; title0="Пробные точки"; ring0.active=true; mark0="−¼"; ring1.active=true; mark1="0"; ring2.active=true; mark2="¼"; title1="Точки в Uₙ"; ring3.active=true; mark3="−¼"; ring4.active=true; mark4="0"; ring5.active=true; mark5="¼"; title2="Точки вне цели"; ring6.active=true; mark6="−¼"; ring7.active=false; mark7="0"; ring8.active=true; mark8="¼"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="При увеличении n открытые интервалы сужаются."; }
   if(choice0 == 0 && choice1 == 1){ info="Обычная ℝ: U4=(−¼;¼). В (−¼;¼) входит."; title0="Пробные точки"; ring0.active=true; mark0="−¼"; ring1.active=true; mark1="0"; ring2.active=true; mark2="¼"; title1="Точки в Uₙ"; ring3.active=false; mark3="−¼"; ring4.active=true; mark4="0"; ring5.active=false; mark5="¼"; title2="Точки вне цели"; ring6.active=false; mark6="−¼"; ring7.active=false; mark7="0"; ring8.active=false; mark8="¼"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="При увеличении n открытые интервалы сужаются."; }
   if(choice0 == 0 && choice1 == 2){ info="Обычная ℝ: U8=(−⅛;⅛). В (−¼;¼) входит."; title0="Пробные точки"; ring0.active=true; mark0="−¼"; ring1.active=true; mark1="0"; ring2.active=true; mark2="¼"; title1="Точки в Uₙ"; ring3.active=false; mark3="−¼"; ring4.active=true; mark4="0"; ring5.active=false; mark5="¼"; title2="Точки вне цели"; ring6.active=false; mark6="−¼"; ring7.active=false; mark7="0"; ring8.active=false; mark8="¼"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="При увеличении n открытые интервалы сужаются."; }
   if(choice0 == 1 && choice1 == 0){ info="Дискретная ℝ: {0} — локальная база в 0. Одного множества достаточно."; title0="Местные точки"; ring0.active=true; mark0="−1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="1"; title1="В локальной базе"; ring3.active=false; mark3=""; ring4.active=true; mark4="0"; ring5.active=false; mark5=""; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Для дискретной топологии менять масштаб необязательно."; }
   if(choice0 == 1 && choice1 == 1){ info="Дискретная ℝ: {0} — локальная база в 0. Одного множества достаточно."; title0="Местные точки"; ring0.active=true; mark0="−1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="1"; title1="В локальной базе"; ring3.active=false; mark3=""; ring4.active=true; mark4="0"; ring5.active=false; mark5=""; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Для дискретной топологии менять масштаб необязательно."; }
   if(choice0 == 1 && choice1 == 2){ info="Дискретная ℝ: {0} — локальная база в 0. Одного множества достаточно."; title0="Местные точки"; ring0.active=true; mark0="−1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="1"; title1="В локальной базе"; ring3.active=false; mark3=""; ring4.active=true; mark4="0"; ring5.active=false; mark5=""; title2=""; ring6.active=false; mark6=""; ring7.active=false; mark7=""; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Для дискретной топологии менять масштаб необязательно."; }
   if(choice0 == 2 && choice1 == 0){ info="Коконечная ℝ: U2=ℝ без {1,…,2} содержит √2. U2 не входит в ℝ без {√2}."; title0="Пробные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="√2"; title1="Точки в Uₙ"; ring3.active=false; mark3="1"; ring4.active=true; mark4="0"; ring5.active=true; mark5="√2"; title2="Точки вне цели"; ring6.active=false; mark6="1"; ring7.active=false; mark7="0"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Это пример ошибки; тот же приём с y исключает любую счётную базу."; }
   if(choice0 == 2 && choice1 == 1){ info="Коконечная ℝ: U4=ℝ без {1,…,4} содержит √2. U4 не входит в ℝ без {√2}."; title0="Пробные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="√2"; title1="Точки в Uₙ"; ring3.active=false; mark3="1"; ring4.active=true; mark4="0"; ring5.active=true; mark5="√2"; title2="Точки вне цели"; ring6.active=false; mark6="1"; ring7.active=false; mark7="0"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Это пример ошибки; тот же приём с y исключает любую счётную базу."; }
   if(choice0 == 2 && choice1 == 2){ info="Коконечная ℝ: U8=ℝ без {1,…,8} содержит √2. U8 не входит в ℝ без {√2}."; title0="Пробные точки"; ring0.active=true; mark0="1"; ring1.active=true; mark1="0"; ring2.active=true; mark2="√2"; title1="Точки в Uₙ"; ring3.active=false; mark3="1"; ring4.active=true; mark4="0"; ring5.active=true; mark5="√2"; title2="Точки вне цели"; ring6.active=false; mark6="1"; ring7.active=false; mark7="0"; ring8.active=true; mark8="√2"; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Это пример ошибки; тот же приём с y исключает любую счётную базу."; }
   old=key;
 }
}
]
