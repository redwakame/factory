(() => {
  'use strict';
  const G = window.Growth;
  const $ = id => document.getElementById(id);
  const heroes = [
    { id:'shen', name:'沈長風', role:'劍客', ink:'#ffcd7f' },
    { id:'zi', name:'唐紫鈴', role:'喚靈師', ink:'#c7a3ff' },
    { id:'su', name:'蘇晚晴', role:'醫仙', ink:'#77e2d0' },
    { id:'ye', name:'葉紅綾', role:'盾衛', ink:'#ff899d' }
  ];
  const cap = G.limits.level;
  const rows = Array.from({length:cap}, (_,i) => {
    const level = i + 1;
    return {
      level, total:G.total(level), needed:G.needed(level),
      stats:heroes.map(hero => G.stats(hero.id,level))
    };
  });
  const format = value => value.toLocaleString('zh-TW');
  const level = $('level'), plot = $('plot'), monster = $('monster');
  let field = 'max';
  let left, right, x, y;

  $('party').innerHTML = heroes.map(hero =>
    `<article class="hero" style="--ink:${hero.ink}">
       <img src="art/p-${hero.id}.webp" alt="">
       <div>
         <h3>${hero.name}<small>${hero.role}</small></h3>
         <div class="stat" data-stat="max">HP <b id="${hero.id}-max"></b></div>
         <div class="stat" data-stat="maxQi">MP <b id="${hero.id}-maxQi"></b></div>
       </div>
     </article>`
  ).join('');

  monster.replaceChildren(...rows.map(row => new Option(row.level, row.level)));
  monster.value = level.value;
  $('heading').insertAdjacentHTML('beforeend', heroes.map(hero =>
    `<th scope="col" style="color:${hero.ink}">${hero.name}<small>HP ／ MP</small></th>`
  ).join('') + '<th scope="col">累積經驗</th><th scope="col">升下級需</th>');
  $('rows').innerHTML = rows.map(row =>
    `<tr><th scope="row">${row.level}</th>` +
    row.stats.map(s => `<td>${format(s.max)} <span class="slash">／</span> <span class="mp">${s.maxQi}</span></td>`).join('') +
    `<td>${format(row.total)}</td><td>${row.needed ? format(row.needed) : '滿級'}</td></tr>`
  ).join('');

  // The CSV uses separate numeric columns for spreadsheet calculations.
  const csv = [
    ['等級', ...heroes.flatMap(h => [h.name+' HP',h.name+' MP']), '累積經驗','升至下一級所需經驗'],
    ...rows.map(row => [row.level,...row.stats.flatMap(s => [s.max,s.maxQi]),row.total,row.needed])
  ].map(line => line.join(',')).join('\r\n');
  $('csv').href = URL.createObjectURL(new Blob(['\uFEFF',csv], {type:'text/csv;charset=utf-8'}));

  function draw() {
    const graph = getComputedStyle(plot.parentElement);
    const width = plot.clientWidth, floor = plot.clientHeight - 27;
    const experience = field === 'needed';
    const labels = !experience && width > 590;
    left = parseFloat(graph.getPropertyValue('--left'));
    right = width - parseFloat(graph.getPropertyValue('--right')) - (labels ? 43 : 0);
    level.style.width = (right - left + 16) + 'px';
    const step = experience ? 6000 : field === 'max' ? 2500 : 250;
    x = n => left + (right - left) * (n - 1) / (cap - 1);
    y = value => floor - (floor - 16) * value / (4 * step);
    let content = '';
    for (let i=0; i<=4; ++i) {
      const v = step * i;
      content += `<path d="M${left} ${y(v)}H${right}" stroke="#dcc9ff" opacity=".16"/>
        <text x="${left-7}" y="${y(v)+4}" text-anchor="end">${format(v)}</text>`;
    }
    for (const n of [1,20,40,60,80,cap]) {
      content += `<path d="M${x(n)} 16V${floor}" stroke="#dcc9ff" opacity=".09"/>
        <text x="${x(n)}" y="${floor+20}" text-anchor="middle">${n}</text>`;
    }
    // A capped character has no next level. End the EXP line at 98.
    const series = experience ? [{ink:'#ffdda2'}] : heroes;
    // Keep the end labels apart when two curves finish close together.
    const ends = labels ? heroes.map((hero,i) => y(rows[cap-1].stats[i][field])) : [];
    const labelY = ends.slice();
    let previous = -Infinity;
    for (const index of [...ends.keys()].sort((a,b) => ends[a] - ends[b])) {
      previous = Math.max(ends[index],previous + 18);
      labelY[index] = previous;
    }
    series.forEach((hero,i) => {
      const points = (experience ? rows.slice(0,-1) : rows).map(row => {
        const value = experience ? row.needed : row.stats[i][field];
        return x(row.level).toFixed(2) + ',' + y(value).toFixed(2);
      });
      content += `<polyline points="${points.join(' ')}" fill="none" stroke="${hero.ink}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (labels) content += `<path d="M${right} ${ends[i]}L${right+9} ${labelY[i]}" stroke="${hero.ink}" opacity=".7"/>
        <text x="${right+13}" y="${labelY[i]+4}" style="fill:${hero.ink}">${hero.name}</text>`;
    });
    plot.innerHTML = content + '<g id="cursor"></g>';
    document.querySelectorAll('[data-stat]').forEach(stat => stat.classList.toggle('active',stat.dataset.stat === field));
    update();
  }

  function updateRate() {
    const percent = G.scale(Number(level.value),Number(monster.value)) * 100;
    $('rate').textContent = Number(level.value)===cap ? '已滿級' :
      percent < 0.01 ? '＜0.01%' : +(percent.toFixed(2)) + '%';
  }

  function update() {
    const n = Number(level.value), row = rows[n-1];
    $('selected').value = n + ' 級';
    $('prev').disabled = n === 1;
    $('next').disabled = n === cap;
    $('needed').textContent = n === cap ? '滿級' : format(row.needed);
    $('total').textContent = format(row.total);
    $('finale').href = './?show=finale&level=' + Math.max(40,n);
    $('finale').textContent = n < 40 ? '試打 40 級終戰' : '以 ' + n + ' 級試打白夜';
    const plan = G.training(n);
    $('training').textContent = plan
      ? '練功試算（規劃中）　挑戰 '+plan.foe+' 級鏡像，每場約得 '+format(plan.gain)+' 經驗，從 '+n+' 級零進度起約需 '+plan.fights+' 場升級。'
      : n===cap ? '已達等級上限。隱藏裝備與道具仍能提高氣血和靈力。' : '前 40 級以主線遭遇戰為主，無須反覆挑戰同一隻怪物。';
    updateRate();

    let cursor = `<path d="M${x(n)} 8V${y(0)}" stroke="#ffe8bb" stroke-dasharray="4 4" opacity=".8"/>`;
    const marker = (value,ink) =>
      `<circle cx="${x(n)}" cy="${y(value)}" r="3.5" stroke="#221833" stroke-width="1.25" fill="${ink}"/>`;
    heroes.forEach((hero,i) => {
      for (const stat of ['max','maxQi']) $(hero.id+'-'+stat).textContent = format(row.stats[i][stat]);
      if (field !== 'needed') cursor += marker(row.stats[i][field],hero.ink);
    });
    if (field === 'needed' && n < cap) cursor += marker(row.needed,'#ffdda2');
    $('cursor').innerHTML = cursor;

    $('rows').querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active = $('rows').rows[n-1], scroll = document.querySelector('.scroll');
    active.setAttribute('aria-current','true');
    scroll.scrollTop = active.offsetTop - scroll.clientHeight/2;
  }

  function selectLevel(n) {
    level.value = n;
    update();
  }
  level.oninput = update;
  monster.onchange = updateRate;
  $('prev').onclick = () => selectLevel(Number(level.value)-1);
  $('next').onclick = () => selectLevel(Number(level.value)+1);
  document.querySelectorAll('[data-level]').forEach(button => {
    button.onclick = () => selectLevel(button.dataset.level);
  });
  document.querySelectorAll('[data-field]').forEach(button => {
    button.onclick = () => {
      document.querySelector('[data-field][aria-pressed=true]').setAttribute('aria-pressed','false');
      button.setAttribute('aria-pressed','true');
      field = button.dataset.field;
      draw();
    };
  });
  function pick(event) {
    const dx = event.clientX - plot.getBoundingClientRect().left - left;
    selectLevel(Math.round(1 + dx / (right - left) * (cap - 1)));
  }
  plot.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    plot.setPointerCapture(event.pointerId);
    if (event.pointerType === 'mouse') pick(event);
  };
  plot.onpointermove = event => {
    if (plot.hasPointerCapture(event.pointerId)) pick(event);
  };
  plot.onpointerup = event => {
    if (plot.hasPointerCapture(event.pointerId)) pick(event);
  };
  new ResizeObserver(draw).observe(plot);
  draw();
})();
