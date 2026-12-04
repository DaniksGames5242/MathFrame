[
description = "{info}"
field width = 17; field height = 10;
camera type = fixed;
float a=58; float b=67;float diff=-1;float aDiff=0;float bDiff=0;string info="";string formula="";string which="";
string aD0="";string bD0="";
string aD1="";string bD1="";
string aD2="";string bD2="";
string aD3="";string bD3="";
string aD4="";string bD4="";
string aD5="";string bD5="";
string aD6="";string bD6="";
new UI {type=slider; label="Первое число"; variable=a; min=0; max=1000000; step=1; default=58}
new UI {type=slider; label="Второе число"; variable=b; min=0; max=1000000; step=1; default=67}
new UI {type=button; label="99 и 100"; action="a=99; b=100"}
new UI {type=button; label="304 002 и 304 020"; action="a=304002; b=304020"}
new UI {type=button; label="Одинаковые числа"; action="a=582;b=582"}

draw Text {name="top0"; pos=(6.9,1.4); text=aD0; size=1}
draw Text {name="bottom0"; pos=(6.9,-0.8); text=bD0; size=1}

draw Text {name="top1"; pos=(4.800000000000001,1.4); text=aD1; size=1}
draw Text {name="bottom1"; pos=(4.800000000000001,-0.8); text=bD1; size=1}

draw Text {name="top2"; pos=(2.7,1.4); text=aD2; size=1}
draw Text {name="bottom2"; pos=(2.7,-0.8); text=bD2; size=1}

draw Text {name="top3"; pos=(0.5999999999999996,1.4); text=aD3; size=1}
draw Text {name="bottom3"; pos=(0.5999999999999996,-0.8); text=bD3; size=1}

draw Text {name="top4"; pos=(-1.5,1.4); text=aD4; size=1}
draw Text {name="bottom4"; pos=(-1.5,-0.8); text=bD4; size=1}

draw Text {name="top5"; pos=(-3.5999999999999996,1.4); text=aD5; size=1}
draw Text {name="bottom5"; pos=(-3.5999999999999996,-0.8); text=bD5; size=1}

draw Text {name="top6"; pos=(-5.700000000000001,1.4); text=aD6; size=1}
draw Text {name="bottom6"; pos=(-5.700000000000001,-0.8); text=bD6; size=1}
draw Text {name="largest"; pos=(0,3.55); text="Сравниваем слева направо"; size=0.85}
draw Text {name="conclusion"; pos=(0,-3.3); text=formula; size=0.98}
new Point {name="A"; pos=(6.1,2.4); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(7.7,2.4); active=false; collision=false; dynamic=false}
new Line {name="hint"; pos=(A,B); color=#ea580c; thickness=5}
Update{
 diff=-1;which="";
  aD0=""; bD0="";
 if(a >= 1 || 0 == 0){aD0=format(floor(a/1)%10,0);}
 if(b >= 1 || 0 == 0){bD0=format(floor(b/1)%10,0);}
 if(floor(a/1)%10!=floor(b/1)%10){diff=0; aDiff=floor(a/1)%10;bDiff=floor(b/1)%10;which="единицы";}
 aD1=""; bD1="";
 if(a >= 10 || 1 == 0){aD1=format(floor(a/10)%10,0);}
 if(b >= 10 || 1 == 0){bD1=format(floor(b/10)%10,0);}
 if(floor(a/10)%10!=floor(b/10)%10){diff=1; aDiff=floor(a/10)%10;bDiff=floor(b/10)%10;which="десятки";}
 aD2=""; bD2="";
 if(a >= 100 || 2 == 0){aD2=format(floor(a/100)%10,0);}
 if(b >= 100 || 2 == 0){bD2=format(floor(b/100)%10,0);}
 if(floor(a/100)%10!=floor(b/100)%10){diff=2; aDiff=floor(a/100)%10;bDiff=floor(b/100)%10;which="сотни";}
 aD3=""; bD3="";
 if(a >= 1000 || 3 == 0){aD3=format(floor(a/1000)%10,0);}
 if(b >= 1000 || 3 == 0){bD3=format(floor(b/1000)%10,0);}
 if(floor(a/1000)%10!=floor(b/1000)%10){diff=3; aDiff=floor(a/1000)%10;bDiff=floor(b/1000)%10;which="тысячи";}
 aD4=""; bD4="";
 if(a >= 10000 || 4 == 0){aD4=format(floor(a/10000)%10,0);}
 if(b >= 10000 || 4 == 0){bD4=format(floor(b/10000)%10,0);}
 if(floor(a/10000)%10!=floor(b/10000)%10){diff=4; aDiff=floor(a/10000)%10;bDiff=floor(b/10000)%10;which="десятки тысяч";}
 aD5=""; bD5="";
 if(a >= 100000 || 5 == 0){aD5=format(floor(a/100000)%10,0);}
 if(b >= 100000 || 5 == 0){bD5=format(floor(b/100000)%10,0);}
 if(floor(a/100000)%10!=floor(b/100000)%10){diff=5; aDiff=floor(a/100000)%10;bDiff=floor(b/100000)%10;which="сотни тысяч";}
 aD6=""; bD6="";
 if(a >= 1000000 || 6 == 0){aD6=format(floor(a/1000000)%10,0);}
 if(b >= 1000000 || 6 == 0){bD6=format(floor(b/1000000)%10,0);}
 if(floor(a/1000000)%10!=floor(b/1000000)%10){diff=6; aDiff=floor(a/1000000)%10;bDiff=floor(b/1000000)%10;which="миллионы";}
 float cx=6.9-2.1*diff;A.pos.x=cx-0.55;B.pos.x=cx+0.55;
 hint.active=diff>=0;string mark="=";
 if(a>b){mark=">";}
 if(a<b){mark="<";}
 formula=format(a,0)+" "+mark+" "+format(b,0);
 info=formula+". Все цифры одинаковы.";
 if(diff>=0){info=formula+". Первый различающийся разряд слева: "+which+". Здесь "+format(aDiff,0)+" "+mark+" "+format(bDiff,0)+".";}
}
]
