// Embedded only in the separately built ranked player. No answer table or
// final phrases are shipped with this client. The Worker owns each snapshot.
function cityJudge(api) {
  const edition='2.0';
  const local=api==='http://127.0.0.1:8741';
  const site=local?'http://127.0.0.1:8742':'https://redwakame.github.io';
  const path='/factory/nightfall-ii/ranked/';
  const address=site+path;
  const allowed=()=>window.top===window.self && location.origin===site &&
    [path,path+'index.html'].includes(location.pathname);
  const alias=s=>typeof s==='string' && s.length<=32 && s.trim() &&
    !/[\u0000-\u001f\u007f-\u009f\u2028-\u202e\u2066-\u2069]/u.test(s);
  const ensure=condition=>{if(!condition) throw Error('unexpected');};
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const matches=(value,pattern)=>typeof value==='string'&&pattern.test(value);

  function snapshot(r,prior,op) {
    ensure(r?.game==='NF2' && r.edition===edition && r.mode===prior.mode &&
      r.player===prior.player && matches(r.id,/^NF2-[A-F0-9]{12}$/) &&
      count(r.book) && r.book<12 && count(r.start) && r.start>0 && count(r.now));
    if(prior.id)ensure(prior.id===r.id && prior.book===r.book && prior.start===r.start);
    ensure(count(r.cleared) && r.cleared<=9 && Array.isArray(r.attempts) && r.attempts.length===9 &&
      r.attempts.every((n,i)=>count(n)&&(i<r.cleared?n>0:i>r.cleared?n===0:true)));
    const attempts=r.attempts.reduce((a,b)=>a+b,0);
    ensure(count(r.misses)&&r.misses<=attempts-r.cleared);
    ensure(Array.isArray(r.orders) && r.orders.length===Math.min(8,r.cleared) &&
      r.orders.every(v=>matches(v,/^[1-6]{6}$/)&&new Set(v).size===6));
    if(r.cleared===9){
      ensure(matches(r.claim,/^[a-f0-9]{24}$/) &&
        matches(r.letter,/^[\p{Script=Han} 0-9!！。，？、]{1,48} \/ [a-zA-Z0-9 !?',.-]{1,80} · [A-F0-9]{12}$/u)
        && !/[a-z]\.[a-z]/i.test(r.letter));
    }else ensure(r.claim===null && r.letter===null);
    if(r.finished===0) ensure(r.receipt===null && op!=='submit');
    else ensure(r.cleared===9 && count(r.finished) && r.finished>=r.start &&
      matches(r.receipt,/^R-[A-F0-9]{20}$/));
    // Never copy undeclared server fields over local credentials or drafts.
    const {id,book,start,now,attempts:counts,misses,cleared,orders,letter,claim,finished,receipt}=r;
    return {id,book,start,now,attempts:counts,misses,cleared,orders,letter,claim,finished,receipt};
  }

  async function send(state,op,body) {
    if(!allowed() || !['start','try','submit'].includes(op)) throw Error('scope');
    ensure(matches(state.token,/^[a-f0-9]{64}$/)&&alias(state.player));
    if(op==='start') body={game:'NF2',edition,mode:state.mode,player:state.player};
    if(op==='submit') {
      snapshot({...state,game:'NF2',edition},state,'start');
      ensure(state.cleared===9);
      body={id:state.id,action:state.claim,report:body.report};
    }
    const response=await fetch(api+'/api/v2/'+op,{
      method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
      headers:{Authorization:'Bearer '+state.token,'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(15000)
    });
    if(!response.ok)throw Error(String(response.status));
    ensure(/^application\/json(?:;|$)/i.test(response.headers.get('Content-Type')||''));
    const result=await response.json().catch(()=>null);
    return snapshot(result,state,op);
  }
  return {api,address,alias,allowed,send,namespace:'nightfall.ii.ranked.'+edition+'.'+api+'.'};
}
