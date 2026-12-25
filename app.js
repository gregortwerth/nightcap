'use strict';
const $ = selector => document.querySelector(selector);
const all = window.DRINKS;
const byId = new Map(all.map(d => [d.id, d]));
const categories = [...new Set(all.map(d => d.category))].sort();
const storageKey = 'nightcap.saved.v1';
const query = $('#query'), recipe = $('#recipe'), filters = $('#refine');
const defaults = { category:'', method:'', simple:false, taste:'', bar:'', marks:'', originals:false };
const state = { ...defaults, saved:false };
const keyButtons = [...document.querySelectorAll('[data-group]')];
const flags = new Map(all.map(d => {
  const count = lines => lines.reduce((n,line) => n + line.split('+').length - 1, 0);
  const ingredients = count(d.ingredients), preparation = count(d.method);
  return [d.id, {ingredients, preparation, total:ingredients + preparation}];
}));
const isOriginal = d => d.name.includes('(August Original)');
const tasting = d => d.checks ? 'tried' : 'new';
const stock = d => flags.get(d.id).total ? 'missing' : 'stocked';
const featured = ['persephone-s-garden-august-original','last-word','old-fashioned','flying-frenchman','mojito',
  'pink-lady-vintage','dry-martini','tequila-sunrise','manhattan','alpine-bird-august-original',
  'ballet-russe','sidecar','negroni','zero-gravity','mint-julep','division-bell','mezcal-margarita','twilight-mirage-august-original'];
const techniques = {Shaken: /\bshake[n]?\b/i, Stirred: /\bstir(red)?\b/i,
  Blended: /\bblend(ed)?\b/i, Muddled: /\bmuddle[d]?\b/i};
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'')
  .replace(/[^a-z0-9]+/g,' ').trim();
const searchText = new Map(all.map(d => [d.id, normalize([d.name, d.category, ...d.ingredients].join(' '))]));
let saved = new Set(), visible = [], current = null;
try {
  const ids = JSON.parse(localStorage.getItem(storageKey) || '[]');
  saved = new Set(ids.filter(id => byId.has(id)));
} catch { $('#storage').hidden = false; }

function escapeText(s) {
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';

// A small set of inline glass symbols keeps the menu usable without photographs.
const shapes = {
  margarita: '<path d="M75 70v30m-17 1h34M32 34h86q0 17-22 17c-9 0-6 20-21 20S63 51 54 51Q32 51 32 34Z" fill="#fffaf1"/><path d="M37 40h76q-4 8-17 8c-12 0-10 19-21 19S66 48 54 48Q41 48 37 40Z" fill="currentColor" stroke="none"/><circle cx="101" cy="31" r="13" fill="#c0d68b"/><path d="M88 31h26M101 18v26M92 22l18 18m0-18L92 40"/>',
  short: '<path d="M43 41h64l-5 60H48Z" fill="#fffaf1"/><path d="M48 56h54l-4 39H52Z" fill="currentColor" stroke="none"/><path d="m59 56 16-6 7 17-17 6zM83 63l13 3-3 15-13-3z" fill="white" opacity=".58"/><path d="M57 45Q62 18 98 32Q74 31 67 46Z" fill="#f0a049"/>',
  coupe: '<path d="M75 66v34m-19 1h38M35 36h80q-4 31-40 31T35 36Z" fill="#fffaf1"/><path d="M40 43h70q-6 21-35 21T40 43" stroke="none" fill="currentColor"/><path d="m101 23-30 34"/><circle cx="76" cy="52" r="6" fill="#ac4737"/>',
  martini: '<path d="M75 69v31m-19 1h38M31 30h88L75 71Z" fill="#fffaf1"/><path d="M43 38h64L75 67Z" stroke="none" fill="currentColor"/><path d="m101 18-29 36"/><ellipse cx="81" cy="43" rx="7" ry="5" fill="#92a563"/>',
  tall: '<path d="M55 27h42l-3 74H58Z" fill="#fffaf1"/><path d="M59 43h34l-2 53H61Z" stroke="none" fill="currentColor"/><path d="M80 53 94 14"/><circle cx="56" cy="34" r="14" fill="#f6d677"/><path d="M42 34h28M56 20v28M46 24l20 20m0-20L46 44M67 60l7 3m5 15 6-3"/>'
};
function artwork(d) {
  const text = d.method.join(' ');
  let glass = /highball|collins|julep|tiki/i.test(text) ? 'tall'
    : /rocks|ice cube|lowball/i.test(text) ? 'short'
    : /martini/i.test(text+d.name) ? 'martini' : 'coupe';
  if (['negroni','old-fashioned','boulevardier'].includes(d.id)) glass='short';
  if (d.id==='mezcal-margarita') glass='margarita';
  const hues = [['#f4d9c8','#df6546'],['#dee8d4','#b2c676'],['#f5e3bf','#d98d35'],
    ['#d6e8e5','#eccb69'],['#f1d9d9','#de8b90'],['#e4e0ee','#ab91b2']];
  let n = featured.indexOf(d.id);
  if (n<0) n=[...d.id].reduce((a,c)=>a+c.charCodeAt(0),0);
  const [bg,fill] = hues[n%hues.length];
  return `<span class="art" style="--tint:${bg}" aria-hidden="true">
    <svg class="glass" viewBox="0 0 150 120" fill="none" stroke="#21453a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" style="color:${fill}">
    <ellipse cx="75" cy="102" rx="38" ry="4" fill="#23453c" opacity=".1" stroke="none"/>
    <path d="M20 56q0 8-6 9 6 0 6 9 1-9 7-9-7-1-7-9M125 33q0 6-5 7 5 1 5 7 1-6 5-7-5-1-5-7" fill="#34584b" stroke="none"/>
    ${shapes[glass]}</svg></span>`;
}
const descriptions = {
  negroni:'Gin, Campari, sweet vermouth', 'last-word':'Green Chartreuse, maraschino, gin, lime',
  'old-fashioned':'Bourbon or rye, Angostura bitters, sugar', 'mezcal-margarita':'Mezcal, fresh lime, Cointreau',
  mojito:'Light rum, fresh mint, lime, club soda', 'pink-lady-vintage':'Gin, grenadine, egg white',
  'tequila-sunrise':'Tequila, orange juice, grenadine', 'dry-martini':'Gin or vodka, dry vermouth'
};
function summary(d) {
  const names=d.ingredients.slice(0,3).map(s=>s.replaceAll('+','').trim().replace(/^[\d.\/–-]+\s*(oz\.?|ounces?|g|ml|tsp|tbsp|dash(?:es)?|drops?|slices?|cups?|sprigs?|whole|bar ?spoons?)?\s+(?:of )?/i,'').replace(/ \(.*/,''));
  const line=names.join(', ');
  return descriptions[d.id] || line[0].toUpperCase()+line.slice(1);
}
function heartLabel(d) { return saved.has(d.id) ? 'Remove '+d.name+' from saved' : 'Save '+d.name; }
function tasteBadge(d) {
  const symbol = d.checks ? '✓'.repeat(d.checks) : '⁎';
  const label = d.checks ? 'Tried' : 'Not yet tried';
  return `<span class="taste ${tasting(d)}"><b aria-hidden="true">${symbol}</b> ${label}${d.checks>1 ? '<span class="sr-only"> ('+d.checks+' checks)</span>' : ''}</span>`;
}
function barBadge(d) {
  const f=flags.get(d.id);
  const label = !f.total ? 'On hand' : f.ingredients ? 'Missing or unconfirmed' : 'See prep notes';
  return `<span class="stock ${stock(d)}">${f.total ? '<b aria-hidden="true">+</b> ' : ''}${label}</span>`;
}
function marked(line) {
  return escapeText(line).replace(/ *[+]/g, '<strong class="plus" aria-label="Missing or unconfirmed" title="Missing or unconfirmed">+</strong>');
}
function stockNote(d) {
  const f=flags.get(d.id);
  if (!f.total) return '<p class="bar-note stocked">Everything is on hand at my bar.</p>';
  const msg = f.ingredients ? 'I’m missing the marked items or haven’t confirmed I have them.'
    : 'I have the listed ingredients. Check the marked items in the preparation notes.';
  return `<p class="bar-note missing"><b>+ Missing or unconfirmed</b> ${msg}</p>`;
}
function card(d) {
  return `<article data-id="${d.id}">
    <button class="open" aria-label="View ${escapeText(d.name)}" aria-describedby="status-${d.id}">${artwork(d)}
      <span class="card-text"><span class="category">${escapeText(d.category)}${isOriginal(d) ? " · August Original" : ""}</span>
      <span class="name">${escapeText(d.name.replace(' (August Original)',''))}</span>
      <span class="notes">${escapeText(summary(d))}</span>
      </span>
      <span class="status" id="status-${d.id}">${tasteBadge(d)}${barBadge(d)}</span>
    </button>
    <button class="heart" aria-label="${escapeText(heartLabel(d))}" aria-pressed="${saved.has(d.id)}">${icon('heart')}</button>
  </article>`;
}
function sortDrinks(a,b) {
  const name=a.name.localeCompare(b.name,'en');
  switch ($('#sort').value) {
    case 'az':return name;
    case 'za':return -name;
    case 'few':return a.ingredients.length-b.ingredients.length || name;
    default: return (featured.indexOf(a.id)+1 || Infinity)-(featured.indexOf(b.id)+1 || Infinity) || name;
  }
}
// Keep shareable notebook filters in the URL. Personal saves and search text stay local.
function readKey() {
  const params = new URLSearchParams(location.search);
  for (const group of ['taste','bar']) {
    const value = params.get(group);
    state[group] = keyButtons.some(b=>b.dataset.group===group && b.value===value) ? value : '';
  }
  const marks = params.get('checks');
  state.marks = ['0','1','2','3'].includes(marks) ? marks : '';
  if (state.marks) state.taste = state.marks==='0' ? 'new' : 'tried';
  state.originals = params.get('originals')==='yes';
}
function writeKey() {
  const url = new URL(location.href);
  for (const [key,value] of Object.entries({taste:state.taste,bar:state.bar,checks:state.marks,originals:state.originals?'yes':''})) {
    if (value) url.searchParams.set(key,value);
    else url.searchParams.delete(key);
  }
  if (url.href!==location.href) history.replaceState(history.state,'',url);
}
function render() {
  writeKey();
  const words=normalize(query.value).split(' ').filter(Boolean);
  const matches=all.filter(d => (!state.originals || isOriginal(d)) && (!state.saved || saved.has(d.id)) &&
    (!state.category || d.category===state.category) &&
    (!state.simple || d.ingredients.length<=4) &&
    (!state.method || techniques[state.method].test(d.method[0])) &&
    words.every(w=>searchText.get(d.id).split(' ').some(token=>token.startsWith(w))));
  // Count each option with the other group applied, so counts reflect possible results.
  const tasteMatch = d => (!state.taste || tasting(d)===state.taste)
    && (state.marks==='' || d.checks===Number(state.marks));
  const barMatch = d => !state.bar || stock(d)===state.bar;
  for (const button of keyButtons) {
    const group = button.dataset.group;
    const count = matches.filter(d => group==='taste'
      ? barMatch(d) && tasting(d)===button.value
      : tasteMatch(d) && stock(d)===button.value).length;
    button.setAttribute('aria-pressed', state[group]===button.value);
    button.querySelector('span').textContent=count;
  }
  visible=matches.filter(d=>tasteMatch(d) && barMatch(d)).sort(sortDrinks);
  $('#erase').hidden=!query.value;
  $('#random').disabled=!visible.length;
  $('#saved').setAttribute('aria-pressed',state.saved);
  $('#total').textContent=saved.size ? '('+saved.size+')' : '';
  document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',b.value===state.category));
  const n=Number(state.originals)+Number(state.marks!=='' || !!state.taste)+Number(!!state.bar)+Number(state.simple)+Number(!!state.method)+Number(!!state.category);
  $('#filterCount').textContent=n || '';
  $('#filters').classList.toggle('active',n>0);
  const title=state.saved?'Saved':words.length?'Results':state.originals?'Originals':
    state.marks && state.marks!=='0' ? '✓'.repeat(Number(state.marks))+' Tried' : n?'Cocktails':'All cocktails';
  $('#heading').innerHTML=title+'<span>('+visible.length+')</span>';
  $('#results').innerHTML=visible.map(card).join('');
  $('.empty').hidden=!!visible.length;
  const empty=state.saved && !saved.size;
  $('.empty h3').textContent=empty?'No saved drinks yet':'No drinks found';
  $('.empty p').textContent=empty?'Tap the heart on a drink to save it here.':'Try a different ingredient or clear your filters.';
}
function updateKeep() {
  const on=saved.has(current.id);
  $('#keep').setAttribute('aria-pressed',on);
  $('#keep').innerHTML=icon('heart')+(on?'Saved':'Save drink');
  $('#again').disabled=!visible.some(d=>d!==current);
}
function toggleSave(d) {
  if (saved.has(d.id)) saved.delete(d.id); else saved.add(d.id);
  try {localStorage.setItem(storageKey,JSON.stringify([...saved]));}
  catch {$('#storage').hidden=false;}
  if (state.saved) render();
  else {
    const b=$('[data-id="'+d.id+'"] .heart');
    if (b) {b.setAttribute('aria-pressed',saved.has(d.id));b.setAttribute('aria-label',heartLabel(d));}
    $('#total').textContent=saved.size ? '('+saved.size+')' : '';
  }
  if (recipe.open) updateKeep();
}
function show(d) {
  current=d;
  $('#detail').innerHTML=artwork(d)+`<div class="inner">
    <span class="category">${escapeText(d.category)}</span><h2 id="drink-name">${escapeText(d.name)}</h2>
    <div class="details-key">${tasteBadge(d)}${stockNote(d)}</div>
    <h3>Ingredients</h3><ul>${d.ingredients.map(s=>'<li><span>'+marked(s)+'</span></li>').join('')}</ul>
    <h3>Preparation</h3>${d.method.map(s=>'<p>'+marked(s)+'</p>').join('')}</div>`;
  updateKeep();
  if (!recipe.open) recipe.showModal();
  recipe.scrollTop=0;
  recipe.querySelector('.close').focus({preventScroll:true});
}
function pick() {
  const pool=visible.filter(d=>!recipe.open || d!==current);
  if (pool.length) openRecipe(pool[Math.floor(Math.random()*pool.length)]);
}
function openRecipe(d) {
  const action=recipe.open?'replaceState':'pushState';
  history[action]({viaMenu:true},'','#drink/'+d.id);
  show(d);
}
function route() {
  const d=byId.get(location.hash.split('#drink/')[1]);
  if (d) show(d); else if(recipe.open) recipe.close();
}
recipe.onclose=()=>{
  current=null;
  if(location.hash.startsWith('#drink/')) {
    if(history.state?.viaMenu) history.back();
    else history.replaceState(null,'',location.pathname+location.search);
  }
};
window.addEventListener('popstate',route);
for (const dialog of [recipe,filters,$('#legend')]) {
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if (e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
  });
}
$('#results').onclick=e=>{
  const a=e.target.closest('article');
  if (!a) return;
  const drink=byId.get(a.dataset.id);
  if (e.target.closest('.heart')) toggleSave(drink); else openRecipe(drink);
};
$('#keep').onclick=()=>toggleSave(current);
$('#random').onclick=$('#again').onclick=pick;
query.oninput=render;
$('#search').onsubmit=e=>{e.preventDefault();query.blur();$('#menu').scrollIntoView();};
$('#erase').onclick=()=>{query.value='';query.focus();render();};
$('#sort').onchange=render;
for(const view of ['cards','rows']) {
  $('#'+view).onclick=()=>{
    $('#results').className=view;
    $('#cards').setAttribute('aria-pressed',view==='cards');
    $('#rows').setAttribute('aria-pressed',view==='rows');
  };
}
function reset(savedOnly) {
  Object.assign(state,defaults,{saved:savedOnly});
  query.value='';$('#spirits').scrollLeft=0;render();
}
$('#saved').onclick=()=>reset(!state.saved);
$('#reset').onclick=()=>reset(false);
for (const category of ['', 'Gin','Whiskey','Rum','Tequila','Vodka','Mezcal','Brandy & Cognac']) {
  const button=document.createElement('button');
  button.value=category;button.textContent=category||'All spirits';
  button.onclick=()=>{state.category=category;render();};
  $('#spirits').append(button);
}
for (const category of ['',...categories]) $('#category').add(new Option(category||'All spirits',category));
$('#read-key').onclick=()=>$('#legend').showModal();
$('#done-key').onclick=()=>$('#legend').close();
for (const button of keyButtons) {
  button.onclick=()=>{
    const group = button.dataset.group;
    if (group==='taste') state.marks='';
    state[group]=state[group]===button.value ? '' : button.value;
    render();
  };
}
$('#filters').onclick=()=>{
  $('#marks').value=state.marks;$('#originals').checked=state.originals;
  $('#category').value=state.category;$('#method').value=state.method;$('#simple').checked=state.simple;
  filters.showModal();
};
$('#refine-form').onsubmit=e=>{
  e.preventDefault();
  const marks=$('#marks').value;
  if (marks!==state.marks) state.taste=marks===''?'':marks==='0'?'new':'tried';
  Object.assign(state,{marks, originals:$('#originals').checked, category:$('#category').value,method:$('#method').value,simple:$('#simple').checked});
  filters.close();render();
};
$('#clearFilters').onclick=()=>{Object.assign(state,defaults);filters.close();render();};
readKey();
render();
route();
