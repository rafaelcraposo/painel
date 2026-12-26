/* ================= RESULTADOS ================= */
/* Cada aposta vira um valor para quem está olhando:
   cliente (ou filtro por cliente) = a parte dele, em R$ e nas unidades dele;
   admin/agente = contas inteiras, em R$ e em unidades (unidade de cada conta). */
let RF={per:'m',from:'',to:'',sport:'',lg:'',book:'',market:'',kind:'',oddr:'',cid:'',acc:'',q:'',mode:'brl',view:'cal',cal:'',dim:'sport',open:''};
const WD=['dom','seg','ter','qua','qui','sex','sáb'];
const ODDR=[['a','até 1,49',0,1.5],['b','1,50–1,79',1.5,1.8],['c','1,80–1,99',1.8,2],['d','2,00–2,49',2,2.5],['e','2,50–2,99',2.5,3],['f','3,00 ou mais',3,1e9]];
const betOdd=b=>num(b.kind&&b.kind!=='simple'?b.odds:legsOf(b)[0]?.odds);
const oddRange=b=>{const o=betOdd(b);return(ODDR.find(r=>o>=r[2]&&o<r[3])||ODDR[0])[0]};
const KIND={simple:'Simples',multiple:'Múltipla',system:'Sistema'};
const betKind=b=>b.kind||'simple';
const betSport=b=>{const s=[...new Set(legsOf(b).map(l=>l.sport).filter(Boolean))];return s.length===1?s[0]:s.length?'Vários esportes':'—'};
const betMarket=b=>betKind(b)!=='simple'?KIND[betKind(b)]:(legsOf(b)[0]?.sub||legsOf(b)[0]?.market||'—');
/* contexto de quem está vendo */
const rCid=()=>isC()?ME.id:RF.cid;
function unitOfClient(cid,cur){const u=U(cid)||{};const v=num(cur==='USD'?u.unitUSD:u.unitBRL);return v||num(cur==='USD'?S.unitUSD:S.unitBRL)||1}
function betVal(b){const cid=rCid();let st=0,pl=0,uSum=0,uN=0,n=0;
  for(const a of liveAllocs(b.id)){const ac=ACC(a.accountId);if(!ac)continue;if(RF.acc&&a.accountId!==RF.acc)continue;
    if(cid&&!accClients(ac).includes(cid))continue;
    const cur=a.cur||accCur(ac),rt=rateOf(cur,S),w=cid?(AF[ac.id]?.share(cid)??1):1,p=allocPL(a);
    st+=num(a.stake)*rt*w;pl+=p*rt*w;n++;
    const un=accUnit({...ac,cur},D);if(cid){uSum+=un?p/un:p*w/unitOfClient(cid,cur);uN=1}else if(un){uSum+=p/un;uN++}}
  return{st,pl,u:cid?uSum:(uN?uSum/uN:0),n}}
function perRange(){const t=today();const p=RF.per;
  if(p==='all')return['0000','9999'];if(p==='custom')return[RF.from||'0000',RF.to||'9999'];if(p.startsWith('M:'))return[p.slice(2)+'-01',p.slice(2)+'-31'];
  if(p==='m')return[t.slice(0,8)+'01',t];if(p==='lm'){const d=new Date(t.slice(0,8)+'01T12:00');d.setMonth(d.getMonth()-1);const ym=d.toISOString().slice(0,7);return[ym+'-01',ym+'-31']}
  if(p==='y')return[t.slice(0,5)+'01-01',t];if(p==='ly'){const y=+t.slice(0,4)-1;return[y+'-01-01',y+'-12-31']}
  if(p==='today')return[t,t];if(p==='yday'){const y=addDays(t,-1);return[y,y]}return[addDays(t,-(+p)+1),t]}
/* todos os meses do primeiro com aposta até o atual, sem buracos */
function allMonths(){const cur=today().slice(0,7);const ds=visBets().map(b=>betDay(b).slice(0,7)).filter(x=>/^\d{4}-\d\d$/.test(x)&&x<=cur).sort();let m=ds[0]||cur;const out=[];
  while(m<=cur&&out.length<240){out.push(m);const d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()+1);m=d.toISOString().slice(0,7)}return out}
function rPerOpts(){const cur=today().slice(0,7);const ms=allMonths().filter(x=>x<cur).reverse();
  return[['m','Este mês'],['lm','Mês passado'],['7','Últimos 7 dias'],['30','Últimos 30 dias'],['90','Últimos 90 dias'],['y','Este ano'],['ly','Ano passado'],['all','Todo o período'],['today','Hoje'],['yday','Ontem'],...ms.map(x=>['M:'+x,mName(x)]),['custom','Escolher datas…']]}
/* apostas que passam nos filtros (menos período), já com o valor calculado */
function rBase(){const cid=rCid(),q=nz(RF.q);
  return visBets().filter(b=>b.status!=='canceled'&&b.result!=='pending'
    &&(!RF.sport||legsOf(b).some(l=>l.sport===RF.sport))&&(!RF.book||b.book===RF.book)
    &&(isC()||((!RF.lg||legsOf(b).some(l=>l.league===RF.lg))&&(!RF.market||betMarket(b)===RF.market)&&(!RF.kind||betKind(b)===RF.kind)&&(!RF.oddr||oddRange(b)===RF.oddr)
      &&(!q||nz([betTitle(b),...legsOf(b).map(l=>[legLabel(l),l.ta,l.tb,l.player,l.opp,l.league||''].join(' ')),b.book].join(' ')).includes(q)))))
    .map(b=>({b,d:betDay(b),v:betVal(b)})).filter(x=>x.v.n>0)}
const fv=(v,mode)=>mode==='u'?fu(v.u):brl(v.pl);
const vv=(v,mode)=>mode==='u'?v.u:v.pl;
/* odd média: sistema conta cada seleção pela odd dela; múltipla pela odd total; todas as apostas, green ou red */
/* sistema: cada seleção conta como uma aposta (quantidade, green/red e acerto); o dinheiro continua o do sistema */
function agg(L){const r={n:0,st:0,pl:0,u:0,g:0,l:0,o:0,on:0};for(const x of L){r.st+=x.v.st;r.pl+=x.v.pl;r.u+=x.v.u;
    if(x.b.kind==='system'){for(const l of legsOf(x.b)){r.n++;const o=num(l.odds);if(o>0){r.o+=o;r.on++}if(l.result==='win'||l.result==='hw')r.g++;else if(l.result==='loss'||l.result==='hl')r.l++}}
    else{r.n++;const o=betOdd(x.b);if(o>0){r.o+=o;r.on++}if(x.v.pl>0.004)r.g++;else if(x.v.pl<-0.004)r.l++}}return r}
function vResultados(){const m=$('#main');const st=isStaff();
  const myAccs=D.accounts.filter(a=>isA()||(a.agentIds||[]).includes(ME.id)||isC());
  const markets=[...new Set(visBets().map(betMarket))].filter(x=>x&&x!=='—').sort();
  const books=[...new Set(visBets().map(b=>b.book).filter(Boolean))].sort();
  const leagues=[...new Set(visBets().flatMap(b=>legsOf(b).map(l=>l.league)).filter(Boolean))].sort();
  m.innerHTML=`<div class="sec" style="margin-top:0"><h1>Resultados</h1>${isStaff()&&RF.cid?`<button class="btn sm" id="rrep">Resumo do mês</button>`:''}</div><p class="sub">${isC()?'Tudo o que foi apostado nas suas contas.':isG()?'Resultados das contas dos seus clientes.':'Resultados de todas as contas.'} Apostas pendentes não entram.</p>
   <div class="rfil">
    <select id="rp">${opt(rPerOpts(),RF.per)}</select>
    <span id="rcus" ${RF.per==='custom'?'':'hidden'} class="rcus"><input type="date" id="rfrom" value="${RF.from}"><span>até</span><input type="date" id="rto" value="${RF.to}"></span>
    <select id="rsp">${opt([['','Todos os esportes'],...sportsList().map(s=>[s,s])],RF.sport)}</select>
    <select id="rbk">${opt([['','Todas as casas'],...books.map(s=>[s,s])],RF.book)}</select>
    ${st&&leagues.length?`<select id="rlg">${opt([['','Todos os campeonatos'],...leagues.map(s=>[s,lgLabel(s)])],RF.lg)}</select>`:''}
    ${st?`<select id="rmk">${opt([['','Todos os mercados'],...markets.map(s=>[s,s])],RF.market)}</select>
    <select id="rkd">${opt([['','Todos os tipos'],...Object.entries(KIND)],RF.kind)}</select>
    <select id="rod">${opt([['','Todas as odds'],...ODDR.map(r=>[r[0],'Odd '+r[1]])],RF.oddr)}</select>
    <select id="rcl">${opt([['','Todos os clientes'],...clients().map(c=>[c.id,c.name])],RF.cid)}</select>
    <select id="rac">${opt([['','Todas as contas'],...myAccs.filter(a=>!RF.cid||accClients(a).includes(RF.cid)).map(a=>[a.id,accName(a)])],RF.acc)}</select>
    <input id="rq" placeholder="Buscar jogador, time…" value="${esc(RF.q)}">`:''}
    <div class="seg" id="rmode"><button data-m="brl" class="${RF.mode==='brl'?'on':''}">R$</button><button data-m="u" class="${RF.mode==='u'?'on':''}">Unidades</button></div>
   </div><div id="rbody"></div>`;
  const on=(id,k,ev='change')=>{const e=$(id);if(e)e.addEventListener(ev,()=>{RF[k]=e.value;if(k==='cid')RF.acc='';if(k==='per'){$('#rcus').hidden=RF.per!=='custom';RF.cal=''}if(k==='cid'){vResultados();return}rRes()})};
  on('#rp','per');on('#rfrom','from');on('#rto','to');on('#rsp','sport');on('#rlg','lg');on('#rbk','book');on('#rmk','market');on('#rkd','kind');on('#rod','oddr');on('#rcl','cid');on('#rac','acc');on('#rq','q','input');
  $('#rmode').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;RF.mode=b.dataset.m;$$('#rmode button').forEach(x=>x.classList.toggle('on',x===b));rRes()};
  $('#rrep')?.addEventListener('click',()=>reportModal(rCid()));
  rRes()}
function rRes(){const mode=RF.mode,all=rBase(),[from,to]=perRange();const L=all.filter(x=>x.d>=from&&x.d<=to);const A=agg(L);const cid=rCid();
  const box=$('#rbody');if(!box)return;
  /* números */
  let h=`<div class="kp rk">
   <div class="big"><span>Resultado${cid&&isC()?' seu':''}</span><b class="${cls(A.pl)}">${brl(A.pl)}</b><span class="${cls(A.u)}">${fu(A.u)}</span></div>
   <div><span>ROI</span><b class="${cls(A.pl)}">${pc(A.st?A.pl/A.st:NaN)}</b><span>sobre ${rs(A.st)} apostados</span></div>
   <div><span>Apostas</span><b>${A.n}</b><span>${A.g} green · ${A.l} red</span></div>
   ${(()=>{const inv=cid?(FIN[cid]?.investido||0):clients().reduce((t,c)=>t+(FIN[c.id]?.investido||0),0);return`<div><span>Sobre a banca</span><b class="${cls(A.pl)}">${pc(inv>0.004?A.pl/inv:NaN)}</b><span>banca investida ${rs(inv)}</span></div>`})()}
   <div><span>Acerto</span><b>${pc(A.g+A.l?A.g/(A.g+A.l):NaN,0).replace('+','')}</b><span>odd média ${A.on?(A.o/A.on).toFixed(2).replace('.',','):'—'}</span></div></div>`;
  /* evolução */
  const days={};for(const x of L){(days[x.d]=days[x.d]||[]).push(x)}
  const dk=Object.keys(days).sort();
  if(dk.length>1){let acc=0;const pts=dk.map(d=>{acc+=days[d].reduce((s,x)=>s+vv(x.v,mode),0);return[d,acc]});h+=`<div class="sec"><h2>Evolução</h2><span class="sub">${mode==='u'?'unidades':'R$'} acumulados</span></div>${evoChart(pts,mode)}`}
  /* calendário e dias */
  const months=[...new Set(L.map(x=>x.d.slice(0,7)))].sort();
  const AM=allMonths();const calM=RF.per.startsWith('M:')?RF.per.slice(2):RF.per==='m'?today().slice(0,7):(RF.cal&&months.includes(RF.cal)?RF.cal:(months[months.length-1]||to.slice(0,7)));
  h+=`<div class="sec"><h2>Dia a dia</h2><div class="seg" id="rview"><button data-v="cal" class="${RF.view==='cal'?'on':''}">Calendário</button><button data-v="list" class="${RF.view==='list'?'on':''}">Lista</button></div></div>`;
  if(RF.view==='cal'){const i=AM.indexOf(calM);
    h+=`<div class="calh"><button class="btn sm ghost" id="calp" aria-label="Mês anterior" ${i>0?'':'style="visibility:hidden"'}>‹ ${i>0?esc(MESES[+AM[i-1].slice(5)-1].slice(0,3)):''}</button><b>${mName(calM)}</b><button class="btn sm ghost" id="caln" aria-label="Próximo mês" ${i>=0&&i<AM.length-1?'':'style="visibility:hidden"'}>${i>=0&&i<AM.length-1?esc(MESES[+AM[i+1].slice(5)-1].slice(0,3)):''} ›</button></div>${calGrid(calM,days,mode)}`}
  else h+=dayList(dk.slice().reverse(),days,mode);
  /* mês a mês */
  if(months.length>1){const byM={};for(const x of L)(byM[x.d.slice(0,7)]=byM[x.d.slice(0,7)]||[]).push(x);
    h+=`<div class="sec"><h2>Mês a mês</h2></div><div class="scroll"><table class="rows"><thead><tr><th data-r="t">Mês</th><th class="n">Apostas</th><th class="n" data-r="nl">Acerto</th><th class="n">ROI</th><th class="n" data-r="a">Resultado</th></tr></thead><tbody>${
      Object.keys(byM).sort().reverse().map(k=>{const a=agg(byM[k]);return`<tr class="click" data-month="${k}"><td><b>${mName(k)}</b></td><td class="n">${a.n}</td><td class="n">${pc(a.g+a.l?a.g/(a.g+a.l):NaN,0).replace('+','')}</td><td class="n ${cls(a.pl)}">${pc(a.st?a.pl/a.st:NaN)}</td><td class="n ${cls(vv(a,mode))}"><b>${mode==='u'?fu(a.u):brl(a.pl)}</b></td></tr>`}).join('')}</tbody></table></div>`}
  /* detalhamento */
  const DIMS=isStaff()?[['sport','Esporte'],['book','Casa'],['market','Mercado'],['kind','Tipo'],['odd','Faixa de odd'],['wd','Dia da semana'],...(isA()||isG()?[['client','Cliente']]:[])]:[['sport','Esporte'],['book','Casa']];
  if(!DIMS.some(d=>d[0]===RF.dim))RF.dim=DIMS[0][0];
  const key={sport:x=>betSport(x.b),book:x=>x.b.book||'—',market:x=>betMarket(x.b),kind:x=>KIND[betKind(x.b)],odd:x=>'Odd '+ODDR.find(r=>r[0]===oddRange(x.b))[1],wd:x=>WD[new Date(x.d+'T12:00').getDay()]}[RF.dim];
  let groups={};
  if(RF.dim==='client'){for(const c of clients()){const sv=RF.cid;RF.cid=c.id;const Lc=L.map(x=>({...x,v:betVal(x.b)})).filter(x=>x.v.n>0);RF.cid=sv;if(Lc.length)groups[c.name]=Lc}}
  else for(const x of L)(groups[key(x)]=groups[key(x)]||[]).push(x);
  const G=Object.entries(groups).map(([k,v])=>[k,agg(v)]).sort((a,b)=>RF.dim==='wd'?WD.indexOf(a[0])-WD.indexOf(b[0]):RF.dim==='odd'?a[0].localeCompare(b[0]):vv(b[1],mode)-vv(a[1],mode));
  h+=`<div class="sec"><h2>Detalhamento</h2><select id="rdim" class="selsm">${opt(DIMS,RF.dim)}</select></div>${G.length?`<div class="scroll"><table class="rows"><thead><tr><th data-r="t">${esc(DIMS.find(d=>d[0]===RF.dim)[1])}</th><th class="n">Apostas</th><th class="n" data-r="nl">Acerto</th><th class="n">ROI</th><th class="n" data-r="a">Resultado</th></tr></thead><tbody>${
    G.map(([k,a])=>`<tr><td><b>${esc(k)}</b>${bar(vv(a,mode),Math.max(...G.map(g=>Math.abs(vv(g[1],mode))))||1)}</td><td class="n">${a.n}</td><td class="n">${pc(a.g+a.l?a.g/(a.g+a.l):NaN,0).replace('+','')}</td><td class="n ${cls(a.pl)}">${pc(a.st?a.pl/a.st:NaN)}</td><td class="n ${cls(vv(a,mode))}"><b>${mode==='u'?fu(a.u):brl(a.pl)}</b></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nada no período.</div>'}`;
  /* ranking a favor / contra (só admin e agente) */
  if(isStaff())h+=rankHTML(L);
  h+=`<div class="sec"><h2>Apostas do período</h2><button class="btn sm" id="rshow">${RF.open?'Esconder':'Mostrar'} (${L.length})</button></div><div id="rlist">${RF.open?betRows(L,mode):''}</div>`;
  box.innerHTML=h;
  $('#rshow').onclick=()=>{RF.open=RF.open?'':'1';rRes()};
  $('#rview').onclick=e=>{const b=e.target.closest('[data-v]');if(b){RF.view=b.dataset.v;rRes()}};
  /* trocar de mês no calendário troca o período da página inteira para aquele mês */
  const goM=m=>{RF.per=m===today().slice(0,7)?'m':'M:'+m;RF.cal='';vResultados()};
  $('#calp')?.addEventListener('click',()=>goM(AM[AM.indexOf(calM)-1]));$('#caln')?.addEventListener('click',()=>goM(AM[AM.indexOf(calM)+1]));
  $('#rdim').onchange=e=>{RF.dim=e.target.value;rRes()};
  $$('[data-rks]').forEach(b=>b.onclick=()=>{RKS=b.dataset.rks;rRes()});
  $$('[data-day]').forEach(el=>el.onclick=()=>dayModal(el.dataset.day,days[el.dataset.day]||[],mode));
  $$('[data-month]').forEach(el=>el.onclick=()=>{RF.view='cal';RF.per=el.dataset.month===today().slice(0,7)?'m':'M:'+el.dataset.month;vResultados();$('#rview')?.scrollIntoView({behavior:'smooth'})})}
const bar=(v,max)=>`<div class="rbar"><i class="${v<0?'neg':''}" style="width:${Math.min(100,Math.abs(v)/max*100).toFixed(1)}%"></i></div>`;
function evoChart(pts,mode){const W=640,H=180,P=8;const ys=pts.map(p=>p[1]),mn=Math.min(0,...ys),mx=Math.max(0,...ys),rg=mx-mn||1;
  const X=i=>P+i*(W-2*P)/Math.max(1,pts.length-1),Y=v=>H-P-(v-mn)/rg*(H-2*P);
  const line=pts.map((p,i)=>`${X(i).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');const last=ys[ys.length-1];const c=last>=0?'var(--win)':'var(--loss)';
  return`<div class="evo"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)" stroke-dasharray="4 4"/>
   <polygon points="${X(0)},${Y(0)} ${line} ${X(pts.length-1)},${Y(0)}" fill="${c}" opacity=".12"/><polyline points="${line}" fill="none" stroke="${c}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>
   <div class="evol"><span>${dBR(pts[0][0])}</span><b class="${cls(last)}">${mode==='u'?fu(last):brl(last)}</b><span>${dBR(pts[pts.length-1][0])}</span></div></div>`}
function calGrid(ym,days,mode){const first=new Date(ym+'-01T12:00'),n=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),pad=first.getDay();
  const vals=Object.keys(days).filter(d=>d.startsWith(ym)).map(d=>Math.abs(days[d].reduce((s,x)=>s+vv(x.v,'u'),0)));const mx=Math.max(...vals,0)||1;
  let c=WD.map(w=>`<div class="cw">${w}</div>`).join('')+'<div></div>'.repeat(pad);
  for(let i=1;i<=n;i++){const d=ym+'-'+String(i).padStart(2,'0'),L=days[d];
    if(!L){c+=`<div class="cd${d===today()?' td':''}"><span>${i}</span></div>`;continue}
    const v=L.reduce((s,x)=>s+vv(x.v,'u'),0),a=.18+.55*Math.abs(v)/mx;
    c+=`<div class="cd has click${d===today()?' td':''}" data-day="${d}" style="background:color-mix(in srgb,var(${v>=0?'--win':'--loss'}) ${Math.round(a*100)}%,var(--card))"><span>${i}</span><b>${fu(L.reduce((s,x)=>s+x.v.u,0))}</b><i>${shortBRL(L.reduce((s,x)=>s+x.v.pl,0))} · ${L.length} ap.</i></div>`}
  return`<div class="cal">${c}</div><p class="hint">Toque num dia para ver as apostas dele.</p>`}
const shortBRL=v=>{const a=Math.abs(v);return(v>0.004?'+':v<-0.004?'−':'')+(a>=1000?(a/1000).toFixed(1).replace('.',',')+'k':a.toFixed(0))};
function dayList(dk,days,mode){if(!dk.length)return'<div class="empty">Nada no período.</div>';
  return`<div class="dlist">${dk.map(d=>{const a=agg(days[d]),x=new Date(d+'T12:00');return`<div class="dl click" data-day="${d}"><div><b>${dBR(d)}</b> <span class="hint">${WD[x.getDay()]}</span></div><div class="hint">${a.n} aposta${a.n>1?'s':''} · ${a.g} green · ${a.l} red</div><b class="${cls(vv(a,mode))}">${mode==='u'?fu(a.u):brl(a.pl)}</b></div>`}).join('')}</div>`}
function dayModal(d,L,mode){const a=agg(L);
  openModal(`<div class="mh"><div><h2>${dayLabel(d)}</h2><p class="sub">${a.n} aposta${a.n>1?'s':''} · <b class="${cls(a.pl)}">${brl(a.pl)}</b> · <b class="${cls(a.u)}">${fu(a.u)}</b></p></div><button class="btn ghost" data-close>Fechar</button></div>
   <div class="scroll"><table class="rows"><thead><tr><th data-r="t">Aposta</th><th class="n">Odd</th><th data-r="nl">Resultado</th><th class="n" data-r="a">${mode==='u'?'Unid.':'R$'}</th></tr></thead><tbody>${
    L.slice().sort((x,y)=>byDesc(x.b,y.b)).map(x=>`<tr><td><b>${esc(betTitle(x.b))}</b><div class="hint">${x.b.kind&&x.b.kind!=='simple'?esc(legsSorted(x.b).map(legLabel).join(' · ')):esc(betEvent(x.b))} · ${esc(x.b.book)}</div></td><td class="n">${odd(betOdd(x.b))}</td><td>${tagRes(x.b.result)}</td><td class="n ${cls(vv(x.v,mode))}"><b>${fv(x.v,mode)}</b></td></tr>`).join('')}</tbody></table></div>`)}
/* ranking: quem a gente apostou a favor e contra, em unidades (só apostas simples) */
function legSides(l){const tp=subType(l.sport,l.market,l.sub),sub=String(l.sub||'').toLowerCase(),under=/under|menos/.test(sub),P=(l.player||'').trim(),O=(l.opp||'').trim();
  const fav=[],con=[];
  if(tp==='duel'||tp==='pick'){if(P)fav.push(P);if(O)con.push(O)}
  else if(tp==='team'||tp==='player'){if(P)(under?con:fav).push(P)}
  else if(tp==='sum'){for(const x of [P,O])if(x)(under?con:fav).push(x)}
  return{fav,con}}
let RKS='';
/* ranking por esporte; múltiplas e sistemas entram seleção por seleção, como se cada uma fosse simples de 1u */
const legU=(r,o)=>({win:o-1,hw:(o-1)/2,void:0,hl:-.5,loss:-1})[r];
function rankHTML(L){const BY={};const add=(sp,side,k,u,r)=>{const M=((BY[sp]=BY[sp]||{fav:{},con:{}})[side]);const key=nz(k);const e=M[key]=M[key]||{name:k,u:0,n:0,g:0,l:0};
    e.u+=u;e.n++;if(r==='win'||r==='hw')e.g++;else if(r==='loss'||r==='hl')e.l++};
  for(const x of L){const simple=betKind(x.b)==='simple';
    for(const l of legsOf(x.b)){const r=simple?(l.result&&l.result!=='pending'?l.result:x.b.result):l.result;if(!['win','hw','void','hl','loss'].includes(r))continue;
      const u=simple?x.v.u:legU(r,num(l.odds));const sp=l.sport||'Outros',sd=legSides(l);
      for(const k of sd.fav)add(sp,'fav',k,u,r);for(const k of sd.con)add(sp,'con',k,u,r)}}
  const sports=Object.keys(BY).sort((a,b)=>sportsList().indexOf(a)-sportsList().indexOf(b));
  if(!sports.length)return`<div class="sec"><h2>Ranking de times e jogadores</h2></div><div class="empty">Sem apostas no período.</div>`;
  if(!sports.includes(RKS))RKS=sports[0];
  const tbl=(M,tt)=>{const R=Object.values(M);if(!R.length)return`<div class="rkc"><h3>${tt}</h3><p class="hint">—</p></div>`;
    const top=R.filter(r=>r.u>0.004).sort((a,b)=>b.u-a.u||b.g-a.g).slice(0,10),bot=R.filter(r=>r.u<-0.004).sort((a,b)=>a.u-b.u||b.l-a.l).slice(0,10);
    const head='<thead><tr><th data-r="t">Time / jogador</th><th class="n" data-r="nl">Greens · reds</th><th class="n" data-r="a">Unid.</th></tr></thead>';
    const rows=X=>X.map((r,i)=>`<tr><td><b>${i+1}º ${esc(r.name)}</b></td><td class="n"><span class="pos">${r.g} green${r.g===1?'':'s'}</span> · <span class="neg">${r.l} red${r.l===1?'':'s'}</span></td><td class="n ${cls(r.u)}"><b>${fu(r.u)}</b></td></tr>`).join('');
    return`<div class="rkc"><h3>${tt}</h3><div class="hint" style="margin:6px 0 4px">Mais lucro</div>${top.length?`<table class="rows rkt">${head}<tbody>${rows(top)}</tbody></table>`:'<p class="hint">—</p>'}
      <div class="hint" style="margin:12px 0 4px">Mais prejuízo</div>${bot.length?`<table class="rows rkt">${head}<tbody>${rows(bot)}</tbody></table>`:'<p class="hint">—</p>'}</div>`};
  return`<div class="sec"><h2>Ranking de times e jogadores</h2><span class="sub">em unidades</span></div>
   <div class="seg" id="rks" style="margin-bottom:10px;flex-wrap:wrap">${sports.map(sp=>`<button data-rks="${esc(sp)}" class="${sp===RKS?'on':''}">${esc(sp)}</button>`).join('')}</div>
   <div class="rkg">${tbl(BY[RKS].fav,'A favor')}${tbl(BY[RKS].con,'Contra')}</div>
   <p class="hint">"A favor": o jogador/time em quem apostamos (ex.: yuurih em "yuurih +2,5 x torzsi", ou over de kills dele). "Contra": o adversário do duelo ou o jogador/time do under. Seleções de múltiplas e sistemas contam como aposta simples de 1u (green = odd − 1; red = −1; meio green/red pela metade).</p>`}
function betRows(L,mode){if(!L.length)return'<div class="empty">Nada no período.</div>';
  return`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Jogo</th><th data-r="t">Aposta</th><th data-r="nl">Casa</th><th class="n">Odd</th><th data-r="nl">Resultado</th><th class="n">Apostado</th><th class="n" data-r="a">${mode==='u'?'Unid.':'Lucro (R$)'}</th></tr></thead><tbody>${
    L.slice().sort((x,y)=>byDesc(x.b,y.b)).slice(0,300).map(x=>{const b=x.b;return`<tr class="${isA()?'click':''}" ${isA()?`data-bet="${b.id}"`:''}><td>${dBR(x.d)} ${esc(legsSorted(b)[0]?.time||'')}</td><td><b>${esc(betTitle(b))}</b><div class="hint">${b.kind&&b.kind!=='simple'?esc(legsSorted(b).map(legLabel).join(' · ')):esc(betEvent(b))}</div></td><td>${esc(b.book)}</td><td class="n">${odd(betOdd(b))}</td><td>${tagRes(b.result)}</td><td class="n">${rs(x.v.st)}</td><td class="n ${cls(vv(x.v,mode))}">${fv(x.v,mode)}</td></tr>`}).join('')}</tbody></table></div>`}

/* ===== fechamento do mês (para mandar ao cliente / salvar em PDF) ===== */
function reportMonths(cid){const sv=RF;RF={...RF,per:'all',sport:'',lg:'',book:'',market:'',kind:'',oddr:'',cid,acc:'',q:''};const L=rBase();RF=sv;
  const ms=new Set(L.map(x=>x.d.slice(0,7)));for(const r of extratoRows(cid))ms.add(msDay(r.t).slice(0,7));ms.add(today().slice(0,7));return[...ms].filter(x=>/^\d{4}-\d\d$/.test(x)).sort().reverse()}
function reportModal(cid,ym){const c=U(cid);const months=reportMonths(cid);ym=ym||months.find(m=>m<today().slice(0,7))||months[0];
  const sv=RF;RF={...RF,per:'all',sport:'',lg:'',book:'',market:'',kind:'',oddr:'',cid,acc:'',q:''};const L=rBase().filter(x=>x.d.startsWith(ym));RF=sv;
  const A=agg(L),days={};for(const x of L)(days[x.d]=days[x.d]||[]).push(x);
  const mov=extratoRows(cid).filter(r=>msDay(r.t).startsWith(ym)&&!r.void);const sum=k=>mov.filter(r=>r.l?.type===k).reduce((s,r)=>s+num(r.v),0);
  const com=mov.filter(r=>!r.l&&r.txt.startsWith('Divisão')).reduce((s,r)=>s-num(r.v),0),custos=-sum('custo'),aportes=sum('aporte'),retir=-sum('retirada');
  const f=FIN[cid];const bySport={};for(const x of L)(bySport[betSport(x.b)]=bySport[betSport(x.b)]||[]).push(x);
  const best=Object.keys(days).sort((a,b)=>days[b].reduce((s,x)=>s+x.v.pl,0)-days[a].reduce((s,x)=>s+x.v.pl,0));
  openModal(`<div class="mh noprint"><div><h2>Resumo do mês</h2><p class="sub">${esc(c.name)}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <div class="row noprint" style="margin-bottom:12px"><select id="rmM" style="width:auto">${opt(months.map(m=>[m,mName(m)]),ym)}</select><button class="btn pri" id="rmP">Salvar PDF / imprimir</button></div>
   <div id="report" class="report">
    <div class="rph"><div><div class="rpl"><span class="rf sm">R<em>·</em>F</span></div><h2>${mName(ym)}</h2><div class="hint">${esc(c.name)} · gerado em ${dtBR(Date.now())}</div></div>
     <div class="rpbig ${cls(A.pl)}"><span>Resultado das apostas</span><b>${brl(A.pl)}</b><i>${fu(A.u)} · ROI ${pc(A.st?A.pl/A.st:NaN)}</i></div></div>
    <div class="kp">${kpi('Apostas',A.n,`${A.g} green · ${A.l} red`)}${kpi('Acerto',pc(A.g+A.l?A.g/(A.g+A.l):NaN,0).replace('+',''),`odd média ${A.on?(A.o/A.on).toFixed(2).replace('.',','):'—'}`)}${kpi('Apostado',rs(A.st))}${kpi('Dias com aposta',Object.keys(days).length,best.length?`melhor: ${dBR(best[0])}`:'')}</div>
    <h3>Dia a dia</h3>${calGrid(ym,days,'brl').replace(/ click/g,'').replace(/<p class="hint">.*?<\/p>/,'')}
    ${Object.keys(bySport).length?`<h3>Por esporte</h3><table class="rows"><tbody>${Object.entries(bySport).map(([k,v])=>{const a=agg(v);return`<tr><td><b>${esc(k)}</b></td><td class="n">${a.n} apostas</td><td class="n ${cls(a.pl)}">${pc(a.st?a.pl/a.st:NaN)}</td><td class="n ${cls(a.pl)}"><b>${brl(a.pl)}</b></td></tr>`}).join('')}</tbody></table>`:''}
    <h3>Movimentações do mês</h3><table class="rows"><tbody>
     ${aportes?`<tr><td>Aportes</td><td class="n">${brl(aportes)}</td></tr>`:''}${retir?`<tr><td>Devoluções</td><td class="n">${brl(-retir)}</td></tr>`:''}
     <tr><td>Lucro sacado das casas</td><td class="n">${rs(f.com.filter(x=>msDay(x.t).startsWith(ym)).reduce((s,x)=>s+x.lucro,0))}</td></tr>
     <tr><td>Comissão da mesa</td><td class="n">${com?brl(-com):'R$ 0,00'}</td></tr>${custos?`<tr><td>Custos (chip, recarga, celular)</td><td class="n">${brl(-custos)}</td></tr>`:''}</tbody></table>
    <h3>Situação hoje</h3><div class="kp">${kpi('Banca atual',rs(f.banca),'contas + caixa')}${kpi('Investido',rs(f.investido))}${kpi('Resultado total',brl(f.resultado),pc(f.investido?f.resultado/f.investido:NaN),cls(f.resultado))}</div>
    <p class="hint">Valores em R$ (contas em dólar pela cotação US$ 1 = ${rs(S.usdRate)}). O lucro é dividido só quando há saque com lucro novo.</p></div>`);
  $('#rmM').onchange=e=>reportModal(cid,e.target.value);
  $('#rmP').onclick=()=>{document.body.classList.add('printing');const t=document.title;document.title=`Painel - ${c.name} - ${mName(ym)}`;setTimeout(()=>{print();document.body.classList.remove('printing');document.title=t},50)}}
document.addEventListener('click',e=>{if(e.target.closest('#irep')&&ME)reportModal(ME.id)});
