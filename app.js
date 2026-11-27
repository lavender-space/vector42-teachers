(() => {
  const data = Array.isArray(window.ACTIVITIES) ? window.ACTIVITIES : [];
  const state = { year:'all', activity:'all', level:'all', search:'', sort:'year-desc', limit:24 };
  const cards = document.getElementById('cards');
  const emptyState = document.getElementById('emptyState');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const visibleCount = document.getElementById('visibleCount');
  const activeFilters = document.getElementById('activeFilters');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const resetBtn = document.getElementById('resetBtn');

  const levelRank = {'Международный':4,'Республиканский':3,'Областной':2,'Городской':1,'Не указан':0};
  const activityRank = {'Выступления':0,'Профессиональные конкурсы':1,'Публикации':2};
  const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const normalize = s => String(s ?? '').toLocaleLowerCase('ru-RU').replace(/ё/g,'е');

  function filtered(){
    const q = normalize(state.search.trim());
    const arr = data.filter(r => {
      if(state.year !== 'all' && String(r.year) !== state.year) return false;
      if(state.activity !== 'all' && r.activity !== state.activity) return false;
      if(state.level !== 'all' && r.level !== state.level) return false;
      if(q){
        const hay = normalize([r.teacher,r.title,r.venue,r.result,r.level,r.activity,r.year,r.date,r.role].join(' '));
        if(!hay.includes(q)) return false;
      }
      return true;
    });
    arr.sort((a,b) => {
      if(state.sort === 'year-asc') return a.year-b.year || (levelRank[b.level]||0)-(levelRank[a.level]||0);
      if(state.sort === 'level') return (levelRank[b.level]||0)-(levelRank[a.level]||0) || b.year-a.year;
      if(state.sort === 'teacher') return String(a.teacher).localeCompare(String(b.teacher),'ru');
      if(state.sort === 'activity') return (activityRank[a.activity]||9) - (activityRank[b.activity]||9) || b.year-a.year;
      return b.year-a.year || (levelRank[b.level]||0)-(levelRank[a.level]||0);
    });
    return arr;
  }

  function activityShort(a){
    if(a === 'Профессиональные конкурсы') return 'Проф. конкурсы';
    return a;
  }

  function venueLabel(r){
    if(r.activity === 'Публикации') return 'Издание / площадка';
    if(r.activity === 'Выступления') return 'Мероприятие / площадка';
    return '';
  }

  function subtitleLabel(r){
    if(r.activity === 'Публикации') return 'педагог / автор';
    if(r.activity === 'Профессиональные конкурсы') return 'педагог / участник';
    return 'педагог / спикер';
  }

  function cardHtml(r){
    const venue = r.venue ? `<div class="meta-block"><strong>${venueLabel(r)}</strong><p>${esc(r.venue)}</p></div>` : '';
    const date = r.date ? `<span class="date-pill">📅 ${esc(r.date)}</span>` : '';
    const result = r.result ? `<div class="result-box"><span>Результат</span><span>${esc(r.result)}</span></div>` : '';
    return `<article class="activity-card">
      <div class="card-top"><span class="year-pill">${r.year}</span><span class="level-pill">${esc(r.level)}</span></div>
      <span class="activity-pill">${esc(activityShort(r.activity))}</span>
      <h3>${esc(r.title)}</h3>
      <div class="person"><span class="person-icon">★</span><div><strong>${esc(r.teacher || 'Педагогический коллектив')}</strong><small>${subtitleLabel(r)}</small></div></div>
      ${venue}
      <div class="card-bottom">${date}${result}</div>
    </article>`;
  }

  function renderActiveFilters(){
    const tags=[];
    if(state.year!=='all') tags.push(state.year);
    if(state.activity!=='all') tags.push(state.activity);
    if(state.level!=='all') tags.push(state.level);
    if(state.search.trim()) tags.push('Поиск: '+state.search.trim());
    activeFilters.innerHTML = tags.length ? tags.map(t=>`<span class="active-tag">${esc(t)}</span>`).join('') : '<span class="active-tag">Показаны все записи</span>';
  }

  function render(){
    const arr = filtered();
    visibleCount.textContent = arr.length.toLocaleString('ru-RU');
    const shown = arr.slice(0, state.limit);
    cards.innerHTML = shown.map(cardHtml).join('');
    emptyState.hidden = arr.length !== 0;
    loadMoreBtn.hidden = arr.length <= state.limit;
    renderActiveFilters();
  }

  document.querySelectorAll('.chips').forEach(group => {
    group.addEventListener('click', e => {
      const btn=e.target.closest('.chip'); if(!btn) return;
      group.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
      btn.classList.add('active');
      state[group.dataset.filter]=btn.dataset.value;
      state.limit=24; render();
    });
  });

  searchInput.addEventListener('input',()=>{state.search=searchInput.value;state.limit=24;render();});
  sortSelect.addEventListener('change',()=>{state.sort=sortSelect.value;render();});
  loadMoreBtn.addEventListener('click',()=>{state.limit+=24;render();});
  resetBtn.addEventListener('click',()=>{
    state.year=state.activity=state.level='all'; state.search=''; state.sort='year-desc'; state.limit=24;
    searchInput.value=''; sortSelect.value='year-desc';
    document.querySelectorAll('.chips').forEach(g=>{g.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.dataset.value==='all'));});
    render();
  });

  render();

  // Hero slider
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  let slideIndex = 0;
  if(slides.length > 1){
    setInterval(() => {
      slides[slideIndex].classList.remove('is-active');
      slideIndex = (slideIndex + 1) % slides.length;
      slides[slideIndex].classList.add('is-active');
    }, 4200);
  }
})();
