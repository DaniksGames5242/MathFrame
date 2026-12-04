[
description="{info}"
field width = 17; field height = 11;
show grid = false; show axes = false;
camera type = fixed;
new UI {name="sh"; type=slider; label="Величина угла"; variable=H; min=0; max=180; step=5; default=60}
new UI {name="br"; type=button; label="Ноль справа"; action="sideN = 0"}
new UI {name="bl"; type=button; label="Ноль слева"; action="sideN = 1"}
float H=60; float sideN=0; float p=pi/3; float q=0; string info="";
new Curve {name="rim"; type=parametric; x="4.8*cos(pi*t)"; y="-2.7+4.8*sin(pi*t)"; color=#64748b; active=true; thickness=2; segments=100}
new Curve {name="axis"; type=parametric; x="9.6*t-4.8"; y="-2.7"; color=#64748b; active=true; thickness=2; segments=100}
new Curve {name="base"; type=parametric; x="5.1*t*cos(q)"; y="-2.7+5.1*t*sin(q)"; color=#3b82f6; active=true; thickness=3; segments=100}
new Curve {name="arm"; type=parametric; x="5.1*t*cos(p)"; y="-2.7+5.1*t*sin(p)"; color=#f59e0b; active=true; thickness=3; segments=100}
new Curve {name="arc"; type=parametric; x="1.25*cos(q+(p-q)*t)"; y="-2.7+1.25*sin(q+(p-q)*t)"; color=#f59e0b; active=true; thickness=3; segments=100}
new Curve {name="tk0"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(0*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(0*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o0"; pos=(5.35*cos(0*pi/180),-2.7+5.35*sin(0*pi/180)); text="0"; size=0.8; color=#3b82f6}
draw Text {name="i0"; pos=(3.85*cos(0*pi/180),-2.7+3.85*sin(0*pi/180)); text="180"; size=0.8; color=#22c55e}
new Curve {name="tk5"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(5*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(5*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk10"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(10*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(10*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk15"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(15*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(15*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk20"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(20*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(20*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk25"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(25*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(25*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk30"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(30*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(30*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o30"; pos=(5.35*cos(30*pi/180),-2.7+5.35*sin(30*pi/180)); text="30"; size=0.8; color=#3b82f6}
draw Text {name="i30"; pos=(3.85*cos(30*pi/180),-2.7+3.85*sin(30*pi/180)); text="150"; size=0.8; color=#22c55e}
new Curve {name="tk35"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(35*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(35*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk40"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(40*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(40*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk45"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(45*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(45*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk50"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(50*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(50*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk55"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(55*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(55*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk60"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(60*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(60*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o60"; pos=(5.35*cos(60*pi/180),-2.7+5.35*sin(60*pi/180)); text="60"; size=0.8; color=#3b82f6}
draw Text {name="i60"; pos=(3.85*cos(60*pi/180),-2.7+3.85*sin(60*pi/180)); text="120"; size=0.8; color=#22c55e}
new Curve {name="tk65"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(65*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(65*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk70"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(70*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(70*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk75"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(75*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(75*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk80"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(80*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(80*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk85"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(85*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(85*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk90"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(90*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(90*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o90"; pos=(5.35*cos(90*pi/180),-2.7+5.35*sin(90*pi/180)); text="90"; size=0.8; color=#3b82f6}
draw Text {name="i90"; pos=(3.85*cos(90*pi/180),-2.7+3.85*sin(90*pi/180)); text="90"; size=0.8; color=#22c55e}
new Curve {name="tk95"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(95*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(95*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk100"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(100*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(100*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk105"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(105*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(105*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk110"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(110*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(110*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk115"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(115*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(115*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk120"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(120*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(120*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o120"; pos=(5.35*cos(120*pi/180),-2.7+5.35*sin(120*pi/180)); text="120"; size=0.8; color=#3b82f6}
draw Text {name="i120"; pos=(3.85*cos(120*pi/180),-2.7+3.85*sin(120*pi/180)); text="60"; size=0.8; color=#22c55e}
new Curve {name="tk125"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(125*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(125*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk130"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(130*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(130*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk135"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(135*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(135*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk140"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(140*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(140*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk145"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(145*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(145*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk150"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(150*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(150*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o150"; pos=(5.35*cos(150*pi/180),-2.7+5.35*sin(150*pi/180)); text="150"; size=0.8; color=#3b82f6}
draw Text {name="i150"; pos=(3.85*cos(150*pi/180),-2.7+3.85*sin(150*pi/180)); text="30"; size=0.8; color=#22c55e}
new Curve {name="tk155"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(155*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(155*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk160"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(160*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(160*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk165"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(165*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(165*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk170"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(170*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(170*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk175"; type=parametric; x="(4.65+(4.8-4.65)*t)*cos(175*pi/180)"; y="-2.7+(4.65+(4.8-4.65)*t)*sin(175*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
new Curve {name="tk180"; type=parametric; x="(4.4+(4.8-4.4)*t)*cos(180*pi/180)"; y="-2.7+(4.4+(4.8-4.4)*t)*sin(180*pi/180)"; color=#64748b; active=true; thickness=2; segments=3}
draw Text {name="o180"; pos=(5.35*cos(180*pi/180),-2.7+5.35*sin(180*pi/180)); text="180"; size=0.8; color=#3b82f6}
draw Text {name="i180"; pos=(3.85*cos(180*pi/180),-2.7+3.85*sin(180*pi/180)); text="0"; size=0.8; color=#22c55e}
Update {
 p=H*pi/180; q=0; string start="справа"; string axis="синюю внешнюю";
 if (sideN > 0) { p=pi-p; q=pi; start="слева"; axis="зелёную внутреннюю"; }
 info = "**Ноль " + start + ".** Читаем " + axis + " шкалу: угол = " + format(H,0) + "°. На другой шкале у той же отметки = " + format(180-H,0) + "°."; }
]
