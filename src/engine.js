/* ================= MOTOR FINANCEIRO (funções puras) =================
   Regras combinadas com o Rafael:
   - Uma conta numa casa pode ser usada por vários clientes. Ela tem moeda própria (US$ ou R$).
   - Apostas pertencem à CONTA. O resultado fica na conta; só no saque/encerramento é dividido entre os clientes.
   - Depósito: cada cliente põe X na moeda da conta, pagando Y em R$.
   - Saque: o agente diz quanto do saque é de cada cliente (o site sugere pelo capital de cada um dentro da conta)
     e quanto entrou em R$. Lucro é a parte do saque acima do que foi depositado e ainda não voltou (o depósito sai primeiro); comissão em R$.
   - Encerramento: o capital que não voltou vira prejuízo; o agente decide quanto é de cada cliente (lançamento "perda").
   - Lucro novo primeiro recupera perdas e custos; o que sobra: 50% cliente, 50% dividido em 3 (2 sócios + agentes).
   - Totais do cliente em R$: dinheiro dentro das casas em dólar é convertido pela cotação do admin. */
const R2=v=>Math.round((+v||0)*100)/100;
const nnum=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const ledT=l=>{let t=Date.parse((l.date||'1970-01-01')+'T'+(l.time||'12:00'));if(!isFinite(t))t=0;
  const c=l.createdAt||0;if(c>=t&&c<t+(l.time?15*60000:864e5))return c;/* horário de quando o formulário abriu: vale o momento em que salvou */return t+30000};
const allocOn=a=>a.status!=='canceled';
const allocDone=a=>allocOn(a)&&a.result&&a.result!=='pending';
const FAC={win:o=>o,hw:o=>(1+o)/2,void:()=>1,hl:()=>0.5,loss:()=>0};
const legFac=(r,o)=>FAC[r]?FAC[r](nnum(o)):null;
/* retorno por 1 apostado: múltipla = produto; sistema k/n = média das combinações de k seleções */
function multiFactor(legs){let f=1;for(const l of legs){const x=legFac(l.result,l.odds);if(x==null)return null;f*=x}return f}
function combos(n,k){const out=[],c=[];(function go(s){if(c.length===k){out.push([...c]);return}for(let i=s;i<n;i++){c.push(i);go(i+1);c.pop()}})(0);return out}
function systemFactor(legs,k){const fs=legs.map(l=>legFac(l.result,l.odds));if(fs.some(x=>x==null))return null;const cs=combos(legs.length,k);if(!cs.length)return null;
  return cs.reduce((s,c)=>s+c.reduce((p,i)=>p*fs[i],1),0)/cs.length}
function allocPL(a){if(!allocDone(a))return 0;const s=nnum(a.stake),o=nnum(a.odds);
  if(a.kind==='system'||a.kind==='multiple')return nnum(a.ret)-s;
  return a.result==='win'?s*(o-1):a.result==='hw'?s*(o-1)/2:a.result==='loss'?-s:a.result==='hl'?-s/2:0}
function splitCommission(base,admins,agents){const parts={};const half=base/2;
  if(!admins.length){agents.forEach(id=>parts[id]=(parts[id]||0)+half/agents.length);return{cli:half,parts}}
  if(agents.length){admins.forEach(id=>parts[id]=(parts[id]||0)+half*2/3/admins.length);agents.forEach(id=>parts[id]=(parts[id]||0)+half/3/agents.length)}
  else admins.forEach(id=>parts[id]=(parts[id]||0)+half/admins.length);
  return{cli:half,parts}}
const accClients=a=>a.clientIds||(a.clientId?[a.clientId]:[]);
const rateOf=(cur,S)=>cur==='USD'?(nnum(S.usdRate)||5):1;
const brlOf=(l,cur,S)=>l.brl!=null&&l.brl!==''?nnum(l.brl):nnum(l.amount)*rateOf(cur,S);
/* fotografia de uma conta, na moeda dela */
function accountFin(ac,D,S){const cur=ac.cur||'BRL';const items=[];const cl={};const C=id=>cl[id]=cl[id]||{cap:0,dep:0,depBRL:0,saq:0,saqBRL:0,lucro:0,lucroBRL:0,ev:[]};
  for(const id of accClients(ac))C(id);
  const groups={};
  for(const l of D.ledger){if(l.void||l.accountId!==ac.id)continue;
    if(l.type==='deposito')items.push({t:ledT(l),k:'dep',l});
    else if(l.type==='saque'){const g=l.group||l.id;(groups[g]=groups[g]||[]).push(l)}
    else if(l.type==='ajuste')items.push({t:ledT(l),k:'aj',v:nnum(l.amount)})}
  for(const g in groups)items.push({t:Math.min(...groups[g].map(ledT)),k:'saq',ls:groups[g]});
  const al=D.allocs.filter(a=>a.accountId===ac.id&&allocOn(a));
  for(const a of al)if(allocDone(a))items.push({t:a.settledAt||a.createdAt||0,k:'pl',v:allocPL(a)});
  if(ac.status==='encerrada')items.push({t:ac.closedAt||Date.now(),k:'fecha'});
  items.sort((x,y)=>x.t-y.t||(x.k==='fecha')-(y.k==='fecha'));
  let B=0,dep=0,saq=0,pl=0,aj=0,real=0,lossCur=0;const capTot=()=>Object.values(cl).reduce((s,c)=>s+c.cap,0);
  for(const it of items){
    if(it.k==='dep'){const v=nnum(it.l.amount),c=C(it.l.clientId);B+=v;dep+=v;c.cap+=v;c.dep+=v;c.depBRL+=brlOf(it.l,cur,S)}
    else if(it.k==='aj'){B+=it.v;aj+=it.v}
    else if(it.k==='pl'){B+=it.v;pl+=it.v}
    else if(it.k==='fecha'){lossCur+=capTot();for(const id in cl)cl[id].cap=0}
    else if(it.k==='saq'){const S0=it.ls.reduce((s,l)=>s+nnum(l.amount),0);if(S0<=0)continue;
      B-=S0;saq+=S0;
      /* o depósito sai primeiro: o saque só vira lucro depois de devolver todo o depósito do cliente na conta */
      for(const l of it.ls){const c=C(l.clientId),s=nnum(l.amount);if(s<=0)continue;const cb=Math.min(s,c.cap);c.cap-=cb;const ri=s-cb;real+=ri;
        const b=brlOf(l,cur,S);c.saq+=s;c.saqBRL+=b;c.lucro+=ri;const rb=b*ri/s;c.lucroBRL+=rb;if(rb>0.004)c.ev.push({t:ledT(l),k:'lucro',v:rb,acc:ac.id,ref:l})}}}
  const pend=al.filter(a=>!allocDone(a)),emJogo=pend.reduce((s,a)=>s+nnum(a.stake),0);
  const ct=capTot(),dt=Object.values(cl).reduce((s,c)=>s+c.dep,0),ids=Object.keys(cl);
  const share=id=>ct>0.004?cl[id].cap/ct:dt>0?cl[id].dep/dt:ids.length?1/ids.length:0;
  return{id:ac.id,house:ac.house,cur,status:ac.status,dep:R2(dep),saq:R2(saq),pl:R2(pl),aj:R2(aj),patr:R2(B),emJogo:R2(emJogo),saldo:R2(B-emJogo),cap:R2(ct),real:R2(real),lossCur:R2(lossCur),
    nPend:pend.length,res:R2(B+saq-dep),cl,share}}
/* sugestão de divisão de um saque (na moeda da conta) pelo capital de cada cliente dentro da conta */
function suggestSplit(af,total){const ids=Object.keys(af.cl);const out={};let acc=0;ids.forEach((id,i)=>{const v=i===ids.length-1?R2(total-acc):R2(total*af.share(id));out[id]=v;acc+=v});return out}
function computeAll(D,S,admins){const AF={};for(const ac of D.accounts)AF[ac.id]=accountFin(ac,D,S);
  const FIN={};for(const u of D.users.filter(u=>u.role==='client'))FIN[u.id]=clientFin(u,D,S,admins,AF);return{AF,FIN}}
function clientFin(user,D,S,admins,AF){const cid=user.id,agents=user.agentIds||[];
  const led=D.ledger.filter(l=>l.clientId===cid&&!l.void);
  /* comissão só existe quando o admin registra (lançamento 'comissao'); o cálculo por saque é apenas sugestão */
  let comTot=0;const com=[];
  let aportes=0,retiradas=0,custos=0,perdasL=0,depBRL=0,saqBRL=0;const evs=[];const A={};
  for(const l of led){const v=nnum(l.amount);
    if(l.type==='aporte')aportes+=v;else if(l.type==='retirada')retiradas+=v;
    else if(l.type==='custo'){custos+=v;evs.push({t:ledT(l),k:'custo',v,ref:l})}
    else if(l.type==='perda'){perdasL+=v;evs.push({t:ledT(l),k:'perda',v,acc:l.accountId,ref:l})}
    else if(l.type==='comissao'){comTot+=v;com.push({t:ledT(l),id:l.id,amount:R2(v),parts:l.parts||{},note:l.note||'',by:l.by,ref:l,cid})}}
  let contas=0,emJogo=0,saldo=0;
  for(const ac of D.accounts){if(!accClients(ac).includes(cid))continue;const af=AF[ac.id];if(!af)continue;const c=af.cl[cid]||{cap:0,dep:0,depBRL:0,saqBRL:0,lucroBRL:0,ev:[]};
    depBRL+=c.depBRL;saqBRL+=c.saqBRL;for(const e of c.ev)evs.push(e);
    const w=af.share(cid),rt=rateOf(af.cur,S),open=af.status!=='encerrada';
    A[ac.id]={id:ac.id,house:ac.house,cur:af.cur,status:af.status,share:w,shared:accClients(ac).length>1,patr:af.patr,saldo:af.saldo,emJogo:af.emJogo,
      myPatrBRL:R2(open?af.patr*w*rt:0),myEmJogoBRL:R2(open?af.emJogo*w*rt:0),myDep:R2(c.dep),myDepBRL:R2(c.depBRL),myCap:R2(c.cap),res:af.res,nPend:af.nPend};
    if(open){contas+=af.patr*w*rt;emJogo+=af.emJogo*w*rt;saldo+=af.saldo*w*rt}}
  evs.sort((x,y)=>x.t-y.t);
  let carry=0,lucroReal=0,perdas=0,recup=0,comSug=0,cliPart=0;const sug=[];
  for(const e of evs){if(e.k==='perda'||e.k==='custo'){carry+=e.v;perdas+=e.v;continue}
    lucroReal+=e.v;const rec=Math.min(e.v,carry);carry-=rec;recup+=rec;const base=e.v-rec;
    if(base>0.004){const s=splitCommission(base,admins,agents);const p=Object.values(s.parts).reduce((a,b)=>a+b,0);comSug+=p;cliPart+=s.cli;
      sug.push({t:e.t,acc:e.acc,lucro:R2(e.v),rec:R2(rec),base:R2(base),cli:R2(s.cli),parts:Object.fromEntries(Object.entries(s.parts).map(([k,v])=>[k,R2(v)])),ref:e.ref,cid})}}
  const caixa=aportes-retiradas-depBRL+saqBRL-custos-comTot,banca=contas+caixa,investido=aportes-retiradas;
  return{cid,acc:A,evs,com,aportes:R2(aportes),retiradas:R2(retiradas),custos:R2(custos),caixa:R2(caixa),contas:R2(contas),banca:R2(banca),investido:R2(investido),
    resultado:R2(banca-investido),emJogo:R2(emJogo),saldoContas:R2(saldo),lucroReal:R2(lucroReal),perdas:R2(perdas),recup:R2(recup),carry:R2(carry),comTot:R2(comTot),cliPart:R2(cliPart),
    sug,comSug:R2(comSug),comDisp:R2(Math.max(0,comSug-comTot))}}
/* unidade padrão de uma conta: a definida na própria conta (contas antigas sem ela: soma das unidades antigas dos clientes) */
function accUnit(ac,D){if(nnum(ac.unit)>0)return R2(nnum(ac.unit));const k=(ac.cur||'BRL')==='USD'?'unitUSD':'unitBRL';return R2(accClients(ac).reduce((s,id)=>s+nnum((D.users.find(u=>u.id===id)||{})[k]),0))}
function defaultStake(kind,unit,n){if(kind==='multiple')return'';if(kind==='system')return R2(unit*2/3*(n||1));return R2(unit)}
