[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float w=5; float h=3; float st=1; string info=""; string caption=""; string len1=""; string len2="";
new UI {type=slider; label="Длина, см"; variable=w; min=1; max=8; step=1; default=5}
new UI {type=slider; label="Ширина, см"; variable=h; min=1; max=6; step=1; default=3}
new UI {type=button; label="Одна сторона"; action="st=1"}
new UI {type=button; label="Две стороны"; action="st=2"}
new UI {type=button; label="Три стороны"; action="st=3"}
new UI {type=button; label="Весь край"; action="st=4"}
new Point {name="A"; pos=(-2.5,-1.5); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(2.5,-1.5); active=false; collision=false; dynamic=false}
new Point {name="C"; pos=(2.5,1.5); active=false; collision=false; dynamic=false}
new Point {name="D"; pos=(-2.5,1.5); active=false; collision=false; dynamic=false}
new Line {name="ab"; pos=(A,B); color=#64748b; thickness=3}
new Line {name="bc"; pos=(B,C); color=#64748b; thickness=3}
new Line {name="cd"; pos=(C,D); color=#64748b; thickness=3}
new Line {name="da"; pos=(D,A); color=#64748b; thickness=3}
new Line {name="firstEdge"; pos=(A,B); color=#ea580c; thickness=6}
new Line {name="secondEdge"; pos=(B,C); color=#ea580c; thickness=6; active=false}
new Line {name="thirdEdge"; pos=(C,D); color=#ea580c; thickness=6; active=false}
new Line {name="fourthEdge"; pos=(D,A); color=#ea580c; thickness=6; active=false}
draw Text {name="one"; pos=(0,-h/2-0.8); text=len1; size=0.82}
draw Text {name="two"; pos=(w/2+1.15,0); text=len2; size=0.82}
draw Text {name="caption"; pos=(0,-4.65); text=caption; size=0.73}
Update {
 A.pos.x=-w/2;D.pos.x=-w/2;B.pos.x=w/2;C.pos.x=w/2;
 A.pos.y=-h/2;B.pos.y=-h/2;C.pos.y=h/2;D.pos.y=h/2;
 secondEdge.active=st>=2; thirdEdge.active=st>=3; fourthEdge.active=st>=4;
 len1=format(w,0)+" см"; len2=format(h,0)+" см";
 string sw=format(w,0);string sh=format(h,0);
 caption="Прошли одну сторону: "+len1+".";
 if(st == 2){caption="Две стороны: "+sw+" + "+sh+" = "+format(w+h,0)+" см.";}
 if(st == 3){caption="Три стороны: "+sw+" + "+sh+" + "+sw+" = "+format(2*w+h,0)+" см.";}
 if(st == 4){caption="Периметр: "+sw+" + "+sh+" + "+sw+" + "+sh+" = "+format(2*(w+h),0)+" см.";}
 info=caption;
}
]
