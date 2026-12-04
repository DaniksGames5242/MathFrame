[
description="{info}"
field width=18; field height=12;
show grid=false; show axes=false;
camera type=fixed;
float dm=0.5; float slope=0; float w=0.5; float px=-4; float py=0; float showP=1; float showIdeal=0; string info="";
new UI {name="r";type=slider;label="Разность наклонов линий";variable=dm;min=-1;max=1;step=0.25;default=0.5}
new UI {name="f";type=button;label="Пересечение в поле";action="dm=0.5; slope=0"}
new UI {name="i";type=button;label="Горизонтальные параллели";action="dm=0; slope=0"}
new UI {name="j";type=button;label="Наклонные параллели";action="dm=0; slope=0.5"}
new Curve {name="l1";type=parametric;x="18*t-9";y="slope*(18*t-9)";color=#3b82f6;thickness=3;segments=40}
new Curve {name="l2";type=parametric;x="18*t-9";y="(slope+dm)*(18*t-9)+2";color=#22c55e;thickness=3;segments=40}
new Point {name="P";pos=(-4,0);dynamic=false;collision=false;color=#f59e0b;text=true("P");active=showP > 0.5}
new Curve {name="dir";type=parametric;x="4+2.2*t";y="-3+2.2*slope*t";color=#f59e0b;thickness=4;segments=10;active=showIdeal > 0.5}
new Curve {name="d1";type=parametric;x="6.2-0.45*t";y="-3+2.2*slope+t*(0.2-0.45*slope)";color=#f59e0b;thickness=3;segments=4;active=showIdeal > 0.5}
new Curve {name="d2";type=parametric;x="6.2-0.45*t";y="-3+2.2*slope+t*(-0.2-0.45*slope)";color=#f59e0b;thickness=3;segments=4;active=showIdeal > 0.5}
Update {
 w=dm; showP=0; showIdeal=0; P.active=false;
 if(w==0){
   showIdeal=1;
   info="**Параллельные прямые.** Их проективное пересечение в направлении [1:" + format(slope,2) + ":0]. W = 0: это точка на бесконечности. Стрелка показывает направление, а не место точки.";
 } else {
   px=-2/w; py=slope*px;
   P.pos.x=px; P.pos.y=py;
   if(abs(px)<=8.8 && abs(py)<=5.8){showP=1; P.active=true;}
   info="**Конечное пересечение.** P = ("+format(px,2)+"; "+format(py,2)+"). Однородный представитель [−2:"+format(-2*slope,2)+":"+format(w,2)+"]. W ≠ 0, делим обе первые координаты на W.";
   if(showP<0.5){info=info+" Пересечение за краем рисунка, но оно конечное.";}
 }
}
]
