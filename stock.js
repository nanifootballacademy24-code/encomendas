/* stock de equipamentos */
var ART=[["Equipamento treino","equipamento treino"],["Fato treino","fato treino"],["Eq. Treino GR","eq. treino gr"],["Kit Saída","kit saida"],["Polo + Calção (Saída)","polo + calcao (saida)"],["Polo Saída","polo saida"],["Calção Saída","calcao saida"],["Mochila","mochila"],["Meias Treino","meias treino"],["Meias de Treino Cortada","meias de treino cortada"],["Meias de Jogo Cortadas","meias de jogo cortadas"],["Casaco Fato treino","casaco fato treino"],["Calças Fato treino","calcas fato treino"],["Calças Fato treino","calca fato treino"],["Polo + Calção (Saída)","polo + calcao"],["Impermeável","impermeavel"],["Camisola Treino","camisola treino"],["Camisola Treino","tshirt treino"],["Camisola Treino GR","camisola treino gr"],["Camisola Treino GR","tshirt treino gr"],["Meias Jogo","meias jogo"],["Meias Jogo GR","meias jogo gr"],["Meias Pinhal General","meias pinhal general"]];
var STATES=["sem estado","encomenda feita","recebida","recebida (incompleta)","entrega parcial","entregue","oferta"];
function nz(s){return String(s==null?"":s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\s+/g," ").trim()}
function artOf(tp){var k=nz(tp);for(var i=0;i<ART.length;i++)if(ART[i][1]===k)return ART[i][0];return null}
function isSockT(tp){return /^meias/.test(nz(tp))}
function szRange(s){var m=/(\d{2})\s*[-–\/]\s*(\d{2})/.exec(String(s||""));return m?m[1]+"-"+m[2]:""}
function szOf(tp,tm,obs){var t=String(tm==null?"":tm).replace(/\s+/g," ").trim();
if(isSockT(tp)){var r=szRange(t)||(!t?szRange(obs):"");if(r)return r}
t=t.replace(/^(xxl|xl|xs|s|m|l)( adulto)?$/i,function(x,k){return k.toUpperCase()+" adulto"});
return t||"sem tamanho"}
function isClosed(st){var s=nz(st);return s==="entregue"||s==="oferta"}
function parseEnt(p){var v=(p&&p.values)||(Array.isArray(p)?p:[]),out=[];
v.forEach(function(r){var tp=String(r[1]==null?"":r[1]).trim();if(!tp)return;var q=parseFloat(String(r[3]==null?"":r[3]).replace(",","."));out.push({tp:tp,tm:String(r[2]==null?"":r[2]).trim(),q:q,notes:String(r[4]==null?"":r[4]).trim()})});return out}
function parseMin(p){var v=(p&&p.values)||(Array.isArray(p)?p:[]),out=[];
v.forEach(function(r){var tp=String(r[0]==null?"":r[0]).trim();if(!tp)return;var q=parseFloat(String(r[2]==null?"":r[2]).replace(",","."));out.push({tp:tp,tm:String(r[1]==null?"":r[1]).trim(),q:q})});return out}
function stockCalc(rows,ent,mins){
var m={},cls=[],ped=[],del=[];
function g(name,sz,stock){var k=nz(name)+"|"+nz(sz);return m[k]||(m[k]={a:name,z:sz,stock:stock,ent:0,sai:0,res:0,por:0,min:0})}
ent.forEach(function(e){var a=artOf(e.tp);
if(!a){cls.push({k:"Entrada com artigo desconhecido",t:e.tp+" · "+(e.tm||"sem tamanho")+" · "+(isNaN(e.q)?"?":e.q)+" un."});return}
if(isNaN(e.q)||e.q<0){cls.push({k:"Entrada com quantidade inválida",t:a+" · "+(e.tm||"sem tamanho")});return}
var gx=g(a,szOf(e.tp,e.tm,""),true);gx.ent+=e.q;gx.reg=1});
mins.forEach(function(e){var a=artOf(e.tp);
if(!a){cls.push({k:"Mínimo com artigo desconhecido",t:e.tp+" · "+(e.tm||"sem tamanho")});return}
if(isNaN(e.q)||e.q<0){cls.push({k:"Mínimo inválido",t:a+" · "+(e.tm||"sem tamanho")});return}
var gm=g(a,szOf(e.tp,e.tm,""),true);gm.min=e.q;gm.reg=1});
rows.forEach(function(r){var a=artOf(r.tp),stock=!!a,name=a||String(r.tp).trim()||"Sem tipo",sz=szOf(r.tp,r.tm,r.obs),st=nz(r.st),res=nz(r.or)==="reserva",x=g(name,sz,stock);
if(STATES.indexOf(st)<0)cls.push({k:"Estado desconhecido",t:r.n+" · "+name+" · estado \""+r.st+"\""});
if(res){if(!stock){cls.push({k:"Origem Reserva num artigo sem stock",t:r.n+" · "+name});}
else if(isClosed(r.st))x.sai+=r.q;else x.res+=r.q}
else if(st==="sem estado"){x.por+=r.q;ped.push({r:r,a:name,z:sz})}
if(!isClosed(r.st)&&(res||st==="recebida"||st==="recebida (incompleta)"||st==="entrega parcial"))del.push({r:r,a:name,z:sz,fromStock:res})});
var items=Object.keys(m).map(function(k){var x=m[k];x.emStock=x.ent-x.sai;x.disp=x.emStock-x.res;
x.enc=x.stock?Math.max(0,x.por+x.min-x.disp):x.por;x.covered=x.stock&&x.por>0&&x.enc===0;x.rupt=!!(x.stock&&x.reg&&x.disp<=0);x.low=x.stock&&((x.min>0&&x.disp<x.min)||x.rupt);
if(x.stock&&(x.emStock<0||x.disp<0))cls.push({k:"Stock negativo",t:x.a+" · "+x.z+" · em stock "+x.emStock+", disponível "+x.disp+". Falta registar uma entrada?"});return x});
items.sort(function(a,b){return a.a<b.a?-1:a.a>b.a?1:String(a.z).localeCompare(String(b.z),"pt",{numeric:true})});
return{items:items,cls:cls,ped:ped,del:del}}
function pj(p){if(typeof p==="string"){try{p=JSON.parse(p)}catch(e){return null}}return p}
async function loadStock(mcp){S.stockErr=[];
async function rd(range){try{var r=await mcp.callTool(SRV,"get_values",{spreadsheetId:SID,range:range});return pj(r&&r.payload!==undefined?r.payload:r)}catch(e){S.stockErr.push(range.split("!")[0].replace(/'/g,""));return null}}
var a=await rd("'Stock reserva'!A2:E1000"),b=await rd("'Stock mínimos'!A2:C500");
S.ent=parseEnt(a);S.mins=parseMin(b)}
function stockCard(){if(!S.rows)return"";
var R=stockCalc(S.rows,S.ent||[],S.mins||[]),v=S.sv||"enc",h='<div class="card" style="margin-top:14px"><h2>Stock de equipamentos</h2>';
var tabs=[["enc","A encomendar"],["res","Reserva"],["ent","Por entregar"],["cls","Por classificar"+(R.cls.length?" ("+R.cls.length+")":"")]];
if(S.stockErr&&S.stockErr.length)h+='<p class="sub" style="color:var(--b)">Não consegui ler: '+S.stockErr.map(esc).join(", ")+'. Confirma que o separador existe na folha.</p>';
h+='<div class="fl">'+tabs.map(function(t){return'<button type="button" class="sv" data-v="'+t[0]+'"'+(t[0]===v?' style="background-color:var(--ac);color:var(--bg)"':'')+'>'+esc(t[1])+'</button>'}).join("")+'</div>';
function num(x){return n0.format(x)}
function tbl(head,rows,empty){return rows.length?'<div class="sc"><table><thead><tr>'+head.map(function(c){return'<th'+(c[1]?' class="n"':'')+'>'+esc(c[0])+'</th>'}).join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table></div>':'<p class="sub">'+empty+'</p>'}
if(v==="enc"){
var it=R.items.filter(function(x){return x.por>0||x.enc>0}),tot=it.reduce(function(s,x){return s+x.enc},0),cov=it.filter(function(x){return x.covered}).reduce(function(s,x){return s+x.por},0),low=R.items.filter(function(x){return x.low}).length;
h+='<div class="kpis" style="margin-bottom:6px"><div><div class="k">Pedidos a encomendar ao fornecedor</div><div class="v">'+num(tot)+' <small>peças</small></div></div><div><div class="k">Cobertos pela reserva</div><div class="v">'+num(cov)+' <small>peças</small></div></div><div><div class="k">Artigos abaixo do mínimo ou em ruptura</div><div class="v">'+num(low)+'</div></div></div>';
h+='<p style="margin:4px 0 10px"><button type="button" id="pdfs">Exportar PDF a encomendar</button></p>';
h+=tbl([["Artigo"],["Tamanho"],["Por encomendar",1],["Disponível",1],["Mínimo",1],["A encomendar",1]],it.map(function(x){var t=x.enc>0?'<span class="tag" style="color:var(--ko)">'+num(x.enc)+'</span>':x.covered?'<span class="tag" style="color:var(--a)">coberto pela reserva</span>':'';
return'<tr><td>'+esc(x.a)+'</td><td>'+esc(x.z)+'</td><td class="n">'+num(x.por)+'</td><td class="n">'+(x.stock?num(x.disp):'-')+'</td><td class="n">'+(x.stock?num(x.min):'-')+'</td><td class="n">'+t+'</td></tr>'}),"Sem pedidos por encomendar.");
var cv={};R.items.forEach(function(x){cv[x.a+"|"+x.z]=x.covered});
var pd2=R.ped.slice().sort(function(a,b){return a.r.d-b.r.d}).slice(0,150);
h+='<h2 style="margin-top:16px">Pedidos por encomendar</h2><p class="sub">Pedidos sem estado e sem origem Reserva. Se a peça sai da reserva, escreve Reserva na coluna Origem da folha.</p>';
h+=tbl([["Atleta"],["Escalão"],["Artigo"],["Tamanho"],["Qtd",1],["Dias",1],["Reserva"]],pd2.map(function(p){return'<tr><td>'+esc(p.r.n)+'</td><td>'+esc(p.r.es)+'</td><td>'+esc(p.a)+'</td><td>'+esc(p.z)+'</td><td class="n">'+num(p.r.q)+'</td><td class="n">'+days(p.r.d,today)+'</td><td>'+(cv[p.a+"|"+p.z]?'<span class="tag" style="color:var(--a)">pode sair da reserva</span>':'')+'</td></tr>'}),"Sem pedidos por encomendar.")}
if(v==="res"){
var it2=R.items.filter(function(x){return x.stock&&(x.ent||x.sai||x.res||x.min||x.reg)});
h+='<p class="sub">Entradas do separador Stock reserva, menos as entregas com origem Reserva. Vermelho: abaixo do mínimo, em ruptura (zero) ou negativo.</p>';
h+=tbl([["Artigo"],["Tamanho"],["Entradas",1],["Saídas",1],["Em stock",1],["Reservada",1],["Disponível",1],["Mínimo",1]],it2.map(function(x){var bad=x.low||x.disp<0;
return'<tr><td>'+esc(x.a)+'</td><td>'+esc(x.z)+'</td><td class="n">'+num(x.ent)+'</td><td class="n">'+num(x.sai)+'</td><td class="n">'+num(x.emStock)+'</td><td class="n">'+num(x.res)+'</td><td class="n">'+(bad?'<span class="tag" style="color:var(--ko)">'+num(x.disp)+'</span>':num(x.disp))+'</td><td class="n">'+(x.min?num(x.min):'-')+'</td></tr>'}),"Ainda não há entradas de stock. Regista a primeira contagem no separador Stock reserva da folha.")}
if(v==="ent"){
var dl=R.del.slice().sort(function(a,b){return a.r.d-b.r.d}).slice(0,300);
h+='<p class="sub">'+num(R.del.length)+' pedidos já recebidos, ou saídos da reserva, que faltam entregar ao atleta.</p>';
h+=tbl([["Atleta"],["Escalão"],["Artigo"],["Tamanho"],["Qtd",1],["Estado"],["Dias",1]],dl.map(function(p){return'<tr><td>'+esc(p.r.n)+'</td><td>'+esc(p.r.es)+'</td><td>'+esc(p.a)+'</td><td>'+esc(p.z)+'</td><td class="n">'+num(p.r.q)+'</td><td>'+(p.fromStock?'<span class="tag" style="color:var(--c)">da reserva</span>':'<span class="tag" style="color:var(--b)">'+esc(p.r.st)+'</span>')+'</td><td class="n">'+days(p.r.d,today)+'</td></tr>'}),"Tudo entregue.")}
if(v==="cls"){
h+='<p class="sub">O que a app não consegue encaixar. Corrige na folha e carrega em Atualizar.</p>';
h+=tbl([["Problema"],["Detalhe"]],R.cls.slice(0,200).map(function(c){return'<tr><td>'+esc(c.k)+'</td><td>'+esc(c.t)+'</td></tr>'}),"Nada por classificar.")}
return h+'</div>'}
async function exportStockPdf(){var btn=$("pdfs");
function note(t){if(!btn)return;btn.textContent=t;setTimeout(function(){btn.textContent="Exportar PDF a encomendar"},2500)}
if(!S.rows){note("Sem dados");return}
if(!(window.jspdf&&window.jspdf.jsPDF)){note("PDF indisponível");return}
var dl=await claude.use("downloads");if(!dl){note("Exportação indisponível");return}
var R=stockCalc(S.rows,S.ent||[],S.mins||[]),it=R.items.filter(function(x){return x.enc>0}),tot=it.reduce(function(s,x){return s+x.enc},0),cov=R.items.filter(function(x){return x.covered}).reduce(function(s,x){return s+x.por},0),low=R.items.filter(function(x){return x.low}).length;
var ped=R.ped.slice().sort(function(a,b){return a.r.d-b.r.d});
if(!it.length&&!ped.length){note("Nada a encomendar");return}
var cv={};R.items.forEach(function(x){cv[x.a+"|"+x.z]=x.covered});
var doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
pdfBanner(doc,"Pedidos a encomendar ao fornecedor","Stock de equipamentos","Gerado em "+new Date().toLocaleDateString("pt-PT"));
var yc=pdfCards(doc,[["Peças a encomendar",String(tot)],["Cobertas pela reserva",String(cov)],["Abaixo do mínimo / ruptura",String(low)]],44);
pdfH(doc,"A encomendar por artigo e tamanho",yc+6);
pdfTable(doc,{startY:yc+10,head:[["Artigo","Tamanho","Por encomendar","Disponível","Mínimo","A encomendar"]],body:it.map(function(x){return[x.a,x.z,String(x.por),x.stock?String(x.disp):"-",x.stock?String(x.min):"-",String(x.enc)]}),foot:[["Total","","","","",String(tot)]],styles:{fontSize:9},columnStyles:{2:{halign:"right"},3:{halign:"right"},4:{halign:"right"},5:{halign:"right"}}});
var y=doc.lastAutoTable.finalY+12;if(y>250){doc.addPage();y=22}
pdfH(doc,"Pedidos por encomendar (sem estado)",y);
pdfTable(doc,{startY:y+3,head:[["Atleta","Escalão","Artigo","Tamanho","Qtd","Dias","Reserva"]],body:ped.map(function(p){return[p.r.n,p.r.es,p.a,p.z,String(p.r.q),String(days(p.r.d,today)),cv[p.a+"|"+p.z]?"pode sair da reserva":""]}),styles:{fontSize:8,cellPadding:1.6},columnStyles:{4:{halign:"right",cellWidth:12},5:{halign:"right",cellWidth:12}}});
pdfFoot(doc);
try{await dl.save({filename:"a-encomendar-"+slug(new Date().toLocaleDateString("pt-PT"))+".pdf",data:doc.output("arraybuffer")})}catch(e){if(!e||e.code!=="declined")note("Não foi possível guardar")}}
