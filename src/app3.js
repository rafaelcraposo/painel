/* ================= CLIENTES ================= */
const kpi=(lab,v,sub,c,big)=>`<div${big?' class="big"':''}><span>${lab}</span><b class="${c||''}">${v}</b>${sub?`<span>${sub}</span>`:''}</div>`;
function finKPIs(f,full){const row=(l,v,c)=>`<div><span>${l}</span><b class="${c||''}">${v}</b></div>`;
  return`<div class="kp">${kpi('Banca atual',rs(f.banca),'contas abertas + caixa, em R$','',true)}${kpi('Investido',rs(f.investido),'aportes − devoluções')}
  ${kpi('Resultado',brl(f.resultado),f.investido?pc(f.resultado/f.investido)+' sobre o investido':'',cls(f.resultado))}${kpi('Em jogo',rs(f.emJogo),'apostas pendentes')}${full&&f.carry>0.004?kpi('Prejuízo a recuperar',rs(f.carry),'antes de nova comissão','neg'):''}</div>
  ${full?`<details class="more"><summary>Mais números</summary><div class="dl">${row('Nas casas (parte estimada, em R$)',rs(f.contas))}${row('Caixa com o agente (fora das casas)',rs(f.caixa),f.caixa<-0.004?'neg':'')}${row('Lucro sacado das casas',rs(f.lucroReal))}${row('Prejuízo recuperado',rs(f.recup))}${row('Comissões registradas',rs(f.comTot))}${row('Comissão disponível para registrar',rs(f.comDisp))}${row('Custos',rs(f.custos))}${row('Prejuízo a recuperar',rs(f.carry),f.carry>0.004?'neg':'')}${row('Cotação usada',`US$ 1 = ${rs(S.usdRate)}`)}</div></details>`:''}`}
function vClientes(){const L=clients();const FF=L.map(c=>FIN[c.id]).filter(Boolean);const t=k=>FF.reduce((s,f)=>s+f[k],0);
  $('#main').innerHTML=`<div class="sec" style="margin-top:0"><h1>Clientes</h1>${isA()?'<a class="btn sm" href="#equipe">+ Cadastrar cliente</a>':''}</div>
   <p class="sub">${isG()?'Sua carteira.':'Todos os clientes da mesa.'} Valores em R$ (cotação US$ 1 = ${rs(S.usdRate)}).</p>
   <div class="kp" style="margin-top:14px">${kpi('Banca total',rs(t('banca')),L.length+' cliente'+(L.length===1?'':'s'),'',true)}${kpi('Investido',rs(t('investido')))}${kpi('Resultado',brl(t('resultado')),'',cls(t('resultado')))}${kpi('Em jogo',rs(t('emJogo')))}${kpi('Prejuízo a recuperar',rs(t('carry')),'',t('carry')>0.004?'neg':'')}</div>
   <input id="cq" placeholder="Buscar cliente…" style="margin-bottom:12px"><div class="lc" id="cl"></div>`;
  const draw=()=>{const q=nz($('#cq').value);$('#cl').innerHTML=L.filter(c=>!q||nz(c.name+' '+c.username).includes(q)).map(c=>{const f=FIN[c.id];const n=Object.values(f.acc).filter(a=>a.status!=='encerrada').length;
    return`<a class="cc" href="#cliente/${c.id}"><b>${esc(c.name)}</b>${c.active===false?' <span class="tag t-void">inativo</span>':''}<div class="hint">${(c.agentIds||[]).map(uname).join(', ')||'sem agente'}</div>
     <div class="l">Banca<em>${rs(f.banca)}</em></div><div class="l">Resultado<em class="${cls(f.resultado)}">${brl(f.resultado)}</em></div><div class="l">Em jogo<em>${rs(f.emJogo)}</em></div><div class="l">Contas abertas<em>${n}</em></div>${f.carry>0.004?`<div class="l">A recuperar<em class="neg">${rs(f.carry)}</em></div>`:''}</a>`}).join('')||'<div class="empty">Nenhum cliente.</div>'};
  $('#cq').oninput=draw;draw()}
function vCliente(cid){const c=U(cid);if(!c||(!isA()&&!(c.agentIds||[]).includes(ME.id))){location.hash='#clientes';return}
  const f=FIN[cid];
  $('#main').innerHTML=`<p><a href="#clientes" class="hint">← Clientes</a></p><h1>${esc(c.name)}</h1><p class="sub">${c.phone?esc(c.phone)+' · ':''}Agente${(c.agentIds||[]).length>1?'s':''}: ${(c.agentIds||[]).map(uname).join(', ')||'—'} · Telegram ${c.tg?.chat?'conectado':'não conectado'}</p>
   <div class="acts">${[['aporte','+ Aporte'],['deposito','+ Depósito'],['saque','+ Saque'],['custo','+ Custo'],['retirada','+ Devolução'],...(isA()?[['ajuste','Corrigir saldo'],['comissao','Registrar comissão']]:[])].map(([k,n])=>`<button class="btn sm" data-led="${k}">${n}</button>`).join('')}<button class="btn sm pri" id="nacc">+ Conta</button><button class="btn sm" id="crep">Resumo do mês</button></div>
   ${finKPIs(f,true)}
   <div class="sec"><h2>Contas</h2></div>${accTable(Object.keys(f.acc).map(ACC).filter(Boolean),false,cid)}
   <div class="sec"><h2>Extrato</h2><span class="hint">mais recente primeiro</span></div>${extratoTable(cid,true)}
   <div class="sec"><h2>Apostas</h2></div>${allocTableC(cid)}`;
  $$('[data-led]').forEach(b=>b.onclick=()=>{const t=b.dataset.led;if(t==='comissao'){comModal(cid);return}if(t==='saque'||t==='ajuste'){pickAcc(cid,id=>t==='saque'?saqueModal(id):saldoModal(id));return}ledModal(cid,t)});$('#nacc').onclick=()=>accModal(null,[cid]);$('#crep').onclick=()=>reportModal(cid)}
function pickAcc(cid,fn){const accs=D.accounts.filter(a=>accClients(a).includes(cid));if(!accs.length){toast('Cadastre uma conta primeiro');return}if(accs.length===1){fn(accs[0].id);return}
  openModal(`<div class="mh"><h2>Qual conta?</h2><button class="btn ghost" data-close>Fechar</button></div>${accs.map(a=>`<button class="btn" style="width:100%;margin-bottom:8px;justify-content:space-between" data-pk="${a.id}"><span>${esc(accName(a))}</span><span class="hint">${a.status==='encerrada'?'encerrada':mc(AF[a.id]?.saldo||0,accCur(a))}</span></button>`).join('')}`);
  $$('[data-pk]').forEach(b=>b.onclick=()=>{closeModal();fn(b.dataset.pk)})}
function accTable(accs,showClient,cid){if(!accs.length)return'<div class="empty">Nenhuma conta.</div>';
  return`<div class="scroll"><table class="rows"><thead><tr><th data-r="t">Conta</th><th data-r="nl">Clientes</th><th>Titular</th><th data-r="nl">Celular</th><th data-r="nl">Status</th><th class="n" data-r="x">Depositado</th><th class="n" data-r="x">Sacado</th><th class="n">Resultado</th><th class="n">Em jogo</th><th class="n" data-r="a">Disponível na casa</th></tr></thead><tbody>${
   accs.sort((a,b)=>(a.status==='encerrada')-(b.status==='encerrada')||a.house.localeCompare(b.house)).map(a=>{const x=AF[a.id]||{},cur=accCur(a),p=PRIV(a.id),phs=phIds(p).map(PH).filter(Boolean),miss=accMissing(a);
    const who=accClients(a).map(id=>uname(id)+(cid&&accClients(a).length>1&&id===cid?` (${Math.round((x.share?x.share(id):1)*100)}%)`:'')).join(', ');
    return`<tr class="click" data-acc="${a.id}"><td><b>${esc(accName(a))}</b> <span class="hint">${SYM[cur]}</span>${miss.length?' '+missTag(miss):''}</td><td>${esc(who)}</td><td>${esc(p.owner||'—')}</td><td>${phs.length?phs.map(z=>'📱 '+esc(z.name||'Celular')).join(', '):'—'}</td>
     <td>${a.status==='encerrada'?`<span class="tag t-void">encerrada${a.closeWhy?' · '+esc(a.closeWhy):''}</span>`:a.limited?'<span class="tag t-warn">limitada</span>':'<span class="tag t-ok">ativa</span>'}</td>
     <td class="n">${mc(x.dep,cur)}</td><td class="n">${mc(x.saq,cur)}</td><td class="n ${cls(x.res)}">${mcs(x.res,cur)}</td><td class="n">${mc(x.emJogo,cur)}</td><td class="n"><b>${a.status==='encerrada'?'—':mc(x.saldo,cur)}</b></td></tr>`}).join('')}</tbody></table></div>`}
document.addEventListener('click',e=>{const r=e.target.closest('[data-acc]');if(r&&isStaff()){const a=ACC(r.dataset.acc);if(a)accModal(a.id)}});
const legDesc=l=>{const a=ACC(l.accountId),cur=accCur(a);return{a,cur}};
function extratoRows(cid){const f=FIN[cid];const rows=[];
  for(const l of D.ledger.filter(x=>x.clientId===cid||(x.type==='ajuste'&&(x.clientIds||[]).includes(cid)))){const{a,cur}=legDesc(l),acc=a?' · '+accName(a):'';
    if(l.type==='deposito')rows.push({t:ledT(l),l,txt:'Depósito na casa'+acc,v:-brlOf(l,cur,S),note:[cur==='USD'?`${mc(l.amount,cur)} na conta`:'',l.note].filter(Boolean).join(' · '),by:l.by,void:l.void});
    else if(l.type==='saque')rows.push({t:ledT(l),l,txt:'Saque da casa'+acc,v:brlOf(l,cur,S),note:[cur==='USD'?`${mc(l.amount,cur)} da conta`:'',l.note].filter(Boolean).join(' · '),by:l.by,void:l.void});
    else if(l.type==='ajuste'){const n=a?accClients(a).length:1,part=n>1?num(l.amount)*(AF[a.id]?.share(cid)??1/n):num(l.amount);rows.push({t:ledT(l),l,txt:'Correção de saldo'+acc,v:null,info:mcs(part,cur),cls:part<0?'neg':'pos',note:l.note?'motivo: '+l.note:'',by:l.by,void:l.void})}
    else if(l.type==='comissao')rows.push({t:ledT(l),l,txt:'Divisão de lucro',v:-num(l.amount),note:l.note||'',by:l.by,void:l.void});
    else if(l.type==='perda')rows.push({t:ledT(l),l,txt:'Prejuízo da conta encerrada'+acc,v:null,info:rs(l.amount),note:'Será recuperado antes de nova comissão'+(l.note?' · '+l.note:''),by:l.by,void:l.void});
    else rows.push({t:ledT(l),l,txt:LT[l.type]+(l.costKind?' · '+l.costKind:''),v:['retirada','custo'].includes(l.type)?-num(l.amount):num(l.amount),note:l.note,by:l.by,void:l.void})}
  return rows.sort((a,b)=>b.t-a.t)}
function extratoTable(cid,staff){const rows=extratoRows(cid);if(!rows.length)return'<div class="empty">Sem movimentações.</div>';
  return`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Data</th><th data-r="t">Movimento</th><th class="n" data-r="a">Valor (R$)</th><th data-r="nl full">Detalhe</th>${staff?'<th></th>':''}</tr></thead><tbody>${rows.map(r=>`<tr${r.void?' class="void"':''}><td>${dtBR(r.t)}</td><td><b>${esc(r.txt)}</b>${r.void?` <span class="tag t-void">estornado</span>`:''}</td>
   <td class="n ${r.v==null?(r.cls||'neg'):''}">${r.v==null?r.info:(r.l&&['deposito','saque'].includes(r.l.type)?'':sg(r.v))+rs(r.v)}</td><td class="hint">${esc(r.note||'')}${r.by&&staff?`${r.note?" · ":""}por ${esc(uname(r.by))}`:''}${r.void&&r.l.voidWhy?` · estorno: ${esc(r.l.voidWhy)}`:''}</td>
   ${staff?`<td>${r.l&&!r.void&&!r.l.group&&(r.l.type!=='comissao'||isA())?`<button class="btn ghost sm" data-void="${r.l.id}">Estornar</button>`:r.l&&!r.void&&r.l.group?`<button class="btn ghost sm" data-void="${r.l.id}">Estornar saque</button>`:''}</td>`:''}</tr>`).join('')}</tbody></table></div>
   <p class="hint">Depósitos e saques mostram em R$ o valor que saiu/entrou do caixa. A divisão de lucro só é descontada quando a mesa registra.</p>`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-void]');if(!b||!isStaff())return;const l=D.ledger.find(x=>x.id===b.dataset.void);if(!l)return;
  const grp=l.group?D.ledger.filter(x=>x.group===l.group&&!x.void):[l];
  const why=await ask({title:'Estornar lançamento',msg:`${esc(LT[l.type])}${grp.length>1?` (${grp.length} clientes da conta)`:''}${l.date?' em '+dBR(l.date):''}. O lançamento continua no extrato, riscado, com o motivo.`,input:true,placeholder:'ex.: valor digitado errado',ok:'Estornar',danger:true});if(why===null)return;
  await save(grp.map(x=>({op:'update',c:'ledger',id:x.id,v:{void:true,voidWhy:why,voidBy:ME.id,voidAt:Date.now()}})),'Lançamento estornado')});
function allocTableC(cid){const L=D.allocs.filter(a=>(a.clientIds||[a.clientId]).includes(cid)).map(a=>({a,b:D.bets.find(x=>x.id===a.betId)})).filter(x=>x.b).sort((x,y)=>byDesc(x.b,y.b)).slice(0,60);
  if(!L.length)return'<div class="empty">Nenhuma aposta ainda.</div>';
  return`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Jogo</th><th data-r="t">Aposta</th><th data-r="nl">Conta</th><th class="n">Valor</th><th class="n">Odd</th><th data-r="nl">Status</th><th class="n" data-r="a">Resultado</th></tr></thead><tbody>${L.map(({a,b})=>{const cur=a.cur||accCur(ACC(a.accountId));return`<tr class="click" data-bet="${b.id}"><td>${dBR(betDay(b))}</td><td><b>${esc(betTitle(b))}</b></td><td>${esc(accName(ACC(a.accountId))||a.house)}</td><td class="n">${mc(a.stake,cur)}</td><td class="n">${a.kind==='system'?'—':odd(a.odds)}</td><td>${tagRes(allocOn(a)?a.result:'canceled')}</td><td class="n ${cls(allocPL(a))}">${allocDone(a)?mcs(allocPL(a),cur):''}</td></tr>`}).join('')}</tbody></table></div>`}

/* ---- lançamentos do cliente (aporte, devolução, depósito, custo) e ajuste de conta ---- */
function ledModal(cid,type,accId){const c=U(cid);const accs=D.accounts.filter(a=>accClients(a).includes(cid)&&(a.status!=='encerrada'||type==='ajuste'));
  const myPh=myPhones();
  const TT={aporte:'Aporte do cliente',retirada:'Devolução ao cliente',deposito:'Depósito na casa',custo:'Custo'};
  openModal(`<div class="mh"><div><h2>Novo lançamento</h2><p class="sub">${esc(c.name)}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <form id="lf" class="grid">${fld('Tipo',`<select name="type">${opt(Object.entries(TT),type)}</select>`)}
    ${fld('Conta',`<select name="acc">${opt(accs.map(a=>[a.id,accName(a)+' ('+SYM[accCur(a)]+')'+(a.status==='encerrada'?' · encerrada':'')]),accId||accs[0]?.id||'')}</select>`)}
    ${fld('<span id="amtl">Valor</span>',inp('amount','','num','required'))}${fld('<span id="brll">Quanto saiu do caixa em R$</span>',inp('brl','','num'))}
    ${fld('Data',inp('date',today(),'date'))}${fld('Hora',inp('time',nowHM(),'time'))}
    ${fld('Tipo de custo',`<select name="costKind">${opt(COSTK,'Chip')}</select>`)}${fld('Celular (opcional)',`<select name="ref">${opt([['',' —'],...myPh.map(p=>['p:'+p.id,phLabel(p)])],'')}</select>`)}
    ${fld('Observação',inp('note',''),1)}<p class="hint wide" id="lhelp"></p>
    <div class="row wide"><button class="btn pri">Salvar</button></div></form>`);
  const f=$('#lf'),A=()=>ACC(val(f,'acc'));
  const sync=()=>{const t=val(f,'type'),a=A(),cur=a?accCur(a):'BRL',accT=['deposito','ajuste'].includes(t);
    f.querySelector('[name=acc]').closest('label').hidden=!accT;
    f.querySelector('[name=brl]').closest('label').hidden=!(t==='deposito'&&cur==='USD');
    f.querySelector('[name=costKind]').closest('label').hidden=f.querySelector('[name=ref]').closest('label').hidden=t!=='custo';
    $('#amtl').textContent=accT?`Valor na conta (${SYM[cur]})`:'Valor (R$)';
    $('#lhelp').textContent={aporte:'Dinheiro que o cliente entregou para investir.',retirada:'Dinheiro devolvido ao cliente (sai da banca dele).',deposito:cur==='USD'?'Quanto entrou na conta em dólar e quanto isso custou em reais.':'Dinheiro do caixa do cliente que entrou na conta.',custo:'Despesa paga com o dinheiro do cliente (celular, chip…). Entra como prejuízo a recuperar antes da próxima comissão.',ajuste:'Corrige o saldo da conta (bônus, diferença de conferência). Negativo para diminuir. Vale para a conta inteira.'}[t]};
  f.querySelector('[name=type]').onchange=sync;f.querySelector('[name=acc]').onchange=sync;
  f.querySelector('[name=amount]').oninput=()=>{const a=A();if(a&&accCur(a)==='USD'&&!f.querySelector('[name=brl]').dataset.m)f.querySelector('[name=brl]').value=String(R2(num(val(f,'amount'))*num(S.usdRate))).replace('.',',')};
  f.querySelector('[name=brl]').oninput=e=>e.target.dataset.m=1;sync();
  f.onsubmit=async e=>{e.preventDefault();const t=val(f,'type'),amt=num(val(f,'amount')),a=['deposito','ajuste'].includes(t)?A():null,cur=a?accCur(a):'BRL';
    if(!amt||(t!=='ajuste'&&amt<0)){toast('Informe um valor válido');return}if(['deposito','ajuste'].includes(t)&&!a){toast('Escolha a conta');return}
    const ref=val(f,'ref');const v={clientId:cid,agentIds:a?(a.agentIds||[]):(c.agentIds||[]),type:t,amount:amt,date:val(f,'date')||today(),time:val(f,'time'),note:val(f,'note'),by:ME.id,createdAt:Date.now()};
    if(a){v.accountId=a.id;v.clientIds=accClients(a);v.cur=cur}
    if(t==='deposito')v.brl=cur==='USD'?(num(val(f,'brl'))||R2(amt*num(S.usdRate))):amt;
    if(t==='custo'){v.costKind=val(f,'costKind');v.phoneId=ref.startsWith('p:')?ref.slice(2):''}
    const ops=[{op:'set',c:'ledger',id:nid('l'),v}];if(t==='custo'&&v.costKind==='Recarga'&&v.phoneId&&PH(v.phoneId)&&(PH(v.phoneId).lastRecharge||'')<v.date)ops.push({op:'update',c:'phones',id:v.phoneId,v:{lastRecharge:v.date}});
    if(await save(ops,TT[t]+' registrado')){closeModal();
      if(t!=='ajuste'&&wants(c,'extrato'))notify([{chat:c.tg.chat,text:`💰 ${TT[t]}: ${a?mc(amt,cur):rs(amt)}${t==='deposito'&&cur==='USD'?` (${rs(v.brl)})`:''}${a?'\nConta: '+a.house:''}${v.note?'\n'+v.note:''}\nRegistrado por ${ME.name}`}])}}}

/* ---- saque: o site sugere a divisão pelo capital de cada cliente; o agente confirma ou edita ---- */
function saqueModal(accId){const a=ACC(accId),af=AF[accId],cur=accCur(a),ids=accClients(a);
  openModal(`<div class="mh"><div><h2>Saque · ${esc(accName(a))}</h2><p class="sub">Disponível na casa ${mc(af.saldo,cur)} · depositado ainda na casa ${mc(af.cap,cur)}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <form id="sqf" class="grid">${fld(`Valor sacado (${SYM[cur]})`,inp('amount','','num','required'))}${cur==='USD'?fld('Quanto entrou em R$',inp('brl','','num','required')):''}
    ${fld('Data',inp('date',today(),'date'))}${fld('Hora',inp('time',nowHM(),'time'))}
    <div class="wide"><div class="hint" style="font-weight:700;margin:6px 0">Divisão entre os clientes da conta (sugestão pelo capital de cada um; pode editar)</div>
     ${ids.map(id=>`<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><span style="flex:1">${esc(uname(id))} <span class="hint">${Math.round(af.share(id)*100)}% do capital</span></span><input class="w" style="width:120px" data-sq="${id}" inputmode="decimal"></div>`).join('')}
     <p class="hint" id="sqsum"></p></div>
    ${fld('Observação',inp('note',''),1)}<div class="row wide"><button class="btn pri">Registrar saque</button></div></form>`);
  const f=$('#sqf'),ins=$$('[data-sq]');let man=false;
  const fill=()=>{if(man)return;const sp=suggestSplit(af,num(val(f,'amount')));ins.forEach(x=>x.value=String(sp[x.dataset.sq]||0).replace('.',','));sum()};
  const sum=()=>{const t=ins.reduce((s,x)=>s+num(x.value),0),tot=num(val(f,'amount'));$('#sqsum').innerHTML=Math.abs(t-tot)>0.009?`<span class="neg">A divisão soma ${mc(t,cur)}, mas o saque é ${mc(tot,cur)}.</span>`:`Soma ${mc(t,cur)}.`};
  f.querySelector('[name=amount]').oninput=()=>{fill();if(cur==='USD'&&!f.querySelector('[name=brl]').dataset.m)f.querySelector('[name=brl]').value=String(R2(num(val(f,'amount'))*num(S.usdRate))).replace('.',',')};
  f.querySelector('[name=brl]')?.addEventListener('input',e=>e.target.dataset.m=1);ins.forEach(x=>x.oninput=()=>{man=true;sum()});
  f.onsubmit=async e=>{e.preventDefault();const tot=num(val(f,'amount'));if(!(tot>0)){toast('Informe o valor sacado');return}
    const parts=ins.map(x=>({id:x.dataset.sq,v:num(x.value)})).filter(p=>p.v>0),st=parts.reduce((s,p)=>s+p.v,0);if(Math.abs(st-tot)>0.009){toast('A divisão precisa somar o valor sacado');return}
    const brlTot=cur==='USD'?num(val(f,'brl')):tot;if(!(brlTot>0)){toast('Informe quanto entrou em R$');return}
    const g=nid('g'),now=Date.now(),ops=[];let acc=0;
    parts.forEach((p,i)=>{const b=i===parts.length-1?R2(brlTot-acc):R2(brlTot*p.v/tot);acc+=b;const c=U(p.id);
      ops.push({op:'set',c:'ledger',id:nid('l'),v:{clientId:p.id,clientIds:ids,agentIds:a.agentIds||[],accountId:a.id,cur,type:'saque',amount:p.v,brl:b,group:g,date:val(f,'date')||today(),time:val(f,'time'),note:val(f,'note'),by:ME.id,createdAt:now}})});
    if(await save(ops,'Saque registrado')){closeModal();for(const p of parts){const c=U(p.id);if(wants(c,'extrato'))notify([{chat:c.tg.chat,text:`💰 Saque da conta ${a.house}: ${mc(p.v,cur)}\nRegistrado por ${ME.name}`}])}}}}

/* ---- contas ---- */
function accModal(id,preClients){const a=id?ACC(id):null,p=id?PRIV(id):{};const myClients=clients();const sel=new Set(a?accClients(a):(preClients||[]));
  const x=a?AF[a.id]:null,cur=a?accCur(a):null;
  const phs=D.phones.filter(z=>(isA()||z.agentId===ME.id)&&(z.active!==false||phIds(p).includes(z.id)));const pick=new Set(phIds(p).filter(x=>PH(x)));const miss=a?accMissing(a):[];
  openModal(`<div class="mh"><div><h2>${a?'Conta '+esc(accName(a)):'Nova conta'}</h2>${a?`<p class="sub">${esc(accWho(a))} · moeda ${SYM[cur]} · unidade ${mc(accUnit({...a,cur},D),cur)}</p>`:''}</div><button class="btn ghost" data-close>Fechar</button></div>
   ${a?`<div class="phbar">${pick.size?[...pick].map(x=>`<span class="phpill">📱 ${esc(phLabel(PH(x)))}${PH(x).active===false?' (inativo)':''}</span>`).join(''):'<span class="phpill none">📱 sem celular</span>'}</div>`:''}
   ${miss.length?`<div class="alert bad">Falta preencher: ${esc(miss.join(', '))}</div>`:''}
   ${a&&x?`<div class="kp">${kpi('Disponível na casa',mc(x.saldo,cur))}${kpi('Em jogo',mc(x.emJogo,cur))}${kpi('Resultado',mcs(x.res,cur),'',cls(x.res))}${kpi('Depositado ainda na casa',mc(x.cap,cur))}</div>`:''}
   <form id="af" class="grid">${fld('Casa',`<select name="house">${opt(houses().map(h=>[h.name,h.name+' ('+SYM[h.cur]+')']),a?.house||S.book||'1win')}</select>`)}
    ${fld('Apelido (ex.: conta 2)',inp('nick',a?.nick))}${fld(`Unidade padrão (<span id="aucur">${SYM[cur||curOf(S.book||'1win')]}</span>)`,inp('unit',a?(nnum(a.unit)>0?a.unit:(accUnit({...a,cur},D)||'')):'','num','placeholder="valor de 1 unidade"'))}${fld('Nome da pessoa (titular)',inp('owner',p.owner))}
    ${fld('CPF',inp('cpf',p.cpf,'text','inputmode="numeric" placeholder="000.000.000-00"'))}${fld('E-mail',inp('email',p.email,'email'))}${fld('Data de nascimento',inp('birth',p.birth,'date'))}
    <div class="wide"><div class="hint" style="font-weight:700;margin-bottom:4px">Celular</div><div id="aph">${phs.map(z=>{const o=phAccs(z.id).filter(q=>q.id!==id&&q.status!=='encerrada');return`<label class="c"><input type="checkbox" data-ap="${z.id}" ${pick.has(z.id)?'checked':''}> ${esc(phLabel(z))}${z.active===false?' <span class="tag t-done">inativo</span>':''}${o.length?` <span class="hint">· ${o.length} outra${o.length>1?'s':''} conta${o.length>1?'s':''}</span>`:''}</label>`}).join('')||`<p class="hint">Nenhum celular cadastrado. Cadastre em Celulares e depois volte aqui (ou ligue a conta pelo próprio celular).</p>`}</div></div>
    <div class="wide"><div class="hint" style="font-weight:700">Clientes que usam esta conta</div>${[...new Set([...myClients.map(c=>c.id),...sel])].map(cid=>`<label class="c"><input type="checkbox" name="cl_${cid}" ${sel.has(cid)?'checked':''} ${!myClients.some(c=>c.id===cid)?'disabled':''}> ${esc(uname(cid))}</label>`).join('')||'<p class="hint">Nenhum cliente na sua carteira.</p>'}</div>
    <label class="c wide"><input type="checkbox" name="limited" ${a?.limited?'checked':''}> Conta limitada (continua aberta)</label>
    ${fld('Observações',inp('notes',p.notes),1)}
    <div class="row wide"><button class="btn pri">Salvar</button>${a?`${a.status!=='encerrada'?'<button type="button" class="btn sm" id="adep">Depositar</button><button type="button" class="btn sm" id="asaq">Sacar</button>'+(isA()?'<button type="button" class="btn sm" id="aaj">Corrigir saldo</button>':'')+'<button type="button" class="btn dng" id="aclose">Encerrar conta</button>':'<button type="button" class="btn sm" id="asaq">Registrar saque</button>'+(isA()?'<button type="button" class="btn" id="areop">Reabrir conta</button>':'')}`:''}</div></form>
   <p class="hint">O cliente vê a casa e o saldo das contas dele. Titular, CPF, e-mail, nascimento e celular ficam visíveis só para agentes e administradores. Dá para salvar com campos vazios; a conta fica marcada em vermelho até completar.</p>
   ${a?`<h3 style="margin-top:16px">Histórico da conta</h3>${accHistory(a)}`:''}`);
  const f=$('#af');
  f.querySelector('[name=cpf]').addEventListener('input',e=>{e.target.value=fmtCPF(e.target.value)});
  f.querySelector('[name=house]').addEventListener('change',e=>{$('#aucur').textContent=SYM[curOf(e.target.value)]});
  $('#aph').addEventListener('change',async e=>{const c=e.target.closest('[data-ap]');if(!c)return;
    if(c.checked){if(pick.size&&!await ask({title:'Conta já está em outro celular',msg:`Esta conta já está no ${[...pick].map(x=>PH(x)?.name||'outro').join(', ')}. Ligar também ao ${PH(c.dataset.ap)?.name||'celular'}?`,ok:'Ligar também'})){c.checked=false;return}pick.add(c.dataset.ap)}else pick.delete(c.dataset.ap)});
  f.onsubmit=async e=>{e.preventDefault();const ids=[...new Set([...myClients.filter(c=>val(f,'cl_'+c.id)).map(c=>c.id),...[...sel].filter(cid=>!myClients.some(c=>c.id===cid))])];
    if(!ids.length){toast('Marque pelo menos um cliente');return}
    const ags=[...new Set(ids.flatMap(cid=>U(cid)?.agentIds||[]))];if(isG()&&!ags.includes(ME.id))ags.push(ME.id);
    const house=val(f,'house'),aid=id||nid('a');
    const pub={house,cur:curOf(house),nick:val(f,'nick'),unit:num(val(f,'unit'))||0,limited:val(f,'limited'),clientIds:ids,clientId:ids[0],agentIds:ags};
    const cpf=val(f,'cpf');if(cpf&&!cpfOk(cpf)&&!await ask({title:'CPF parece errado',msg:`O CPF ${cpf} não passou na conferência dos dígitos. Salvar assim mesmo?`,ok:'Salvar assim'}))return;
    const phoneIds=[...pick];
    const pr={clientIds:ids,clientId:ids[0],agentIds:ags,owner:val(f,'owner'),cpf,email:val(f,'email'),birth:val(f,'birth'),phoneIds,phoneId:phoneIds[0]||'',notes:val(f,'notes')};if(p.login)pr.login=p.login;
    const ops=[{op:a?'update':'set',c:'accounts',id:aid,v:a?pub:{...pub,status:'ativa',createdAt:Date.now(),by:ME.id}},{op:'set',c:'accpriv',id:aid,v:pr}];
    if(a&&JSON.stringify(accClients(a).slice().sort())!==JSON.stringify(ids.slice().sort())){for(const l of D.ledger.filter(l=>l.accountId===aid))ops.push({op:'update',c:'ledger',id:l.id,v:{clientIds:ids,agentIds:ags}});for(const x of D.allocs.filter(x=>x.accountId===aid))ops.push({op:'update',c:'allocs',id:x.id,v:{clientIds:ids,agentIds:ags}})}
    if(await save(ops,a?'Conta atualizada':'Conta criada'))closeModal()};
  $('#adep')?.addEventListener('click',()=>{const ids=accClients(a);if(ids.length===1)ledModal(ids[0],'deposito',id);else{openModal(`<div class="mh"><h2>Depósito de qual cliente?</h2><button class="btn ghost" data-close>Fechar</button></div>${ids.map(c=>`<button class="btn" style="width:100%;margin-bottom:8px" data-dc="${c}">${esc(uname(c))}</button>`).join('')}`);$$('[data-dc]').forEach(b=>b.onclick=()=>ledModal(b.dataset.dc,'deposito',id))}});
  $('#asaq')?.addEventListener('click',()=>saqueModal(id));$('#aaj')?.addEventListener('click',()=>saldoModal(id));
  $('#areop')?.addEventListener('click',async()=>{if(await save([{op:'update',c:'accounts',id,v:{status:'ativa',closedAt:null,closeWhy:''}}],'Conta reaberta'))closeModal()});
  $('#aclose')?.addEventListener('click',()=>closeAccModal(id))}
/* histórico de movimentos da conta (depósitos, saques, correções com motivo, encerramento) */
function accHistory(a){const cur=accCur(a);const E=[];
  for(const l of D.ledger.filter(l=>l.accountId===a.id)){const T={deposito:'Depósito',saque:'Saque',ajuste:'Correção de saldo',perda:'Prejuízo no encerramento'}[l.type];if(!T)continue;
    E.push({t:ledT(l),txt:T+(l.type!=='ajuste'&&accClients(a).length>1?' · '+uname(l.clientId):''),v:l.type==='perda'?'−'+rs(l.amount):l.type==='ajuste'?mcs(l.amount,cur):(l.type==='saque'?'−':'+')+mc(l.amount,cur),note:[l.type==='ajuste'&&l.prev!=null?`${mc(l.prev,cur)} → ${mc(num(l.prev)+num(l.amount),cur)}`:'',l.note].filter(Boolean).join(' · '),by:l.by,void:l.void})}
  if(a.createdAt)E.push({t:a.createdAt,txt:'Conta criada',v:'',by:a.by});if(a.status==='encerrada')E.push({t:a.closedAt,txt:'Conta encerrada'+(a.closeWhy?' · '+a.closeWhy:''),v:'',by:a.closedBy});
  E.sort((x,y)=>y.t-x.t);
  return E.length?`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Data</th><th data-r="t">Movimento</th><th class="n" data-r="a">Valor</th></tr></thead><tbody>${E.map(e=>`<tr class="${e.void?'void':''}"><td>${dtBR(e.t)}</td><td><b>${esc(e.txt)}</b>${e.note?`<div class="hint">${esc(e.note)}</div>`:''}<div class="hint">por ${esc(uname(e.by)||'—')}${e.void?' · estornado':''}</div></td><td class="n">${esc(e.v)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="hint">Nenhum movimento ainda.</p>'}
/* correção de saldo: só administrador, com motivo obrigatório (fica no histórico da conta) */
function saldoModal(id){if(!isA())return;const a=ACC(id),x=AF[id],cur=accCur(a);
  openModal(`<div class="mh"><div><h2>Corrigir saldo</h2><p class="sub">${esc(accName(a))} · ${esc(accWho(a))}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <div class="kp">${kpi('Disponível na casa (no site)',mc(x.saldo,cur))}${kpi('Em jogo',mc(x.emJogo,cur))}</div>
   <form id="sf" class="grid">${fld(`Disponível que a casa mostra (${SYM[cur]})`,inp('real','','num','required'))}${fld('Diferença','<b id="sdiff" style="display:block;padding:12px 0">—</b>')}
    ${fld('Motivo (obrigatório)',`<textarea name="why" required placeholder="ex.: bônus da casa creditado; taxa de saque; aposta anulada pela casa"></textarea>`,1)}
    <div class="row wide"><button class="btn pri">Corrigir saldo</button></div></form>
   <p class="hint">A diferença entra como correção na conta, com o seu nome e o motivo, no histórico da conta. Não apaga nada.</p>`);
  const f=$('#sf');const diff=()=>R2(num(val(f,'real'))-x.saldo);
  f.querySelector('[name=real]').oninput=()=>{const d=diff();$('#sdiff').textContent=val(f,'real')===''?'—':mcs(d,cur);$('#sdiff').className=cls(d)};
  f.onsubmit=async e=>{e.preventDefault();const d=diff(),why=val(f,'why');if(!why){toast('Escreva o motivo');return}if(Math.abs(d)<0.005){toast('O saldo já está igual');return}
    const ids=accClients(a);const v={type:'ajuste',clientId:ids[0],clientIds:ids,agentIds:a.agentIds||[],accountId:id,cur,amount:d,prev:R2(x.saldo),note:why,date:today(),time:new Date().toTimeString().slice(0,5),by:ME.id,createdAt:Date.now()};
    if(await save([{op:'set',c:'ledger',id:nid('l'),v}],'Saldo corrigido'))accModal(id)}}
/* encerramento: o capital que não voltou vira prejuízo; o agente decide quanto é de cada cliente (em R$) */
function closeAccModal(id){const a=ACC(id),x=AF[id],cur=accCur(a),ids=accClients(a);
  const sugg=cid=>{const c=x.cl[cid]||{cap:0,dep:0,depBRL:0};return R2(c.dep>0?c.cap*c.depBRL/c.dep:c.cap*rateOf(cur,S))};
  openModal(`<div class="mh"><h2>Encerrar ${esc(accName(a))}</h2><button class="btn ghost" data-close>Fechar</button></div>
   ${x.nPend?`<div class="alert">Esta conta tem ${x.nPend} aposta${x.nPend>1?'s':''} pendente${x.nPend>1?'s':''}. Elas continuam valendo quando forem resolvidas.</div>`:''}
   <p>Antes de encerrar, registre o último saque (se houver). Depositado que ainda não voltou: <b>${mc(x.cap,cur)}</b>. Esse valor vira <b>prejuízo a recuperar</b>; defina quanto é de cada cliente, em R$.</p>
   <form id="cf" class="grid">${fld('Motivo',`<select name="why">${opt(['Limitada','Bloqueada','Outro'],'Limitada')}</select>`)}${fld('Data',inp('date',today(),'date'))}
    <div class="wide">${ids.map(cid=>`<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><span style="flex:1">${esc(uname(cid))} <span class="hint">capital ${mc(x.cl[cid]?.cap||0,cur)}</span></span><input class="w" style="width:120px" data-ls="${cid}" inputmode="decimal" value="${String(sugg(cid)).replace('.',',')}"></div>`).join('')}<p class="hint">Sugestão: capital de cada um dentro da conta, pelo custo em R$ dos depósitos dele.</p></div>
    <div class="row wide"><button class="btn dng">Encerrar conta</button></div></form>
   <p class="hint">Se depois a casa liberar o dinheiro, registre o saque normalmente: ele recupera o prejuízo.</p>`);
  $('#cf').onsubmit=async e=>{e.preventDefault();const cf=$('#cf');const dd=val(cf,'date')||today();const dt=dd===today()?Date.now():Date.parse(dd+'T23:59:59');
    const ops=[{op:'update',c:'accounts',id,v:{status:'encerrada',closedAt:dt,closeWhy:val(cf,'why'),closedBy:ME.id}}];
    for(const inpt of $$('[data-ls]')){const v=num(inpt.value);if(v>0)ops.push({op:'set',c:'ledger',id:nid('l'),v:{clientId:inpt.dataset.ls,clientIds:ids,agentIds:a.agentIds||[],accountId:id,cur,type:'perda',amount:v,date:dd,time:'23:59',note:'Encerramento: '+val(cf,'why'),by:ME.id,createdAt:dt}})}
    if(await save(ops,'Conta encerrada'))closeModal()}}
let CF={st:'open',q:''};
function vContas(){const all=D.accounts.filter(a=>isA()||(a.agentIds||[]).includes(ME.id));
  $('#main').innerHTML=`<div class="sec" style="margin-top:0"><h1>Contas</h1><button class="btn sm pri" id="nacc2">+ Nova conta</button></div><p class="sub">Contas nas casas${isG()?' dos seus clientes':''}. Toque numa conta para editar, depositar, sacar ou encerrar.</p>
   <div class="filters" style="margin-top:14px;grid-template-columns:2fr 1fr"><input id="aq" placeholder="Buscar cliente, casa, titular, celular…" value="${esc(CF.q)}"><select id="as">${opt([['open','Ativas'],['lim','Limitadas'],['closed','Encerradas'],['all','Todas']],CF.st)}</select></div><div id="asum"></div><div id="al"></div>`;
  $('#nacc2').onclick=()=>accModal(null,[]);
  const draw=()=>{const q=nz(CF.q);const L=all.filter(a=>(CF.st==='all'||(CF.st==='open'&&a.status!=='encerrada')||(CF.st==='lim'&&a.limited&&a.status!=='encerrada')||(CF.st==='closed'&&a.status==='encerrada'))&&(!q||nz([accWho(a),a.house,a.nick,PRIV(a.id).owner,PRIV(a.id).email,PRIV(a.id).cpf,...phIds(PRIV(a.id)).map(x=>PH(x)?.name)].join(' ')).includes(q)));
    const byH={};for(const a of L.filter(a=>a.status!=='encerrada')){const x=AF[a.id];if(!x)continue;const h=byH[a.house]=byH[a.house]||{n:0,s:0,j:0,cur:accCur(a)};h.n++;h.s+=x.saldo;h.j+=x.emJogo}
    $('#asum').innerHTML=Object.keys(byH).length?`<div class="kp">${Object.entries(byH).map(([h,v])=>kpi(esc(h),mc(v.s,v.cur),`${v.n} conta${v.n>1?'s':''} · ${mc(v.j,v.cur)} em jogo`)).join('')}</div>`:'';
    $('#al').innerHTML=accTable(L,true)};
  $('#aq').oninput=e=>{CF.q=e.target.value;draw()};$('#as').onchange=e=>{CF.st=e.target.value;draw()};draw()}
/* ---- celulares (o chip fica no cadastro do próprio celular) ---- */
const CARRIERS=['Vivo','Claro','TIM','Pague Menos','Outra'];
const phIds=p=>p.phoneIds||(p.phoneId?[p.phoneId]:[]);
const PH=id=>D.phones.find(z=>z.id===id);
const phLabel=z=>z?[z.name||z.nick||'Celular',z.carrier,z.number].filter(Boolean).join(' · '):'—';
const phAccs=pid=>D.accounts.filter(a=>phIds(PRIV(a.id)).includes(pid));
const myPhones=()=>D.phones.filter(z=>isA()||z.agentId===ME.id);
/* campos que faltam: não bloqueia salvar (conta e celular nascem em momentos diferentes), só avisa em vermelho */
function accMissing(a){const p=PRIV(a.id);const m=[];if(!p.owner)m.push('nome');if(!p.cpf)m.push('CPF');if(!p.email)m.push('e-mail');if(!p.birth)m.push('nascimento');
  if(a.status!=='encerrada'&&!phIds(p).some(id=>PH(id)))m.push('celular');return m}
/* recarga: o chip pré-pago precisa de recarga a cada 30 dias */
function rechargeInfo(z){if(z.active===false)return null;if(!z.lastRecharge)return{lvl:'bad',txt:'sem data da última recarga'};
  const days=Math.round((Date.parse(today()+'T12:00')-Date.parse(z.lastRecharge+'T12:00'))/864e5),left=30-days;
  return left<0?{lvl:'bad',txt:`recarga vencida há ${-left} dia${left===-1?'':'s'}`}:left<=5?{lvl:'warn',txt:left?`recarga vence em ${left} dia${left===1?'':'s'}`:'recarga vence hoje'}:{lvl:'ok',txt:`recarga em dia (vence ${dBR(addDays(z.lastRecharge,30))})`}}
function phMissing(z){const m=[];if(!z.desc)m.push('descrição');if(!z.carrier)m.push('operadora');if(!z.number)m.push('número do chip');
  if(z.active!==false&&!phAccs(z.id).some(a=>a.status!=='encerrada'))m.push('contas');return m}
const phAlert=z=>{const ri=rechargeInfo(z);return phMissing(z).length||ri?.lvl==='bad'};
const missTag=m=>m.length?`<span class="tag t-bad" title="Falta: ${esc(m.join(', '))}">falta ${esc(m.join(', '))}</span>`:'';
const fmtCPF=v=>{const d=String(v||'').replace(/\D/g,'').slice(0,11);return d.length<4?d:d.length<7?d.slice(0,3)+'.'+d.slice(3):d.length<10?d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6):d.slice(0,3)+'.'+d.slice(3,6)+'.'+d.slice(6,9)+'-'+d.slice(9)};
function cpfOk(v){const d=String(v||'').replace(/\D/g,'');if(d.length!==11||/^(\d)\1+$/.test(d))return false;
  for(const n of [9,10]){let s=0;for(let i=0;i<n;i++)s+=+d[i]*(n+1-i);const r=s*10%11%10;if(r!==+d[n])return false}return true}
let PF={st:'on',q:''};
function vAparelhos(){const all=myPhones();
  $('#main').innerHTML=`<div class="sec" style="margin-top:0"><h1>Celulares</h1><button class="btn sm pri" id="np">+ Celular</button></div>
   <p class="sub">Cada celular com o chip dele e as contas que estão nele. Toque num celular para editar, ligar contas, inativar ou substituir.</p>
   <div class="filters" style="margin-top:14px;grid-template-columns:2fr 1fr"><input id="pq" placeholder="Buscar nome, número, cliente, casa…" value="${esc(PF.q)}"><select id="ps">${opt([['on','Ativos'],['off','Inativos'],['all','Todos']],PF.st)}</select></div><div id="pl"></div>`;
  const draw=()=>{const q=nz(PF.q);const L=all.filter(z=>(PF.st==='all'||(PF.st==='on')===(z.active!==false))&&(!q||nz([z.name,z.desc,z.number,z.carrier,...phAccs(z.id).map(a=>accWho(a)+' '+accName(a)+' '+(PRIV(a.id).owner||''))].join(' ')).includes(q)))
      .sort((a,b)=>(a.active===false)-(b.active===false)||String(a.name||'').localeCompare(String(b.name||''),'pt',{numeric:true}));
    $('#pl').innerHTML=L.length?`<div class="phg">${L.map(z=>{const ac=phAccs(z.id).filter(a=>a.status!=='encerrada'),m=phMissing(z);
      return`<div class="phc click ${z.active===false?'off':''} ${phAlert(z)?'miss':''}" data-ph="${z.id}"><div class="phh"><b>📱 ${esc(z.name||'Celular')}</b>${z.active===false?'<span class="tag t-done">inativo</span>':'<span class="tag t-ok">ativo</span>'}</div>
        <div class="hint">${esc([z.carrier,z.number].filter(Boolean).join(' · ')||'sem chip')}${isA()?' · '+esc(uname(z.agentId)):''}</div>${z.desc?`<div class="hint">${esc(z.desc)}</div>`:''}
        ${ac.length?`<div class="phacc">${ac.map(a=>`<div>${esc(accName(a))} <span class="hint">· ${esc(accWho(a))}${PRIV(a.id).owner?' · '+esc(PRIV(a.id).owner):''}</span>${phIds(PRIV(a.id)).length>1?' <span class="tag t-warn">também em outro</span>':''}</div>`).join('')}</div>`:'<div class="hint" style="margin-top:6px">Nenhuma conta aberta.</div>'}
        ${(()=>{const ri=rechargeInfo(z);return ri?`<div class="rch lv-${ri.lvl}">🔋 ${esc(ri.txt)}</div>`:''})()}
        ${m.length?`<div class="missl">Falta: ${esc(m.join(', '))}</div>`:''}</div>`}).join('')}</div>`:'<div class="empty">Nenhum celular aqui.</div>'};
  $('#pq').oninput=e=>{PF.q=e.target.value;draw()};$('#ps').onchange=e=>{PF.st=e.target.value;draw()};draw();
  $('#np').onclick=()=>phoneModal();
  $('#pl').addEventListener('click',e=>{const r=e.target.closest('[data-ph]');if(r)phoneModal(r.dataset.ph)})}
/* contas que o celular pode receber: abertas e dos clientes do dono do celular */
const linkableAccs=agentId=>D.accounts.filter(a=>a.status!=='encerrada'&&(isA()?(!agentId||(a.agentIds||[]).includes(agentId)):(a.agentIds||[]).includes(ME.id)));
function phoneModal(id,pre){const z=id?PH(id):{active:true,...(pre||{})};const agents=D.users.filter(u=>u.role==='agent'&&u.active!==false);
  let owner=z.agentId||(isG()?ME.id:(agents[0]?.id||''));const cur=new Set(id?phAccs(id).map(a=>a.id):[]);const pick=new Set(cur);
  const accRows=()=>{const L=linkableAccs(owner);const extra=[...pick].filter(x=>!L.some(a=>a.id===x)).map(ACC).filter(Boolean);
    return[...L,...extra].map(a=>{const others=phIds(PRIV(a.id)).filter(x=>x!==id&&PH(x));return`<label class="c"><input type="checkbox" data-pa="${a.id}" ${pick.has(a.id)?'checked':''}> ${esc(accName(a))} <span class="hint">· ${esc(accWho(a))}${PRIV(a.id).owner?' · '+esc(PRIV(a.id).owner):''}</span>${others.length?` <span class="tag t-warn">já no ${esc(others.map(x=>PH(x).name||'outro').join(', '))}</span>`:''}</label>`}).join('')||'<p class="hint">Nenhuma conta aberta para ligar.</p>'};
  openModal(`<div class="mh"><div><h2>${id?'📱 '+esc(z.name||'Celular'):'Novo celular'}</h2>${id?`<p class="sub">${esc([z.carrier,z.number].filter(Boolean).join(' · '))}</p>`:''}</div><button class="btn ghost" data-close>Fechar</button></div>
   ${id&&phMissing(z).length?`<div class="alert bad">Falta preencher: ${esc(phMissing(z).join(', '))}</div>`:''}
   ${id?(()=>{const ri=rechargeInfo(z);return ri?`<div class="rch lv-${ri.lvl}" style="margin-bottom:10px">🔋 ${esc(ri.txt)}</div>`:''})():''}
   <form id="pf" class="grid">${fld('Nome (ex.: Cel 03)',inp('name',z.name||z.nick,'text','required'))}
    ${fld('Operadora do chip',`<select name="carrier">${opt([['','—'],...CARRIERS.map(c=>[c,c])],z.carrier||'')}</select>`)}
    ${fld('Número do chip',inp('number',z.number,'tel'))}
    ${fld('Última recarga do chip',inp('lastRecharge',z.lastRecharge,'date'))}
    ${isA()?fld('Agente responsável',`<select name="agentId">${opt([['','—'],...agents.map(u=>[u.id,u.name])],owner)}</select>`):''}
    ${fld('Descrição (modelo, onde fica, cor…)',inp('desc',z.desc),1)}
    <label class="c wide"><input type="checkbox" name="active" ${z.active!==false?'checked':''}> Celular ativo (em uso)</label>
    <div class="wide"><div class="hint" style="font-weight:700;margin-bottom:4px">Contas neste celular</div><div id="pacc">${accRows()}</div></div>
    <div class="row wide"><button class="btn pri">Salvar</button>${id?'<button type="button" class="btn" id="pcost">+ Recarga / custo</button>':''}${id&&z.active!==false?'<button type="button" class="btn" id="prep">Substituir celular…</button>':''}${id&&isA()?'<button type="button" class="btn dng" id="pdel">Excluir</button>':''}</div></form>
   <p class="hint">Uma conta pode estar em mais de um celular; o site só pede confirmação.</p>`);
  const f=$('#pf');
  f.querySelector('[name=number]').addEventListener('input',e=>{const d=e.target.value.replace(/\D/g,'').slice(0,11);e.target.value=d.length>6?`${d.slice(0,2)} ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d});
  f.querySelector('[name=agentId]')?.addEventListener('change',e=>{owner=e.target.value;$('#pacc').innerHTML=accRows()});
  $('#pacc').addEventListener('change',async e=>{const c=e.target.closest('[data-pa]');if(!c)return;const aid=c.dataset.pa;
    if(c.checked){const others=phIds(PRIV(aid)).filter(x=>x!==id&&PH(x));
      if(others.length&&!await ask({title:'Conta já está em outro celular',msg:`${accName(ACC(aid))} já está no ${others.map(x=>PH(x).name||'outro celular').join(', ')}. Ligar também a este?`,ok:'Ligar também'})){c.checked=false;return}
      pick.add(aid)}else pick.delete(aid)});
  f.onsubmit=async e=>{e.preventDefault();const pid=id||nid('p');let active=!!val(f,'active');
    if(isA())owner=val(f,'agentId');if(!owner){toast('Escolha o agente responsável');return}
    if(z.active!==false&&!active&&pick.size&&await ask({title:'Celular inativo',msg:`Ele ainda tem ${pick.size} conta${pick.size>1?'s':''}. Soltar essas contas deste celular?`,ok:'Soltar as contas'}))pick.clear();
    const v={name:val(f,'name'),carrier:val(f,'carrier'),number:val(f,'number'),lastRecharge:val(f,'lastRecharge'),desc:val(f,'desc'),active,agentId:owner};if(!id){v.createdAt=Date.now();v.by=ME.id}
    const ops=[{op:id?'update':'set',c:'phones',id:pid,v}];
    for(const aid of new Set([...cur,...pick])){const has=pick.has(aid);if(has===cur.has(aid))continue;const ids=phIds(PRIV(aid)).filter(x=>x!==pid);if(has)ids.push(pid);ops.push({op:'update',c:'accpriv',id:aid,v:{phoneIds:ids,phoneId:ids[0]||''}})}
    if(await save(ops,id?'Celular atualizado':'Celular cadastrado'))closeModal()};
  $('#prep')?.addEventListener('click',()=>replaceModal(id));$('#pcost')?.addEventListener('click',()=>phoneCostModal(id));
  $('#pdel')?.addEventListener('click',async()=>{if(!await ask({title:'Excluir celular?',msg:'As contas ligadas a ele ficam sem este celular. Para guardar o histórico, prefira inativar.',ok:'Excluir',danger:true}))return;
    const ops=[{op:'del',c:'phones',id}];for(const a of phAccs(id)){const ids=phIds(PRIV(a.id)).filter(x=>x!==id);ops.push({op:'update',c:'accpriv',id:a.id,v:{phoneIds:ids,phoneId:ids[0]||''}})}
    if(await save(ops,'Celular excluído'))closeModal()})}
/* custo do celular (recarga, compra do aparelho, chip): vai para o extrato dos clientes escolhidos, dividido igual */
function phoneCostModal(id){const z=PH(id);const linked=[...new Set(phAccs(id).filter(a=>a.status!=='encerrada').flatMap(accClients))];
  const pool=clients().filter(c=>isA()||(c.agentIds||[]).includes(ME.id));const list=[...new Set([...linked,...pool.map(c=>c.id)])];
  openModal(`<div class="mh"><div><h2>Custo · ${esc(z.name||'celular')}</h2><p class="sub">${esc([z.carrier,z.number].filter(Boolean).join(' · '))}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <form id="cf2" class="grid">${fld('Tipo',`<select name="kind">${opt(['Recarga','Celular','Chip','Outro'],'Recarga')}</select>`)}${fld('Valor total (R$)',inp('amount','','num','required'))}${fld('Data',inp('date',today(),'date'))}${fld('Observação',inp('note',''))}
    <div class="wide"><div class="hint" style="font-weight:700;margin-bottom:4px">Cobrar de (dividido igual)</div>${list.map(cid=>`<label class="c"><input type="checkbox" data-cc="${cid}" ${linked.includes(cid)||(!linked.length&&list.length===1)?'checked':''}> ${esc(uname(cid))}${linked.includes(cid)?' <span class="hint">· tem conta neste celular</span>':''}</label>`).join('')||'<p class="hint">Nenhum cliente.</p>'}<p class="hint" id="ccsplit"></p></div>
    <div class="row wide"><button class="btn pri">Registrar</button></div></form>
   <p class="hint">Entra no extrato de cada cliente como "Custo · Recarga" (ou Celular/Chip). Recarga atualiza a data da última recarga deste celular.</p>`);
  const f=$('#cf2');const sel=()=>$$('[data-cc]').filter(x=>x.checked).map(x=>x.dataset.cc);
  const upd=()=>{const n=sel().length,v=num(val(f,'amount'));$('#ccsplit').textContent=n&&v?`${n} cliente${n>1?'s':''} · ${rs(v/n)} para cada`:''};f.addEventListener('input',upd);f.addEventListener('change',upd);
  f.onsubmit=async e=>{e.preventDefault();const ids=sel(),tot=num(val(f,'amount')),kind=val(f,'kind'),date=val(f,'date')||today();if(!tot||tot<0){toast('Informe o valor');return}if(!ids.length){toast('Escolha de quem cobrar');return}
    const ops=[];let acc=0;ids.forEach((cid,i)=>{const part=i===ids.length-1?R2(tot-acc):R2(tot/ids.length);acc+=part;
      ops.push({op:'set',c:'ledger',id:nid('l'),v:{clientId:cid,agentIds:U(cid)?.agentIds||[],type:'custo',costKind:kind,phoneId:id,amount:part,date,time:new Date().toTimeString().slice(0,5),note:[z.name,val(f,'note'),ids.length>1?`total ${rs(tot)} dividido em ${ids.length}`:''].filter(Boolean).join(' · '),by:ME.id,createdAt:Date.now()}})});
    if(kind==='Recarga'&&(z.lastRecharge||'')<date)ops.push({op:'update',c:'phones',id,v:{lastRecharge:date}});
    if(await save(ops,'Custo registrado'))phoneModal(id)}}
/* celular quebrou/trocou: passa todas as contas para outro e inativa o antigo */
function replaceModal(id){const z=PH(id);const accs=phAccs(id).filter(a=>a.status!=='encerrada');const alt=D.phones.filter(x=>x.id!==id&&x.active!==false&&x.agentId===z.agentId);
  openModal(`<div class="mh"><h2>Substituir ${esc(z.name||'celular')}</h2><button class="btn ghost" data-close>Fechar</button></div>
   <p>As ${accs.length} conta${accs.length===1?'':'s'} dele passam para o novo celular, e o ${esc(z.name||'antigo')} fica inativo.</p>
   <form id="rf" class="grid">${fld('Novo celular',`<select name="to">${opt([['__new','+ Cadastrar um novo agora'],...alt.map(x=>[x.id,phLabel(x)])],'__new')}</select>`,1)}
    <div class="wide grid" id="rnew" style="padding:0">${fld('Nome',inp('name',''))}${fld('Operadora do chip',`<select name="carrier">${opt([['','—'],...CARRIERS.map(c=>[c,c])],z.carrier||'')}</select>`)}${fld('Número do chip',inp('number',z.number,'tel'))}${fld('Descrição',inp('desc',''))}</div>
    <div class="row wide"><button class="btn pri">Substituir</button></div></form>`);
  const f=$('#rf');const tog=()=>{$('#rnew').hidden=val(f,'to')!=='__new'};f.querySelector('[name=to]').onchange=tog;tog();
  f.onsubmit=async e=>{e.preventDefault();let to=val(f,'to');const ops=[];
    if(to==='__new'){if(!val(f,'name')){toast('Dê um nome ao novo celular');return}to=nid('p');ops.push({op:'set',c:'phones',id:to,v:{name:val(f,'name'),carrier:val(f,'carrier'),number:val(f,'number'),desc:val(f,'desc'),active:true,agentId:z.agentId,createdAt:Date.now(),by:ME.id,replaces:id}})}
    ops.push({op:'update',c:'phones',id,v:{active:false,replacedBy:to,replacedAt:Date.now()}});
    for(const a of phAccs(id)){const ids=phIds(PRIV(a.id)).map(x=>x===id?to:x);ops.push({op:'update',c:'accpriv',id:a.id,v:{phoneIds:[...new Set(ids)],phoneId:ids[0]||''}})}
    if(await save(ops,'Celular substituído'))closeModal()}}

/* ---- comissões ---- */
let CMP='m';
function vComissoes(){const evs=[];for(const c of clients())for(const e of FIN[c.id].com)evs.push(e);evs.sort((a,b)=>b.t-a.t);
  const months=[...new Set(evs.map(e=>msDay(e.t).slice(0,7)))].filter(x=>x<today().slice(0,7)).sort().reverse();
  const disp=clients().map(c=>({c,f:FIN[c.id]})).filter(x=>x.f&&x.f.comDisp>0.004);
  $('#main').innerHTML=`<h1>Comissões</h1><p class="sub">Só contam as comissões que o admin registra. A sugestão segue a regra da mesa: 50% do lucro sacado fica com o cliente; o resto é dividido em três (cada sócio 1/3, agentes do cliente 1/3).</p>
   ${isA()?`<div class="sec"><h2>Disponível para registrar</h2><span class="sub">sugestão, ainda não descontada</span></div>${disp.length?`<div class="scroll"><table class="rows"><thead><tr><th data-r="t">Cliente</th><th class="n">Lucro sacado</th><th class="n">Já registrado</th><th class="n" data-r="a">Sugestão</th><th></th></tr></thead><tbody>${disp.map(({c,f})=>`<tr><td><b>${esc(c.name)}</b></td><td class="n">${rs(f.lucroReal)}</td><td class="n">${rs(f.comTot)}</td><td class="n pos"><b>${rs(f.comDisp)}</b></td><td class="n"><button class="btn sm" data-creg="${c.id}">Registrar comissão</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nenhuma comissão disponível no momento.</div>'}`:''}
   <div class="sec"><h2>Registradas</h2></div>
   <div class="filters" style="grid-template-columns:1fr"><select id="cp">${opt([['m','Este mês'],...months.map(x=>['M:'+x,mName(x)]),['all','Todo o período']],CMP)}</select></div><div id="ck"></div><div id="ct"></div><div id="cacerto"></div>`;
  $$('[data-creg]').forEach(b=>b.onclick=()=>comModal(b.dataset.creg));
  drawAcerto(evs);
  const draw=()=>{const L=evs.filter(e=>inPer(msDay(e.t),CMP));const tot={};let sum=0;for(const e of L){sum+=e.amount;for(const k in e.parts)tot[k]=(tot[k]||0)+e.parts[k]}
    const ids=Object.keys(tot).filter(k=>isA()||k===ME.id).sort((a,b)=>(U(a)?.role==='admin'?0:1)-(U(b)?.role==='admin'?0:1));
    $('#ck').innerHTML=`<div class="kp">${isA()?kpi('Comissões registradas',rs(sum),L.length+' registro'+(L.length===1?'':'s')):''}${ids.map(k=>kpi(isA()?esc(uname(k)):'Sua comissão',rs(tot[k]),isA()?(U(k)?.role==='admin'?'sócio':'agente'):'','',k===ME.id&&isG())).join('')||(isA()?'':kpi('Sua comissão','R$ 0,00','nenhuma registrada'))}</div>`;
    const cols=isA()?[...new Set(L.flatMap(e=>Object.keys(e.parts)))].sort((a,b)=>(U(a)?.role==='admin'?0:1)-(U(b)?.role==='admin'?0:1)):[ME.id];
    $('#ct').innerHTML=L.length?`<div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Data</th><th data-r="t">Cliente</th><th data-r="nl">Obs.</th><th class="n" data-r="a">Comissão</th>${cols.map(k=>`<th class="n">${esc(isA()?uname(k):'Você')}</th>`).join('')}</tr></thead><tbody>${L.map(e=>`<tr><td>${dtBR(e.t)}</td><td>${esc(uname(e.cid))}</td><td class="hint">${esc(e.note)}</td><td class="n">${rs(e.amount)}</td>${cols.map(k=>`<td class="n">${e.parts[k]?rs(e.parts[k]):'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nenhuma comissão registrada neste período.</div>'};
  $('#cp').onchange=e=>{CMP=e.target.value;draw()};draw()}
/* registrar comissão (só admin): sai da banca do cliente e é dividida entre sócios e agentes do cliente */
function comModal(cid){if(!isA())return;const c=U(cid),f=FIN[cid];if(!c||!f)return;const ags=c.agentIds||[];
  const split=v=>splitCommission(2*v,admins(),ags).parts;
  openModal(`<div class="mh"><div><h2>Registrar comissão</h2><p class="sub">${esc(c.name)} · sugestão ${rs(f.comDisp)}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <p class="hint" style="margin-bottom:10px">Lucro sacado ${rs(f.lucroReal)} · já registrado ${rs(f.comTot)}${f.carry>0.004?` · prejuízo a recuperar ${rs(f.carry)}`:''}. O valor sai da banca do cliente e aparece no extrato dele como "Divisão de lucro".</p>
   <form id="cmf" class="grid">${fld('Valor da comissão (R$)',inp('amount',f.comDisp>0.004?String(f.comDisp).replace('.',','):'','num','required'))}${fld('Data',inp('date',today(),'date'))}${fld('Observação (ex.: referente a dezembro)',inp('note',''),1)}
    <div class="wide hint" id="cmsplit"></div><div class="row wide"><button class="btn pri">Registrar comissão</button></div></form>`);
  const fm=$('#cmf'),sp=()=>{const v=num(val(fm,'amount'))||0,P=split(v);$('#cmsplit').innerHTML='Divisão: '+(Object.entries(P).map(([k,x])=>`${esc(uname(k))} ${rs(R2(x))}`).join(' · ')||'—')};
  fm.querySelector('[name=amount]').oninput=sp;sp();
  fm.onsubmit=async e=>{e.preventDefault();const v=num(val(fm,'amount'));if(!v||v<0){toast('Informe o valor');return}
    const parts=Object.fromEntries(Object.entries(split(v)).map(([k,x])=>[k,R2(x)]));
    if(await save([{op:'set',c:'ledger',id:nid('l'),v:{type:'comissao',clientId:cid,agentIds:ags,amount:v,parts,date:val(fm,'date')||today(),time:new Date().toTimeString().slice(0,5),note:val(fm,'note'),by:ME.id,createdAt:Date.now()}}],'Comissão registrada')){closeModal();render()}}}

/* acerto: comissão gerada (desde o início) − pagamentos registrados = a pagar */
function drawAcerto(evs){const gen={};for(const e of evs)for(const k in e.parts)gen[k]=(gen[k]||0)+e.parts[k];
  const P=(D.payouts||[]).filter(x=>!x.void&&(isA()||x.to===ME.id));const paid={};for(const x of P)paid[x.to]=(paid[x.to]||0)+num(x.amount);
  const ids=[...new Set([...Object.keys(gen),...Object.keys(paid),...D.users.filter(u=>u.role==='admin'&&u.active!==false||u.role==='agent').map(u=>u.id)])].filter(k=>(isA()||k===ME.id)&&U(k)&&(gen[k]||paid[k]||U(k).active!==false))
    .sort((a,b)=>(U(a)?.role==='admin'?0:1)-(U(b)?.role==='admin'?0:1)||uname(a).localeCompare(uname(b)));
  const box=$('#cacerto');if(!box)return;
  box.innerHTML=`<div class="sec"><h2>Acerto</h2><span class="sub">desde o início</span></div>
   <div class="scroll"><table class="rows"><thead><tr><th data-r="t">${isA()?'Pessoa':'Você'}</th><th class="n">Gerado</th><th class="n">Pago</th><th class="n" data-r="a">A receber</th>${isA()?'<th></th>':''}</tr></thead><tbody>${ids.map(k=>{const g=gen[k]||0,pg=paid[k]||0,ab=R2(g-pg);
     return`<tr><td><b>${esc(uname(k))}</b><div class="hint">${U(k).role==='admin'?'sócio':'agente'}</div></td><td class="n">${rs(g)}</td><td class="n">${rs(pg)}</td><td class="n ${ab>0.004?'pos':ab<-0.004?'neg':''}"><b>${ab<-0.004?'−':''}${rs(ab)}</b></td>${isA()?`<td class="n"><button class="btn sm" data-pay="${k}" ${ab>0.004?'':''}>Registrar pagamento</button></td>`:''}</tr>`}).join('')}</tbody></table></div>
   ${P.length?`<h3 style="margin-top:14px">Pagamentos</h3><div class="scroll"><table class="rows"><thead><tr><th data-r="nl">Data</th><th data-r="t">Para</th><th data-r="nl">Obs.</th><th class="n" data-r="a">Valor</th>${isA()?'<th></th>':''}</tr></thead><tbody>${[...(D.payouts||[]).filter(x=>isA()||x.to===ME.id)].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.createdAt-a.createdAt).map(x=>`<tr class="${x.void?'void':''}"><td>${dBR(x.date)}</td><td><b>${esc(uname(x.to))}</b><div class="hint">por ${esc(uname(x.by))}${x.void?' · estornado: '+esc(x.voidWhy||''):''}</div></td><td class="hint">${esc(x.note||'')}</td><td class="n">${rs(x.amount)}</td>${isA()?`<td class="n">${x.void?'':`<button class="btn sm ghost" data-pvoid="${x.id}">Estornar</button>`}</td>`:''}</tr>`).join('')}</tbody></table></div>`:''}`;
  $$('[data-pay]').forEach(b=>b.onclick=()=>payModal(b.dataset.pay,R2((gen[b.dataset.pay]||0)-(paid[b.dataset.pay]||0))));
  $$('[data-pvoid]').forEach(b=>b.onclick=async()=>{const why=await ask({title:'Estornar pagamento',msg:'O pagamento continua na lista, riscado.',input:true,placeholder:'motivo',ok:'Estornar',danger:true});if(why===null)return;
    await save([{op:'update',c:'payouts',id:b.dataset.pvoid,v:{void:true,voidWhy:why,voidBy:ME.id,voidAt:Date.now()}}],'Pagamento estornado')})}
function payModal(to,due){openModal(`<div class="mh"><div><h2>Pagamento de comissão</h2><p class="sub">${esc(uname(to))} · a receber ${rs(due)}</p></div><button class="btn ghost" data-close>Fechar</button></div>
   <form id="pyf" class="grid">${fld('Valor (R$)',inp('amount',due>0?String(due).replace('.',','):'','num','required'))}${fld('Data',inp('date',today(),'date'))}${fld('Observação (ex.: Pix, referente a novembro)',inp('note',''),1)}
    <div class="row wide"><button class="btn pri">Registrar pagamento</button></div></form>`);
  $('#pyf').onsubmit=async e=>{e.preventDefault();const f=$('#pyf'),v=num(val(f,'amount'));if(!v||v<0){toast('Informe o valor');return}
    if(await save([{op:'set',c:'payouts',id:nid('y'),v:{to,amount:v,date:val(f,'date')||today(),note:val(f,'note'),by:ME.id,createdAt:Date.now()}}],'Pagamento registrado')){closeModal();if(route().v==='comissoes')render()}}}
/* ---- equipe (admin) ---- */
function vEquipe(){const L=[...D.users].sort((a,b)=>({admin:0,agent:1,client:2}[a.role]-{admin:0,agent:1,client:2}[b.role])||a.name.localeCompare(b.name));
  $('#main').innerHTML=`<div class="sec" style="margin-top:0"><h1>Equipe e clientes</h1><button class="btn pri" id="nu">+ Novo usuário</button></div><p class="sub">Cada pessoa entra com usuário e senha. Administradores lançam apostas; agentes cuidam dos clientes e das contas; clientes só acompanham.</p>
   <div class="scroll" style="margin-top:14px"><table class="rows"><thead><tr><th data-r="t">Nome</th><th>Usuário</th><th data-r="nl">Tipo</th><th data-r="nl">Telefone</th><th>Agentes</th><th>Telegram</th><th data-r="a">Status</th></tr></thead><tbody>${L.map(u=>`<tr class="click" data-u="${u.id}"><td><b>${esc(u.name)}</b></td><td>${esc(u.username)}</td><td>${ROLE[u.role]}</td><td>${esc(u.phone||'')}</td><td>${u.role==='client'?esc((u.agentIds||[]).map(uname).join(', ')||'—'):''}</td><td>${u.tg?.chat?'<span class="tag t-ok">conectado</span>':'—'}</td><td>${u.active===false?'<span class="tag t-void">desativado</span>':'<span class="tag t-ok">ativo</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  $('#nu').onclick=()=>userModal();$$('[data-u]').forEach(r=>r.onclick=()=>userModal(r.dataset.u))}
function userModal(id){const u=id?U(id):{role:'client',agentIds:[],active:true};const ags=agentsAll();
  openModal(`<div class="mh"><h2>${id?esc(u.name):'Novo usuário'}</h2><button class="btn ghost" data-close>Fechar</button></div><form id="uf" class="grid">
   ${fld('Nome',inp('name',u.name,'text','required'))}${fld('Tipo de acesso',`<select name="role">${opt(Object.entries(ROLE),u.role)}</select>`)}
   ${id?fld('Usuário',`<input value="${esc(u.username)}" disabled>`):fld('Usuário (para entrar)',inp('username','','text','required autocapitalize="none"'))+fld('Senha inicial (mín. 6)',inp('pass','','text','required minlength="6"'))}
   ${fld('Telefone (com DDD)',inp('phone',u.phone,'tel'))}
   <div class="wide" id="agbox"><div class="hint" style="font-weight:700">Agentes responsáveis (um ou mais)</div>${ags.map(a=>`<label class="c"><input type="checkbox" name="ag_${a.id}" ${(u.agentIds||[]).includes(a.id)?'checked':''}> ${esc(a.name)}</label>`).join('')||'<p class="hint">Cadastre um agente primeiro.</p>'}</div>
   ${id?`<label class="c wide"><input type="checkbox" name="active" ${u.active!==false?'checked':''}> Acesso ativo</label>`:''}
   <div class="row wide"><button class="btn pri">${id?'Salvar':'Cadastrar'}</button></div></form>
   ${id?'<p class="hint">Para trocar a senha de alguém, desative este acesso e cadastre um novo usuário. Senhas não ficam guardadas no site.</p>':''}`);
  const f=$('#uf');const sync=()=>{$('#agbox').hidden=val(f,'role')!=='client'};f.querySelector('[name=role]').onchange=sync;sync();
  f.onsubmit=async e=>{e.preventDefault();const role=val(f,'role');const agentIds=role==='client'?ags.filter(a=>val(f,'ag_'+a.id)).map(a=>a.id):[];
    const v={name:val(f,'name'),role,phone:val(f,'phone'),agentIds};
    if(id){v.active=val(f,'active');if(id===ME.id&&(!v.active||role!=='admin')){toast('Você não pode tirar o seu próprio acesso de administrador');return}
      const ops=[{op:'update',c:'users',id,v}];
      if(JSON.stringify([...(u.agentIds||[])].sort())!==JSON.stringify([...agentIds].sort())){const agOf=cids=>[...new Set(cids.flatMap(c=>c===id?agentIds:(U(c)?.agentIds||[])))];
        for(const n of ['ledger'])for(const x of D[n].filter(x=>x.clientId===id&&!x.accountId))ops.push({op:'update',c:n,id:x.id,v:{agentIds}});
        for(const ac of D.accounts.filter(a=>accClients(a).includes(id))){const ag=agOf(accClients(ac));ops.push({op:'update',c:'accounts',id:ac.id,v:{agentIds:ag}});if(D.accpriv.some(p=>p.id===ac.id))ops.push({op:'update',c:'accpriv',id:ac.id,v:{agentIds:ag}});
          for(const x of D.ledger.filter(l=>l.accountId===ac.id))ops.push({op:'update',c:'ledger',id:x.id,v:{agentIds:ag}});for(const x of D.allocs.filter(l=>l.accountId===ac.id))ops.push({op:'update',c:'allocs',id:x.id,v:{agentIds:ag}})}}
      for(let i=0;i<ops.length;i+=450)if(!await save(ops.slice(i,i+450)))return;toast('Salvo');closeModal();return}
    const un=val(f,'username').toLowerCase().replace(/[^a-z0-9._-]/g,''),pw=val(f,'pass');if(!un||pw.length<6){toast('Usuário e senha (mín. 6) obrigatórios');return}
    if(D.users.some(x=>x.username===un)){toast('Esse usuário já existe');return}
    let uid;try{if(DEMO)uid=nid('u');else{const cr=await fb.createUserWithEmailAndPassword(secAuth,mailOf(un),pw);uid=cr.user.uid;await fb.signOut(secAuth)}}
    catch(er){toast(er.code==='auth/email-already-in-use'?'Esse usuário já existe':'Erro: '+(er.code||er.message));return}
    if(await save([{op:'set',c:'users',id:uid,v:{...v,username:un,active:true,createdAt:Date.now(),by:ME.id}}],`${ROLE[role]} cadastrado`)){closeModal();
      openModal(`<div class="mh"><h2>Acesso criado</h2><button class="btn ghost" data-close>Fechar</button></div><p>Envie para ${esc(v.name)}:</p><div class="ok">Site: ${esc(location.origin+location.pathname)}<br>Usuário: <b>${esc(un)}</b><br>Senha: <b>${esc(pw)}</b></div><button class="btn" id="cpy">Copiar</button>`);
      $('#cpy').onclick=async()=>{try{await navigator.clipboard.writeText(`Site: ${location.origin+location.pathname}\nUsuário: ${un}\nSenha: ${pw}`);toast('Copiado')}catch{toast('Não deu para copiar; selecione o texto e copie')}}}}}

/* ---- ajustes (admin) ---- */
function vAjustes(){const H=houses();$('#main').innerHTML=`<h1>Ajustes</h1><form class="card" id="sf" style="margin-top:14px">
   <h2>Casas de aposta</h2><p class="sub">A moeda define em que a conta é controlada.</p><div id="hl2">${H.map((h,i)=>`<div class="row" style="flex-wrap:nowrap;margin:6px 0"><input data-hn="${i}" value="${esc(h.name)}" style="flex:2"><select data-hc="${i}" style="flex:1">${opt([['USD','Dólar (US$)'],['BRL','Real (R$)']],h.cur)}</select></div>`).join('')}</div>
   <button type="button" class="btn sm" id="addh">+ Casa</button>
   <div class="grid" style="margin-top:16px">${fld('Casa padrão',`<select name="book">${opt(H.map(h=>h.name),S.book||'1win')}</select>`)}${fld('Cotação: US$ 1 = R$',inp('usdRate',S.usdRate,'num'))}
   ${fld('Endereço do serviço do Telegram',inp('worker',S.worker,'url'),1)}${fld('Usuário do bot (sem @)',inp('bot',S.bot))}</div>
   <p class="hint">A cotação converte para R$ o dinheiro que está dentro das contas em dólar. Saques entram pelo valor real em R$ informado pelo agente.</p>
   <div class="row" style="margin-top:12px"><button class="btn pri">Salvar ajustes</button></div></form>
   ${isRafael()?`<div class="card"><h2>Zerar dados</h2><p class="sub">Para recomeçar depois de testes. Usuários (clientes, agentes, administradores), Telegram e ajustes são mantidos. Antes de apagar, o site baixa uma cópia de segurança.</p>
    <label class="c"><input type="checkbox" id="rz_b" checked> Apostas e valores por cliente (${D.bets.length} apostas)</label>
    <label class="c"><input type="checkbox" id="rz_a" checked> Contas nas casas, extratos e pagamentos de comissão (${D.accounts.length} contas, ${D.ledger.length} lançamentos)</label>
    <label class="c"><input type="checkbox" id="rz_p"> Celulares e chips (${D.phones.length+D.chips.length})</label>
    <div class="row" style="margin-top:10px"><button class="btn dng" id="rz">Zerar dados…</button></div></div>`:''}
   <div class="card"><h2>Cópia de segurança</h2><p class="sub">Baixa tudo (usuários, apostas, contas, extratos) num arquivo. Toda semana, quando o login rafael abre o site, a cópia é feita sozinha: baixa o arquivo e guarda uma cópia no banco${S.lastBackup?` · última: ${dtBR(num(S.lastBackup))}`:''}.</p><button class="btn" id="bk">Baixar cópia (JSON)</button></div>`;
  const f=$('#sf');
  $('#addh').onclick=()=>{const n=$$('[data-hn]').length;$('#hl2').insertAdjacentHTML('beforeend',`<div class="row" style="flex-wrap:nowrap;margin:6px 0"><input data-hn="${n}" placeholder="Nome da casa" style="flex:2"><select data-hc="${n}" style="flex:1">${opt([['USD','Dólar (US$)'],['BRL','Real (R$)']],'USD')}</select></div>`)};
  f.onsubmit=async e=>{e.preventDefault();const hs=$$('[data-hn]').map(x=>({name:x.value.trim(),cur:$(`[data-hc="${x.dataset.hn}"]`).value})).filter(h=>h.name);
    const v={houses:hs,book:val(f,'book'),usdRate:num(val(f,'usdRate'))||5,worker:val(f,'worker'),bot:val(f,'bot').replace(/^@/,'')};
    const ops=[{op:'set',c:'meta',id:'settings',v,merge:true}];for(const a of D.accounts){const c=(hs.find(h=>sameHouse(h.name,a.house))||{}).cur;if(c&&a.cur!==c)ops.push({op:'update',c:'accounts',id:a.id,v:{cur:c}})}
    await save(ops,'Ajustes salvos')};
  if($('#rz'))$('#rz').onclick=async()=>{if(!isRafael())return;const sel={bets:$('#rz_b').checked,acc:$('#rz_a').checked,ph:$('#rz_p').checked};
    const cols=[...(sel.bets?['bets','allocs']:[]),...(sel.acc?['accounts','accpriv','ledger','payouts']:[]),...(sel.ph?['phones','chips']:[])];
    if(!cols.length){toast('Marque o que quer apagar');return}
    const n=cols.reduce((t,c)=>t+D[c].length,0);
    if(!await ask({title:'Zerar dados',msg:`Isso apaga ${n} registros para sempre. Usuários ficam. Uma cópia de segurança será baixada antes.`,need:'ZERAR',placeholder:'Digite ZERAR',ok:'Continuar',danger:true})){toast('Nada foi apagado');return}
    if(!await ask({title:'Segunda confirmação',msg:`Última chance: ${n} registros vão ser apagados e não dá para desfazer (só restaurando a cópia de segurança). Confirma?`,need:'APAGAR',placeholder:'Digite APAGAR',ok:'Apagar de vez',danger:true})){toast('Nada foi apagado');return}
    $('#bk').click();const ops=[];for(const c of cols)for(const x of D[c])ops.push({op:'del',c,id:x.id});
    $('#rz').disabled=true;for(let i=0;i<ops.length;i+=400){if(!await save(ops.slice(i,i+400))){$('#rz').disabled=false;return}}
    toast(`Pronto: ${n} registros apagados`);vAjustes()};
  $('#bk').onclick=()=>{const blob=new Blob([backupJSON()],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`mesa-backup-${today()}.json`;a.click()}}

/* ================= CLIENTE ================= */
function vInicio(){const f=FIN[ME.id];if(!f){$('#main').innerHTML='<div class="empty">Carregando…</div>';return}
  const open=Object.values(f.acc).filter(a=>a.status!=='encerrada');const pend=visBets().filter(b=>b.result==='pending'&&b.status!=='canceled').length;
  $('#main').innerHTML=`<h1>Olá, ${esc(ME.name.split(' ')[0])}</h1><p class="sub">Seu agente: ${(ME.agentIds||[]).map(uname).join(', ')||'—'}. Tudo aqui é atualizado na hora em que a mesa lança, encerra ou movimenta.</p>
   <div class="row" style="margin-top:10px"><button class="btn sm" id="irep">📄 Resumo do mês</button><a class="btn sm" href="#hist">Ver resultados</a></div>
   <div style="margin-top:14px">${finKPIs(f,false)}</div>
   <div class="kp">${kpi('Lucro sacado',rs(f.lucroReal))}${kpi('Comissões descontadas',rs(f.comTot))}${f.carry>0.004?kpi('Prejuízo a recuperar',rs(f.carry),'antes de nova comissão','neg'):''}</div>
   <div class="sec"><h2>Suas contas abertas</h2></div>
   ${open.length?`<div class="lc">${open.map(a=>`<div class="cc" style="cursor:default"><b>${esc(a.house)}</b><div class="l">Disponível na casa<em>${mc(a.saldo*(a.shared?a.share:1),a.cur)}</em></div><div class="l">Em jogo<em>${mc(a.emJogo*(a.shared?a.share:1),a.cur)}</em></div><div class="l">Em R$<em>${rs(a.myPatrBRL)}</em></div></div>`).join('')}</div>`:'<div class="empty">Nenhuma conta aberta no momento.</div>'}
   <div class="sec"><h2>Apostas pendentes</h2><a class="hint" href="#apostas">ver todas (${pend})</a></div><div id="plist"></div><span id="psum" hidden></span>
   <p class="hint" style="margin-top:20px">Como lemos os números: aposta pendente não é prejuízo, o valor fica "em jogo". A divisão de lucro só é descontada quando a mesa registra; prejuízo de conta encerrada é recuperado antes de qualquer comissão. Contas em dólar aparecem em R$ pela cotação US$ 1 = ${rs(S.usdRate)}.</p>`;
  rPend()}
function vExtrato(){const f=FIN[ME.id];if(!f){$('#main').innerHTML='<div class="empty">Carregando…</div>';return}
  $('#main').innerHTML=`<h1>Extrato</h1><p class="sub">Seu dinheiro: aportes, depósitos, saques, custos e divisão de lucro, com data e hora.</p><div style="margin-top:14px">${finKPIs(f,false)}</div>
   <div class="kp">${kpi('Lucro sacado',rs(f.lucroReal))}${kpi('Comissões descontadas',rs(f.comTot))}${f.carry>0.004?kpi('Prejuízo a recuperar',rs(f.carry),'antes de nova comissão','neg'):''}</div>
   <div class="sec"><h2>Movimentações</h2></div>${extratoTable(ME.id,false)}
   <p class="hint" style="margin-top:20px">Aposta pendente não é prejuízo, o valor fica "em jogo". A divisão de lucro só é descontada quando a mesa registra; prejuízo de conta encerrada é recuperado antes de qualquer comissão. Contas em dólar aparecem em R$ pela cotação US$ 1 = ${rs(S.usdRate)}.</p>`}

/* ================= NOTIFICAÇÕES ================= */
let tgPoll=null;
function vNotif(){const t=ME.tg||{},p=ME.prefs||{};const ready=S.worker&&S.bot;
  const items=isC()?[['novas','Quando uma aposta nova for feita com o meu dinheiro'],['encerradas','Quando uma aposta minha for encerrada (com o resultado)'],['extrato','Quando o agente registrar depósito, saque, custo ou aporte']]:[['novas','Novas apostas dos meus clientes'],['encerradas','Apostas encerradas dos meus clientes']];
  $('#main').innerHTML=`<h1>Notificações</h1><p class="sub">Receba avisos no seu Telegram.</p>
   <div class="card" style="margin-top:14px"><h2>Telegram</h2>
    ${t.chat?`<div class="ok">Conectado${t.name?' como <b>'+esc(t.name)+'</b>':''}${t.phone?' · '+esc(t.phone):''}.</div><div class="row"><button class="btn" id="tgt">Enviar teste</button><button class="btn ghost" id="tgx">Desconectar</button></div>`:
     ready?`<p>Toque em conectar: o Telegram abre; toque em <b>Iniciar</b>, depois em <b>Compartilhar meu número</b> e por fim no botão <b>Volte para o Painel</b> que o bot enviar.</p>${ME.phone?`<p class="hint">Número do seu cadastro: ${esc(ME.phone)}</p>`:''}<div class="row"><button class="btn pri" id="tgc">Conectar Telegram</button></div><p class="hint" id="tgs"></p>`:
     '<div class="alert">O administrador ainda não ligou o bot do Telegram.</div>'}</div>
   <div class="card"><h2>O que você quer receber</h2>${items.map(([k,n])=>`<label class="c"><input type="checkbox" data-pf="${k}" ${p[k]!==false?'checked':''}> ${n}</label>`).join('')}</div>`;
  $$('[data-pf]').forEach(x=>x.onchange=()=>save([{op:'update',c:'users',id:ME.id,v:{prefs:{...(ME.prefs||{}),[x.dataset.pf]:x.checked}}}],'Preferência salva'));
  $('#tgx')?.addEventListener('click',()=>save([{op:'update',c:'users',id:ME.id,v:{tg:null}}],'Telegram desconectado'));
  $('#tgt')?.addEventListener('click',async()=>{if(DEMO){toast('Demonstração: teste enviado');return}
    try{const r=await fetch(S.worker.replace(/\/$/,'')+'/test',{method:'POST',headers:{authorization:'Bearer '+await idToken()}});toast(r.ok?'Teste enviado. Confira o Telegram':'Não foi possível enviar ('+r.status+')')}catch{toast('Sem conexão com o serviço do Telegram')}});
  if(tgPending())$('#tgs').innerHTML='Aguardando a confirmação do Telegram… <button class="btn sm" id="tgnow">Já compartilhei, concluir</button>';
  $('#tgnow')?.addEventListener('click',()=>tgClaim(true));
  $('#tgc')?.addEventListener('click',()=>{const code=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
    try{localStorage.setItem(TGK,JSON.stringify({code,uid:ME.id,at:Date.now()}))}catch{}
    window.open(`https://t.me/${S.bot}?start=${code}`,'_blank');vNotif();tgWatch()})}
/* conexão do Telegram: o código fica guardado no aparelho por 30 min, então funciona mesmo se a página recarregar ou fechar */
const TGK='mesa_tgcode';
/* veio do botão do Telegram (?tg=código): guarda o código para concluir assim que a pessoa estiver logada */
(()=>{const q=new URLSearchParams(location.search).get('tg');if(q&&/^[a-f0-9]{16,64}$/i.test(q)){try{localStorage.setItem(TGK,JSON.stringify({code:q,uid:'*',at:Date.now()}))}catch{}
  const u=new URL(location.href);u.searchParams.delete('tg');history.replaceState(null,'',u.toString())}})();
function tgPending(){try{const v=JSON.parse(localStorage.getItem(TGK)||'null');if(v&&(v.uid===ME?.id||v.uid==='*')&&Date.now()-v.at<30*60e3&&!ME.tg?.chat)return v;if(v&&(ME?.tg?.chat||Date.now()-v.at>=30*60e3))localStorage.removeItem(TGK)}catch{}return null}
let tgBusy=false;
async function tgClaim(manual){const v=tgPending();if(!v||tgBusy||DEMO)return;tgBusy=true;
  try{const r=await fetch(S.worker.replace(/\/$/,'')+'/claim?code='+v.code,{cache:'no-store'});const j=r.ok?await r.json():{};
    if(!j.chat){if(manual)toast('Ainda não chegou. No Telegram, toque em Iniciar e depois em Compartilhar meu número');return}
    try{localStorage.removeItem(TGK)}catch{};clearInterval(tgPoll);
    const dg=s=>String(s||'').replace(/\D/g,'').slice(-8);const match=!ME.phone||!j.phone||dg(ME.phone)===dg(j.phone);
    if(!match){openModal(`<div class="mh"><h2>Número diferente</h2><button class="btn ghost" data-close>Fechar</button></div><p>O número do Telegram (${esc(j.phone)}) é diferente do número do seu cadastro (${esc(ME.phone)}). Peça ao seu agente para corrigir o cadastro ou conecte o Telegram do número certo.</p>`);return}
    await save([{op:'update',c:'users',id:ME.id,v:{tg:{chat:j.chat,name:j.name||'',phone:j.phone||'',at:Date.now()},prefs:{novas:true,encerradas:true,extrato:true,...(ME.prefs||{})}}}],'Telegram conectado ✓');}
  catch{if(manual)toast('Sem conexão com o serviço do Telegram')}finally{tgBusy=false}}
function tgWatch(){clearInterval(tgPoll);if(!tgPending())return;tgClaim();tgPoll=setInterval(()=>{if(!tgPending()){clearInterval(tgPoll);return}tgClaim()},3000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME)tgWatch()});
