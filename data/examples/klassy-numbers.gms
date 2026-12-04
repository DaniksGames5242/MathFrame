[
description = "{info}"
field width = 14; field height = 7; camera type = fixed; drag smoothing = 0;
show axes = false; show grid = false;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }

float n=504209; float live=504209; float old=504209;
string sample="a"; string oldSample="a"; string info1=""; string info2=""; string info3="";
new UI { type = slider; label = "Произвольное число"; variable = n; min = 0; max = 999999999; step = 1; default = 504209 }
new UI {type=select; label="Перейти к примеру"; variable=sample; options=("a","b","k","bnd","max","old"); labels=("504 209","600 008","1 000","999 999","1 000 000","7 004 009"); default="a"}
draw Text {name="mln"; text=info1; pos=(-4.5,1.3); size=1.25; color=#1d4ed8}
draw Text {name="tys"; text=info2; pos=(0,1.3); size=1.25; color=#86500c}
draw Text {name="units"; text=info3; pos=(4.5,1.3); size=1.25; color=#14703b}
draw Text {name="l1"; text="миллионы"; pos=(-4.5,-1); size=0.65}
draw Text {name="l2"; text="тысячи"; pos=(0,-1); size=0.65}
draw Text {name="l3"; text="единицы"; pos=(4.5,-1); size=0.65}
Function pad3(x){if(x<10){return "00"+format(x,0);} if(x<100){return "0"+format(x,0);} return format(x,0);}
Update {
 if(sample!=oldSample){
   if(sample=="a"){live=504209;}
   if(sample=="b"){live=600008;}
   if(sample=="k"){live=1000;}
   if(sample=="bnd"){live=999999;}
   if(sample=="max"){live=1000000;}
   if(sample=="old"){live=7004009;}
   oldSample=sample;
 }
 if(n!=old){live=n; old=n;}
 float q=floor(live/1000000); float w=floor(live/1000)%1000; float e=live%1000;
 info1=""; info2=""; info3=format(e,0);
 if(w>0 || q>0){info2=format(w,0); info3=pad3(e);}
 if(q>0){info1=format(q,0); info2=pad3(w);}
 string group=info3;
 if(info2!=""){group=info2+" | "+group;}
 if(info1!=""){group=info1+" | "+group;}
 info="Запись по классам: "+group+".";
 if(live==504209){info=info+" Читаем: пятьсот четыре тысячи двести девять.";}
 if(live==600008){info=info+" Читаем: шестьсот тысяч восемь.";}
 if(live==1000){info=info+" Читаем: одна тысяча.";}
 if(live==999999){info=info+" Читаем: девятьсот девяносто девять тысяч девятьсот девяносто девять.";}
 if(live==1000000){info=info+" Читаем: один миллион.";}
 if(live==7004009){info=info+" Читаем: семь миллионов четыре тысячи девять.";}
}
]
