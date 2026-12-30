// CHROMIUM_PATH=/usr/bin/chromium node tests/board-history-text-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page=await browser.newPage({viewport:{width:1150,height:840}});
        const errors=[];
        page.on('pageerror',err=>{ if (err.message!=='firebase is not defined') errors.push(err.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*',route=>{
            const url=new URL(route.request().url());
            if (url.host!=='mathframe.test') return route.abort();
            const file=path.join(__dirname,'..',url.pathname);
            if (!fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.fulfill({status:404});
            if (url.pathname!=='/assets/js/board.js') return route.fulfill({path:file});
            const hook='window.traceTest={historyPlan,historyText,historyTextEdit,layoutText,drawList,frameOf,inlineImage};';
            const body=fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',hook+'    const sharedId = (params.get');
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.waitForFunction(()=>window.traceTest);
        const result=await page.evaluate(async()=>{
            await document.fonts.ready;
            const {historyPlan,historyText,historyTextEdit,layoutText,drawList,frameOf,inlineImage}=window.traceTest;
            const cv=document.createElement('canvas');
            cv.width=600; cv.height=420;
            const c=cv.getContext('2d',{willReadFrequently:true});
            const original=Object.freeze({id:'s',t:'text',x:110,y:90,text:'Пример записи с переносом строки.',tw:208,s:27,c:'contrast',rot:.31});
            const before=JSON.stringify(original);
            function pixels(list) {
                c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height);
                drawList(c,list,'#000');
                const data=c.getImageData(0,0,cv.width,cv.height).data;
                let ink=0;
                for(let i=0;i<data.length;i+=4) ink+=255-data[i];
                return ink;
            }
            // Измеряем маску после контрастной отрисовки, включая поворот.
            const at=historyPlan({add:[original]}).at;
            const remove=historyPlan({del:[original]}).at;
            const frames=[0,.16,.47,.79,1].map(f=>at(f));
            const masks=frames.map(pixels);
            const base={...original,rot:0,c:'#111',tw:370};
            function calls(list) {
                const drawn=[];
                c.fillText=(text,x,y)=>drawn.push({text,x,y,alpha:c.globalAlpha});
                c.drawImage=(img,x,y,w,h)=>drawn.push({image:true,x,y,w,h,alpha:c.globalAlpha});
                try { drawList(c,list); } finally { delete c.fillText; delete c.drawImage; }
                return drawn;
            }
            const typed=historyText({...base,text:'е́👩‍🔬\nтест'});
            const old={...base,text:'Ответ 12'}, next={...base,text:'Ответ 7'};
            const edit=historyPlan({mod:[[old,next]]}).at;
            const mixed=[.1,.35,.5,.75,.9].map(f=>calls(edit(f)));
            const long=historyText({...base,tw:undefined,text:'Длинная строка '.repeat(350)});
            // Изолированный SVG заменяет сеть, путь загрузки и рисования формул настоящий.
            window.MathJax={tex2svg() {
                const node=document.createElement('div');
                node.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="4ex" height="2ex" viewBox="0 0 40 20"><rect width="40" height="20" fill="currentColor"/></svg>';
                return node;
            }};
            const math={...base,text:'$x^2$'};
            const wave=historyText(math);
            await inlineImage('x^2',math.c).decode();
            return {
                masks, removed:pixels(remove(.53)), intact:before===JSON.stringify(original), normal:pixels([original]),
                sameBox:frames.slice(1).every(([it])=>JSON.stringify(frameOf(it))===JSON.stringify(frameOf(original))),
                lines:layoutText(original).lines.length, mixed,
                letters:calls(typed(.27)), final:calls(typed(1)),
                long:calls(long(.5)).length,
                math:calls(wave(.5)), fullMath:calls(wave(1)),
                unsupported:historyTextEdit(old,{...old,t:'img'})===null,
                endpoints:edit(0)[0]===old && edit(1)[0]===next
            };
        });
        assert.ok(result.intact && result.sameBox && result.lines>1);
        assert.equal(result.masks[0],0);
        assert.equal(result.removed,result.masks[2]);
        assert.equal(result.masks.at(-1),result.normal);
        for (let i=1;i<result.masks.length;i++) assert.ok(result.masks[i]>result.masks[i-1]);
        assert.equal(result.letters[0].text,'е́');
        assert.equal(result.letters[1].text,'👩‍🔬');
        assert.ok(result.letters[0].alpha>result.letters[1].alpha && result.letters[1].alpha>0);
        assert.ok(result.letters[0].y>result.final[0].y);
        assert.equal(result.final[1].text,'тест');
        assert.ok(result.long>0 && result.long<40);
        assert.ok(result.endpoints && result.unsupported);
        for (const calls of result.mixed) {
            assert.equal(calls.filter(g=>g.text.startsWith('Ответ ') && g.alpha===1).length,1);
            const text=calls.map(g=>g.text).join('');
            assert.ok(!(text.includes('1') && text.includes('7')));
        }
        assert.equal(result.mixed[2].length,1);
        assert.equal(result.mixed[2][0].text,'Ответ ');
        assert.equal(result.math.length,1);
        assert.ok(result.math[0].image && result.math[0].alpha>0 && result.math[0].alpha<1);
        assert.equal(result.math[0].w,result.fullMath[0].w);
        assert.equal(result.math[0].h,result.fullMath[0].h);
        assert.deepEqual(errors,[]);
        console.log('Board text history passed: fixed lines, contrast, rotation, graphemes, edit, math.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
