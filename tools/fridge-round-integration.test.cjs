/* Targeted integration tests for real js/fridge.js walk path; DOM/queue simulation, no Google/Netlify/network. Node 18+. */
const assert=require("node:assert/strict"), fs=require("node:fs"), vm=require("node:vm"), path=require("node:path");
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,"../js/fridge.js"),"utf8");
const chunk=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return source.slice(i,j)};
const code=chunk("function frNum(v, lo, hi){","const frWdDay")+
 chunk("const frWalkList =","/* QR: ссылка на холодильник")+
 chunk('$("frWalkGo").addEventListener','$("frLostX").addEventListener');
const fixture=[{id:"a",n:"Холодильник",z:"A"},{id:"b",n:"Морозильник",z:"A",frz:1},{id:"c",n:"Без прошлого",z:"A"},{id:"r",n:"Помещение",z:"room",room:1},{id:"z",n:"Внесено",z:"A"}];
function testEnv(cold=false){
 let writes=0,flushes=0,rands=0,day="2026-12-18",queue=[],confirmCount=0,surnameWrites=0,allowConfirm=true;
 const events={},elements=new Map();let ctx;
 class El{constructor(id){this.id=id;this.dataset={};this.style={};this.value="";this.checked=false;this.disabled=false;this.tagName=id.startsWith("frW")?"INPUT":"DIV";this.classList={toggle(){}};this.handlers={};this.textContent="";this.offsetTop=0;this.row=null;}
  set innerHTML(v){this._html=v;if(this.id==="frWalk"){for(const k of [...elements.keys()])if(/^frW(T-|H-|S-|O-|Verify|Save|Got|Msg|Back)$/.test(k)||/^frW[THSO]-/.test(k)||k==="frFio"||k==="frSigOne")elements.delete(k);
   for(const m of v.matchAll(/\bid="([^"]+)"/g)){const id=m[1];const el=new El(id);if(/^frW[TH]-/.test(id)){el.row={dataset:{id:id.slice(5)},classList:{toggle(){}},querySelector(){return null;}};}elements.set(id,el);}
   if(elements.has("frFio")) elements.get("frFio").value="A";}}
  get innerHTML(){return this._html||"";} addEventListener(n,f){this.handlers[n]=f;} closest(s){return s===".frwrow"?this.row:null;} focus(){if(this.row)fire("focusin",this);} setSelectionRange(){} scrollIntoView(){}
 }
 for(const id of ["frWalk","frWalkGo","frOne","secFr"])elements.set(id,new El(id));
 const $=id=>elements.get(id)||null, persisted={z:{s:{t:3.3,f:"A",at:"12:00"}}};
 const loaded={m:cold?{}:{"2026-12":{}}}, deferred=[];
 const history={a:{s:4.1,e:5.2},b:{s:-18.2,e:-19.1},r:{s:21.3},z:{s:4.0,e:4.5}};
 const rec=(id,d)=>{const base=d===day?{...persisted[id]}:{};for(const q of queue)if(q.id===id&&q.d===d)base[q.k]={t:Number(q.t),h:q.h===""?null:Number(q.h),f:q.f,pend:1};return base;};
 const random={...Math,random:()=>{rands++;return .999;}};
 // Math methods non-enumerable: inherit rather than clone
 Object.setPrototypeOf(random,Math);
 const sb={Math:random,Number,Date,JSON,String,Array,Object,console,frWalk:"",frId:"",frM:"",frSigOpen:"",FR:fixture,FR_WALK:fixture.map(x=>x.id),FR_FIO:["A","B"],frSending:[],FRQ:"queue",FRF:"fio",me:{name:"bartender"},$,
  TOKEN:cold?"mock-token":"",sect:"fr",FR_FROM:"2026-11",frSt:loaded,frPrevM:()=>"2026-11",frPut:d=>{loaded.m[d.m]=d.r;},frPost:body=>{assert.equal(body.fr,"get");return new Promise(resolve=>deferred.push({body,resolve}));},
  frGet:id=>fixture.find(f=>f.id===id),frKs:f=>f.room?["s"]:["s","e"],frEnsure(){},frDayNow:()=>day,frRec:rec,frPrevLoaded:(f,k)=>Object.keys(loaded.m).length&&history[f.id]&&typeof history[f.id][k]==="number"?{x:{t:history[f.id][k]},d:"2026-12-17",k}:null,
  frFmt:n=>String(n).replace("-", "−").replace(".",","),frSig:n=>String(n),frPrevPh:p=>p?"прошлое "+p.x.t:"—",frWdDay:d=>d,frBad:()=>false,frZn:z=>z,frNorm:()=>"",esc:x=>String(x),frMorning:()=>false,frFio:()=>"A",frSigsNow:()=>({A:{s:[[1,2]]}}),frSigOneDraw(){},
  frDraw(){if(sb.frWalk)vm.runInContext("frWalkDraw()",ctx);}, frFlush(){flushes++;},buzz(){},ckj:()=>JSON.parse(JSON.stringify(queue)),cks:(k,v)=>{writes++;queue=JSON.parse(JSON.stringify(v));},localStorage:{setItem(){surnameWrites++;}},
  window:{scrollTo(){}},setTimeout:(f,ms)=>ms===4000?999:f(),clearTimeout(){},confirm(){confirmCount++;return allowConfirm;},document:{querySelectorAll:()=>[]}
 };
 ctx=vm.createContext(sb);vm.runInContext(code,ctx);
 function fire(n,target){const handler=$("frWalk").handlers[n];assert.ok(handler,n);handler({target,key:"",preventDefault(){}});}
 function run(s){return vm.runInContext(s,ctx);}
 function open(k="s"){return run("frWalkOn("+JSON.stringify(k)+")");}
 function input(id,value){const el=$("frWT-"+id);el.focus();el.value=value;fire("input",el);}
 function hum(id,value){const el=$("frWH-"+id);el.value=value;fire("input",el);}
 function select(name){$("frFio").value=name;fire("change",$("frFio"));}
 function verify(){ $("frWVerify").checked=true;fire("change",$("frWVerify"));}
 function clickWhich(data){fire("click",{closest:s=>data[s]||null});}
 return {run,$,open,input,hum,select,verify,clickWhich,fire,deferred,counts:()=>({writes,flushes,rands,confirmCount,surnameWrites}),queue:()=>queue,setDay:d=>day=d};
}
const e=testEnv(),{$,run}=e;
assert.deepEqual(e.counts(),{writes:0,flushes:0,rands:0,confirmCount:0,surnameWrites:0});
assert.equal(run("frWGuess(null)"),null);assert.equal(run("frWGuess(NaN)"),null);assert.equal(run("frWGuess(40,()=>.999)"),40);assert.equal(run("frWGuess(-40,()=>0)"),-40);assert.equal(run("frWGuess(-18.2,()=>0)"),-18.7);assert.equal(run("frWGuess(-18.2,()=>0.999)"),-17.7);
e.open();
assert.equal($("frWT-a").value,"4,6");assert.equal($("frWT-a").dataset.guess,"1");assert.equal($("frWT-a").dataset.v,"");
assert.equal($("frWT-b").value,"−17,7");assert.equal($("frWT-c").value,"");assert.equal($("frWH-r").value,"");assert.equal($("frWT-z").value,"3,3");assert.equal($("frWT-z").dataset.guess,undefined);
assert.equal(run("frWDirty(frGet('a'))"),false);assert.equal(run("frWalkDirty()"),false);assert.ok($("frWSave").disabled);
const rands=e.counts().rands;run("frWalkDraw()");assert.equal(e.counts().rands,rands);assert.equal($("frWT-a").value,"4,6");assert.equal(e.counts().writes,0);
$("frWVerify").checked=true;run("frWalkSave()");assert.equal(e.counts().writes,0);assert.equal(e.counts().flushes,0);
$("frWT-a").focus();assert.equal($("frWT-a").value,"");assert.equal($("frWT-a").dataset.guess,undefined);
e.input("a","4,7");assert.equal(e.counts().writes,0);assert.equal(e.counts().surnameWrites,0);assert.ok($("frWSave").disabled);
e.select("B");e.verify();assert.ok($("frWSave").disabled);run("frWalkSave()");assert.equal(e.counts().writes,0);
e.select("A");e.verify();assert.ok(!$("frWSave").disabled);e.input("a","6,2");assert.ok($("frWSave").disabled);
e.hum("r","52");e.verify();run("frWalkSave()");assert.equal(e.counts().writes,0,"humidity must not turn a guess into a measurement");
e.input("r","22,1");e.verify();run("frWalkSave()");assert.equal(e.queue().length,2);assert.equal(e.queue()[0].id,"a");assert.equal(e.queue()[0].t,"6.2");assert.equal(e.queue()[1].id,"r");assert.equal(e.queue()[1].t,"22.1");assert.equal(e.queue()[1].h,"52");assert.equal(e.counts().writes,1);assert.equal(e.counts().flushes,1);assert.equal(e.counts().surnameWrites,1);assert.ok(e.queue().every(x=>!Object.hasOwn(x,"guess")));assert.equal($("frWT-b").dataset.guess,"1");
const n2=testEnv();n2.open();const before=n2.counts().rands;n2.clickWhich({"button[data-wk]":{dataset:{wk:"e"}}});assert.equal(n2.$("frWT-a").value,"5,7");assert.equal(n2.counts().rands,before);n2.clickWhich({"button[data-wk]":{dataset:{wk:"s"}}});assert.equal(n2.$("frWT-a").value,"");assert.equal(n2.counts().rands,before);n2.clickWhich({"#frWBack":{}});assert.equal(n2.run("frWSeed"),null);assert.equal(n2.counts().writes,0);
n2.open();n2.clickWhich({"button[data-wpm]":{dataset:{wpm:"b"}}});assert.equal(n2.run("frWText(frWIn(frGet('b')))"),"−");assert.ok(n2.$("frWSave").disabled);assert.equal(n2.counts().writes,0);
const n4=testEnv();n4.open();n4.$("frWT-a").value="4,9";n4.fire("input",n4.$("frWT-a"));assert.equal(n4.$("frWT-a").value,"");assert.equal(n4.$("frWT-a").dataset.guess,undefined);assert.equal(n4.counts().writes,0);assert.ok(n4.$("frWSave").disabled);
const n3=testEnv();n3.open();n3.input("a","4,8");n3.verify();n3.setDay("2026-12-19");n3.run("frWalkSave()");assert.equal(n3.counts().writes,0);
console.log("PASS: direct .value fill; +/-0.5; real/current/missing/humidity; refresh stable; no pre-save writes; no guessed payload; focus/±/autofill guards; signature and verification; edits invalidate; partial explicit save; shift/reopen/cancel/day rollover. DOM and queue simulation; no live data.");

(async () => {
 const cold=testEnv(true), opened=cold.open();
 assert.equal(cold.$("frWalkGo").disabled,true);
 assert.equal(cold.$("frWT-a"),null);
 assert.equal(cold.counts().rands,0);
 assert.equal(cold.counts().writes,0);
 assert.equal(cold.counts().flushes,0);
 assert.deepEqual(cold.deferred.map(x=>x.body.m),["2026-12","2026-11"]);
 cold.deferred.forEach(x=>x.resolve({ok:true,m:x.body.m,day:"2026-12-18",r:{}}));
 await opened;
 assert.equal(cold.$("frWT-a").value,"4,6");
 assert.equal(cold.$("frWT-z").value,"3,3");
 assert.equal(cold.$("frWT-c").value,"");
 assert.equal(cold.$("frWalkGo").disabled,false);
 assert.equal(cold.counts().writes,0); assert.equal(cold.counts().flushes,0);
 const fail=testEnv(true), noHistory=fail.open();
 fail.deferred.forEach(x=>x.resolve({error:"net"}));await noHistory;
 assert.equal(fail.$("frWT-a").value,"");assert.equal(fail.counts().rands,0);
 const left=testEnv(true), pending=left.open();left.run('sect="menu"');
 left.deferred.forEach(x=>x.resolve({ok:true,m:x.body.m,day:"2026-12-18",r:{}}));await pending;
 assert.equal(left.$("frWT-a"),null);assert.equal(left.counts().writes,0);
 assert.equal(left.$("frWalkGo").disabled,false);
 console.log("PASS: cold cache, delayed read-only history, current records, no history/network, and leaving during load.");
})().catch(err=>{console.error(err);process.exitCode=1;});
