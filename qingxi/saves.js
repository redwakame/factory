// The controller owns the automatic save. Manual snapshots never share its key.
(() => {
  'use strict';
  const auto = 'qingxi:trial:v1';
  const slots = ['自動存檔','手動存檔一','手動存檔二','手動存檔三'];
  function when(time) {
    const d = new Date(time);
    if (!Number.isSafeInteger(time) || time <= 0 || !Number.isFinite(d.getTime())) return '未記錄時間';
    const pad = n => String(n).padStart(2,'0');
    return d.getFullYear()+'/'+pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
  }
  function open({main,snapshot,restore,validate,back,restart}) {
    function row(parent,tag,text,cls) {
      const node=document.createElement(tag);
      if (text) node.textContent=text;
      if (cls) node.className=cls;
      parent.append(node);
      return node;
    }
    function button(parent,label,action) {
      const btn=row(parent,'button',label);
      btn.type='button';
      btn.onclick=action;
      return btn;
    }
    function reset() {
      main.replaceChildren();
      main.parentElement.scrollTop=0;
    }
    function read(raw,manual) {
      try {
        const data=JSON.parse(raw);
        const state=validate(manual ? data.state : data);
        if (!state) return;
        const map=state.map==='town'?'青溪鎮':'霧林';
        const heroes=Rules.heroes(state).filter(h=>state.party.includes(h.id));
        const party=heroes.map(h=>h.name+' Lv.'+h.level).join('　');
        return {state,summary:map+' · '+Story.quest(state).title,party,time:when(data.savedAt)};
      } catch { return; }
    }
    function details(parent,entry) {
      row(parent,'div',entry.summary+'　'+entry.time);
      row(parent,'p',entry.party);
    }
    function confirm(label,entry,save,commit) {
      reset();
      row(main,'b',label);
      if (entry) details(main,entry);
      row(main,'p',save
        ? '要用目前的旅程覆寫這一欄嗎？原來的紀錄將無法復原。'
        : '要回到這段旅程嗎？目前的進度將被取代，其他手動存檔不受影響。');
      button(main,save?'確定覆寫':'確定讀取',commit);
      button(main,'取消',()=>list()).focus();
    }
    function list(message) {
      reset();
      const playing=!!snapshot();
      const note=row(main,'div',message || (playing?'進度只保存在這個瀏覽器。':'進入遊戲後才能手動存檔。'));
      note.setAttribute('role','status');
      for (const [i,label] of slots.entries()) {
        const key=i ? auto+':slot:'+i : auto;
        let raw;
        try { raw=localStorage.getItem(key); }
        catch {
          note.textContent='瀏覽器未開放本機儲存，暫時無法存檔或讀檔。仍可繼續遊玩。';
          break;
        }
        const entry=raw===null ? null : read(raw,i);
        const block=row(main,'section');
        row(block,'b',label);
        if (entry) details(block,entry);
        else row(block,'p',raw===null?'尚無紀錄':'存檔損毀或版本不符，無法讀取。');
        const controls=row(block,'div',null,'grid');
        function unchanged() {
          if (localStorage.getItem(key)===raw) return true;
          list('另一個分頁已變更這一欄，請重新確認。');
          return false;
        }
        function write() {
          try {
            if (!unchanged()) return;
            const state=validate(JSON.parse(JSON.stringify(snapshot())));
            if (!state) return list('目前的遊戲進度不完整，未寫入存檔。');
            localStorage.setItem(key,JSON.stringify({savedAt:Date.now(),state}));
          } catch { return list('儲存失敗，請確認瀏覽器儲存權限與剩餘空間。'); }
          list('已寫入「'+label+'」。');
        }
        function load() {
          try { if (!unchanged()) return; }
          catch { return list('無法讀取存檔，請確認瀏覽器儲存權限。'); }
          restore(entry.state);
        }
        if (i && playing) button(controls,raw===null?'存入':'覆寫',raw===null ? write : ()=>confirm(label,entry,true,write));
        if (entry) button(controls,'讀取',()=>confirm(label,entry,false,load));
      }
      if(restart)button(main,'重新開始',restart);
      button(main,'返回',back);
    }
    list();
  }
  window.QingxiSaves=Object.freeze({open});
})();
