// Player side of the battlefield. The right column faces the enemy.
(() => {
  'use strict';
  const make = (parent, tag, cls, text='') => {
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    parent.append(node);
    return node;
  };
  function open(s,save,back){
    const content=document.getElementById('content');
    content.replaceChildren();
    const allies=Rules.heroes(s).filter(h=>s.party.includes(h.id));
    const byId=id=>allies.find(h=>h.id===id);
    const seat=Rules.formation(s);
    const occupant=slot=>allies.find(h=>seat[h.id]===slot);
    const rows=Rules.rows;
    let selected=null;
    const message=make(content,'div','frm-note');
    message.setAttribute('role','status');
    const board=make(content,'div','frm-board');
    board.setAttribute('role','group');
    board.setAttribute('aria-label','我方站位，右側面向敵軍');
    for (const col of [2,1,0]){
      const row=rows[col];
      const heading=make(board,'div','frm-heading');
      make(heading,'strong','',row.name+(col===0?' ›':''));
      make(heading,'span','','普攻 '+row.out+'%');
      make(heading,'span','','受擊 '+row.in+'%');
    }
    const cells=[];
    const controls=make(content,'div','frm-actions');
    const reset=make(controls,'button','','恢復預設');
    const done=make(controls,'button','','返回角色');
    done.onclick=back;
    const defaults=Rules.formation({...s,formation:undefined});
    function redraw(note){
      for(const [slot,b] of cells.entries()){
        const h=occupant(slot);
        const pos=rows[Math.floor(slot/3)].name+['上','中','下'][slot%3];
        b.replaceChildren();
        b.classList.toggle('filled',!!h);
        b.setAttribute('aria-pressed',Boolean(h&&h.id===selected));
        b.setAttribute('aria-label',pos+' · '+(h?h.name+' '+h.school:'空位'));
        b.disabled=!h&&!selected;
        if(h){
          const img=make(b,'img','');
          img.alt='';
          img.src='art/p-'+h.id+(h.id==='ye'?'-cast':'')+'.webp';
          make(b,'span','',h.name);
        }else if(selected){
          make(b,'span','frm-add','＋');
        }
      }
      const who=byId(selected);
      message.replaceChildren();
      if(who){
        make(message,'strong','',who.name+' · '+who.school+'　攻'+who.hit+'　防'+who.defense+'%');
        make(message,'div','','點空格移動，點同伴互換。');
      }else{
        make(message,'strong','',note||'我方在左，面向右側敵軍。');
        make(message,'div','','點人布陣，招式威力不受排位影響。');
      }
      reset.disabled=allies.every(h=>seat[h.id]===defaults[h.id]);
    }
    function commit(note){
      selected=null;
      s.formation=Object.fromEntries(allies.map(h=>[h.id,seat[h.id]]));
      save();
      redraw(note);
      window.Sound?.play('page');
    }
    function choose(slot){
      const h=occupant(slot);
      if(!selected||h?.id===selected){
        selected=selected?null:h?.id;
        redraw();
        window.Sound?.play('select');
        return;
      }
      if(h)seat[h.id]=seat[selected];
      seat[selected]=slot;
      const name=byId(selected).name;
      commit(h?name+'與'+h.name+'互換站位。':name+'已移至'+rows[Math.floor(slot/3)].name+'。');
    }
    for (const slot of [6,3,0,7,4,1,8,5,2]){
      const b=make(board,'button','frm-cell');
      b.dataset.slot=slot;
      b.onclick=()=>choose(slot);
      cells[slot]=b;
    }
    reset.onclick=()=>{
      for(const h of allies)seat[h.id]=defaults[h.id];
      commit('已恢復預設陣形。');
    };
    redraw();
  }
  // 共用腳點。每一排由上往下編號，兩方的前排都朝向中線。
  function place(node,slot,rival=false){
    const column=Math.floor(slot/3), lane=slot%3;
    const x=40-column*13.25;
    node.dataset.slot=slot;
    node.style.left=(rival?100-x:x)+'%';
    node.style.top=(31+lane*28)+'%';
  }
  window.Formation=Object.freeze({open,place});
})();
