/* Motion C01 dentro da ficha: vídeo ilustrativo em 3D, sem áudio, versão de trabalho */
const VIDS={C01:{src:VID_C01,nota:'Motion 3D ilustrativo, 28 s, sem áudio. Versão de trabalho para aprovar roteiro e ritmo, não é arte final.'}};
const render13=render;render=function(){render13.apply(this,arguments);const c=U.sel&&/^C\d/.test(U.sel)&&C(U.sel);if(!c||!VIDS[c.id])return;const m=document.getElementById('fw-mesa');if(!m||document.getElementById('fw-vid'))return;
 const v=VIDS[c.id],d=document.createElement('section');d.id='fw-vid';d.className='fws vidw';d.innerHTML=`<h4>Vídeo desta peça</h4><video controls loop playsinline preload="metadata" src="${v.src}"></video><p class="mut small">${esc(v.nota)}</p>`;m.parentNode.insertBefore(d,m.nextSibling)};
