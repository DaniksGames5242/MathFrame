[
description="{info}"
field width=19; field height=11;
show grid=false; show axes=false;
camera type=fixed;
float q=0; float aW=1; float bW=1; float cW=1; float dW=1; string info="";
new UI {name="s";type=slider;label="Параметр проективного преобразования q";variable=q;min=-0.5;max=0.5;step=0.25;default=0}
new Curve {name="axis1";type=parametric;x="18*t-9";y="2";color=#64748b;segments=10}
new Curve {name="axis2";type=parametric;x="18*t-9";y="-2";color=#64748b;segments=10}
new Point {name="A";pos=(0,2);dynamic=false; text=true("A")}
new Point {name="B";pos=(1,2);dynamic=false; text=true("B")}
new Point {name="C";pos=(2,2);dynamic=false; text=true("C")}
new Point {name="D";pos=(3,2);dynamic=false; text=true("D")}
new Point {name="Ap";pos=(0,-2);dynamic=false; text=true("A′");color=#3b82f6}
new Point {name="Bp";pos=(1,-2);dynamic=false; text=true("B′");color=#3b82f6}
new Point {name="Cp";pos=(2,-2);dynamic=false; text=true("C′");color=#3b82f6;active=cW != 0}
new Point {name="Dp";pos=(3,-2);dynamic=false; text=true("D′");color=#3b82f6}
Function det(x,y,wx,wy){return x*wy-y*wx;}
Update {
 bW=1+q; cW=1+2*q; dW=1+3*q;
 Bp.pos.x=1/bW; Cp.active=cW!=0; if(cW!=0){Cp.pos.x=2/cW;}
 Dp.pos.x=3/dW;
 float cr=det(2,0,cW,aW)*det(3,1,dW,bW)/(det(2,1,cW,bW)*det(3,0,dW,aW));
 info="Преобразование x ↦ x/(1+qx), q = "+format(q,2)+". Двойное отношение = "+format(cr,4)+" как до преобразования (4/3), так и после.";
 if(cW==0){info=info+" C′ — точка на бесконечности; определители считаются в однородных координатах.";}
 else {info=info+" Образ C′ имеет конечную координату "+format(Cp.pos.x,2)+".";}
}
]
