/* HOPE Central Estratégica — dados-base (estrutura única; tudo se vincula por ID) */
const TODAY_REAL=new Date().toISOString().slice(0,10);
const SEED_CORE={
cfg:{lancamento:'2026-12-19',fim:'2027-01-31',metaContratos:20,maxPorDia:1,horaPadrao:'12:00',
 verbaRef:1500,verbaAprovada:'',saldoConfirmado:'',pctAq:70,publicoReimpacto:'',publicoMinimo:'',
 limiarConversas:20,capFrontal:2,capFull:5,mixFull:50,feriados:['2026-12-25','2027-01-01'],
 precoFrontalRef:4990,precoFullRef:9990,regiao:'Campinas/SP (cidades previstas nos anexos: a validar)',
 endereco:'Rua Dona Luísa de Gusmão, 565, Taquaral, Campinas/SP',ig:'@hopedetailbr'},
formatos:{Reel:{alvo:10,cor:'#70518C',sig:'▶'},Motion:{alvo:7,cor:'#356780',sig:'◆'},'Carrossel':{alvo:8,cor:'#884421',sig:'▤'},Arte:{alvo:5,cor:'#28634E',sig:'■'}},
funcoes:[
{id:'EDU',nome:'Educar',cor:'#356780',sig:'E',desc:'Explicar o que é PPF e como funciona, sem exagero. Reduz a desconfiança e cria vocabulário comum.'},
{id:'DES',nome:'Desejar',cor:'#C5A575',sig:'D',desc:'Despertar o cuidado com a pintura original. Conecta proteção a algo que a pessoa já valoriza no carro.'},
{id:'CON',nome:'Confiar',cor:'#28634E',sig:'C',desc:'Mostrar a HOPE trabalhando: instalador, método, acabamento e limites declarados. Prova real, não promessa.'},
{id:'CVT',nome:'Converter',cor:'#884421',sig:'V',desc:'Facilitar a decisão: cobertura, comparação, orçamento e próximo passo no Direct.'}],
series:[
{id:'S1',nome:'Entenda o PPF',tipo:'Educação',desc:'Conceitos, áreas expostas, comparações e cuidados. Conteúdo de salvar e consultar.',fnPrincipal:'EDU'},
{id:'S2',nome:'Por que proteger?',tipo:'Desejo',desc:'Pintura original, aparência e preservação. Motivação sem medo exagerado.',fnPrincipal:'DES'},
{id:'S3',nome:'HOPE LAB',tipo:'Tecnologia e limites',desc:'Demonstrar a tecnologia e dizer com clareza o que ela não faz.',fnPrincipal:'CON'},
{id:'S4',nome:'Por dentro da HOPE',tipo:'Bastidores e prova',desc:'Quem instala, como instala, o que avalia. A prova da operação.',fnPrincipal:'CON'},
{id:'S5',nome:'Escolha sua proteção',tipo:'Cobertura, preço e dúvidas',desc:'Frontal versus Full, critérios de escolha e orçamento.',fnPrincipal:'CVT'},
{id:'S6',nome:'Campanhas comerciais',tipo:'Intenção de compra',desc:'Peças com convite direto à contratação e base para anúncios.',fnPrincipal:'CVT'}],
publicos:[
{id:'A1',nome:'Recém-comprou o carro',curto:'Carro novo',dor:'Medo de estragar a pintura que acabou de ganhar e dúvida se vale proteger já ou esperar o primeiro dano.',motivacao:'Manter o carro como saiu da concessionária e decidir uma vez, com segurança.',sinais:'Compra recente, pergunta por “o que fazer com carro novo”, modelo e ano recentes no Direct.',nao_e:'Não é “quem tem renda alta”. É quem está num momento de decisão: o carro acabou de chegar.'},
{id:'A2',nome:'Motorista de uso frequente',curto:'Uso frequente',dor:'O carro trabalha todo dia: cidade, estacionamento, lavagens e rodovia. O desgaste é cumulativo e invisível até aparecer.',motivacao:'Reduzir o desgaste de quem roda muito sem virar refém do carro.',sinais:'Cita rotina, viagens, rodovia, lavagens frequentes, pedras na estrada.',nao_e:'Não é “quem viaja nas férias”. É a frequência de uso, em cidade e estrada.'},
{id:'A3',nome:'Cuidadoso / entusiasta',curto:'Cuidadoso',dor:'Receio de que a película altere a aparência ou prejudique a pintura original; quer entender o material e o processo.',motivacao:'Preservar o acabamento original com critério técnico, sem abrir mão da aparência.',sinais:'Faz perguntas técnicas, valoriza detalhe de borda, acabamento e método.',nao_e:'Não é “quem gasta mais”. É quem pesquisa e confere detalhes.'},
{id:'A4',nome:'Compara instaladores, cobertura e preço',curto:'Compara',dor:'Não sabe como comparar orçamentos: cobertura, peças, método e garantia mudam de um para outro.',motivacao:'Escolher bem e não se arrepender; entender o que está pagando.',sinais:'Pede valor logo, manda orçamento de outro, pergunta “o que está incluso”.',nao_e:'Não é “quem só olha preço”. Precisa de critérios para comparar.'}],
niveis:[
{id:'N1',nome:'Desconhece a necessidade',curto:'Desconhece',desc:'Não conecta pintura a algo que se desgasta no uso normal.',precisa:'Um motivo para prestar atenção: imagem, curiosidade ou um dado simples.',evitar:'Termos técnicos e pedido de contato.',jornada:'Descoberta'},
{id:'N2',nome:'Reconhece o risco',curto:'Reconhece risco',desc:'Já viu lasca, risco ou marca e sabe que acontece.',precisa:'Ver onde e quando o dano ocorre.',evitar:'Alarmismo; prometer que “nada acontece”.',jornada:'Necessidade'},
{id:'N3',nome:'Pesquisa a solução',curto:'Pesquisa',desc:'Sabe que PPF existe e compara com vitrificação e outras opções.',precisa:'Explicação honesta: como funciona e o que não resolve.',evitar:'Superlativos; alegações sem ficha técnica.',jornada:'Valor'},
{id:'N4',nome:'Compara quem instala',curto:'Compara',desc:'Avalia instaladores, cobertura, método e preço.',precisa:'Prova de método, critérios de comparação, cobertura clara.',evitar:'Esconder o que está incluso; preço sem contexto.',jornada:'Confiança'},
{id:'N5',nome:'Considera a contratação',curto:'Considera contratar',desc:'Quer saber como contratar, agenda e formalização.',precisa:'Próximo passo simples no Direct, sem fricção.',evitar:'Exigir avaliação presencial sem necessidade técnica.',jornada:'Orçamento'}],
territorios:[
{id:'T1',nome:'Carro novo e primeiros meses'},{id:'T2',nome:'Uso diário e estrada'},{id:'T3',nome:'Acabamento original'},{id:'T4',nome:'Como a película funciona'},{id:'T5',nome:'Instalação e prova'},{id:'T6',nome:'Cobertura e orçamento'},{id:'T7',nome:'Cuidados e preservação'}],
status:['Briefing pronto','Aguardando captação','Em captação','Em edição','Em criação','Em revisão','Aprovado','Agendado','Publicado','Bloqueado'],
resps:['HOPE (instalador)','HOPE (atendimento)','Claude (criação)','Claude (guia de edição)','Responsável HOPE (aprovação)']
};
