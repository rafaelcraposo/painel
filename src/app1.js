/* ================= CONFIGURAÇÃO ================= */
const FB={apiKey:'AIzaSyBFZV9GJD-gkg7b7DvUWb4upRzl1QmRiTg',authDomain:'mesa-apostas.firebaseapp.com',projectId:'mesa-apostas',storageBucket:'mesa-apostas.firebasestorage.app',messagingSenderId:'307614993264',appId:'1:307614993264:web:0638f994b3208e20b95db5'};
const QS=new URLSearchParams(location.search);
const DEMO=QS.has('demo');
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
/* atualização automática: o GitHub guarda a página em cache por alguns minutos; ao detectar versão nova, recarrega sozinho */
const BUILD='__BUILD__';
async function checkUpdate(){if(DEMO||location.protocol==='file:')return;try{const t=await(await fetch(location.pathname+'?chk='+Date.now(),{cache:'no-store'})).text();const m=t.match(/const BUILD='(\d+)'/);
  if(m&&m[1]!==BUILD&&!document.querySelector('#modal.open')&&!F&&!(typeof tgPending==='function'&&tgPending())){const u=new URL(location.href);u.searchParams.set('v',m[1]);location.replace(u.toString())}}catch{}}
if(new URLSearchParams(location.search).get('v')&&!DEMO){const u=new URL(location.href);u.searchParams.delete('v');history.replaceState(null,'',u.toString())}
setTimeout(checkUpdate,1500);setInterval(checkUpdate,5*60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});

/* ================= UTILITÁRIOS ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RES={pending:'Pendente',win:'Green',hw:'½ Green',void:'Devolvida',hl:'½ Red',loss:'Red',done:'Encerrado',canceled:'Cancelada'};
const ROLE={admin:'Administrador',agent:'Agente',client:'Cliente'};
const LT={perda:'Prejuízo de conta encerrada',aporte:'Aporte do cliente',retirada:'Devolução ao cliente',deposito:'Depósito na casa',saque:'Saque da casa',custo:'Custo',ajuste:'Ajuste de saldo',comissao:'Divisão de lucro'};
const COSTK=['Celular','Chip','Recarga','Outro'];
const today=()=>new Date().toLocaleDateString('sv-SE');
const nowHM=()=>new Date().toTimeString().slice(0,5);
const addDays=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('sv-SE')};
const num=nnum;
const nid=p=>(p||'x')+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sg=v=>v>0.004?'+':v<-0.004?'−':'';
const rs=v=>'R$ '+Math.abs(num(v)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const brl=v=>sg(v)+rs(v);
const pc=(v,d=1)=>{if(!isFinite(v))return'—';const t=Math.abs(v*100).toFixed(d);return(+t?(v>0?'+':'−'):'')+t.replace('.',',')+'%'};
const cls=v=>v>0.004?'pos':v<-0.004?'neg':'';
const fu=(v,d=2)=>sg(v)+Math.abs(v).toFixed(d).replace('.',',')+'u';
const dBR=d=>d?d.slice(8,10)+'/'+d.slice(5,7):'';
const dtBR=ms=>ms?new Date(ms).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
const msDay=ms=>ms?new Date(ms).toLocaleDateString('sv-SE'):'';
const odd=v=>num(v)?num(v).toFixed(2):'—';
const MESES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const mName=ym=>MESES[+ym.slice(5,7)-1]+' '+ym.slice(0,4);
let tt,undoFn=null;
function toast(m,u){$('#tmsg').textContent=m;undoFn=u||null;$('#tundo').hidden=!u;$('#toast').classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{$('#toast').classList.remove('show');undoFn=null},u?7000:2800)}
$('#tundo').onclick=()=>{const f=undoFn;undoFn=null;$('#toast').classList.remove('show');if(f)f()};
function openModal(html){$('#mbody').innerHTML=html;$('#modal').classList.add('open');const f=$('#mbody').querySelector('input:not([type=checkbox]),select,textarea');if(f&&innerWidth>700)f.focus()}
/* pergunta dentro do site (substitui as caixas do navegador, ruins no celular) */
/* confirmação por cima do que estiver aberto (não fecha o formulário de baixo) */
function ask({title,msg='',input=false,placeholder='',ok='Confirmar',danger=false,need=''}){return new Promise(res=>{
  let ov=$('#askov');if(!ov){ov=document.createElement('div');ov.id='askov';ov.className='modal ask';ov.innerHTML='<div class="card" id="askb"></div>';document.body.appendChild(ov)}
  const box=$('#askb');let done=false;const fin=v=>{if(done)return;done=true;ov.classList.remove('open');box.innerHTML='';removeEventListener('keydown',esc_);res(v)};
  const esc_=e=>{if(e.key==='Escape'){e.stopImmediatePropagation();fin(null)}};addEventListener('keydown',esc_,true);
  box.innerHTML=`<div class="mh"><h2>${esc(title)}</h2></div>${msg?`<p>${msg}</p>`:''}<form id="askf">${input||need?`<input id="aski" placeholder="${esc(placeholder)}" autocomplete="off" ${need?'autocapitalize="characters"':''}>`:''}<div class="row" style="margin-top:12px"><button class="btn ${danger?'dng':'pri'}">${esc(ok)}</button><button type="button" class="btn ghost" id="askno">Voltar</button></div><p class="hint" id="askh"></p></form>`;
  ov.classList.add('open');$('#aski')?.focus();
  ov.onclick=e=>{if(e.target===ov)fin(null)};$('#askno').onclick=()=>fin(null);
  $('#askf').onsubmit=e=>{e.preventDefault();const v=$('#aski')?.value.trim()??'';if(need&&v.toUpperCase()!==need){$('#askh').textContent=`Digite ${need} para confirmar.`;return}if(input&&!v){$('#askh').textContent='Escreva o motivo.';return}fin(input?v:true)}})}
function closeModal(){$('#modal').classList.remove('open');$('#mbody').innerHTML=''}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const val=(root,k)=>{const e=root.querySelector(`[name="${k}"]`);return e?(e.type==='checkbox'?e.checked:e.value.trim()):''};
const opt=(list,v)=>list.map(x=>Array.isArray(x)?`<option value="${esc(x[0])}"${x[0]===v?' selected':''}>${esc(x[1])}</option>`:`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
const fld=(lab,inner,wide)=>`<label class="f${wide?' wide':''}"><span class="fl">${lab}</span>${inner}</label>`;
const inp=(name,v,type='text',extra='')=>`<input name="${name}" type="${type}" value="${esc(v??'')}" ${type==='num'?'inputmode="decimal"':''} ${extra}>`.replace('type="num"','type="text"');

/* ================= ESTADO ================= */
let D={users:[],bets:[],allocs:[],accounts:[],accpriv:[],ledger:[],phones:[],chips:[],payouts:[]};
let S={houses:[],book:'1win',sport:'CS2',usdRate:5,unitBRL:50,unitUSD:10,custom:{sports:[],markets:{},subs:{}},worker:'https://mesa-tg.rafaelcoutinhoraposo.workers.dev',bot:'SilvioBorbaBot'};
let ME=null,bets=[],FIN={},drafts=[];
const isA=()=>ME?.role==='admin',isG=()=>ME?.role==='agent',isC=()=>ME?.role==='client',isStaff=()=>isA()||isG();
const U=id=>D.users.find(u=>u.id===id);
const uname=id=>U(id)?.name||'—';
const admins=()=>D.users.filter(u=>u.role==='admin'&&u.active!==false).map(u=>u.id);
const clients=()=>D.users.filter(u=>u.role==='client'&&(isA()||isC()||(u.agentIds||[]).includes(ME.id))).sort((a,b)=>a.name.localeCompare(b.name));
const agentsAll=()=>D.users.filter(u=>u.role==='agent');
const ACC=id=>D.accounts.find(a=>a.id===id);
const PRIV=id=>D.accpriv.find(a=>a.id===id)||{};
let AF={};
function recompute(){bets=D.bets;for(const a of D.accounts){if(!a.cur)a.cur=curOf(a.house);if(!a.clientIds)a.clientIds=accClients(a)}const r=computeAll(D,S,admins());AF=r.AF;FIN=r.FIN}

/* trava contra clique duplo: enquanto um salvamento está em andamento, nenhum botão de salvar responde */
let INFLIGHT=0,lastBtn=null,lastTxt='',lastAt=0;
document.addEventListener('click',e=>{const t=e.target.closest('button,.btn');if(!t)return;if(INFLIGHT&&(t.type==='submit'||t.classList.contains('pri'))){e.preventDefault();e.stopImmediatePropagation();return}if(t.type==='submit'||t.classList.contains('pri')){lastBtn=t;lastAt=Date.now()}},true);
document.addEventListener('submit',e=>{if(INFLIGHT){e.preventDefault();e.stopImmediatePropagation()}},true);
function busyOn(){if(!INFLIGHT++){document.body.classList.add('saving');if(lastBtn&&lastBtn.isConnected&&lastBtn.tagName==='BUTTON'&&Date.now()-lastAt<3000){lastTxt=lastBtn.textContent;lastBtn.textContent='Salvando…'}else lastBtn=null}}
function busyOff(){if(!--INFLIGHT){document.body.classList.remove('saving');if(lastBtn&&lastBtn.isConnected)lastBtn.textContent=lastTxt;lastBtn=null}}
/* ================= BANCO (Firebase ou demonstração) ================= */
let FS=null,AU=null,fb={},secAuth=null;
const db={
  async batch(ops){busyOn();try{if(DEMO){for(const o of ops)demoApply(o);afterData();return}
    const b=fb.writeBatch(FS);for(const o of ops){const r=fb.doc(FS,o.c,o.id);if(o.op==='del')b.delete(r);else if(o.op==='update')b.update(r,o.v);else b.set(r,o.v,o.merge?{merge:true}:undefined)}
    await b.commit()}finally{busyOff()}},
  set(c,id,v,merge){return this.batch([{op:'set',c,id,v,merge}])},
  update(c,id,v){return this.batch([{op:'update',c,id,v}])},
  del(c,id){return this.batch([{op:'del',c,id}])}};
function demoApply(o){if(o.c==='meta'){if(o.id==='settings')S={...S,...o.v};return}
  const arr=D[o.c];const i=arr.findIndex(x=>x.id===o.id);
  const v=o.v&&Object.fromEntries(Object.entries(o.v).map(([k,x])=>[k,x&&x.__ts?Date.now():x]));
  if(o.op==='del'){if(i>=0)arr.splice(i,1)}else if(o.op==='update'){if(i>=0)arr[i]={...arr[i],...v}}else{if(i>=0&&o.merge)arr[i]={...arr[i],...v};else if(i>=0)arr[i]={id:o.id,...v};else arr.push({id:o.id,...v})}}
const TS=()=>DEMO?{__ts:1}:fb.serverTimestamp();
async function save(ops,okMsg,undo){try{await db.batch(ops);if(okMsg)toast(okMsg,undo);return true}catch(e){console.error(e);toast('Não salvou: '+(e.code||e.message||'erro'));return false}}

/* ================= TELEGRAM ================= */
async function idToken(){return DEMO?'demo':await AU.currentUser.getIdToken()}
async function notify(items){items=items.filter(x=>x&&x.chat&&x.text);if(!items.length)return;
  if(DEMO){console.log('[telegram]',items);return}
  if(!S.worker)return;
  try{const r=await fetch(S.worker.replace(/\/$/,'')+'/notify',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+await idToken()},body:JSON.stringify({items})});
    if(!r.ok)console.warn('notify',r.status,await r.text())}catch(e){console.warn('notify',e)}}
const wants=(u,k)=>u&&u.tg&&u.tg.chat&&u.active!==false&&(u.prefs?.[k]!==false);

/* ================= AUTENTICAÇÃO ================= */
const mailOf=u=>String(u).trim().toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@'+(FB.authDomain||'mesa.local');
async function boot(){
  if(DEMO){startDemo();return}
  if(!FB.apiKey){$('#gate').innerHTML=`<div class="card login"><h2>Configuração pendente</h2><p class="sub">O site ainda não foi ligado ao banco de dados. Abra com <a href="?demo=admin">?demo=admin</a> para ver a demonstração.</p></div>`;return}
  const [app,auth,fsm]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
  fb={...app,...auth,...fsm};
  const A=app.initializeApp(FB);
  FS=fsm.initializeFirestore(A,{localCache:fsm.persistentLocalCache({tabManager:fsm.persistentMultipleTabManager()})});
  AU=auth.getAuth(A);
  secAuth=auth.getAuth(app.initializeApp(FB,'sec'));
  let meUnsub=null;
  auth.onAuthStateChanged(AU,async user=>{stopListen();if(meUnsub){meUnsub();meUnsub=null}
    if(!user){ME=null;D={users:[],bets:[],allocs:[],accounts:[],accpriv:[],ledger:[],phones:[],chips:[],payouts:[]};FIN={};F=null;closeModal();$('#main').innerHTML='';$('#bnav').hidden=true;$('#bnav').innerHTML='';$('#who').innerHTML='';showLogin();return}
    $('#gate').innerHTML='<div class="empty">Carregando…</div>';
    meUnsub=fb.onSnapshot(fb.doc(FS,'users',user.uid),{includeMetadataChanges:true},s=>{if(s.metadata.hasPendingWrites||AU.currentUser?.uid!==user.uid)return;const was=ME?.role;
      if(!s.exists()){$('#gate').innerHTML=`<div class="card login"><h2>Usuário sem cadastro</h2><p class="sub">Peça ao administrador para cadastrar você.</p><button class="btn" id="out">Sair</button></div>`;$('#out').onclick=()=>fb.signOut(AU);return}
      ME={id:s.id,...s.data()};
      if(ME.active===false){stopListen();$('#gate').innerHTML=`<div class="card login"><h2>Acesso desativado</h2><p class="sub">Fale com o seu agente.</p><button class="btn" id="out">Sair</button></div>`;$('#out').onclick=()=>fb.signOut(AU);$('#main').hidden=$('#nav').hidden=$('#bnav').hidden=true;return}
      if(was!==ME.role)listen();else afterData()},e=>console.warn(e))})}
async function showLogin(){$('#nav').hidden=$('#main').hidden=true;$('#who').innerHTML='';
  let first=false;try{const b=await fb.getDoc(fb.doc(FS,'meta','boot'));first=!b.exists()}catch{}
  $('#gate').innerHTML=`<div class="loginmark"><span class="rf big">R<em>·</em>F</span></div><form class="card login" id="lf"><h1>${first?'Primeiro acesso':'Entrar'}</h1><p class="sub">${first?'Crie o login do administrador principal.':'Acesso restrito a investidores, agentes e administradores.'}</p>
   <div class="grid" style="grid-template-columns:1fr">${first?fld('Seu nome',inp('name','')):''}${fld('Usuário',inp('user','','text','autocomplete="username" autocapitalize="none"'))}${fld('Senha',inp('pass','','password','autocomplete="current-password"'))}</div>
   <div class="row" style="margin-top:12px"><button class="btn pri">${first?'Criar administrador':'Entrar'}</button></div><p class="hint" id="lerr"></p></form>`;
  $('#lf').onsubmit=async e=>{e.preventDefault();const f=$('#lf'),u=val(f,'user'),p=val(f,'pass');$('#lerr').textContent='';
    try{if(first){if(p.length<6)throw{message:'A senha precisa de pelo menos 6 caracteres'};const c=await fb.createUserWithEmailAndPassword(AU,mailOf(u),p);
        const b=fb.writeBatch(FS);b.set(fb.doc(FS,'meta','boot'),{uid:c.user.uid,at:fb.serverTimestamp()});b.set(fb.doc(FS,'users',c.user.uid),{name:val(f,'name')||u,username:u.toLowerCase(),role:'admin',active:true,phone:'',agentIds:[],createdAt:Date.now()});await b.commit()}
      else await fb.signInWithEmailAndPassword(AU,mailOf(u),p)}
    catch(er){$('#lerr').textContent=/invalid|wrong|not-found|credential/.test(er.code||'')?'Usuário ou senha incorretos.':(er.message||er.code)}}}
let unsubs=[];
function stopListen(){unsubs.forEach(f=>f());unsubs=[]}
let listenGen=0,relistenN=0,tgWatched=false;
function listen(){stopListen();listenGen++;const parts={};const q=fb.query,c=n=>fb.collection(FS,n),w=fb.where;
  const L=(col,key,qq)=>unsubs.push(fb.onSnapshot(qq,s=>{parts[col]=parts[col]||{};parts[col][key]=s.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));
    const m=new Map();for(const k in parts[col])for(const x of parts[col][k])m.set(x.id,x);D[col]=[...m.values()];
    for(const x of D[col])if(x.at&&x.at.toMillis)x.at=x.at.toMillis();afterData()},e=>{console.warn(col,key,e);/* tenta de novo: logo após criar o acesso o banco pode recusar por alguns segundos */const gen=listenGen;if(relistenN<6)setTimeout(()=>{if(gen===listenGen&&ME){relistenN++;listen()}},4000)}));
  unsubs.push(fb.onSnapshot(fb.doc(FS,'meta','settings'),s=>{if(s.exists())S={...S,...s.data()};afterData()},()=>{}));
  if(isA()){for(const n of ['users','bets','allocs','accounts','accpriv','ledger','phones','payouts'])L(n,'all',c(n))}
  else if(isG()){L('users','staff',q(c('users'),w('role','in',['admin','agent'])));L('users','mine',q(c('users'),w('agentIds','array-contains',ME.id)));L('bets','all',c('bets'));
    for(const n of ['allocs','accounts','accpriv','ledger'])L(n,'mine',q(c(n),w('agentIds','array-contains',ME.id)));L('phones','mine',q(c('phones'),w('agentId','==',ME.id)));L('payouts','mine',q(c('payouts'),w('to','==',ME.id)))}
  else{L('users','staff',q(c('users'),w('role','in',['admin','agent'])));L('bets','all',c('bets'));
    for(const n of ['allocs','accounts'])L(n,'mine',q(c(n),w('clientIds','array-contains',ME.id)));
    L('ledger','mine',q(c('ledger'),w('clientId','==',ME.id)));L('ledger','acc',q(c('ledger'),w('clientIds','array-contains',ME.id)))}
  afterData()}
/* só o login "rafael" pode zerar dados e dispara o backup semanal */
const isRafael=()=>isA()&&(ME?.username||'').toLowerCase()==='rafael';
let bkTried=false;
function backupJSON(){return JSON.stringify({at:new Date().toISOString(),S,...D})}
async function autoBackup(){try{if(!isRafael()||Date.now()-(num(S.lastBackup)||0)<7*864e5)return;const js=backupJSON();const ops=[{op:'set',c:'meta',id:'settings',v:{lastBackup:Date.now()},merge:true}];
  if(js.length<900000)ops.push({op:'set',c:'backups',id:nid('b'),v:{at:Date.now(),by:ME.id,data:js}});
  if(await save(ops)){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([js],{type:'application/json'}));a.download=`mesa-backup-${today()}.json`;a.click();toast('Backup semanal feito e baixado')}}catch(e){console.warn('backup',e)}}
function afterData(){if(!ME||(!DEMO&&!AU?.currentUser))return;if(DEMO)ME=D.users.find(u=>u.id===ME.id)||ME;else{const i=D.users.findIndex(u=>u.id===ME.id);if(i>=0)D.users[i]=ME;else D.users.push(ME)}recompute();$('#gate').innerHTML='';$('#nav').hidden=$('#main').hidden=false;
  $('#who').innerHTML=`<div class="nm"><b>${esc(ME.name)}</b><span>${ROLE[ME.role]}</span></div><button class="out" id="logout">Sair</button>`;if(!tgWatched){tgWatched=true;setTimeout(tgWatch,500)}if(!bkTried&&isRafael()&&!DEMO){bkTried=true;setTimeout(autoBackup,8000)}$('#logout').onclick=()=>DEMO?toast('Na demonstração não tem login: use "Ver como" no topo para trocar de pessoa'):fb.signOut(AU);render()}

/* ================= NAVEGAÇÃO ================= */
const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={apostas:sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),hist:sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>'),
 clientes:sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14c2.2.6 3.5 2.6 3.5 6"/>'),contas:sv('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M16 15h2"/>'),
 comissoes:sv('<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>'),equipe:sv('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>'),
 ajustes:sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 aparelhos:sv('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/>'),notif:sv('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
 inicio:sv('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>'),extrato:sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),mais:sv('<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>')};
document.addEventListener('click',e=>{const m=$('#msheet');if(m&&m.classList.contains('open')&&!e.target.closest('#msheet,#bmore'))m.classList.remove('open')});
const VIEWS={admin:[['apostas','Apostas'],['hist','Resultados'],['clientes','Clientes'],['contas','Contas'],['aparelhos','Celulares'],['comissoes','Comissões'],['equipe','Equipe'],['ajustes','Ajustes']],
  agent:[['apostas','Apostas'],['hist','Resultados'],['clientes','Clientes'],['contas','Contas'],['aparelhos','Celulares'],['comissoes','Comissões'],['notif','Notificações']],
  client:[['hist','Resultados'],['apostas','Apostas'],['extrato','Extrato'],['notif','Notificações']]};
const route=()=>{const h=location.hash.slice(1).split('/');const v=VIEWS[ME.role];return{v:v.some(x=>x[0]===h[0])||h[0]==='cliente'?h[0]:v[0][0],arg:h[1]}};
addEventListener('hashchange',()=>{if(ME){closeModal();$('#msheet')?.classList.remove('open');render();scrollTo(0,0)}});
let renderT=null;
function render(){if(!ME)return;const r=route();const pend=visBets().filter(b=>b.result==='pending'&&b.status!=='canceled').length;
  $('#nav').innerHTML=VIEWS[ME.role].map(([k,n])=>`<a href="#${k}" class="${r.v===k||(r.v==='cliente'&&k==='clientes')?'act':''}">${n}${k==='apostas'&&pend?` <b>${pend}</b>`:''}</a>`).join('');
  const V=VIEWS[ME.role],act=k=>r.v===k||(r.v==='cliente'&&k==='clientes'),main=V.length>5?V.slice(0,4):V,rest=V.length>5?V.slice(4):[];
  const it=([k,n])=>`<a href="#${k}" class="${act(k)?'act':''}">${ICO[k]||''}<span>${n}</span>${k==='apostas'&&pend?`<i>${pend}</i>`:''}</a>`;
  $('#bnav').hidden=false;$('#bnav').innerHTML=main.map(it).join('')+(rest.length?`<button id="bmore" class="${rest.some(([k])=>act(k))?'act':''}">${ICO.mais}<span>Mais</span></button>`:'');
  $('#msheet').innerHTML=rest.map(([k,n])=>`<a href="#${k}" class="${act(k)?'act':''}">${ICO[k]||''}${n}</a>`).join('');$('#msheet').classList.remove('open');
  const bm=$('#bmore');if(bm)bm.onclick=e=>{e.stopPropagation();$('#msheet').classList.toggle('open')};
  const keep=document.activeElement&&$('#main').contains(document.activeElement)&&document.activeElement.matches('input,textarea,select');
  if(keep&&r.v==='apostas'&&drafts.length){rPend();return}
  ({apostas:vApostas,hist:vResultados,clientes:vClientes,cliente:vCliente,contas:vContas,aparelhos:vAparelhos,comissoes:vComissoes,equipe:vEquipe,ajustes:vAjustes,inicio:vInicio,extrato:vExtrato,notif:vNotif}[r.v]||vApostas)(r.arg)}

/* modo claro / escuro (fica salvo neste aparelho) */
const SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function thmIcon(){const b=$('#thm');if(b)b.innerHTML=document.documentElement.dataset.theme==='dark'?SUN:MOON}
$('#thm')?.addEventListener('click',()=>{const d=document.documentElement.dataset.theme==='dark';if(d)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='dark';try{localStorage.setItem('mesa-tema',d?'light':'dark')}catch(e){}thmIcon()});
thmIcon();
