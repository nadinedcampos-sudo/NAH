/* Biblioteca v6.4: blocos longos recolhidos; pendências e galeria em destaque */
const bmod=(k,id)=>MODS[k].find(m=>m.id===id);
const bdet=(nid,id,t,s,parts)=>{NEWM[nid]={id:nid,title:false,span:12,html:()=>`<details class="cfd" data-cfgd="${id}"${U.cfgo[id]?' open':''}><summary><b>${t}</b><span>${s}</span></summary><div class="cfdb">${parts().map(f=>f()).join('')}</div></details>`}};
bdet('bdiv','bdiv','Divergências entre fontes','Onde os arquivos anteriores discordam e a decisão tomada',()=>[()=>bmod('biblioteca.diverg','div').html()]);
bdet('bfon','bfon','Fontes consultadas','O que foi lido e o que não estava acessível',()=>[()=>bmod('biblioteca.diverg','fon').html()]);
bdet('bimg','bimg','Logotipo e suas imagens','Envie o logotipo oficial e fotos reais da HOPE',()=>[()=>bmod('biblioteca.imgs','logo').html(),()=>bmod('biblioteca.imgs','up').html()]);
bdet('bref','bref','Referências internacionais','Inspiração de estrutura e clareza. Nenhuma campanha foi copiada',()=>[()=>bmod('biblioteca.refs','ref').html()]);
bdet('bv10','bv10','Referências visuais do material anterior','Imagens de terceiros citadas no V10',()=>[()=>bmod('biblioteca.refs','v10r').html()]);
bdet('bint','bint','Referências de mercado','Marcas observadas, só para observar estrutura',()=>[()=>bmod('biblioteca.refs','intl').html()]);
MERGE['biblioteca.mat']=[{it:['biblioteca.pend:sit']},{t:'Pendências por situação',it:['biblioteca.pend:pen']},{it:['biblioteca.pend:aviso','N:bdiv','N:bfon','N:bimg']}];
MERGE['biblioteca.refs']=[{t:'Referências visuais do projeto',it:['N:galref']},{it:['N:bref','N:bv10','N:bint']}];
/* Perfil do Instagram v6.5: Stories legíveis, próximas publicações e mix de formatos no painel lateral */
const insta0=NEWM.insta.html;
NEWM.insta.html=function(){let h=insta0();const wk=U.igwk||6,lim=SEMANAS[wk-1][1],a=h.indexOf('<div class="igsto">'),z=h.indexOf('<p class="mut small">Clique em qualquer');if(a<0||z<0)return h;
 const stw=(S.stories||[]).filter(s=>s.date<=lim).slice(-6),all=S.contents.filter(c=>!c.arquivado&&c.date<=lim);
 const sto=`<div class="igsto2">${stw.map(s=>`<div title="${esc(s.texto)}"><b>${esc(s.tipo)} · ${fmtD(s.date)}</b><small>${esc(trunc(s.texto,86))}</small></div>`).join('')||'<span class="mut small">Nenhum Story até esta semana.</span>'}</div>`;
 const nx=all.filter(c=>c.date>=hoje()).sort((x,y)=>x.date<y.date?-1:1).slice(0,6);
 const nxt=`<h4>Próximas publicações</h4><div class="ignx">${nx.map(c=>`<button data-open="${c.id}"><span style="background:${FMT(c.fmt).cor}"></span><b>${esc(trunc(c.titulo,48))}</b><small>${fmtD(c.date)} · ${esc(c.fmt)}</small></button>`).join('')||'<span class="mut small">Nada pendente até esta semana.</span>'}</div>`;
 const fm={};all.forEach(c=>fm[c.fmt]=(fm[c.fmt]||0)+1);const mx=Math.max(1,...Object.values(fm));
 const mix=`<h4>Mix de formatos até a semana ${wk}</h4><div class="igmix">${Object.entries(fm).map(([k,n])=>`<div><span>${esc(k)}</span><u><i style="width:${n/mx*100}%;background:${FMT(k).cor}"></i></u><b>${n}</b></div>`).join('')}</div>`;
 return h.slice(0,a)+sto+nxt+mix+h.slice(z)};
