[
description = "{info}"
field width=18; field height=11; camera type=fixed;
show grid=false; show axes=false;
float choice0=0; float choice1=5;
float old=-1; string info=""; string tip="";
string title0=""; string title1=""; string title2=""; string title3="";
new UI {type=button; label="Цепочка"; action="choice0=0"}
new UI {type=button; label="Разбиение"; action="choice0=1"}
new UI {type=button; label="Дискретная"; action="choice0=2"}
new UI {type=button; label="Антидискретная"; action="choice0=3"}
new UI {type=button; label="Множество {A}"; action="choice1=0"}
new UI {type=button; label="Множество {B}"; action="choice1=1"}
new UI {type=button; label="Множество {B,C}"; action="choice1=2"}
new UI {type=button; label="Пустое множество"; action="choice1=3"}
new UI {type=button; label="Всё пространство"; action="choice1=4"}
new UI {type=button; label="Множество {A,C}"; action="choice1=5"}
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
new Circle {name="ring0"; center="p0"; radius=.54; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring1"; center="p1"; radius=.54; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring2"; center="p2"; radius=.54; color=#2563eb; dynamic=false; interact=false; active=false}
new Circle {name="ring3"; center="p3"; radius=.54; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring4"; center="p4"; radius=.54; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring5"; center="p5"; radius=.54; color=#16a34a; dynamic=false; interact=false; active=false}
new Circle {name="ring6"; center="p6"; radius=.54; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring7"; center="p7"; radius=.54; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring8"; center="p8"; radius=.54; color=#ea580c; dynamic=false; interact=false; active=false}
new Circle {name="ring9"; center="p9"; radius=.54; color=#be123c; dynamic=false; interact=false; active=false}
new Circle {name="ring10"; center="p10"; radius=.54; color=#be123c; dynamic=false; interact=false; active=false}
new Circle {name="ring11"; center="p11"; radius=.54; color=#be123c; dynamic=false; interact=false; active=false}
draw Text {name="caption0"; pos=(-6.55,2.7); text=title0; size=.73}
draw Text {name="cell0"; pos=(0.5,2.7); text="A"; size=.8}
draw Text {name="cell1"; pos=(2.85,2.7); text="B"; size=.8}
draw Text {name="cell2"; pos=(5.2,2.7); text="C"; size=.8}
draw Text {name="caption1"; pos=(-6.55,1.1); text=title1; size=.73}
draw Text {name="cell3"; pos=(0.5,1.1); text="A"; size=.8}
draw Text {name="cell4"; pos=(2.85,1.1); text="B"; size=.8}
draw Text {name="cell5"; pos=(5.2,1.1); text="C"; size=.8}
draw Text {name="caption2"; pos=(-6.55,-0.5); text=title2; size=.73}
draw Text {name="cell6"; pos=(0.5,-0.5); text="A"; size=.8}
draw Text {name="cell7"; pos=(2.85,-0.5); text="B"; size=.8}
draw Text {name="cell8"; pos=(5.2,-0.5); text="C"; size=.8}
draw Text {name="caption3"; pos=(-6.55,-2.1000000000000005); text=title3; size=.73}
draw Text {name="cell9"; pos=(0.5,-2.1000000000000005); text="A"; size=.8}
draw Text {name="cell10"; pos=(2.85,-2.1000000000000005); text="B"; size=.8}
draw Text {name="cell11"; pos=(5.2,-2.1000000000000005); text="C"; size=.8}
draw Text {name="tip"; pos=(0,-4.75); text=tip; size=.75}
Update {
 float key=choice0*1+choice1*10;
 if(key!=old){
   if(choice0 == 0 && choice1 == 0){ info="Цепочка. Множество {A}. Внутренность: {A}. Внутренность: {A}. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=true; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 0 && choice1 == 1){ info="Цепочка. Множество {B}. Внутренность: ∅. Внутренность: ∅. Замыкание: {B,C}."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 0 && choice1 == 2){ info="Цепочка. Множество {B,C}. Внутренность: ∅. Внутренность: ∅. Замыкание: {B,C}."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 0 && choice1 == 3){ info="Цепочка. Множество ∅. Внутренность: ∅. Внутренность: ∅. Замыкание: ∅."; title0="Множество"; ring0.active=false; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=false; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 0 && choice1 == 4){ info="Цепочка. Множество X. Внутренность: X. Внутренность: X. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=true; ring5.active=true; title2="Внутренность"; ring6.active=true; ring7.active=true; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 0 && choice1 == 5){ info="Цепочка. Множество {A,C}. Внутренность: {A}. Внутренность: {A}. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=true; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 0){ info="Разбиение. Множество {A}. Внутренность: ∅. Внутренность: ∅. Замыкание: {A,B}."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 1){ info="Разбиение. Множество {B}. Внутренность: ∅. Внутренность: ∅. Замыкание: {A,B}."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 2){ info="Разбиение. Множество {B,C}. Внутренность: {C}. Внутренность: {C}. Замыкание: X."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=true; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 3){ info="Разбиение. Множество ∅. Внутренность: ∅. Внутренность: ∅. Замыкание: ∅."; title0="Множество"; ring0.active=false; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=false; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 4){ info="Разбиение. Множество X. Внутренность: X. Внутренность: X. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=true; ring5.active=true; title2="Внутренность"; ring6.active=true; ring7.active=true; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 1 && choice1 == 5){ info="Разбиение. Множество {A,C}. Внутренность: {C}. Внутренность: {C}. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=true; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 0){ info="Дискретная. Множество {A}. Внутренность: {A}. Внутренность: {A}. Замыкание: {A}."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=true; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=false; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 1){ info="Дискретная. Множество {B}. Внутренность: {B}. Внутренность: {B}. Замыкание: {B}."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=true; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=true; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=true; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 2){ info="Дискретная. Множество {B,C}. Внутренность: {B,C}. Внутренность: {B,C}. Замыкание: {B,C}."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=true; ring5.active=true; title2="Внутренность"; ring6.active=false; ring7.active=true; ring8.active=true; title3="Замыкание"; ring9.active=false; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 3){ info="Дискретная. Множество ∅. Внутренность: ∅. Внутренность: ∅. Замыкание: ∅."; title0="Множество"; ring0.active=false; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=false; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 4){ info="Дискретная. Множество X. Внутренность: X. Внутренность: X. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=true; ring5.active=true; title2="Внутренность"; ring6.active=true; ring7.active=true; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 2 && choice1 == 5){ info="Дискретная. Множество {A,C}. Внутренность: {A,C}. Внутренность: {A,C}. Замыкание: {A,C}."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=false; ring5.active=true; title2="Внутренность"; ring6.active=true; ring7.active=false; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=false; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 0){ info="Антидискретная. Множество {A}. Внутренность: ∅. Внутренность: ∅. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 1){ info="Антидискретная. Множество {B}. Внутренность: ∅. Внутренность: ∅. Замыкание: X."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 2){ info="Антидискретная. Множество {B,C}. Внутренность: ∅. Внутренность: ∅. Замыкание: X."; title0="Множество"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 3){ info="Антидискретная. Множество ∅. Внутренность: ∅. Внутренность: ∅. Замыкание: ∅."; title0="Множество"; ring0.active=false; ring1.active=false; ring2.active=false; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=false; ring10.active=false; ring11.active=false; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 4){ info="Антидискретная. Множество X. Внутренность: X. Внутренность: X. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Внутренность"; ring3.active=true; ring4.active=true; ring5.active=true; title2="Внутренность"; ring6.active=true; ring7.active=true; ring8.active=true; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   if(choice0 == 3 && choice1 == 5){ info="Антидискретная. Множество {A,C}. Внутренность: ∅. Внутренность: ∅. Замыкание: X."; title0="Множество"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Внутренность"; ring3.active=false; ring4.active=false; ring5.active=false; title2="Внутренность"; ring6.active=false; ring7.active=false; ring8.active=false; title3="Замыкание"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Обведённые точки входят в строку."; }
   old=key;
 }
}
]
