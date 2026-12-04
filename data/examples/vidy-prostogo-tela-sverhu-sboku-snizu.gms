[
description="{info}";field width=21;field height=14;camera type=fixed;
float mode=0;float h=2;float shown=1;string info="";
new Point{name="L0";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L1";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L2";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L3";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L4";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L5";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L6";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="L7";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="Lline0";pos=(L0,L1);color=#64748b;thickness=2;active=true}
new Line{name="Lline1";pos=(L1,L2);color=#64748b;thickness=2;active=true}
new Line{name="Lline2";pos=(L2,L3);color=#64748b;thickness=2;active=true}
new Line{name="Lline3";pos=(L3,L0);color=#64748b;thickness=2;active=true}
new Line{name="Lline4";pos=(L4,L5);color=#64748b;thickness=2;active=true}
new Line{name="Lline5";pos=(L5,L6);color=#64748b;thickness=2;active=true}
new Line{name="Lline6";pos=(L6,L7);color=#64748b;thickness=2;active=true}
new Line{name="Lline7";pos=(L7,L4);color=#64748b;thickness=2;active=true}
new Line{name="Lline8";pos=(L0,L4);color=#64748b;thickness=2;active=true}
new Line{name="Lline9";pos=(L1,L5);color=#64748b;thickness=2;active=true}
new Line{name="Lline10";pos=(L2,L6);color=#64748b;thickness=2;active=true}
new Line{name="Lline11";pos=(L3,L7);color=#64748b;thickness=2;active=true}
new Point{name="U0";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U1";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U2";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U3";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U4";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U5";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U6";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="U7";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="Uline0";pos=(U0,U1);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline1";pos=(U1,U2);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline2";pos=(U2,U3);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline3";pos=(U3,U0);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline4";pos=(U4,U5);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline5";pos=(U5,U6);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline6";pos=(U6,U7);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline7";pos=(U7,U4);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline8";pos=(U0,U4);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline9";pos=(U1,U5);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline10";pos=(U2,U6);color=#f97316;thickness=2;active=h>0}
new Line{name="Uline11";pos=(U3,U7);color=#f97316;thickness=2;active=h>0}
new Point{name="R0";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="R1";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="R2";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="R3";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="Rline0";pos=(R0,R1);color=#3b82f6;thickness=3;active=true}
new Line{name="Rline1";pos=(R1,R2);color=#3b82f6;thickness=3;active=true}
new Line{name="Rline2";pos=(R2,R3);color=#3b82f6;thickness=3;active=true}
new Line{name="Rline3";pos=(R3,R0);color=#3b82f6;thickness=3;active=true}
new Point{name="T0";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T1";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T2";pos=(0,0);dynamic=false;collision=false;active=false}
new Point{name="T3";pos=(0,0);dynamic=false;collision=false;active=false}
new Line{name="Tline0";pos=(T0,T1);color=#f97316;thickness=3;active=shown>0}
new Line{name="Tline1";pos=(T1,T2);color=#f97316;thickness=3;active=shown>0}
new Line{name="Tline2";pos=(T2,T3);color=#f97316;thickness=3;active=shown>0}
new Line{name="Tline3";pos=(T3,T0);color=#f97316;thickness=3;active=shown>0}
new UI{type=button;label="Вид сверху";action="mode=0"}
new UI{type=button;label="Вид спереди";action="mode=1"}
new UI{type=button;label="Вид справа";action="mode=2"}
new UI{type=button;label="Вид снизу";action="mode=3"}
new UI{type=slider;label="Высота выступа";variable=h;min=0;max=3;step=1;default=2}
Update{
L0.pos.x=-8+0.78*(0)+0.48*(0);
L0.pos.y=-2+0.35*(0)+(0);
L1.pos.x=-8+0.78*(6)+0.48*(0);
L1.pos.y=-2+0.35*(0)+(0);
L2.pos.x=-8+0.78*(6)+0.48*(4);
L2.pos.y=-2+0.35*(4)+(0);
L3.pos.x=-8+0.78*(0)+0.48*(4);
L3.pos.y=-2+0.35*(4)+(0);
L4.pos.x=-8+0.78*(0)+0.48*(0);
L4.pos.y=-2+0.35*(0)+(2);
L5.pos.x=-8+0.78*(6)+0.48*(0);
L5.pos.y=-2+0.35*(0)+(2);
L6.pos.x=-8+0.78*(6)+0.48*(4);
L6.pos.y=-2+0.35*(4)+(2);
L7.pos.x=-8+0.78*(0)+0.48*(4);
L7.pos.y=-2+0.35*(4)+(2);
U0.pos.x=-8+0.78*(0)+0.48*(1);
U0.pos.y=-2+0.35*(1)+(2);
U1.pos.x=-8+0.78*(2)+0.48*(1);
U1.pos.y=-2+0.35*(1)+(2);
U2.pos.x=-8+0.78*(2)+0.48*(3);
U2.pos.y=-2+0.35*(3)+(2);
U3.pos.x=-8+0.78*(0)+0.48*(3);
U3.pos.y=-2+0.35*(3)+(2);
U4.pos.x=-8+0.78*(0)+0.48*(1);
U4.pos.y=-2+0.35*(1)+(2+h);
U5.pos.x=-8+0.78*(2)+0.48*(1);
U5.pos.y=-2+0.35*(1)+(2+h);
U6.pos.x=-8+0.78*(2)+0.48*(3);
U6.pos.y=-2+0.35*(3)+(2+h);
U7.pos.x=-8+0.78*(0)+0.48*(3);
U7.pos.y=-2+0.35*(3)+(2+h);
float w=6;float base=4;float left=0;float bottom=1;float top=3;shown=1;if(h==0 || mode==3){shown=0;}
info="Вид сверху: основание 6 × 4, оранжевый выступ виден как прямоугольник 2 × 2. Высота на этот вид не переносится.";
if(mode==1){base=2;bottom=2;top=2+h;info="Вид спереди: ширина 6; высота основания 2, полная высота выступа "+format(2+h,0)+".";}
if(mode==2){w=4;base=2;left=1;bottom=2;top=2+h;info="Вид справа: глубина 4; выступ занимает средние 2 единицы, полная высота "+format(2+h,0)+".";}
if(mode==3){info="Вид снизу: видна только нижняя грань 6 × 4; выступ скрыт основанием.";}
if(h==0 && mode==0){info="Вид сверху: без выступа виден один прямоугольник 6 × 4.";}
R0.pos.x=2+0*w;R0.pos.y=-2+0*base;
T0.pos.x=2+left+0*2;T0.pos.y=-2+bottom;
R1.pos.x=2+1*w;R1.pos.y=-2+0*base;
T1.pos.x=2+left+1*2;T1.pos.y=-2+bottom;
R2.pos.x=2+1*w;R2.pos.y=-2+1*base;
T2.pos.x=2+left+1*2;T2.pos.y=-2+top;
R3.pos.x=2+0*w;R3.pos.y=-2+1*base;
T3.pos.x=2+left+0*2;T3.pos.y=-2+top;
if(mode==1 || mode==2){T0.pos.y=0;T1.pos.y=0;T2.pos.y=h;T3.pos.y=h;}
}
]
