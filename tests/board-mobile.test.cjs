const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../assets/js/board.js'),'utf8');
const css=fs.readFileSync(require('node:path').join(__dirname,'../assets/css/board-mobile.css'),'utf8');
const start=src.indexOf('    function presentBoardFrame(dirty)');
const end=src.indexOf('\n    const strokeExtents',start);
function callsFor(dirty){const calls=[],frameCv={id:'back-buffer'},displayCtx={setTransform(...a){calls.push(['setTransform',...a])},drawImage(...a){calls.push(['drawImage',...a])},clearRect(){assert.fail('A visible canvas cannot be cleared during a frame')}};const sandbox={frameCv,displayCtx,dirty};vm.runInNewContext(src.slice(start,end)+'\npresentBoardFrame(dirty)',sandbox);return {calls,frameCv};}
test('mobile front canvas presents a complete frame with a single opaque-buffer copy',()=>{const {calls,frameCv}=callsFor(null);assert.deepEqual(calls,[['setTransform',1,0,0,1,0,0],['drawImage',frameCv,0,0]]);assert.match(src,/bufferedBoard \? \{alpha:false,desynchronized:false\}/);assert.match(src,/drawOverlay\(dirty\);\s*ctx\.restore\(\);\s*if \(bufferedBoard\) presentBoardFrame\(dirty\);/);});
test('drawing an ink stroke updates exactly its dirty rectangle without clearing the visible canvas',()=>{const {calls,frameCv}=callsFor({x:13,y:27,w:81,h:62});assert.deepEqual(calls,[['setTransform',1,0,0,1,0,0],['drawImage',frameCv,13,27,81,62,13,27,81,62]]);});
test('phone task bar remains separated from the adaptive ten-button dock',()=>{
    assert.match(css,/#bdTools \{ display:flex; flex-direction:row; gap:var\(--tool-gap\)/);
    assert.match(css,/\.bd-task-actions:not\(\[hidden\]\)\s*\{[^}]*inset:auto var\(--bd-gap\) calc\(var\(--bd-dock-top\) \+ var\(--bd-panel-gap\)\) var\(--bd-gap\)!important/);
    assert.match(css,/--bd-panel-gap:9px/);
    const visible=css.match(/#bdTools>\.bd-btn:is\(([^)]+)\) \{ display:flex!important \}/)?.[1].split(',');
    const selectors=['[data-tool=select]','[data-tool=pen]','[data-tool=marker]','[data-tool=eraser]','[data-tool=line]','[data-tool=point]','#bdShapesBtn','[data-tool=text]','[data-tool=pan]','#bdMobileAll'];
    assert.deepEqual(visible?.slice().sort(),selectors.slice().sort());
    selectors.forEach((selector,i)=>assert.ok(css.includes('#bdTools>'+selector+' { order:'+(i+1)+' }'),selector));
    const map=src.match(/const MOBILE_TOOL_COLUMN = Object\.freeze\((\{[^}]+\})\);/);
    assert.ok(map,'native tool-to-column map missing');
    const columns=JSON.parse(JSON.stringify(vm.runInNewContext('('+map[1]+')')));
    selectors.forEach((selector,i)=>{
        const tool=selector.match(/data-tool=(\w+)/)?.[1];
        if(tool)assert.equal(columns[tool],i,'highlight column for '+tool);
    });
    assert.match(src,/SHAPE_TOOLS\[tool\]\?6:\(MOBILE_TOOL_COLUMN\[tool\]\?\?9\)/);
});
test('mobile reuses native moving highlight, popovers and board effects',()=>{assert.match(css,/#bdTools::before \{[^}]*--step:calc\(\(var\(--tool-size\) \+ var\(--tool-gap\)\) \* var\(--bd-mobile-current,0\)\)[^}]*translateX\(var\(--step\)\)/);assert.doesNotMatch(css,/animation:none|transition:none/);assert.match(src,/if \(!fx \|\| !motionEnabled\(\) \|\| cur\?\.t === 'pen'\) return/);assert.match(src,/dock\.style\.setProperty\('--bd-mobile-current',mobileIndex\)/);});

test('mobile property panel uses desktop popover motion and rails shift smoothly',()=>{assert.match(css,/\.bd-stage\.bd-mobile-props-open #bdProps:not\(\[hidden\]\) \{ animation:bdOpen \.24s var\(--bd-ease\)/);assert.match(css,/transition:bottom \.24s var\(--bd-ease\)/);assert.match(css,/display \.24s allow-discrete/);});
