/* Entrada por email e ligação ao servidor do clube. Nenhum dado de atletas fica guardado neste site nem no aparelho. */
(function(){
var URLS=document.querySelector('meta[name="servidor"]').content,K="enc.sessao",tok="",cache=null,wait=null;
try{tok=localStorage.getItem(K)||""}catch(e){}
function keep(t){tok=t;try{t?localStorage.setItem(K,t):localStorage.removeItem(K)}catch(e){}}
async function api(b){var r=await fetch(URLS,{method:"POST",body:JSON.stringify(b),redirect:"follow",credentials:"omit"});if(!r.ok)throw{code:"rede"};return r.json()}
var ER={codigo:"Código errado ou expirado. Confirma ou pede um novo.",muitos:"Demasiadas tentativas. Tenta daqui a uma hora.",email:"Escreve um email válido.",limite:"Hoje já não é possível enviar mais códigos. Tenta amanhã.",rede:"Sem ligação ao servidor. Verifica a internet e tenta de novo."};
function login(){if(wait)return wait;wait=new Promise(function(done){
var d=document.createElement("div"),em="";d.id="login";document.body.appendChild(d);
function show(step,msg){var img=document.querySelector(".emb").src;
d.innerHTML='<form class="card" novalidate><img alt="Nani Football Academy" src="'+img+'"><h1>Encomendas</h1>'+(step===1?'<p>Entra com o teu email. Enviamos-te um código.</p><label for="le">Email</label><input id="le" type="email" autocomplete="email" inputmode="email" required><button>Receber código</button>':'<p>Se <b></b> tiver acesso, o código chega dentro de um minuto. Vê também no spam.</p><label for="lc">Código de 6 algarismos</label><input id="lc" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required><button>Entrar</button><button type="button" class="lnk">Usar outro email ou pedir novo código</button>')+'<p class="er" role="alert"></p></form>';
var f=d.querySelector("form"),i=d.querySelector("input"),b=d.querySelector("button"),er=d.querySelector(".er"),lb=b.textContent;er.textContent=msg||"";
if(step===1)i.value=em;else{d.querySelector("p b").textContent=em;d.querySelector(".lnk").onclick=function(){show(1)}}i.focus();
f.onsubmit=async function(e){e.preventDefault();if(b.disabled)return;er.textContent="";var v=i.value.trim();
if(step===1&&!/^\S+@\S+\.\S+$/.test(v)){er.textContent=ER.email;return}if(step===2&&!/^\d{6}$/.test(v)){er.textContent="O código tem 6 algarismos.";return}
b.disabled=true;b.textContent="Um momento…";
try{var r=await api(step===1?{acao:"pedir",email:v}:{acao:"entrar",email:em,codigo:v});
if(r.erro){er.textContent=ER[r.erro]||"Algo falhou. Tenta de novo."}
else if(step===1){em=v.toLowerCase();show(2);return}
else{keep(r.sessao);d.remove();wait=null;done();return}}catch(x){er.textContent=ER.rede}
b.disabled=false;b.textContent=lb}}
show(1)});return wait}
async function call(b){for(;;){if(!tok)await login();var r=await api(Object.assign({sessao:tok},b));if(r.erro==="sessao"){keep("");cache=null;continue}if(r.erro)throw{code:r.erro};return r}}
function dados(){if(!cache){cache=call({acao:"dados"}).then(function(r){PRICES=r.precos||{};return r.folhas});cache.catch(function(){cache=null})}return cache}
var mcp={invalidate:async function(){cache=null},callTool:async function(s,t,a){
if(t==="get_values"){var n=a.range.split("!")[0].replace(/'/g,"").trim(),f=await dados();if(!f[n])throw{code:"separador"};return{payload:{values:f[n]}}}
if(t==="append_values"){await call({acao:"aviso",linha:a.values[0]});return{payload:{}}}throw{code:"desconhecido"}}};
var downloads={save:async function(o){var f=new File([o.data],o.filename,{type:"application/pdf"}),ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if(ios&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==="AbortError")return}}
var u=URL.createObjectURL(f),a=document.createElement("a");a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}};
window.claude={use:async function(n){return n==="mcp"?mcp:n==="downloads"?downloads:null}};
window.sairApp=function(){keep("");location.reload()};
})();
