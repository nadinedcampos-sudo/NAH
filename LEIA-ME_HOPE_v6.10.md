# HOPE Central Estratégica v6.10: como usar

## O arquivo
`HOPE_v6.10_FINAL.html` é a plataforma inteira em um só arquivo. Abra no navegador (Chrome, Edge). Não precisa instalar nada nem estar online.
Confira: o título da aba termina em "v6.10" e há um selo dourado "v6.10" no topo.

## Os dados ficam no navegador
O que você registra fica guardado no navegador, por arquivo e por pasta. Dois arquivos iguais em pastas diferentes têm dados diferentes. Use só um.
Para começar do zero: Ajustes > Gestão de dados > Restaurar dados iniciais (apaga o que você registrou).
Para guardar o que você fez: Ajustes > Gestão de dados > Exportar backup (JSON).

## Os 10 ambientes (menu do topo)
1. **Central**: meta de 20 contratos, evolução, prioridades e bloqueios. Botão "Registrar conversa".
2. **Estratégia**: público, níveis de consciência, mapa e fluxo da estratégia ao contrato.
3. **Planejamento**: calendário de 19/12/2026 a 31/01/2027, por semana.
4. **Estúdio**: Galeria das 30 peças, Perfil do Instagram (simulação) e Produção (gravar, montar, revisar).
5. **Showroom PPF**: mapa do carro, Frontal ou Full, escopo por peça. Sem preço.
6. **Publicidade**: 4 anúncios comparados e a verba de referência (R$ 1.500, 70/30).
7. **Comercial**: funil, contratos e agenda de instalação.
8. **Resultados**: indicadores. Só mostra números que você registrar.
9. **Biblioteca**: pendências, divergências entre fontes e imagens de referência.
10. **Ajustes**: estilos, temas, menu e backup.

## Regras
- Nada aqui publica no Instagram nem ativa anúncio. Tudo é planejamento.
- Nenhum preço é publicado. Preços só entram no orçamento do Direct, depois de confirmados.
- A verba de R$ 1.500 é teto de referência, não gasto aprovado.
- As imagens são referência visual, sem direitos liberados.
- Seguidores, curtidas e resultados não existem até você registrar dados reais.

## Pendências da HOPE (16)
Peças de cada cobertura, película usada e ficha técnica, garantia, contrato, condições de pagamento, fluxo no Direct, prazo de instalação, autorização de imagem, preço confirmado do Frontal e do Full.

## Primeira peça
Motion "O que é PPF?" (C01), em Estúdio > Galeria, ficha C01, seção "Vídeo desta peça". Vertical, 28 s, feito em código (fonte em motion/reel/ppf), com trilha e efeitos sintéticos. É ilustração, versão de trabalho, não arte final.

## O que mudou da v6.8 para a v6.10
- Showroom, aba "Frontal ou Full e orçamento": as duas coberturas lado a lado no carro, duas perguntas de apoio e mensagem para o Direct que muda enquanto você preenche.
- Celular e tablet: nenhuma aba nem ficha estoura a largura. O calendário vira lista por dia e a galeria fica em duas colunas.
- Os valores antigos de Frontal e Full saíram. No lugar aparece **[valor confirmado]**. Dados salvos na v6.8 são limpos ao abrir, sem perder o resto.
- Ficha da peça: a lista "a confirmar" mostrava código em algumas peças e uma tarja preta aparecia no rodapé. Corrigido.
- Central: a contagem do dia da campanha estava um dia atrasada. Corrigido.

## Como gerar o arquivo de novo
`python3 hope-estrategia/v4/build.py` monta `HOPE_v6.10_FINAL.html` a partir de `hope-estrategia/v4/src`.

## Falta confirmar com a HOPE
Lista oficial de peças de cada cobertura, prazo, valores, película e garantia. As 16 pendências estão em Biblioteca > Materiais.
