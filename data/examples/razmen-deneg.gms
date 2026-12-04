[
description = "{info}"
field width = 17; field height = 8; camera type = fixed;
float amount=170; string mode="large"; string info=""; string breakdown="";
new UI { type = slider; label = "Сумма, ₽"; variable = amount; min = 50; max = 500; step = 10; default = 170 }
new UI { type = select; label = "Способ размена"; variable = mode; options = ("large","small"); labels = ("С купюрами 100 ₽","Без купюр 100 ₽"); default = "large" }
draw Text { name = "shown"; pos = (0,0); text = breakdown; size = 1.0; color = #3b82f6 }
Update {
  float a=0;
  if(mode=="large"){a=floor(amount/100);}
  float b=floor((amount-100*a)/50); float c=(amount-100*a-50*b)/10;
  breakdown=format(a,0)+"×100 + "+format(b,0)+"×50 + "+format(c,0)+"×10 = "+format(amount,0)+" ₽";
  info="Размен: "+breakdown+". Всего купюр и монет: "+format(a+b+c,0)+". Сумма не меняется.";
}
]
