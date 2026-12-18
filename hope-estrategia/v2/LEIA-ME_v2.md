# HOPE Central Estratégica — versão 2

Arquivo: `HOPE_Central_Estrategica_v2.html` (um único HTML, abre direto no navegador, sem internet). A versão 1 continua intacta em `../HOPE_Central_Estrategica.html`.

Reconstruir: `python3 build.py` (a partir desta pasta).

## O que mudou
- Nenhuma sigla ou código aparece na tela (nomes completos em filtros, calendários, fichas, gráficos, avisos e pedidos copiados). Os códigos existem só internamente.
- Estratégia: visão integrada clicável (públicos, momentos, funções, territórios, séries, formatos, distribuição, caminho de contratação), hierarquia expansível, fluxos, jornada, públicos e mensagens, painel estratégico.
- Central Executiva: situação atual, o que fazer agora, produção, semana em andamento, distribuição, publicações próximas, gravações, bloqueios reais, anúncios e comercial.
- Studio Criativo: galeria, lista, calendário e quadro; ficha em área ampla; Reel em duas colunas; Motion com storyboard; carrossel navegável; arte em proporção; botão “Copiar pedido de criação”.
- Personalizar: renomear ambientes, mover/ocultar/redimensionar módulos, cores, fontes, densidade, predefinições (compacta, editorial, executiva), ordem do menu, tela inicial, restaurar configurações anteriores, backup/importação/exportação.

## Limites honestos
- Os anexos originais (Projeto Executivo, ZIP de referências, arquivo DASH e logotipo oficial) não estavam acessíveis nesta sessão. Não afirmo ter analisado nenhum deles. Usa-se uma marca provisória “H” (troque o logotipo em Configurações) e as 42 imagens do repositório, todas rotuladas “Referência visual” (não são fotos de trabalho da HOPE).
- Nada é publicado, nenhum anúncio é ativado e nenhum gasto é autorizado. Sem métricas inventadas: gráficos sem dados mostram estado vazio. A verba de R$ 1.500 é só cenário (70/30 = R$ 1.050 / R$ 450), não aprovada. Nenhum preço é publicado.
- Dados ficam apenas no navegador (localStorage + IndexedDB para mídia). Faça backup em Configurações › Dados.

## Testado (automatizado, Chromium)
30 conteúdos (10 Reels, 7 Motions, 8 Carrosséis, 5 Artes); 26 telas sem erro; 271 aberturas de ficha/registro sem erro nem código visível; ausência de rolagem horizontal e de códigos em 1366×768, 1440×900 e 1920×1080; copiar pedido; mudança de data pela ficha e por arrastar no calendário; arrastar prioridade e quadro; painéis atualizam após edição; categorias clicáveis; vistas do Studio; persistência após recarregar; exportar, importar e recusa de arquivo inválido; modo Personalizar (ocultar módulo, predefinição).
## Não testado
Outros navegadores (Safari/Firefox), celular, impressão, arquivos de mídia grandes (limite do navegador), cada combinação de personalização, e uso com dados reais de conversas/contratos (comece vazio).
