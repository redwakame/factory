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
  const identity=id=>matches(id,/^NF2-[A-F0-9]{12}$/);
  const validReceipt=value=>matches(value,/^R-[A-F0-9]{20}$/);
  const verdict=value=>value==='win'||value==='loss';
  const validLetter=value=>matches(value,/^[\p{Script=Han} 0-9!！。，？?、]{1,48} \/ [a-zA-Z0-9 !?',.-]{1,80} · [A-F0-9]{12}$/u)
    && !/[a-z]\.[a-z]/i.test(value);
  const scoring=r=>['solo','chat'].includes(r.mode) &&
    (r.scoring===undefined || (r.mode==='solo' && r.scoring==='public'));
  function stats(r,cleared) {
    if(!Array.isArray(r.attempts) || r.attempts.length!==9 ||
      !r.attempts.every((n,i)=>count(n)&&(i<cleared?n>0:i>cleared?n===0:true))) return false;
    const total=r.attempts.reduce((a,b)=>a+b,0);
    return count(total) && count(r.misses) && r.misses<=total-cleared;
  }
  // Recheck archived fields before rendering or exporting anything from a local save.
  function filed(r) {
    return r && scoring(r) && alias(r.player) && identity(r.id) && validReceipt(r.receipt) &&
      validLetter(r.letter) && count(r.ms) && stats(r,9) &&
      (r.scoring==='public' ? verdict(r.verdict) : r.verdict===undefined);
  }

  function snapshot(r,prior,op) {
    ensure(r?.game==='NF2' && r.edition===edition && r.mode===prior.mode &&
      scoring(prior) && r.scoring===prior.scoring && r.player===prior.player && identity(r.id) &&
      count(r.book) && r.book<12 && count(r.start) && r.start>0 && count(r.now) && r.now>=r.start);
    if(prior.id)ensure(prior.id===r.id && prior.book===r.book && prior.start===r.start);
    ensure(count(r.cleared) && r.cleared<=9 && stats(r,r.cleared));
    ensure(Array.isArray(r.orders) && r.orders.length===Math.min(8,r.cleared) &&
      r.orders.every(v=>matches(v,/^[1-6]{6}$/)&&new Set(v).size===6));
    if(r.cleared===9){
      ensure(matches(r.claim,/^[a-f0-9]{24}$/) && validLetter(r.letter));
    }else ensure(r.claim===null && r.letter===null);
    if(r.finished===0) ensure(r.receipt===null && op!=='submit');
    else ensure(r.cleared===9 && count(r.finished) && r.finished>=r.start &&
      r.finished<=r.now && validReceipt(r.receipt));
    ensure(r.scoring==='public' && r.finished ? verdict(r.verdict) : !Object.hasOwn(r,'verdict'));
    // Never copy undeclared server fields over local credentials or drafts.
    const {id,book,start,now,attempts:counts,misses,cleared,orders,letter,claim,finished,receipt}=r;
    return {id,book,start,now,attempts:counts,misses,cleared,orders,letter,claim,finished,receipt,
      ...(r.scoring==='public' && finished ? {verdict:r.verdict} : {})};
  }

  async function send(state,op,body) {
    if(!allowed() || !['start','try','submit'].includes(op)) throw Error('scope');
    ensure(matches(state.token,/^[a-f0-9]{64}$/)&&alias(state.player)&&scoring(state));
    if(op==='start') body={game:'NF2',edition,mode:state.mode,player:state.player,
      ...(state.scoring==='public'?{scoring:'public'}:{})};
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
  return {api,address,alias,allowed,send,filed,namespace:'nightfall.ii.ranked.'+edition+'.'+api+'.'};
}
