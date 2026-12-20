/* ================= APOSTAS ================= */
const defDate=()=>new Date().getHours()>=18?addDays(today(),1):today();
const HOUSES_DEF=[{name:'1win',cur:'USD'},{name:'Thunderpick',cur:'USD'},{name:'Betgreen',cur:'BRL'}];
const houses=()=>{const h=[...(S.houses&&S.houses.length?S.houses:HOUSES_DEF)];for(const a of D.accounts)if(a.house&&!h.some(x=>sameHouse(x.name,a.house)))h.push({name:a.house,cur:a.cur||'BRL'});return h};
const curOf=house=>(houses().find(h=>sameHouse(h.name,house))||{}).cur||'BRL';
const SYM={USD:'US$',BRL:'R$'};
const mc=(v,cur)=>(SYM[cur]||'R$')+' '+Math.abs(num(v)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const mcs=(v,cur)=>sg(v)+mc(v,cur);
const sameHouse=(a,h)=>String(a||'').trim().toLowerCase()===String(h||'').trim().toLowerCase();
const accCur=a=>a?.cur||curOf(a?.house);
const accName=a=>a?(a.house+(a.nick&&!isC()?' · '+a.nick:'')):'—';
const accWho=a=>accClients(a).map(uname).join(', ');
/* aposta antiga (sem seleções) vira uma aposta simples de 1 seleção */
function legsOf(b){if(b.legs&&b.legs.length)return b.legs;const t=(b.event||'').split(/\s+x\s+/i);
  return[{date:b.date,time:b.time,sport:b.sport,ta:t[0]||'',tb:t[1]||'',market:b.market,sub:b.sub,player:b.player,opp:b.opp,line:b.line,odds:b.odds,maps:b.maps,result:b.kind==='system'?b.result:b.result,name:b.raw||''}]}
const legT=l=>(l.date||'')+' '+(l.time||'99:99');
const legsSorted=b=>[...legsOf(b)].sort((x,y)=>legT(x).localeCompare(legT(y)));
const cShare=(a,cid)=>{const v=AF[a.accountId]?.share(cid);return v==null||!isFinite(v)?1:v};
const legLabel=l=>l.bb&&!l.manualName?legName(l):l.manualName||!l.sub?(l.name||legName(l)):(legName(l)||l.name);
const multiOdd=b=>legsOf(b).reduce((p,l)=>p*(num(l.odds)||1),1);
const betTitle=b=>b.kind==='system'?`Sistema ${b.sysK||'?'}/${legsOf(b).length}`:b.kind==='multiple'?`Múltipla · ${legsOf(b).length} seleções`:legLabel(legsOf(b)[0]);
const betEvent=b=>{const l=legsOf(b)[0];return l.ta&&l.tb?l.ta+' x '+l.tb:(b.event||'')};
const betKey=b=>{const ls=legsSorted(b);return ls.length?legT(ls[0]):(b.date||'')+' '+(b.time||'')};
const allocsOf=id=>D.allocs.filter(a=>a.betId===id);
const liveAllocs=id=>allocsOf(id).filter(allocOn);
function visBets(){if(isA())return D.bets;const ids=new Set(D.allocs.map(a=>a.betId));return D.bets.filter(b=>ids.has(b.id))}
const byAsc=(a,b)=>betKey(a).localeCompare(betKey(b))||(a.createdAt||0)-(b.createdAt||0);
const byDesc=(a,b)=>betKey(b).localeCompare(betKey(a))||(b.createdAt||0)-(a.createdAt||0);
function dayLabel(d){const t=today();if(d===t)return'Hoje';if(d===addDays(t,1))return'Amanhã';if(d===addDays(t,-1))return'Ontem';
  const x=new Date(d+'T12:00');return isNaN(x)?d:x.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'})}
const tagRes=r=>`<span class="tag t-${r}">${RES[r]||r}</span>`;
/* valores de uma aposta para quem está vendo: admin/agente = contas inteiras; cliente = a parte estimada dele (em R$) */
function sumAl(L){let st=0,pl=0,n=0;for(const a of L){if(!allocOn(a))continue;const ac=ACC(a.accountId),rt=rateOf(a.cur||accCur(ac),S);
  const w=isC()?(FIN[ME.id]?.acc[a.accountId]?.share??1):1;st+=num(a.stake)*rt*w;pl+=allocPL(a)*rt*w;n++}return{st,pl,n}}
function curTotals(L){const t={};for(const a of L){if(!allocOn(a))continue;const c=a.cur||accCur(ACC(a.accountId));t[c]=(t[c]||0)+num(a.stake)}return Object.entries(t).map(([c,v])=>mc(v,c)).join(' + ')}

/* ---- tela de apostas ---- */
let F=null;/* formulário aberto */
function vApostas(){const m=$('#main');
  m.innerHTML=(isA()?`<div class="row" style="justify-content:space-between;margin-bottom:6px"><h1>Apostas</h1>${F?'':'<button class="btn pri" id="newbet">+ Registrar aposta</button>'}</div><div id="form"></div>`:'<h1>Apostas</h1>')+
   `<div class="sec"><h2>Apostas do dia</h2></div><div id="pday"></div><div id="plist"></div><span id="psum" hidden></span>`;
  if(isA()){$('#newbet')?.addEventListener('click',()=>{F=newForm();vApostas()});rForm()}
  rPend()}

/* ================= FORMULÁRIO ================= */
const lastLeg=()=>{try{return JSON.parse(localStorage.getItem('mesa_lastleg')||'null')}catch{return null}};
function newLeg(prev){const p=prev||{};return{date:p.date||defDate(),time:p.time||'',sport:p.sport||lastLeg()?.sport||'CS2',sportX:'',ta:p.ta||'',tb:p.tb||'',league:p.league||'',market:'',marketX:'',sub:'',subX:'',player:'',opp:'',line:'',odds:'',maps:'',when:'pre'}}
function newForm(){return{kind:'simple',sysK:'',book:S.book&&houses().some(h=>sameHouse(h.name,S.book))?S.book:'1win',legs:[newLeg()],al:{}}}
const legSport=l=>l.sport==='__x'?l.sportX.trim():l.sport;
const legLeague=l=>legSport(l)!=='Futebol'?'':l.league==='__x'?(l.leagueX||'').trim():(l.league||'').trim();
const legMarket=l=>l.market==='__x'?l.marketX.trim():l.market;
const legSub=l=>l.sub==='__x'?l.subX.trim():l.sub;
const needsLine=s=>!/^ml\b|dupla|classific|pênaltis|penaltis|ambas/i.test(s||'');
const partFull=(l,o)=>({market:legMarket(o),sub:legSub(o),player:o.player.trim(),opp:o.opp.trim(),line:o.line.trim()===''?'':num(o.line),maps:ESP.includes(legSport(l))?o.maps:''});
const fullLeg=l=>l.bb?({date:l.date,time:l.time,sport:legSport(l),ta:l.ta.trim(),tb:l.tb.trim(),market:'Criar aposta',sub:'',player:'',opp:'',line:'',odds:num(l.odds),maps:'',when:l.when==='live'?'live':'pre',league:legLeague(l),bb:true,parts:l.parts.map(o=>partFull(l,o))}):({date:l.date,time:l.time,sport:legSport(l),ta:l.ta.trim(),tb:l.tb.trim(),market:legMarket(l),sub:legSub(l),player:l.player.trim(),opp:l.opp.trim(),line:l.line.trim()===''?'':num(l.line),odds:num(l.odds),maps:ESP.includes(legSport(l))?l.maps:'',when:l.when==='live'?'live':'pre',league:legLeague(l)});
function playersKnown(){const s=new Set();for(const b of D.bets)for(const l of legsOf(b))for(const n of[l.player,l.opp])if(n&&n.length>1)s.add(n);return[...s].sort((a,b)=>a.localeCompare(b))}
function formAccounts(){return D.accounts.filter(a=>a.status!=='encerrada'&&sameHouse(a.house,F.book)).sort((a,b)=>accName(a).localeCompare(accName(b)))}
function syncAl(){const n=F.legs.length;for(const a of formAccounts()){const x=F.al[a.id]=F.al[a.id]||{on:!a.limited,stake:'',m:false};
    if(!x.m){const d=defaultStake(F.kind,accUnit({...a,cur:accCur(a)},D),n);x.stake=d===''?'':d}}}
const selO=(arr,v,extra)=>arr.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('')+(extra?`<option value="__x"${v==='__x'?' selected':''}>Outro…</option>`:'');
/* jogos já registrados num dia (de todas as apostas não canceladas), para preencher a partida */
function gamesOn(date){const m=new Map();const src=[...D.bets.filter(b=>b.status!=='canceled').flatMap(b=>legsOf(b)),...(F?F.legs.map(x=>({ta:x.ta.trim(),tb:x.tb.trim(),date:x.date,time:x.time,sport:legSport(x),league:legLeague(x)})):[])];{for(const g of src){if(g.date!==date||!g.ta||!g.tb)continue;const k=[g.ta,g.tb,g.time||''].join('|').toLowerCase();if(!m.has(k))m.set(k,{ta:g.ta,tb:g.tb,date:g.date,time:g.time||'',sport:g.sport||'',league:g.league||''});else if(g.league&&!m.get(k).league)m.get(k).league=g.league}}return[...m.values()].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||a.ta.localeCompare(b.ta))}
const LEAGUES=[['Premier League','🏴󠁧󠁢󠁥󠁮󠁧󠁿'],['La Liga','🇪🇸'],['Calcio','🇮🇹'],['Bundesliga','🇩🇪'],['Ligue 1','🇫🇷'],['Champions League','🇪🇺'],['Europa League','🇪🇺'],['Conference League','🇪🇺'],['Copas Nacionais','🏆'],['Brasileirão - Série A','🇧🇷'],['Brasileirão - Série B','🇧🇷'],['Campeonato Argentino','🇦🇷'],['Libertadores','🌎'],['Sulamericana','🌎'],['Estaduais','🇧🇷'],['Primeira Liga','🇵🇹']];
const lgLabel=n=>n;
const leaguesList=()=>[...LEAGUES.map(x=>x[0]),...((CU().leagues)||[]).filter(n=>!LEAGUES.some(x=>x[0]===n))];
function lgField(l,i){return`<label class="f" data-lgw="${i}">Campeonato<select data-l="${i}" data-k="league">${opt([['','—'],...leaguesList().map(n=>[n,n]),...(l.league&&l.league!=='__x'&&!leaguesList().includes(l.league)?[[l.league,l.league]]:[]),['__x','Outros (digitar)']],l.league||'')}</select></label>`}
/* sugere o campeonato pelos dois times (só preenche se estiver vazio ou se a sugestão anterior foi automática) */
function autoLeague(i){const l=F&&F.legs[i];if(!l||legSport(l)!=='Futebol')return;if(l.league&&!l.leagueAuto)return;
  const g=guessLeague(l.ta,l.tb);if(!g&&!l.leagueAuto)return;if(g===l.league)return;l.league=g;l.leagueAuto=!!g;
  const w=document.querySelector(`[data-lgw="${i}"]`);if(w)w.outerHTML=lgField(l,i)}
function pgField(l,i){const gs=gamesOn(l.date);return`<label class="f wide" data-pgw="${i}"${gs.length?'':' style="display:none"'}>Jogo já registrado neste dia<select data-pg="${i}"><option value="">— escolher para preencher —</option>${gs.map((g,j)=>`<option value="${j}"${g.ta.toLowerCase()===l.ta.trim().toLowerCase()&&g.tb.toLowerCase()===l.tb.trim().toLowerCase()&&(g.time||'')===(l.time||'')?' selected':''}>${esc((g.time?g.time+' · ':'')+g.ta+' x '+g.tb+(g.sport?' · '+g.sport:''))}</option>`).join('')}</select></label>`}
function refreshPickers(){if(!F)return;F.legs.forEach((l,i)=>{const w=document.querySelector(`[data-pgw="${i}"]`);if(w)w.outerHTML=pgField(l,i)})}
const mkPart=()=>({market:'',marketX:'',sub:'',subX:'',player:'',opp:'',line:'',maps:''});
/* mercado, submercado, quem, linha (e mapa nos esports) de uma seleção ou de um item do "criar aposta" (o: a própria seleção ou o item j) */
function mkFields(l,o,i,j){const sp=legSport(l),mk=legMarket(o),sb=legSub(o),t=subType(sp,mk,sb),esp=ESP.includes(sp),teams=[l.ta.trim(),l.tb.trim()].filter(Boolean);
  const A=`data-l="${i}"${j!=null?` data-p="${j}"`:''}`;
  const tsel=(k,lab)=>fld(lab,teams.length===2?`<select ${A} data-k="${k}">${opt([['','—'],...teams.map(x=>[x,x])],o[k])}</select>`:'<input disabled placeholder="preencha a partida">');
  const ptxt=(k,lab)=>fld(lab,`<input ${A} data-k="${k}" value="${esc(o[k])}" list="dlpl" autocomplete="off">`);
  let who='';
  if(sb){if(t==='duel')who=ptxt('player','Jogador')+ptxt('opp','Contra');
    else if(t==='pick')who=tsel('player','Em quem')+fld('Contra',`<input disabled value="${esc(o.opp)}">`);
    else if(t==='team')who=tsel('player','Time');
    else if(t==='player')who=ptxt('player','Jogador');
    else if(t==='sum')who=ptxt('player','Jogador 1')+ptxt('opp','Jogador 2');
    else if(t==='free')who=ptxt('player','Jogador / time (opcional)')}
  return`${fld('Mercado',`<select ${A} data-k="market"><option value="">—</option>${selO(marketsOf(sp),o.market,1)}</select>`)}${o.market==='__x'?fld('Novo mercado',`<input ${A} data-k="marketX" value="${esc(o.marketX)}">`):''}
    ${mk?fld('Submercado',`<select ${A} data-k="sub"><option value="">—</option>${selO(subsOf(sp,mk).map(x=>x[0]),o.sub,1)}</select>`):''}${o.sub==='__x'?fld('Novo submercado',`<input ${A} data-k="subX" value="${esc(o.subX)}">`):''}
    ${who}${sb&&needsLine(sb)?fld('Linha',`<input ${A} data-k="line" value="${esc(o.line)}" inputmode="text" placeholder="ex.: -1,5">`):''}
    ${esp?fld('Mapa',`<select ${A} data-k="maps">${opt([['','—'],...[1,2,3,4,5].map(n=>['Mapa '+n,'Mapa '+n])],o.maps)}</select>`):''}`}
function legHTML(l,i){const sp=legSport(l),esp=ESP.includes(sp);
  const fl=fullLeg(l),nm=l.bb?(l.parts.every(o=>legMarket(o)&&legSub(o))?legName(fl):''):(sp&&legMarket(l)&&legSub(l)?legName(fl):'');
  const body=l.bb?`<div class="wide" style="display:flex;flex-direction:column;gap:10px">${l.parts.map((o,j)=>`<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><div class="row" style="justify-content:space-between"><span class="hint"><b style="color:var(--ink)">Item ${j+1}</b></span>${l.parts.length>2?`<button type="button" class="btn ghost sm" data-rmpart="${i}:${j}">Remover</button>`:''}</div><div class="grid">${mkFields(l,o,i,j)}</div></div>`).join('')}
     <div><button type="button" class="btn sm" data-addpart="${i}">+ Adicionar item</button></div></div>`:mkFields(l,l,i,null);
  return`<div class="draft" data-leg="${i}"><div class="row" style="justify-content:space-between"><div class="sel">${F.kind==='simple'?'Aposta':'Seleção '+(i+1)}</div>${F.legs.length>1?`<button type="button" class="btn ghost sm" data-rmleg="${i}">Remover</button>`:''}</div>
   <div class="grid">${pgField(l,i)}${fld('Data',`<input type="date" data-l="${i}" data-k="date" value="${esc(l.date)}">`)}${fld('Horário',`<input type="time" data-l="${i}" data-k="time" value="${esc(l.time)}">`)}${fld('Momento',`<select data-l="${i}" data-k="when">${opt([['pre','Pré-jogo'],['live','Ao vivo']],l.when||'pre')}</select>`)}
    ${fld('Esporte',`<select data-l="${i}" data-k="sport">${selO(sportsList(),l.sport,1)}</select>`)}${l.sport==='__x'?fld('Novo esporte',`<input data-l="${i}" data-k="sportX" value="${esc(l.sportX)}">`):''}
    <label class="f wide">Partida<span class="row" style="flex-wrap:nowrap"><input data-l="${i}" data-k="ta" value="${esc(l.ta)}" placeholder="${esp?'Time A':'Mandante'}" list="dlpl" autocomplete="off"><b style="color:var(--mut)">x</b><input data-l="${i}" data-k="tb" value="${esc(l.tb)}" placeholder="${esp?'Time B':'Visitante'}" list="dlpl" autocomplete="off"></span></label>${sp==='Futebol'?lgField(l,i)+(l.league==='__x'?fld('Nome do campeonato',`<input data-l="${i}" data-k="leagueX" value="${esc(l.leagueX||'')}">`):''):''}
    ${fld('Tipo de seleção',`<select data-l="${i}" data-k="bb">${opt([['','Normal'],['1','Criar aposta']],l.bb?'1':'')}</select>`)}
    ${body}
    ${fld(l.bb?'Odd do criar aposta':'Odd',`<input data-l="${i}" data-k="odds" value="${esc(l.odds)}" inputmode="decimal" placeholder="ex.: 1,85">`)}</div>
   ${nm?`<p class="hint" style="margin:8px 0 0">Nome: <b style="color:var(--ink)">${esc(nm)}</b></p>`:''}</div>`}
function alHTML(){syncAl();const accs=formAccounts(),n=F.legs.length;
  if(!accs.length)return`<div class="alert">Nenhuma conta aberta na ${esc(F.book)}. Os agentes cadastram as contas em "Contas".</div>`;
  const rows=accs.map(a=>{const x=F.al[a.id],cur=accCur(a),af=AF[a.id]||{},u=accUnit({...a,cur},D),warn=x.on&&num(x.stake)>(af.saldo||0)+0.004;
    return`<tr${x.on?'':' style="opacity:.55"'}><td><input type="checkbox" data-a="${a.id}" data-ak="on" ${x.on?'checked':''} style="width:20px;min-height:0" aria-label="Incluir"></td>
     <td><b>${esc(accName(a))}</b>${a.limited?' <span class="tag t-warn">limitada</span>':''}<div class="hint">${esc(accWho(a))}</div></td>
     <td><span class="hint">unidade ${mc(u,cur)}</span><div class="hint${warn?' neg':''}">livre ${mc(af.saldo||0,cur)}${warn?' · saldo insuficiente':''}</div></td>
     <td><input class="w" data-a="${a.id}" data-ak="stake" inputmode="decimal" value="${esc(x.stake)}" placeholder="${SYM[cur]}"></td></tr>`}).join('');
  const on=accs.filter(a=>F.al[a.id].on),miss=on.filter(a=>String(F.al[a.id].stake).trim()==='').length;
  const tot={};for(const a of on){const c=accCur(a);tot[c]=(tot[c]||0)+num(F.al[a.id].stake)}
  return`<h3 style="margin-top:14px">Contas que fizeram a aposta</h3><p class="hint">${F.kind==='multiple'?'Múltipla: digite o valor de cada conta.':F.kind==='system'?`Sistema: padrão = 2/3 da unidade × ${n} apostas.`:'Padrão = unidade definida em cada conta.'} Desmarque quem ficou de fora e ajuste o valor real.</p>
   <div class="scroll"><table class="alloc"><thead><tr><th></th><th>Conta</th><th>Unidade</th><th>Valor</th></tr></thead><tbody>${rows}</tbody></table></div>
   <p class="hint">${on.length} conta${on.length===1?'':'s'} · ${Object.entries(tot).map(([c,v])=>mc(v,c)).join(' + ')||'—'}${miss?` · <span class="neg">falta o valor de ${miss}</span>`:''}</p>`}
function rForm(){const el=$('#form');if(!el)return;if(!F){el.innerHTML='';return}
  const n=F.legs.length,mo=F.kind!=='simple'?F.legs.reduce((p,l)=>p*(num(l.odds)||1),1):0;
  el.innerHTML=`<section class="card"><div class="row" style="justify-content:space-between"><h2>${F.editId?'Editar '+(F.kind==='simple'?'aposta':F.kind==='multiple'?'múltipla':'sistema'):'Registrar aposta'}</h2><button class="btn ghost sm" id="fcancel">Fechar</button></div>
   ${F.editId?`<p class="sub" style="margin:8px 0">${esc(F.book)} · contas e valores continuam os mesmos (edite na janela da aposta).</p>`:`<div class="row" style="margin:12px 0" role="radiogroup" aria-label="Tipo">${[['simple','Simples'],['multiple','Múltipla'],['system','Sistema']].map(([k,t])=>`<button type="button" class="btn ${F.kind===k?'pri':''}" data-kind="${k}" aria-pressed="${F.kind===k}">${t}</button>`).join('')}</div>`}
   <div class="grid">${F.editId?'':fld('Casa',`<select id="fbook">${opt(houses().map(h=>[h.name,h.name+' ('+SYM[h.cur]+')']),F.book)}</select>`)}
    ${F.kind==='system'?fld('Tipo do sistema',`<select id="fsk">${opt([['2','Duplas'],['3','Triplas'],['4','Quádruplas']].filter(([k])=>+k<Math.max(n,3)),String(F.sysK||'3'))}</select>`):''}
    ${F.kind==='multiple'&&n>1?`<div class="f" style="justify-content:end"><span class="hint">Odd total</span><b style="font-size:20px">${mo.toFixed(2).replace('.',',')}</b></div>`:''}</div>
   <div id="legs">${F.legs.map(legHTML).join('')}</div>
   ${F.kind!=='simple'?'<button type="button" class="btn" id="addleg" style="margin-top:10px">+ Adicionar seleção</button>':''}
   <datalist id="dlpl">${playersKnown().map(p=>`<option value="${esc(p)}">`).join('')}</datalist>
   <div id="fal">${F.editId?'':alHTML()}</div>
   <div class="row" style="margin-top:14px"><button class="btn pri" id="fsave">${F.editId?'Salvar alterações':'Registrar aposta'}</button><button class="btn ghost" id="fcancel2">Cancelar</button></div></section>`;
  const close=()=>{F=null;vApostas()};$('#fcancel').onclick=close;$('#fcancel2').onclick=close;
  $$('[data-kind]').forEach(b=>b.onclick=()=>{F.kind=b.dataset.kind;if(F.kind==='system'){const h=houses().find(h=>sameHouse(h.name,'Betgreen'));if(h)F.book=h.name}if(F.kind==='simple')F.legs=F.legs.slice(0,1);else if(F.kind==='system')while(F.legs.length<6)F.legs.push(newLeg());else if(F.legs.length<2)F.legs.push(newLeg());for(const k in F.al)F.al[k].m=false;rForm()});
  $('#fbook')?.addEventListener('change',e=>{F.book=e.target.value;rForm()});$('#fsk')?.addEventListener('change',e=>F.sysK=e.target.value);if($('#fsk'))F.sysK=$('#fsk').value;
  $('#addleg')?.addEventListener('click',()=>{F.legs.push(newLeg());for(const k in F.al)if(F.kind==='system')F.al[k].m=F.al[k].m;rForm();$$('#legs .draft').pop()?.scrollIntoView({behavior:'smooth',block:'start'})});

  $('#fsave').onclick=saveForm}
/* edição dos campos: atualiza o estado e redesenha só o que depende do campo */
let fBusy=false;
function onFormInput(e){const t=e.target;if(!F||!t.isConnected||fBusy)return;if(t.tagName==='SELECT'&&e.type==='input')return;
  if(t.dataset.l!=null){const l=F.legs[+t.dataset.l],k=t.dataset.k,o=t.dataset.p!=null?l.parts[+t.dataset.p]:l;
    if(k==='bb'){const on=t.value==='1';if(on&&!l.bb){l.parts=[{market:l.market,marketX:l.marketX,sub:l.sub,subX:l.subX,player:l.player,opp:l.opp,line:l.line,maps:l.maps},mkPart()];l.bb=true}else if(!on&&l.bb){Object.assign(l,l.parts[0]||{});l.bb=false}}else o[k]=t.value;if(k==='league')l.leagueAuto=false;
    if(k==='sport'){for(const x of [l,...(l.parts||[])]){x.market='';x.sub='';x.player='';x.opp='';x.maps=''}}
    if(k==='market'){o.sub='';o.player='';o.opp=''}
    if(k==='sub'){o.player='';o.opp=''}
    const sp=legSport(l),tp=subType(sp,legMarket(o),legSub(o));
    if(k==='player'&&tp==='pick'){const tm=[l.ta.trim(),l.tb.trim()];o.opp=t.value===tm[0]?tm[1]:t.value===tm[1]?tm[0]:''}
    if(k==='ta'||k==='tb')for(const x of [l,...(l.bb?l.parts:[])]){const tx=subType(sp,legMarket(x),legSub(x));if(tx==='pick'||tx==='team'){x.player='';x.opp=''}}
    const structural=['sport','market','sub','league','bb'].includes(k)||k==='date'&&e.type==='change'||k==='player'&&t.tagName==='SELECT'||(k==='ta'||k==='tb')&&e.type==='change'&&(tp==='pick'||tp==='team')||e.type==='change'&&/X$/.test(k);
    if(structural){const pos=scrollY;const box=t.closest('.draft');const ae=document.activeElement,fk=ae&&box.contains(ae)&&ae!==t?ae.dataset.k:null,fs=fk&&ae.selectionStart!=null?ae.selectionStart:null;fBusy=true;try{box.outerHTML=legHTML(l,+t.dataset.l)}finally{fBusy=false}scrollTo(0,pos);if(fk){const nf=$(`#legs [data-l="${t.dataset.l}"][data-k="${fk}"]${ae.dataset.p!=null?`[data-p="${ae.dataset.p}"]`:''}`);if(nf){nf.focus({preventScroll:true});if(fs!=null)try{nf.setSelectionRange(fs,fs)}catch(_){}}}if(F.kind==='system'||F.kind==='multiple')upMulti()}
    else if(e.type==='change'||k==='odds'||k==='line'){const box=t.closest('.draft'),h=box.querySelector(':scope > .hint b'),fl=fullLeg(l);if(h&&(l.bb||legSub(l)))h.textContent=legName(fl);if(k==='odds')upMulti()}
    return}
  if(t.dataset.a){const x=F.al[t.dataset.a];if(t.dataset.ak==='on')x.on=t.checked;else{x.stake=t.value;x.m=true}
    if(e.type==='change'){const pos=scrollY;fBusy=true;try{$('#fal').innerHTML=alHTML()}finally{fBusy=false}scrollTo(0,pos)}}}
/* botões dentro das seleções (sobrevivem quando a seleção é redesenhada) */
document.addEventListener('click',e=>{if(!F)return;const r=e.target.closest('[data-rmleg]'),ap=e.target.closest('[data-addpart]'),rp=e.target.closest('[data-rmpart]');
  if(r){F.legs.splice(+r.dataset.rmleg,1);rForm()}else if(ap){F.legs[+ap.dataset.addpart].parts.push(mkPart());rForm()}else if(rp){const [i,j]=rp.dataset.rmpart.split(':').map(Number);F.legs[i].parts.splice(j,1);rForm()}});
function upMulti(){if(F.kind!=='multiple')return;const b=$('#form .f b');if(b)b.textContent=F.legs.reduce((p,l)=>p*(num(l.odds)||1),1).toFixed(2).replace('.',',')}
document.addEventListener('input',e=>{if(e.target.closest('#form'))onFormInput(e)});
document.addEventListener('change',e=>{if(e.target.closest('#form')&&!e.target.matches('#fbook,[data-pg]'))onFormInput(e)});
document.addEventListener('change',e=>{if(e.target.closest('#form')&&e.target.matches('[data-k=ta],[data-k=tb],[data-k=time],[data-k=date]')){if(e.target.matches('[data-k=ta],[data-k=tb]'))autoLeague(+e.target.dataset.l);refreshPickers()}});
document.addEventListener('change',e=>{const t=e.target.closest('[data-pg]');if(!t||!F)return;const i=+t.dataset.pg,l=F.legs[i];
  if(t.value===''){const tp=subType(legSport(l),legMarket(l),legSub(l));Object.assign(l,{ta:'',tb:'',time:'',date:defDate(),league:'',leagueX:'',leagueAuto:false});if(tp==='pick'||tp==='team'){l.player='';l.opp=''}rForm();return}
  const g=gamesOn(l.date)[+t.value];if(!g)return;
  const tp=subType(legSport(l),legMarket(l),legSub(l));Object.assign(l,{ta:g.ta,tb:g.tb,date:g.date,time:g.time});if(g.league)l.league=g.league;if(tp==='pick'||tp==='team'){l.player='';l.opp=''}rForm()});
function legErrors(l,i){if(l.bb){const p=F.kind==='simple'?'':`Seleção ${i+1}: `,fl=fullLeg(l);if(!fl.sport)return p+'escolha o esporte';if(!fl.ta||!fl.tb)return p+'preencha a partida (os dois lados)';if(l.parts.length<2)return p+'criar aposta precisa de pelo menos 2 itens';
    for(const [j,o] of l.parts.entries()){const er=legErrors({...l,...o,bb:false,odds:l.odds},i);if(er)return(p+`item ${j+1}: `)+er.replace(p,'')}if(l.league==='__x'&&!fl.league)return p+'digite o nome do campeonato';if(!(fl.odds>1))return p+'preencha a odd';return''}
  const fl=fullLeg(l),t=subType(fl.sport,fl.market,fl.sub),p=F.kind==='simple'?'':`Seleção ${i+1}: `;
  if(!fl.sport)return p+'escolha o esporte';if(!fl.ta||!fl.tb)return p+'preencha a partida (os dois lados)';if(!fl.market)return p+'escolha o mercado';if(!fl.sub)return p+'escolha o submercado';
  if(['duel','sum'].includes(t)&&(!fl.player||!fl.opp))return p+'preencha os dois jogadores';if(['pick','team','player'].includes(t)&&!fl.player)return p+'escolha em quem é a aposta';
  if(l.league==='__x'&&!fl.league)return p+'digite o nome do campeonato';if(needsLine(fl.sub)&&fl.line==='')return p+'preencha a linha';if(!(fl.odds>1))return p+'preencha a odd';return''}
async function saveForm(){if(F.editId)return saveEdit();const n=F.legs.length;
  for(const [i,l] of F.legs.entries()){const er=legErrors(l,i);if(er){toast(er);return}}
  if(F.kind==='multiple'&&n<2){toast('Múltipla precisa de pelo menos 2 seleções');return}
  const k=parseInt(F.sysK,10);if(F.kind==='system'&&(n<3||!(k>=1&&k<n))){toast(n<3?'Sistema precisa de pelo menos 3 seleções':`${['','','Duplas','Triplas','Quádruplas'][k]||'Esse tipo'} precisa de pelo menos ${k+1} seleções`);return}
  syncAl();const accs=formAccounts().filter(a=>F.al[a.id].on);
  if(!accs.length){toast(formAccounts().length?'Marque pelo menos uma conta':`Nenhuma conta aberta na ${F.book}`);return}
  const miss=accs.filter(a=>!(num(F.al[a.id].stake)>0));if(miss.length){toast('Falta o valor de: '+miss.map(accName).join(', '));return}
  const now=Date.now(),id=nid('b'),legs=F.legs.map(l=>{const fl=fullLeg(l);return{...fl,name:legName(fl),result:'pending'}});
  const ls=[...legs].sort((a,b)=>legT(a).localeCompare(legT(b)));
  const ws=[...new Set(legs.map(l=>l.when))];const bet={kind:F.kind,when:ws.length===1?ws[0]:'misto',sysK:F.kind==='system'?k:'',book:F.book,cur:curOf(F.book),legs,date:ls[0].date,time:ls[0].time,sport:legs[0].sport,odds:F.kind==='simple'?legs[0].odds:R2(legs.reduce((p,l)=>p*l.odds,1)),
    result:'pending',status:'on',by:ME.id,createdAt:now,at:TS(),log:[]};
  const ops=[{op:'set',c:'bets',id,v:bet}],al=[];
  for(const a of accs){const v={betId:id,accountId:a.id,clientIds:accClients(a),agentIds:a.agentIds||[],house:a.house,cur:accCur(a),kind:F.kind,stake:num(F.al[a.id].stake),odds:F.kind==='simple'?legs[0].odds:bet.odds,result:'pending',status:'on',createdAt:now};
    ops.push({op:'set',c:'allocs',id:id+'_'+a.id,v});al.push(v)}
  /* esporte/mercado/submercado novos entram nas opções */
  const cu=JSON.parse(JSON.stringify(CU()));let ch=false;
  for(const l of legAtoms(legs)){if(!sportsList().includes(l.sport)&&!(cu.sports||[]).includes(l.sport)){(cu.sports=cu.sports||[]).push(l.sport);ch=true}
    cu.markets=cu.markets||{};if(!marketsOf(l.sport).includes(l.market)&&!((cu.markets||{})[l.sport]||[]).includes(l.market)){(cu.markets[l.sport]=cu.markets[l.sport]||[]).push(l.market);ch=true}
    cu.subs=cu.subs||{};const kk=l.sport+'|'+l.market;if(!subsOf(l.sport,l.market).some(x=>x[0]===l.sub)&&!(cu.subs[kk]||[]).some(x=>(Array.isArray(x)?x[0]:x.n)===l.sub)){(cu.subs[kk]=cu.subs[kk]||[]).push({n:l.sub,t:subType(l.sport,l.market,l.sub)});ch=true}}
  for(const l of legs)if(l.league&&!leaguesList().includes(l.league)&&!(cu.leagues||[]).includes(l.league)){(cu.leagues=cu.leagues||[]).push(l.league);ch=true}
  if(ch)ops.push({op:'set',c:'meta',id:'settings',v:{custom:cu},merge:true});
  try{localStorage.setItem('mesa_lastleg',JSON.stringify({sport:legs[legs.length-1].sport}))}catch{}
  if(!await save(ops,F.kind==='simple'?'Aposta registrada':F.kind==='multiple'?'Múltipla registrada':'Sistema registrado'))return;
  F=null;vApostas();notify(msgNew({id,...bet},al))}
function legsTxt(b){return legsSorted(b).map(l=>`${b.kind==='simple'?'':'• '}${legLabel(l)} @${odd(l.odds)}${l.ta?` (${l.ta} x ${l.tb}${l.time?' '+l.time:''})`:''}`).join('\n')}
function msgNew(b,al){const out=[],head=b.kind==='simple'?'🎯 Nova aposta':b.kind==='multiple'?`🎯 Nova múltipla · odd ${odd(b.odds)}`:`🎯 Novo sistema ${b.sysK}/${legsOf(b).length}`;
  for(const a of al)for(const cid of a.clientIds||[]){const c=U(cid);if(wants(c,'novas'))out.push({chat:c.tg.chat,text:`${head}\n${legsTxt(b)}\nConta ${a.house}: ${mc(num(a.stake)*cShare(a,cid),a.cur)}`})}
  const byAg={};for(const a of al)for(const g of a.agentIds||[])(byAg[g]=byAg[g]||[]).push(a);
  for(const g in byAg){const ag=U(g);if(wants(ag,'novas'))out.push({chat:ag.tg.chat,text:`${head}\n${legsTxt(b)}\n`+byAg[g].map(a=>`• ${accName(ACC(a.accountId))} (${(a.clientIds||[]).map(uname).join(', ')}): ${mc(a.stake,a.cur)}`).join('\n')})}
  return out}
const RIC={win:'✅',hw:'½✅',void:'↩️',hl:'½❌',loss:'❌',pending:'⏳'};
function msgSettle(b,al){const out=[],r=b.result,ic=r==='win'||r==='hw'?'✅':r==='loss'||r==='hl'?'❌':r==='done'?'🏁':'↩️',t=betTitle(b),many=b.kind&&b.kind!=='simple';
  /* múltipla/sistema: lista das seleções com o resultado de cada uma */
  const list=many?'\n'+legsSorted(b).map(l=>`${RIC[l.result||'pending']||''} ${legLabel(l)} @${odd(l.odds)}`).join('\n'):'';
  const fin=(a,w)=>{const st=num(a.stake)*w,pl=allocPL(a)*w;return`Apostado: ${mc(st,a.cur)}\nRetorno: ${mc(st+pl,a.cur)}\n${pl>=0?'Lucro':'Prejuízo'}: ${mcs(pl,a.cur)}`};
  for(const a of al){const p=allocPL(a);for(const cid of a.clientIds||[]){const c=U(cid);if(!wants(c,'encerradas'))continue;
    out.push({chat:c.tg.chat,text:many?`${ic} ${t}${list}\n\nConta ${a.house}\n${fin(a,cShare(a,cid))}`:`${ic} ${t}\nResultado na conta ${a.house}: ${mcs(p*cShare(a,cid),a.cur)}`})}}
  const byAg={};for(const a of al)for(const g of a.agentIds||[])(byAg[g]=byAg[g]||[]).push(a);
  for(const g in byAg){const ag=U(g);if(!wants(ag,'encerradas'))continue;
    out.push({chat:ag.tg.chat,text:many?`${ic} ${t}${list}\n\n`+byAg[g].map(a=>`${accName(ACC(a.accountId))}\n${fin(a,1)}`).join('\n\n'):`${ic} ${t}\n`+byAg[g].map(a=>`• ${accName(ACC(a.accountId))}: ${mcs(allocPL(a),a.cur)}`).join('\n')})}
  return out}

/* ================= PENDENTES ================= */
const RB=[['win','✓','Green'],['hw','½✓','Meio green'],['void','↺','Devolvida'],['hl','½✗','Meio red'],['loss','✗','Red']];
const rbtns=(id,li)=>RB.map(([r,s,t])=>`<button class="rb ${r}" data-r="${r}" data-id="${id}" data-li="${li}" title="${t}" aria-label="${t}">${s}</button>`).join('');
const dayOfTs=t=>t?new Date(t).toLocaleDateString('sv-SE'):'';
/* resultado de uma aposta encerrada, para contar green/red do dia */
const betGR=(b,pl)=>b.result==='win'||b.result==='hw'?'g':b.result==='loss'||b.result==='hl'?'r':b.result==='done'?(pl>0.004?'g':pl<-0.004?'r':'v'):'v';
function rPend(){const el=$('#plist');if(!el)return;
  /* pendentes + as que encerraram hoje (somem quando vira o dia) */
  const Lp=visBets().filter(b=>b.result==='pending'&&b.status!=='canceled');
  /* encerradas do dia: contam no dia da aposta (não no dia em que o resultado foi marcado) */
  const Ld=visBets().filter(b=>b.result!=='pending'&&b.status!=='canceled'&&betKey(b).slice(0,10)===today());
  const L=[...Lp,...Ld].sort(byAsc);
  let tot=0;for(const b of Lp)tot+=sumAl(liveAllocs(b.id).filter(a=>a.result==='pending')).st;
  let dpl=0,g=0,r=0,v=0;for(const b of Ld){const p=sumAl(liveAllocs(b.id)).pl;dpl+=p;if(b.kind&&b.kind!=='simple')continue;const x=betGR(b,p);if(x==='g')g++;else if(x==='r')r++;else v++}
  /* seleções de sistemas (e múltiplas) do dia, contadas uma a uma */
  let sg=0,sr=0,sv=0,hasM=false;for(const b of L){if(!b.kind||b.kind==='simple')continue;if(b.kind==='multiple')hasM=true;for(const l of legsOf(b)){const x=l.result;if(x==='win'||x==='hw')sg++;else if(x==='loss'||x==='hl')sr++;else if(x==='void')sv++}}
  const gr=(a,b2)=>`<i class="${a?'pos':''}" style="font-style:normal">${a}</i> · <i class="${b2?'neg':''}" style="font-style:normal">${b2}</i>`;
  const nk=k=>Lp.filter(b=>(b.kind||'simple')===k).length,parts=[[nk('simple'),'aposta simples','apostas simples'],[nk('multiple'),'múltipla','múltiplas'],[nk('system'),'sistema','sistemas']].filter(x=>x[0]).map(([n,s1,sn])=>`${n} ${n===1?s1:sn}`);
  /* em unidades: pela unidade de cada conta (média entre as contas da aposta) */
  const uAvg=(b,f)=>{let t=0,n=0;for(const a of liveAllocs(b.id)){const ac=ACC(a.accountId);if(!ac)continue;const un=accUnit({...ac,cur:accCur(ac)},D);if(!un)continue;const v=f(a);if(v==null)continue;t+=v/un;n++}return n?t/n:0};
  let du=0;for(const b of Ld)du+=unitPL(b);let ou=0;for(const b of Lp)ou+=uAvg(b,a=>a.result==='pending'?num(a.stake):null);
  const pd=$('#pday');if(pd)pd.innerHTML=(()=>{const st=(lab,v,sub,c)=>`<div class="dys"><span>${lab}</span><b class="${c||''}">${v}</b>${sub?`<small>${sub}</small>`:''}</div>`;
    return`<div class="card dayc"><div class="dyl">${st('Resultado do dia',Ld.length?fu(du):'—',Ld.length?`<i class="${cls(dpl)}">${brl(dpl)}</i>`:'',Ld.length?cls(du):'')}${st('Simples hoje',gr(g,r))}${st('Seleções dos sistemas',gr(sg,sr))}</div>
     <div class="dyr">${st('Em aberto',Math.abs(ou).toFixed(2).replace('.',',')+'u',rs(tot))}</div></div>`})();
  const ps=$('#psum');if(ps)ps.textContent=Lp.length?`${parts.join(' + ')} em aberto · ${rs(tot)} em jogo${isC()?'':' (em R$)'}`:'';
  if(!L.length){el.innerHTML='<div class="empty">Nenhuma aposta hoje.</div>';return}
  let h='',last='';const late=l=>l.date<today()||(l.date===today()&&l.time&&l.time<nowHM());
  let sep=false;
  for(const b of [...Lp.sort(byAsc),...Ld.sort(byAsc)]){const d=betKey(b).slice(0,10);
    if(b.result!=='pending'){if(!sep){sep=true;h+=`<div class="day" style="margin-top:22px"><span>Encerradas hoje</span></div>`}}
    else if(d!==last){last=d;h+=`<div class="day"><span>${dayLabel(d)}</span></div>`}
    const al=liveAllocs(b.id),s=sumAl(al),legs=legsSorted(b),idx=l=>legsOf(b).indexOf(l);
    const meta=isC()?`${esc(b.book)} · ${rs(s.st)}`:`${esc(b.book)} · ${al.length} conta${al.length===1?'':'s'}${isG()?' dos seus clientes':''} · ${curTotals(al)}`;
    if(b.kind==='simple'||!b.kind){const l=legs[0];
      h+=`<div class="pc click" data-bet="${b.id}"><div class="pt">${esc(l.time||'--:--')}</div><div class="pm"><b>${esc(legLabel(l))}</b><span>${meta} · odd ${odd(l.odds)}</span><span>${esc(betEvent(b))}${b.result==='pending'&&late(l)?' · <b style="display:inline;color:var(--pri)">em andamento</b>':''}</span></div>
       ${b.result!=='pending'?`<div class="rbs" style="align-items:center;gap:10px"><b class="${cls(s.pl)}">${brl(s.pl)}</b>${isA()?`<button class="tag t-${b.result}" data-unset="${b.id}" data-li="0" title="Desfazer resultado" style="border:0;cursor:pointer">${RES[b.result]}</button>`:tagRes(b.result)}</div>`:isA()?`<div class="rbs">${rbtns(b.id,0)}</div>`:''}</div>`;continue}
    h+=`<div class="pc multi click" data-bet="${b.id}"><div class="pt"></div><div class="pm"><b>${esc(betTitle(b))}${b.kind==='multiple'?' · odd '+odd(b.odds):''}</b><span>${meta}${b.result!=='pending'?` · <b class="${cls(s.pl)}" style="display:inline">${brl(s.pl)}</b>`:''}</span></div>
     <div class="legs">${legs.map(l=>`<div class="leg"><span class="lt">${esc(l.time||'--:--')}${l.date!==d?' '+dBR(l.date):''}</span><span class="ln"><b>${esc(legLabel(l))}</b> <span class="hint">@${odd(l.odds)} · ${esc(l.ta)} x ${esc(l.tb)}</span></span>
       ${l.result&&l.result!=='pending'?(isA()?`<button class="tag t-${l.result}" data-unset="${b.id}" data-li="${idx(l)}" title="Desfazer resultado" style="border:0;cursor:pointer">${RES[l.result]}</button>`:`<span class="tag t-${l.result}">${RES[l.result]}</span>`):isA()?`<span class="rbs">${rbtns(b.id,idx(l))}</span>`:'<span class="tag t-pending">Pendente</span>'}</div>`).join('')}</div></div>`}
  el.innerHTML=h}
document.addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(r&&isA()){e.stopPropagation();setLeg(r.dataset.id,+r.dataset.li,r.dataset.r);return}
  const u=e.target.closest('[data-unset]');if(u&&isA()){e.stopPropagation();setLeg(u.dataset.unset,+u.dataset.li,'pending');return}
  const p=e.target.closest('[data-bet]');if(p&&!e.target.closest('button,input,select,a'))betModal(p.dataset.bet)});
const logE=txt=>({t:Date.now(),by:ME.id,txt});
/* resolve a aposta a partir das seleções; devolve {result, fac} (fac = retorno por 1, só múltipla/sistema) */
function resolveBet(b,legs){if(b.kind==='simple'||!b.kind)return{result:legs[0].result||'pending'};
  if(b.kind==='multiple'){if(legs.some(l=>l.result==='loss'))return{result:'done',fac:0};const f=multiFactor(legs);return f==null?{result:'pending'}:{result:'done',fac:f}}
  const f=systemFactor(legs,b.sysK);return f==null?{result:'pending'}:{result:'done',fac:f}}
function allocUpdates(b,res,now){const out=[];for(const a of liveAllocs(b.id)){if(a.ovr)continue;
    if(res.result==='pending')out.push({id:a.id,v:{result:'pending',settledAt:null,ret:null}});
    else if(b.kind==='simple'||!b.kind)out.push({id:a.id,v:{result:res.result,settledAt:now}});
    else out.push({id:a.id,v:{result:'done',ret:R2(num(a.stake)*res.fac),settledAt:now}})}return out}
async function setLeg(id,li,r){const b=D.bets.find(x=>x.id===id);if(!b)return;const now=Date.now();
  const legs=legsOf(b).map((l,i)=>i===li?{...l,result:r}:{...l});const res=resolveBet(b,legs);
  const prevLegs=legsOf(b),prevAl=liveAllocs(id).map(a=>({id:a.id,v:{result:a.result,settledAt:a.settledAt||null,ret:a.ret??null}}));
  const ups=allocUpdates(b,res,now);const was=b.result;
  const ops=[{op:'update',c:'bets',id,v:{legs,result:res.result,settledAt:res.result==='pending'?null:now,log:[...(b.log||[]),logE(`${b.kind==='simple'||!b.kind?'Resultado':'Seleção '+(li+1)}: ${RES[r]}`)]}},...ups.map(u=>({op:'update',c:'allocs',id:u.id,v:u.v}))];
  const undo=()=>save([{op:'update',c:'bets',id,v:{legs:prevLegs,result:was,settledAt:b.settledAt||null,log:b.log||[]}},...prevAl.map(p=>({op:'update',c:'allocs',id:p.id,v:p.v}))],'Desfeito');
  const msg=res.result!=='pending'&&b.kind&&b.kind!=='simple'?`${betTitle(b)} encerrada`:`${RES[r]} · ${legLabel(legs[li])}`;
  if(await save(ops,msg,undo)&&res.result!=='pending'&&was==='pending'){const nb={...b,legs,result:res.result};notify(msgSettle(nb,liveAllocs(id).map(a=>{const u=ups.find(x=>x.id===a.id);return u?{...a,...u.v}:a})))}}

/* ---- editar uma aposta já registrada: abre o mesmo formulário com as seleções dela ---- */
/* cada item do criar aposta conta como uma seleção para as opções de mercado */
const legAtoms=legs=>legs.flatMap(l=>l.bb?(l.parts||[]).map(p=>({...l,...p,bb:false})):[l]);
const lineTxt=v=>v===''||v==null?'':String(v).replace('.',',');
function draftPart(sp,l){const spIn=sportsList().includes(sp),mk=l.market||'',mkIn=spIn&&marketsOf(sp).includes(mk),sb=l.sub||'',sbIn=mkIn&&subsOf(sp,mk).some(x=>x[0]===sb);
  return{market:mkIn?mk:(mk?'__x':''),marketX:mkIn?'':mk,sub:sbIn?sb:(sb?'__x':''),subX:sbIn?'':sb,player:l.player||'',opp:l.opp||'',line:lineTxt(l.line),maps:l.maps||''}}
function draftFromLeg(l){if(l.bb){const d=draftFromLeg({...l,bb:false,market:'',sub:''});return{...d,bb:true,parts:(l.parts||[]).map(p=>draftPart(l.sport||'',p))}}const sp=l.sport||'',spIn=sportsList().includes(sp),mk=l.market||'',mkIn=spIn&&marketsOf(sp).includes(mk),sb=l.sub||'',sbIn=mkIn&&subsOf(sp,mk).some(x=>x[0]===sb);
  return{date:l.date||defDate(),time:l.time||'',sport:spIn?sp:'__x',sportX:spIn?'':sp,ta:l.ta||'',tb:l.tb||'',market:mkIn?mk:(mk?'__x':''),marketX:mkIn?'':mk,sub:sbIn?sb:(sb?'__x':''),subX:sbIn?'':sb,
    player:l.player||'',opp:l.opp||'',line:lineTxt(l.line),odds:lineTxt(l.odds),maps:l.maps||'',when:l.when==='live'?'live':'pre',league:l.league||'',leagueAuto:false,
    result:l.result||'pending',name:l.name,manualName:!!l.manualName,orig:l}}
function editBet(id){const b=D.bets.find(x=>x.id===id);if(!b)return;closeModal();
  F={editId:id,kind:b.kind||'simple',sysK:String(b.sysK||''),book:b.book,legs:legsOf(b).map(draftFromLeg),al:{}};
  if(location.hash!=='#apostas')location.hash='#apostas';else vApostas();setTimeout(()=>{rForm();$('#form')?.scrollIntoView({behavior:'smooth',block:'start'})},50)}
async function saveEdit(){const b=D.bets.find(x=>x.id===F.editId);if(!b){toast('Aposta não encontrada');return}const n=F.legs.length;
  for(const [i,l] of F.legs.entries()){const er=legErrors(l,i);if(er){toast(er);return}}
  if(F.kind==='multiple'&&n<2){toast('Múltipla precisa de pelo menos 2 seleções');return}
  const k=parseInt(F.sysK,10);if(F.kind==='system'&&(n<3||!(k>=1&&k<n))){toast('Sistema precisa de pelo menos 3 seleções e um tipo válido');return}
  const now=Date.now();
  const legs=F.legs.map(l=>{const fl=fullLeg(l);const keep=l.manualName&&l.orig&&legName({...fl,name:''})===legName({...fullLeg(draftFromLeg(l.orig))});return{...fl,name:keep?l.name:legName(fl),...(keep?{manualName:true}:{}),result:l.result||'pending'}});
  const ls=[...legs].sort((a,c)=>legT(a).localeCompare(legT(c)));const ws=[...new Set(legs.map(l=>l.when))];
  const nb={...b,sysK:F.kind==='system'?k:'',legs};const res=resolveBet(nb,legs);
  const odds=F.kind==='simple'?legs[0].odds:R2(legs.reduce((p,l)=>p*l.odds,1));
  const bv={legs,sysK:nb.sysK,date:ls[0].date,time:ls[0].time,sport:legs[0].sport,odds,when:ws.length===1?ws[0]:'misto',result:res.result,settledAt:res.result==='pending'?null:(b.settledAt||now),log:[...(b.log||[]),logE('Editou as seleções')]};
  const ops=[{op:'update',c:'bets',id:b.id,v:bv}];
  for(const a of liveAllocs(b.id)){if(a.ovr)continue;const v={};
    if(F.kind==='simple'&&num(a.odds)===num(b.odds)&&num(a.odds)!==num(odds))v.odds=odds;
    if(F.kind!=='simple'&&num(a.odds)!==num(odds))v.odds=odds;
    if(res.result==='pending')Object.assign(v,{result:'pending',settledAt:null,ret:null});
    else if(F.kind==='simple')Object.assign(v,{result:res.result,settledAt:a.settledAt||now});
    else Object.assign(v,{result:'done',ret:R2(num(a.stake)*res.fac),settledAt:a.settledAt||now});
    ops.push({op:'update',c:'allocs',id:a.id,v})}
  /* esporte/mercado/submercado/campeonato novos entram nas opções */
  const cu=JSON.parse(JSON.stringify(CU()));let ch=false;
  for(const l of legAtoms(legs)){if(!sportsList().includes(l.sport)&&!(cu.sports||[]).includes(l.sport)){(cu.sports=cu.sports||[]).push(l.sport);ch=true}
    cu.markets=cu.markets||{};if(!marketsOf(l.sport).includes(l.market)&&!((cu.markets||{})[l.sport]||[]).includes(l.market)){(cu.markets[l.sport]=cu.markets[l.sport]||[]).push(l.market);ch=true}
    cu.subs=cu.subs||{};const kk=l.sport+'|'+l.market;if(!subsOf(l.sport,l.market).some(x=>x[0]===l.sub)&&!(cu.subs[kk]||[]).some(x=>(Array.isArray(x)?x[0]:x.n)===l.sub)){(cu.subs[kk]=cu.subs[kk]||[]).push({n:l.sub,t:subType(l.sport,l.market,l.sub)});ch=true}
    if(l.league&&!leaguesList().includes(l.league)&&!(cu.leagues||[]).includes(l.league)){(cu.leagues=cu.leagues||[]).push(l.league);ch=true}}
  if(ch)ops.push({op:'set',c:'meta',id:'settings',v:{custom:cu},merge:true});
  if(!await save(ops,'Aposta atualizada'))return;F=null;vApostas()}
/* ================= DETALHE ================= */
function betModal(id){const b=D.bets.find(x=>x.id===id);if(!b)return;const al=allocsOf(id),ed=isA(),legs=legsOf(b);
  const head=`<div class="mh"><div><h2>${esc(betTitle(b))}</h2><p class="sub">${tagRes(b.status==='canceled'?'canceled':b.result)} ${esc(b.book)}${b.kind&&b.kind!=='simple'?' · odd total '+odd(b.odds):''}</p>
   <p class="hint">Registrada por ${esc(uname(b.by))} em ${dtBR(b.at||b.createdAt)}${b.at?' (horário do servidor)':''}${b.settledAt?' · encerrada em '+dtBR(b.settledAt):''}${b.cancelWhy?' · cancelada: '+esc(b.cancelWhy):''}</p></div><button class="btn ghost" data-close>Fechar</button></div>`;
  const legRows=legs.map((l,i)=>`<tr data-li="${i}"><td>${dBR(l.date)} ${esc(l.time)}</td><td>${ed?`<input data-lk="name" value="${esc(legLabel(l))}">`:`<b>${esc(legLabel(l))}</b>`}<div class="hint">${esc(l.sport)} · ${esc(l.ta)} x ${esc(l.tb)} · ${esc(l.bb?'Criar aposta':l.sub)}</div></td>
    <td class="n">${ed?`<input class="w" data-lk="odds" inputmode="decimal" value="${esc(l.odds)}">`:odd(l.odds)}</td><td>${ed?`<select data-lk="result">${opt(Object.entries(RES).filter(([k])=>!['done','canceled'].includes(k)),l.result||'pending')}</select>`:tagRes(l.result||'pending')}</td></tr>`).join('');
  const multi=b.kind&&b.kind!=='simple';
  const alRows=al.map(a=>{const ac=ACC(a.accountId),cur=a.cur||accCur(ac),w=isC()?cShare(a,ME.id):1;return`<tr data-aid="${a.id}"><td>${ed?`<input type="checkbox" data-k="on" ${allocOn(a)?'checked':''} style="width:20px;min-height:0" aria-label="Valendo">`:''}</td><td><b>${esc(isC()?ac?.house||a.house:accName(ac))}</b>${isC()?'':`<div class="hint">${esc((a.clientIds||[]).map(uname).join(', '))}</div>`}</td>
    <td>${ed?`<input class="w" data-k="stake" inputmode="decimal" value="${esc(a.stake)}">`:mc(num(a.stake)*w,cur)}</td>
    ${multi?`<td>${ed?`<input class="w" data-k="ret" inputmode="decimal" value="${a.ret??''}" placeholder="automático">`:a.ret!=null&&a.ret!==''?mc(num(a.ret)*w,cur):'—'}</td>`:`<td>${ed?`<input class="w" data-k="odds" inputmode="decimal" value="${esc(a.odds)}">`:odd(a.odds)}</td>`}
    <td class="n ${cls(allocPL(a))}">${allocDone(a)?mcs(allocPL(a)*w,cur):allocOn(a)?'':'fora'}</td></tr>`}).join('');
  openModal(head+`<h3>${multi?'Seleções':'Aposta'}</h3><div class="scroll"><table class="${ed?'alloc':'rows'}" id="blegs"><thead><tr><th data-r="nl">Jogo</th><th data-r="t">Nome</th><th class="n">Odd</th><th data-r="a">Resultado</th></tr></thead><tbody>${legRows}</tbody></table></div>
   <h3 style="margin-top:14px">Contas</h3><div class="scroll"><table class="${ed?'alloc':'rows'}" id="bal"><thead><tr><th></th><th data-r="t">Conta</th><th>Valor</th><th>${multi?'Retorno':'Odd'}</th><th class="n" data-r="a">Resultado</th></tr></thead><tbody>${alRows}</tbody></table></div>
   ${multi&&ed?'<p class="hint">O retorno é calculado pelas seleções. Preencha só se a casa pagou diferente.</p>':''}
   ${ed?`<div class="row" style="margin-top:12px"><button class="btn pri" id="bsave">Salvar alterações</button>${b.status!=='canceled'?'<button class="btn" id="bedit">Editar seleções</button>':''}${b.status!=='canceled'?'<button class="btn dng" id="bcan">Cancelar aposta</button>':''}</div>`:''}
   <h3 style="margin-top:16px">Histórico de alterações</h3>${(b.log||[]).length?b.log.map(l=>`<div class="log">${dtBR(l.t)} · ${esc(uname(l.by))}: ${esc(l.txt)}</div>`).join(''):'<p class="hint">Nenhuma alteração depois do registro.</p>'}`);
  if(!ed)return;
  $('#bsave').onclick=async()=>{const now=Date.now(),chg=[];const nl=legs.map(l=>({...l}));
    $$('#blegs tr[data-li]').forEach(tr=>{const l=nl[+tr.dataset.li],g=k=>tr.querySelector(`[data-lk="${k}"]`);const nm=g('name').value.trim(),o=num(g('odds').value),r=g('result').value;
      if(nm&&nm!==legLabel(l)){l.name=nm;l.manualName=true;chg.push('nome')}if(o&&o!==num(l.odds)){l.odds=o;chg.push('odd')}if(r!==(l.result||'pending')){l.result=r;chg.push('resultado')}});
    const res=resolveBet(b,nl),bv={legs:nl,result:res.result,settledAt:res.result==='pending'?null:(b.settledAt||now)};if(multi)bv.odds=R2(nl.reduce((p,l)=>p*num(l.odds),1));
    const ops=[];
    for(const tr of $$('#bal tr[data-aid]')){const a=al.find(x=>x.id===tr.dataset.aid),g=k=>tr.querySelector(`[data-k="${k}"]`),v={};
      const on=g('on').checked;if(on!==allocOn(a)){v.status=on?'on':'canceled';chg.push(on?'conta incluída':'conta retirada')}
      const st=num(g('stake').value);if(st&&st!==num(a.stake)){v.stake=st;chg.push('valor')}
      if(multi){const rv=g('ret').value.trim();if(rv!==''&&num(rv)!==num(a.ret)){v.ret=num(rv);v.ovr=true;v.result='done';v.settledAt=a.settledAt||now;chg.push('retorno manual')}else if(rv===''&&a.ovr){v.ovr=false;chg.push('retorno automático')}}
      else{const o=num(g('odds').value);if(o&&o!==num(a.odds)){v.odds=o;chg.push('odd da conta')}}
      if(Object.keys(v).length)ops.push({op:'update',c:'allocs',id:a.id,v})}
    /* recalcula os valores automáticos com o novo estado */
    for(const a of al){const pend=ops.find(o=>o.id===a.id)?.v||{};const na={...a,...pend};if(na.ovr||!allocOn(na))continue;
      let v;if(res.result==='pending')v={result:'pending',settledAt:null,ret:null};else if(!multi)v={result:res.result,settledAt:a.settledAt||now};else v={result:'done',ret:R2(num(na.stake)*res.fac),settledAt:a.settledAt||now};
      const o=ops.find(o=>o.id===a.id);if(o)Object.assign(o.v,v);else ops.push({op:'update',c:'allocs',id:a.id,v})}
    if(!chg.length){closeModal();return}
    ops.unshift({op:'update',c:'bets',id,v:{...bv,log:[...(b.log||[]),logE('Editou: '+[...new Set(chg)].join(', '))]}});
    const was=b.result;
    if(await save(ops,'Aposta atualizada')){closeModal();
      if(res.result!=='pending'&&was==='pending'){const nb={...b,...bv};notify(msgSettle(nb,liveAllocs(id).map(a=>{const o=ops.find(x=>x.c==='allocs'&&x.id===a.id);return o?{...a,...o.v}:a})))}}};
  $('#bedit')?.addEventListener('click',()=>editBet(id));
  $('#bcan')?.addEventListener('click',async()=>{const why=await ask({title:'Cancelar aposta',msg:'A aposta fica no histórico marcada como cancelada, sem valer para ninguém. Escreva o motivo (todos verão).',input:true,placeholder:'ex.: registrada em duplicidade',ok:'Cancelar aposta',danger:true});if(why===null)return;
    const ops=[{op:'update',c:'bets',id,v:{status:'canceled',cancelWhy:why,log:[...(b.log||[]),logE('Cancelou: '+why)]}}];for(const a of al)ops.push({op:'update',c:'allocs',id:a.id,v:{status:'canceled'}});
    if(await save(ops,'Aposta cancelada'))closeModal()})}

/* ================= HISTÓRICO ================= */
let HF={per:'m',q:'',sport:''};
const betDay=b=>betKey(b).slice(0,10);
function perOpts(){const cur=today().slice(0,7);const ms=[...new Set(visBets().map(b=>betDay(b).slice(0,7)).filter(x=>/^\d{4}-\d\d$/.test(x)&&x<cur))].sort().reverse();
  return[['m','Este mês'],...ms.map(x=>['M:'+x,mName(x)]),['7','Últimos 7 dias'],['30','Últimos 30 dias'],['y','Este ano'],['all','Todo o período']]}
function inPer(d,p){if(p==='all')return true;if(p.startsWith('M:'))return(d||'').slice(0,7)===p.slice(2);const t=today();const from=p==='m'?t.slice(0,8)+'01':p==='y'?t.slice(0,5)+'01-01':addDays(t,-(+p)+1);return(d||'')>=from}
function unitPL(b){let pl=0,u=0;for(const a of liveAllocs(b.id)){const ac=ACC(a.accountId);if(!ac)continue;const un=accUnit({...ac,cur:accCur(ac)},D);if(!un)continue;pl+=allocPL(a)/un;u++}return u?pl/u:0}
function vHist(){const m=$('#main');
  m.innerHTML=`<h1>Histórico</h1><p class="sub">${isC()?'Apostas feitas nas suas contas. Valores em R$.':isG()?'Apostas nas contas dos seus clientes. Totais em R$ pela cotação atual.':'Todas as apostas. Totais em R$ pela cotação atual.'}</p>
   <div class="filters" style="margin-top:14px"><input id="hq" placeholder="Buscar jogador, time, casa…" value="${esc(HF.q)}"><select id="hp">${opt(perOpts(),HF.per)}</select><select id="hs">${opt([['','Todos esportes'],...sportsList().map(s=>[s,s])],HF.sport)}</select></div><div id="hk"></div><div id="hl"></div>`;
  $('#hq').oninput=e=>{HF.q=e.target.value;rHist()};$('#hp').onchange=e=>{HF.per=e.target.value;rHist()};$('#hs').onchange=e=>{HF.sport=e.target.value;rHist()};rHist()}
function rHist(){const q=nz(HF.q);
  const L=visBets().filter(b=>(b.result!=='pending'||b.status==='canceled')&&inPer(betDay(b),HF.per)&&(!HF.sport||legsOf(b).some(l=>l.sport===HF.sport))&&(!q||nz([betTitle(b),...legsOf(b).map(l=>[legLabel(l),l.ta,l.tb,l.player,l.opp].join(' ')),b.book].join(' ')).includes(q))).sort(byDesc);
  let st=0,pl=0,g=0,r=0,u=0;for(const b of L){if(b.status==='canceled')continue;const s=sumAl(liveAllocs(b.id));st+=s.st;pl+=s.pl;if(s.pl>0.004)g++;else if(s.pl<-0.004)r++;u+=unitPL(b)}
  $('#hk').innerHTML=`<div class="kp"><div class="big"><span>Resultado ${isC()?'seu ':''}no período</span><b class="${cls(pl)}">${brl(pl)}</b><span>ROI ${pc(st?pl/st:NaN)} sobre ${rs(st)} apostados</span></div>
   <div><span>Apostas</span><b>${L.length}</b><span>${g} com lucro · ${r} com prejuízo</span></div><div><span>Resultado em unidades</span><b class="${cls(u)}">${fu(u)}</b><span>pela unidade de cada conta</span></div></div>`;
  $('#hl').innerHTML=L.length?`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Jogo</th><th data-r="t">Aposta</th><th data-r="nl">Casa</th><th class="n">Odd</th><th data-r="nl">Resultado</th><th class="n">Apostado</th><th class="n" data-r="a">Lucro (R$)</th></tr></thead><tbody>${L.map(b=>{const al=liveAllocs(b.id),s=sumAl(al);
    return`<tr class="click" data-bet="${b.id}"><td>${dBR(betDay(b))} ${esc(legsSorted(b)[0]?.time||'')}</td><td><b>${esc(betTitle(b))}</b><div class="hint">${b.kind&&b.kind!=='simple'?esc(legsSorted(b).map(legLabel).join(' · ')):esc(betEvent(b))}</div></td><td>${esc(b.book)}</td><td class="n">${odd(b.kind&&b.kind!=='simple'?b.odds:legsOf(b)[0].odds)}</td><td>${tagRes(b.status==='canceled'?'canceled':b.result)}</td><td class="n">${isC()?rs(s.st):curTotals(al)}</td><td class="n ${cls(s.pl)}">${b.status==='canceled'?'—':brl(s.pl)}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Nada neste período.</div>'}
