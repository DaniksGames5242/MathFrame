[
description = "{info}"
field width = 16; field height = 11; camera type = fixed;
float mLeft=2; float mRight=5; float tilt=0; string info=""; string tLeft=""; string tRight="";
new UI {type=slider; label="Масса слева, кг"; variable=mLeft; min=1; max=8; step=1; default=2}
new UI {type=slider; label="Масса справа, кг"; variable=mRight; min=1; max=8; step=1; default=5}
new Point {name="middle"; pos=(0,0.7); dynamic=false; collision=false; active=false}
new Point {name="feet"; pos=(0,-2.8); dynamic=false; collision=false; active=false}
new Point {name="L"; pos=(-4,1.3); dynamic=false; collision=false; active=false}
new Point {name="R"; pos=(4,0.1); dynamic=false; collision=false; active=false}
new Point {name="LL"; pos=(-4,0.1); dynamic=false; collision=false; active=false}
new Point {name="RR"; pos=(4,-1.1); dynamic=false; collision=false; active=false}
new Point {name="L0"; pos=(-5.6,0.1); dynamic=false; collision=false; active=false}
new Point {name="L1"; pos=(-2.4,0.1); dynamic=false; collision=false; active=false}
new Point {name="R0"; pos=(2.4,-1.1); dynamic=false; collision=false; active=false}
new Point {name="R1"; pos=(5.6,-1.1); dynamic=false; collision=false; active=false}
new Line {name="beam"; pos=(L,R); color=#334155; thickness=5}
new Line {name="stand"; pos=(middle,feet); color=#334155; thickness=5}
new Line {name="cordLeft"; pos=(L,LL); color=#334155; thickness=2}
new Line {name="cordRight"; pos=(R,RR); color=#334155; thickness=2}
new Line {name="leftPan"; pos=(L0,L1); color=#2563eb; thickness=7}
new Line {name="rightPan"; pos=(R0,R1); color=#ea580c; thickness=7}
draw Text {name="leftText"; pos=(-4,tilt+0.2); text=tLeft; size=0.84}
draw Text {name="rightText"; pos=(4,-tilt+0.2); text=tRight; size=0.84}
Update {
 tilt=0.21*(mRight-mLeft);
 L.pos.y=0.7+tilt; R.pos.y=0.7-tilt;
 LL.pos.y=-0.5+tilt; L0.pos.y=-0.5+tilt; L1.pos.y=-0.5+tilt;
 RR.pos.y=-0.5-tilt; R0.pos.y=-0.5-tilt; R1.pos.y=-0.5-tilt;
 tLeft=format(mLeft,0)+" кг"; tRight=format(mRight,0)+" кг";
 info="Слева "+tLeft+", справа "+tRight+". Весы уравновешены.";
 if(mRight>mLeft){info="Правая чаша тяжелее на "+format(mRight-mLeft,0)+" кг и опускается.";}
 if(mRight<mLeft){info="Левая чаша тяжелее на "+format(mLeft-mRight,0)+" кг и опускается.";}
}
]
