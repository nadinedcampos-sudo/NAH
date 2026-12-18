# HOPE Autodetail — Central Estratégica

Arquivo único e autônomo: `HOPE_Central_Estrategica.html`. Abra no navegador (duplo clique). Sem servidor, sem internet, sem integrações.
Gerado por `build.py` a partir de `src/` (`python3 build.py`).

**Nada é publicado, nenhum anúncio é ativado e nenhum gasto é autorizado por esta central.** A aprovação final é sua.

## Como usar (resumo)
1. **Central Executiva**: hoje, semana, ações prioritárias, bloqueios, contagem 10/7/8/5, meta de contratos.
2. **Estratégia**: posicionamento, 4 funções, **mapa clicável** (públicos → níveis → séries → funções → distribuição → contratação), públicos, jornada, matriz público × mensagem, árvore de séries, exemplo "carro novo", Stories/Destaques/Direct.
3. **Planejamento**: calendário (arraste uma peça para outro dia), semana, frentes simultâneas por semana, lista. Filtros e busca. Botão de reprogramar lançamento (nunca recua datas; no máximo 1 peça principal por dia).
4. **Studio Criativo**: 30 fichas com 5 abas (Estratégia, Produção, Distribuição, Revisão, Histórico). Reel em duas colunas (captação × edição), motion 1080×1920, carrossel 1080×1350, arte; plano de captação em lote.
5. **Publicidade**: estrutura campanha/conjunto/criativo, 4 argumentos, verba (cenário 70/30 editável, **não aprovado**), testes e decisões.
6. **Comercial**: funil Direct → contrato → agenda, contatos, propostas, contratos/agenda/instalações separados, meta 20 contratos (cenários 10/15/20% = 200/134/100 conversas), capacidade.
7. **Resultados**: só dados digitados por você. Sem dados, mostra estado vazio.
8. **Biblioteca**: matriz de fontes, referências oficiais, divergências (D-xx), pendências (P-xx), glossário.
9. **Configurações**: datas, metas, aparência, backup, importar/exportar JSON, recuperar versão anterior, reset (exige digitar RESTAURAR).

Modo **Personalizar** (topo): renomear, ocultar, reordenar e mudar largura de módulos pelo inspetor lateral.

## Onde achar o quê
| Preciso de… | Vá em |
|---|---|
| Ficha completa de uma peça | Studio → Fichas (ou clique em qualquer ID Cxx) |
| Roteiro/storyboard/slides | Ficha → aba Produção |
| Mudar data | Ficha → Mover, ou arrastar no calendário |
| O que impede uma peça | Central → Bloqueios, ou Biblioteca → Pendências |
| Conflitos entre fontes | Biblioteca → Divergências |
| Verba e cenário | Publicidade → Verba |
| Backup | Configurações → Backup |

## Limites importantes
- **Dados só neste navegador** (localStorage ~5 MB; mídia em IndexedDB). Limpar dados do site apaga tudo: exporte JSON com frequência. Não há sincronização entre computadores.
- Fonte Inter não é embutida: usa Inter se instalada, senão fonte do sistema.
- Preços de referência (R$ 4.990 / R$ 9.990), prazos 2/5 dias úteis, cobertura, espessura, TPU/PPU e garantia são **hipóteses a confirmar** (chips "CONFIRMAR"). Nada disso é publicável sem validação.
- Horário padrão 12:00 é convenção de rotina, **não** o melhor horário.
- **Os anexos citados no pedido (projeto executivo, slides 20–24, referências, ZIP) não estavam acessíveis nesta sessão.** As 30 peças foram reconstruídas a partir do texto do pedido (ver D-12 e P-15: reenviar anexos para conferência).
- Pesquisa de referências: XPEL lida em 18/12/2026; LLumar só retornou menu (parcial); 3M bloqueou (HTTP 403) e não foi consultada.

## Teste (automatizado com Chromium/Playwright)
**Passou:** renderização das 32 páginas/abas sem texto quebrado; 30 fichas × 5 abas; 120 outros registros abrem; contagens 10/7/8/5 e total 30 sem IDs duplicados; navegação pelo menu; abrir ficha; edição sincronizada na lista; mudança de data (painel e arrastar com mouse real); filtros e busca; duplicar (vínculos preservados) e arquivar com contagem ao vivo; desfazer/refazer; recuperar versão anterior; reset (recusa texto errado, aceita RESTAURAR); adicionar contrato; persistência após recarregar; exportar JSON; import inválido/não-JSON recusado; restore; anexar mídia, persistir após recarregar e remover; estado vazio; reprogramar para 20/12; cálculo 1.050/450; cenários 200/134/100; modo Personalizar (renomear módulo); sem erros de console; sem rolagem horizontal da página em 1366×768, 1440×900 e 1920×1080.
**Não testado a fundo:** formulários de contato e agenda (inclusive aviso de sobreposição) e de métricas (só verificada a presença dos botões), abertura em Safari/Firefox, impressão, tela de toque/mobile, uso por vários usuários.
