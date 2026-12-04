[
description="{info}"
field width=12;field height=9;camera type=fixed;
string info="";float a=0;float R=2;float H=1;float angle=2*pi;int mode=0;float vtop=0;
new UI {type=button;label="Целый цилиндр";action="a=0; H=1; angle=2*pi; mode=0"}
new UI {type=button;label="Полый цилиндр";action="a=1; H=1; angle=2*pi; mode=1"}
new UI {type=button;label="Половина оболочки";action="a=1; H=1; angle=pi; mode=2"}
new UI {type=button;label="Удвоить высоту";action="a=1; H=2; angle=pi; mode=3"}
new Curve {name="outer1";type=parametric;x="1.6*R*cos(angle*t)";y="-2+0.48*R*sin(angle*t)";segments=90;color=#2563eb;thickness=4}
new Curve {name="outer2";type=parametric;x="1.6*R*cos(angle*t)";y="vtop+0.48*R*sin(angle*t)";segments=90;color=#2563eb;thickness=4}
new Curve {name="inner1";type=parametric;x="1.6*a*cos(angle*t)";y="-2+0.48*a*sin(angle*t)";segments=90;color=#ea580c;thickness=3;active=a>0.5}
new Curve {name="inner2";type=parametric;x="1.6*a*cos(angle*t)";y="vtop+0.48*a*sin(angle*t)";segments=90;color=#ea580c;thickness=3;active=a>0.5}
new Point {name="O";pos=(0,-2);dynamic=false;collision=false;text=true("ось");color=#64748b}
new Point {name="U";pos=(0,0);dynamic=false;collision=false;active=false}
new Point {name="A";pos=(3.2,-2);dynamic=false;collision=false;active=false}
new Point {name="B";pos=(-3.2,-2);dynamic=false;collision=false;active=false}
new Point {name="P";pos=(3.2,0);dynamic=false;collision=false;active=false}
new Point {name="Q";pos=(-3.2,0);dynamic=false;collision=false;active=false}
new Point {name="IL";pos=(-1.6,0);dynamic=false;collision=false;active=false}
new Point {name="IR";pos=(1.6,0);dynamic=false;collision=false;active=false}
new Line {name="verticalAxis";pos=(O,U);interact=false;color=#94a3b8;thickness=2}
new Line {name="left";pos=(B,Q);interact=false;color=#2563eb;thickness=4}
new Line {name="right";pos=(A,P);interact=false;color=#2563eb;thickness=4}
new Line {name="topL";pos=(Q,IL);interact=false;color=#7c3aed;thickness=4;active=mode>=2}
new Line {name="topR";pos=(P,IR);interact=false;color=#7c3aed;thickness=4;active=mode>=2}
Update {
 vtop=-2+1.5*H;
 U.pos.y=vtop;P.pos.y=vtop;Q.pos.y=vtop;IL.pos.y=vtop;IR.pos.y=vtop;
 float volume=H*angle*(R*R-a*a)/2;
 string shape="4π";
 if(mode==1){shape="3π";}
 if(mode==2){shape="3π/2";}
 if(mode==3){shape="3π";}
 info="r от "+format(a,0)+" до "+format(R,0)+"; угол "+format(angle*180/pi,0)+"°; высота "+format(H,0)+". Объём "+shape+" ≈ "+format(volume,4)+".";
 if(a==0){info=info+" На оси r = 0 углы совпадают, но ось не имеет объёма.";}
}
]
