# HOPE Marketing & Sales Intelligence: relatório de entrega

Data: 04/12/2026

## Entrega

- **HTML único:** `HOPE_Marketing_Sales_Intelligence.html` (5,5 MB, pt-BR). Tem CSS, JS e as 68 imagens da campanha embutidos. Abre direto no navegador, sem servidor.
- **Artifact publicado:** https://claude.ai/artifact/Cdjs2HTJDySyu9pEP2H3oR. É o mesmo HTML, com sincronização opcional na nuvem.
- **Fontes modulares:** os arquivos `index.html`, `styles.css`, `data.js`, `core.js`, `charts.js`, `v-gestao.js`, `v-marketing.js`, `v-comercial.js` e `v-extra.js`, com a pasta `img/`, ficam nesta pasta e no PR #2 do repositório NAH.

## O que foi implementado (por seção do Prompt Master)

| Seção | Situação |
|---|---|
| 01 Finalidade | A plataforma cobre a cadeia completa: estratégia, conteúdo, tarefa, publicação, anúncio, contato, oportunidade, orçamento e venda. Usa os dados reais da HOPE (endereço, @hopedetailbr, WhatsApp). A meta é 20 fechamentos, com alvo operacional de 22. |
| 02 Arquitetura | Tem 4 departamentos e 8 ambientes. O menu lateral é recolhível e a barra superior é contextual, com seletor de campanha e período e busca global. Os detalhes abrem em painel lateral. A navegação usa rotas reais (#visao, #operacao etc.) e preserva filtros e seleção. O "i" de cada departamento e ambiente mostra a finalidade, o que recebe, o que entrega e com quais ambientes se relaciona. |
| 03 Direção visual | A paleta aprovada está aplicada por função: safira para inteligência, ametista para estratégia, turquesa para criação, esmeralda para conversão, champagne para metas, cobre para atenção e titânio para estrutura. A base é clara e todos os gráficos são reconstruídos em SVG, sem nenhum print usado como gráfico. |
| 04 Visão Executiva | A tela tem KPIs com minigráficos, radial segmentado da meta, gráfico combinado de receita e investimento e funil em camadas. O mapa integrado da operação tem 7 etapas selecionáveis, cada uma com progresso, impedimentos e registros relacionados. Completam a tela as roscas concêntricas, os medidores, o principal gargalo e a próxima decisão. Clicar num indicador leva à área responsável. |
| 05 Minha Operação | A mesa de trabalho tem data selecionável e mostra a próxima ação, a agenda, a timeline, as prioridades (em matriz) e os impedimentos. A ficha completa de cada tarefa traz objetivo, motivo, horário, duração, responsável, ferramenta, arquivos, onde anexar, prompt copiável, passo a passo, dependências, resultado esperado, critério de conclusão e próxima ação. O plano de 04/12 (09h) a 31/12/2026 foi preservado e é editável. Há tutoriais de Claude, Canva, Meta Business Suite, Gerenciador de Anúncios, Instagram, Facebook, WhatsApp Business, ElevenLabs e CapCut. Cada tarefa indica se envolve integração, configuração manual ou acesso externo. Concluir uma tarefa atualiza os indicadores. |
| 06 Estratégia | Há 5 modos: mapa de conexões, jornada (01–10 nas 5 etapas originais), treemap, matriz estratégica e plano reverso da meta. Selecionar uma etapa destaca os conteúdos e as relações dela. |
| 07 Estúdio Criativo | Há 4 modos: galeria, lista, produção e biblioteca. Os 10 temas foram preservados exatamente. Cada tema tem seu ambiente completo, com racional, criação, produção audiovisual e publicação. A prévia fica ao lado da explicação, com ampliação de imagem, botões de cópia, checklists e a pesquisa internacional com fontes. |
| 08 Racional | Os prompts, roteiros, storyboards, textos de tela, legendas, CTAs, fontes e justificativas foram mantidos na íntegra, sem resumo. |
| 09 Planejamento | Uma base única de tarefas e eventos aparece em 5 modos: calendário, semana, Gantt com dependências, timeline e lista. Os status são planejado, em execução, concluído, atrasado e bloqueado. |
| 10 Aquisição | A tela tem Sankey (só com fluxos registrados), streamgraph das origens, roscas concêntricas, heatmap, bullet charts e gráfico combinado. A verba de R$ 1.500 (1.200 de captação e 300 de remarketing) aparece como **hipótese editável**, nunca como investimento realizado. Selecionar uma campanha filtra os registros atribuíveis. Cada anúncio tem registro de decisão (manter, ajustar, pausar ou avaliar) com justificativa. |
| 11 Vendas e Configurações | O CRM tem pipeline kanban, painel lateral, qualificação, orçamentos, propostas, retornos, histórico e mensagens copiáveis. Inclui a consulta técnica de PPF, o mapa interativo da cobertura Frontal × Full, a recomendação por perfil, o funil, o waterfall e a comparação Full × Frontal. A receita aparece separada em orçada, fechada, recebida e atribuída à publicidade. Configurações tem formulários de empresa, metas, produtos, preços, garantias, responsáveis, ferramentas e preferências, além de importação, exportação e backup. Os campos pendentes ficam sinalizados. |
| 12 Conexões e contexto | Todos os registros vêm de uma base única com IDs consistentes. Há favoritos (estrela no cabeçalho e nas fichas), histórico de acessos recentes e comparação com o período anterior (opção "Comparar" na barra superior). O botão "?" de cada gráfico abre a finalidade, a fonte, o cálculo, como interpretar, as relações e a decisão que o gráfico apoia. A informação aparece em três níveis: indicador, gráfico e ficha. |
| 13 Dados ausentes | Gráficos sem dados mostram um aviso com os registros necessários, onde inseri-los e qual análise passa a funcionar com eles. |
| 14 Requisitos técnicos | A plataforma é um HTML único em pt-BR e guarda os dados no armazenamento local. Tem importação CSV com pré-visualização e verificação de duplicados, exportação CSV e backup e restauração em JSON. O modo demonstração é separado da base real, que começa vazia. A interface diferencia zero, sem dados, meta, hipótese, projeção e demonstração. O ROAS é calculado como receita atribuída à mídia paga ÷ investimento. |

## O que foi testado

Os testes rodaram em navegador Chromium automatizado, em 1440×900 e 1920×1080:

- Os 8 ambientes e as 10 fichas de tema abrem sem erro de JavaScript em três situações: base real vazia, modo demonstração e base real preenchida com registros de teste. Isso vale tanto para as fontes modulares quanto para o HTML único.
- Concluir uma tarefa atualiza o progresso em Minha Operação e na Visão Executiva.
- Uma oportunidade criada na base real continua lá depois de recarregar a página e aparece nos indicadores.
- Funcionam a busca global, a troca de modos em Estratégia, Estúdio e Planejamento (Gantt incluído), as abas internas de cada tema, os botões de cópia, os favoritos, o histórico e o popover "?" dos gráficos.
- A comparação de períodos mostra variação apenas quando o período anterior tem registros. Sem registros, mostra "anterior sem registros", sem inventar variação.
- Os avisos de dados ausentes aparecem na base real vazia.

## Não implementado ou não testado

- **Importação CSV:** o fluxo de pré-visualização e de verificação de duplicados foi conferido no código, mas o teste não carregou um arquivo real pelo seletor.
- **Sincronização na nuvem do artifact:** não foi testada de ponta a ponta. No HTML único aberto localmente, os dados ficam só no navegador.
- **Celular e tablet:** a plataforma prioriza desktop (seção 02). O layout móvel não foi testado.
- **Integrações externas** (Meta, Instagram, WhatsApp, ElevenLabs): não foram feitas, por decisão de projeto (seção 14 proíbe simular integrações). Os dados de mídia e de contatos são lançados manualmente ou importados por CSV.
- **"LEIA PRIMEIRO":** o arquivo não estava entre os anexos do projeto, então não foi examinado.
- **Fonte tipográfica:** vem do Google Fonts. Sem internet, o navegador usa uma fonte do sistema.
- **Relações planejadas × comprovadas:** estão explícitas no Sankey e na atribuição de anúncios. Nos demais mapas, as conexões são estratégicas (planejadas) e não exibem uma marcação separada de "comprovada".

## Validações pendentes (não inventadas)

Ficam como "pendente" em Configurações até a HOPE confirmar: preços de PPF Frontal e Full, garantia, marca e linha do filme, prazos de execução, disponibilidade de agenda, formas de pagamento e aprovação da verba de R$ 1.500.
