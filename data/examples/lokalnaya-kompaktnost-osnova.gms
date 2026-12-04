[
description = "{info}"
field width=18; field height=11; camera type=fixed;
show grid=false; show axes=false;
float choice0=0; float choice1=0;
float old=-1; string info=""; string tip="";
string title0=""; string title1=""; string title2=""; string title3="";
string mark0=""; string mark1=""; string mark2=""; string mark3=""; string mark4=""; string mark5=""; string mark6=""; string mark7=""; string mark8=""; string mark9=""; string mark10=""; string mark11="";
new UI {type=button; label="Вещественная прямая"; action="choice0=0"}
new UI {type=button; label="Рациональная прямая"; action="choice0=1"}
new UI {type=button; label="Радиус ½"; action="choice1=0"}
new UI {type=button; label="Радиус ¼"; action="choice1=1"}
new UI {type=button; label="Радиус ⅛"; action="choice1=2"}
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
   if(choice0 == 0 && choice1 == 0){ info="В ℝ: [-½;½] — компактная окрестность нуля."; title0="Отрезок в ℝ"; ring0.active=true; mark0="−½"; ring1.active=true; mark1="0"; ring2.active=true; mark2="½"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="½"; ring5.active=false; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=true; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Открытый интервал лежит внутри сегмента."; }
   if(choice0 == 0 && choice1 == 1){ info="В ℝ: [-¼;¼] — компактная окрестность нуля."; title0="Отрезок в ℝ"; ring0.active=true; mark0="−¼"; ring1.active=true; mark1="0"; ring2.active=true; mark2="¼"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="¼"; ring5.active=false; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=true; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Открытый интервал лежит внутри сегмента."; }
   if(choice0 == 0 && choice1 == 2){ info="В ℝ: [-⅛;⅛] — компактная окрестность нуля."; title0="Отрезок в ℝ"; ring0.active=true; mark0="−⅛"; ring1.active=true; mark1="0"; ring2.active=true; mark2="⅛"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="⅛"; ring5.active=false; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=true; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Открытый интервал лежит внутри сегмента."; }
   if(choice0 == 1 && choice1 == 0){ info="В ℚ: α=√2/4 лежит между 0 и ½, но не в ℚ. Компактной окрестности нуля нет."; title0="Отрезок в ℝ"; ring0.active=false; mark0="−½"; ring1.active=false; mark1="0"; ring2.active=false; mark2="½"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="½"; ring5.active=true; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=false; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Рациональные приближения к α входят в интервал."; }
   if(choice0 == 1 && choice1 == 1){ info="В ℚ: α=√2/8 лежит между 0 и ¼, но не в ℚ. Компактной окрестности нуля нет."; title0="Отрезок в ℝ"; ring0.active=false; mark0="−¼"; ring1.active=false; mark1="0"; ring2.active=false; mark2="¼"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="¼"; ring5.active=true; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=false; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Рациональные приближения к α входят в интервал."; }
   if(choice0 == 1 && choice1 == 2){ info="В ℚ: α=√2/16 лежит между 0 и ⅛, но не в ℚ. Компактной окрестности нуля нет."; title0="Отрезок в ℝ"; ring0.active=false; mark0="−⅛"; ring1.active=false; mark1="0"; ring2.active=false; mark2="⅛"; title1="Иррац. предел"; ring3.active=false; mark3="0"; ring4.active=false; mark4="⅛"; ring5.active=true; mark5="α"; title2="Комп. окрестность"; ring6.active=false; mark6=""; ring7.active=false; mark7="0"; ring8.active=false; mark8=""; title3=""; ring9.active=false; mark9=""; ring10.active=false; mark10=""; ring11.active=false; mark11=""; tip="Рациональные приближения к α входят в интервал."; }
   old=key;
 }
}
]
