/* 큰 파일 내려받기: 끊겨도 이어받고 기기 저장소(OPFS)에 둔다 */
onmessage=async e=>{const{name,url,size}=e.data;let h;try{
 const d=await navigator.storage.getDirectory(),f=await d.getFileHandle(name+'.part',{create:true});h=await f.createSyncAccessHandle();
 let at=h.getSize(),last=0;const tell=()=>{const t=Date.now();if(t-last>300){last=t;postMessage({op:'p',name,at});}};if(at>size){h.truncate(0);at=0;}let fail=0;
 while(at<size){try{
   if(at&&!/huggingface/.test(url)&&size<1e8){h.truncate(0);at=0;} // 압축해서 보내는 서버의 작은 파일은 이어받지 않고 처음부터
   const r=await fetch(url,{headers:at?{Range:'bytes='+at+'-'}:{},cache:'no-store'});
   if(r.status===200&&at){h.truncate(0);at=0;}else if(!r.ok){const x=new Error(r.status===429?'서버가 붐벼 30초 뒤 다시 시도':'서버 응답 '+r.status);x.busy=r.status===429||r.status>=500;throw x;}
   const rd=r.body.getReader();let fl=0;
   for(;;){const{done,value}=await rd.read();if(done)break;if(at+value.length>size)throw new Error('파일 크기가 다릅니다');h.write(value,{at});at+=value.length;fl+=value.length;fail=0;if(fl>3e7){h.flush();fl=0;}
    tell();}
  }catch(x){if(x.name==='QuotaExceededError'||/크기/.test(x.message)||++fail>(x.busy?20:8))throw x;h.flush();postMessage({op:'retry',name,at,msg:x.message});await new Promise(r=>setTimeout(r,x.busy?30000:Math.min(15000,1500*fail)));}}
 h.flush();h.close();h=null;try{await f.move(name);}catch(_){}postMessage({op:'done',name});
}catch(x){try{h&&(h.flush(),h.close());}catch(_){}postMessage({op:'err',name,msg:x.name==='QuotaExceededError'?'저장 공간이 모자랍니다':x.message});}};
