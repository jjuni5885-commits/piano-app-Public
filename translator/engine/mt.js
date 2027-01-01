/* 번역 일꾼: Firefox 오프라인 번역 엔진(bergamot). 글루는 뒤에 붙인다 */
var Module={},SVC,MODELS={};
function mem(b,a){const x=new Module.AlignedMemory(b.byteLength,a);x.getByteArrayView().set(new Int8Array(b));return x;}
function load(k,f){const v=new Module.AlignedMemoryList();(f.vocab?[f.vocab]:[f.srcVocab,f.trgVocab]).forEach(b=>v.push_back(mem(b,64)));
 const c='beam-size: 1\nnormalize: 1.0\nword-penalty: 0\ncpu-threads: 0\ngemm-precision: int8shiftAlphaAll\nskip-cost: true\nalignment: soft\nquiet: false\nquiet-translation: false\nmax-length-break: 128\nmini-batch-words: 1024\nworkspace: 128\nmax-length-factor: 2.0\n';
 if(MODELS[k])MODELS[k].delete();MODELS[k]=new Module.TranslationModel(c,mem(f.model,256),mem(f.lexicalShortlist,64),v,null);v.delete();}
function tr(path,text){if(!text||!text.trim())return '';const i=new Module.VectorString(),o=new Module.VectorResponseOptions();i.push_back(text);o.push_back({alignment:false,html:false,qualityScores:false});
 const r=path.length>1?SVC.translateViaPivoting(MODELS[path[0]],MODELS[path[1]],i,o):SVC.translate(MODELS[path[0]],i,o);
 const s=r.get(0).getTranslatedText();r.delete();i.delete();o.delete();return s;}
onmessage=e=>{const m=e.data;try{
 if(m.op==='init'){
  const M={int8_prepare_a:'int8PrepareAFallback',int8_prepare_b:'int8PrepareBFallback',int8_prepare_b_from_transposed:'int8PrepareBFromTransposedFallback',int8_prepare_b_from_quantized_transposed:'int8PrepareBFromQuantizedTransposedFallback',int8_prepare_bias:'int8PrepareBiasFallback',int8_multiply_and_add_bias:'int8MultiplyAndAddBiasFallback',int8_select_columns_of_b:'int8SelectColumnsOfBFallback'};
  Module={print:x=>console.log(x),printErr:x=>console.log('E '+x),instantiateWasm(info,ok){WebAssembly.instantiate(m.wasm,{...info,wasm_gemm:Object.fromEntries(Object.entries(M).map(([k,n])=>[k,(...a)=>Module.asm[n](...a)]))}).then(r=>ok(r.instance)).catch(x=>postMessage({op:'err',msg:String(x)}));return{};},
   onRuntimeInitialized(){try{SVC=new Module.BlockingService({cacheSize:0});for(const k in m.models)load(k,m.models[k]);postMessage({op:'ready'});}catch(x){postMessage({op:'err',msg:String(x)});}}};
  self.Module=Module;GLUE();}
 else if(m.op==='tr'){const t=performance.now();const mid=m.path.length>1?tr([m.path[0]],m.text):'';postMessage({op:'tr',id:m.id,text:m.path.length>1?tr([m.path[1]],mid):tr(m.path,m.text),mid,ms:performance.now()-t});}
}catch(x){postMessage({op:'err',id:m.id,msg:String(x&&x.stack||x)});}};

function GLUE(){importScripts('mtglue.js');}
