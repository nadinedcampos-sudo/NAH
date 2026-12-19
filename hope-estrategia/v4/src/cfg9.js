/* Personalização v6.3: estilo em uso, galeria em uma faixa, ajustes avançados recolhidos */
U.cfgo=U.cfgo||{};
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.cfgd)U.cfgo[d.dataset.cfgd]=d.open},true);
const cfgMod=id=>MODS['config.aparencia'].find(m=>m.id===id);
NEWM.cfgnow={id:'cfgnow',title:false,span:12,html:()=>{const th=S.ui.theme||defaultTheme(),b=STY[th.base]||STY[STYORDER[0]],mix=Object.keys(th.mix||{}).length,ov=Object.keys(th.ov||{}).length,rg=(S.ui.rules||[]).length,sv=(S.ui.themes||[]).length;
 return `<div class="cfn"><div class="cfp">${miniDash(th)}</div><div class="cfi"><small>Estilo em uso</small><h2>${esc(b.nome)}</h2><p>${esc(b.desc)}</p><div class="cfc"><span>${mix?'Com mistura de características':'Estilo puro'}</span><span>${ov?'Ajuste fino aplicado':'Sem ajuste fino'}</span><span>${rg} ajuste${rg===1?'':'s'} por elemento</span><span>${sv} tema${sv===1?'':'s'} salvo${sv===1?'':'s'}</span></div><div class="cfb"><button class="btn" data-act="modepers">Personalizar um elemento na tela</button><button class="btn ghost" data-act="undo">Desfazer último ajuste</button></div></div></div>`}};
NEWM.cfgstrip={id:'cfgstrip',title:'Escolha um estilo',sub:'14 estilos. Cada um muda composição, hierarquia, densidade e tipografia. Role para o lado.',span:12,html:()=>`<div class="stygal strip">${STYORDER.map(themeCard).join('')}</div>`};
const cfgDet=(id,t,s)=>({id:'cfd_'+id,title:false,span:12,html:()=>`<details class="cfd" data-cfgd="${id}"${U.cfgo[id]?' open':''}><summary><b>${t}</b><span>${s}</span></summary><div class="cfdb">${cfgMod(id).html()}</div></details>`});
NEWM.cfd_mix=cfgDet('mix','Misturar características','Paleta, tipografia, superfícies e menu de estilos diferentes');
NEWM.cfd_meus=cfgDet('meus','Meus temas','Salvar, favoritar, importar e exportar');
NEWM.cfd_vars=cfgDet('vars','Ajuste fino da plataforma','Cores, fontes, bordas, sombras e espaçamentos');
NEWM.cfd_regras=cfgDet('regras','Ajustes por elemento','Criados no modo Personalizar');
NEWM.cfd_hist=cfgDet('hist','Restaurar configurações anteriores','Cada ajuste fica registrado');
MERGE['config.aparencia']=[{it:['N:cfgnow','N:cfgstrip']},{t:'Ajustes avançados',it:['N:cfd_mix','N:cfd_meus','N:cfd_vars','N:cfd_regras','N:cfd_hist']}];
MERGE['config.pers']=MERGE['config.aparencia'];
