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
