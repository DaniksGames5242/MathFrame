[
description = "{info}"
field width=18; field height=11; camera type=fixed;
show grid=false; show axes=false;
float choice0=0; float choice1=0;
float old=-1; string info=""; string tip="";
string title0=""; string title1=""; string title2=""; string title3="";
new UI {type=button; label="Цепочка"; action="choice0=0"}
new UI {type=button; label="Разбиение"; action="choice0=1"}
new UI {type=button; label="Дискретная"; action="choice0=2"}
new UI {type=button; label="Антидискретная"; action="choice0=3"}
new UI {type=button; label="Подпространство {B,C}"; action="choice1=0"}
new UI {type=button; label="Подпространство {A,C}"; action="choice1=1"}
new UI {type=button; label="Подпространство {A,B}"; action="choice1=2"}
new UI {type=button; label="Подпространство X"; action="choice1=3"}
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
   if(choice0 == 0 && choice1 == 0){ info="Цепочка. Подпространство {B,C}. Открытые в нём: ∅, {B}, {B,C}."; title0="Подпространство"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=false; ring4.active=true; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=true; ring8.active=true; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 0 && choice1 == 1){ info="Цепочка. Подпространство {A,C}. Открытые в нём: ∅, {A}, {A,C}."; title0="Подпространство"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=true; ring7.active=false; ring8.active=true; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 0 && choice1 == 2){ info="Цепочка. Подпространство {A,B}. Открытые в нём: ∅, {A}, {A,B}."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=false; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=true; ring7.active=true; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 0 && choice1 == 3){ info="Цепочка. Подпространство X. Открытые в нём: ∅, {A}, {A,B}, X."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=true; ring7.active=true; ring8.active=false; title3="Открыто в нём"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 1 && choice1 == 0){ info="Разбиение. Подпространство {B,C}. Открытые в нём: ∅, {B}, {C}, {B,C}."; title0="Подпространство"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=false; ring4.active=true; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Открыто в нём"; ring9.active=false; ring10.active=true; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 1 && choice1 == 1){ info="Разбиение. Подпространство {A,C}. Открытые в нём: ∅, {A}, {C}, {A,C}."; title0="Подпространство"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Открыто в нём"; ring9.active=true; ring10.active=false; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 1 && choice1 == 2){ info="Разбиение. Подпространство {A,B}. Открытые в нём: ∅, {A,B}."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=false; title1="Открыто в нём"; ring3.active=true; ring4.active=true; ring5.active=false; title2=""; ring6.active=false; ring7.active=false; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 1 && choice1 == 3){ info="Разбиение. Подпространство X. Открытые в нём: ∅, {A,B}, {C}, X."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=true; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Открыто в нём"; ring9.active=true; ring10.active=true; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 2 && choice1 == 0){ info="Дискретная. Подпространство {B,C}. Открытые в нём: ∅, {B}, {C}, {B,C}."; title0="Подпространство"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=false; ring4.active=true; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Открыто в нём"; ring9.active=false; ring10.active=true; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 2 && choice1 == 1){ info="Дискретная. Подпространство {A,C}. Открытые в нём: ∅, {A}, {C}, {A,C}."; title0="Подпространство"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=false; ring8.active=true; title3="Открыто в нём"; ring9.active=true; ring10.active=false; ring11.active=true; tip="Пустое множество также открыто."; }
   if(choice0 == 2 && choice1 == 2){ info="Дискретная. Подпространство {A,B}. Открытые в нём: ∅, {A}, {B}, {A,B}."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=false; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=true; ring8.active=false; title3="Открыто в нём"; ring9.active=true; ring10.active=true; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 2 && choice1 == 3){ info="Дискретная. Подпространство X. Открытые в нём: ∅, {A}, {B}, {A,B}, {C}, {A,C}, {B,C}, X."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=false; title2="Открыто в нём"; ring6.active=false; ring7.active=true; ring8.active=false; title3="Открыто в нём"; ring9.active=true; ring10.active=true; ring11.active=false; tip="Показаны первые ненулевые открытые наборы."; }
   if(choice0 == 3 && choice1 == 0){ info="Антидискретная. Подпространство {B,C}. Открытые в нём: ∅, {B,C}."; title0="Подпространство"; ring0.active=false; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=false; ring4.active=true; ring5.active=true; title2=""; ring6.active=false; ring7.active=false; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 3 && choice1 == 1){ info="Антидискретная. Подпространство {A,C}. Открытые в нём: ∅, {A,C}."; title0="Подпространство"; ring0.active=true; ring1.active=false; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=false; ring5.active=true; title2=""; ring6.active=false; ring7.active=false; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 3 && choice1 == 2){ info="Антидискретная. Подпространство {A,B}. Открытые в нём: ∅, {A,B}."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=false; title1="Открыто в нём"; ring3.active=true; ring4.active=true; ring5.active=false; title2=""; ring6.active=false; ring7.active=false; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   if(choice0 == 3 && choice1 == 3){ info="Антидискретная. Подпространство X. Открытые в нём: ∅, X."; title0="Подпространство"; ring0.active=true; ring1.active=true; ring2.active=true; title1="Открыто в нём"; ring3.active=true; ring4.active=true; ring5.active=true; title2=""; ring6.active=false; ring7.active=false; ring8.active=false; title3=""; ring9.active=false; ring10.active=false; ring11.active=false; tip="Пустое множество также открыто."; }
   old=key;
 }
}
]
