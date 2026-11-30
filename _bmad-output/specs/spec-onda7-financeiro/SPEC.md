---
id: SPEC-onda7-financeiro
companions:
  - brownfield.md
  - ../spec-onda2-cobranca/SPEC.md
  - ../spec-onda4-beneficios/SPEC.md
  - ../../../docs/sistema-atual/03-modulos-e-comparativo.md
  - ../../../docs/sistema-atual/01-menu.md
sources: []
---

> **Contrato canônico.** Este SPEC e os arquivos em `companions:` são o contrato completo do que construir, testar e validar.

# Onda 7 · Financeiro alinhado: contas, repasses, conciliação, despesas, fechamento e painel

## Why

A tela Financeiro é a da primeira versão e nunca foi revista. As Ondas 2 a 6 construíram cobrança, inadimplência e benefícios em volta dela, e ela continua tratando a associação como um caixa só. Com isso: o caixa fica inflado (o que o associado paga de plano, cartão, telefonia e vale entra como receita, mas o pagamento à operadora não sai); o desconto em folha é baixado no dia em que o retorno é lido, não quando o órgão repassa, e a taxa administrativa nunca vira despesa; há um segundo caminho de baixa da folha que ignora o retorno; não existem contas bancárias, extrato por conta, conferência com o banco, fornecedores, anexos, aprovação, fechamento de mês, painel evolutivo nem orçamento. Esta onda fecha essas lacunas e deixa os pontos que dependem de API do banco prontos para receber a integração.

## Capabilities

- **CAP-1 Contas e extrato**
  - **intent:** A tesouraria cadastra as contas (caixa da secretaria, conta corrente, aplicação) com saldo inicial e formas de pagamento que caem em cada uma. Todo recebimento e pagamento cai numa conta. Existe uma conta virtual "Em trânsito" para folha e débito em conta até o repasse. Dá para transferir entre contas e ver o extrato de cada conta por período.
  - **success:** Com Caixa (dinheiro) e BANESE (PIX), receber uma mensalidade em dinheiro aumenta o saldo do Caixa e uma entrada por PIX o do BANESE. Transferir R$ 500 do Caixa para o BANESE muda os dois saldos e o total não muda. O saldo total é a soma das contas reais, sem o trânsito.
- **CAP-2 Repasses a operadoras e fornecedores de benefícios**
  - **intent:** Por mês, a tela mostra para cada terceiro (operadora de plano, administradora do cartão, operadora de telefonia, fornecedor de vale) quanto foi cobrado dos associados e quanto já foi recebido. A tesouraria lança a fatura do terceiro, que vira conta a pagar, e vê a diferença (subsídio ou sobra). O resultado do mês separa receita própria de dinheiro de terceiros.
  - **success:** Com R$ 600 cobrados de planos da operadora X, lançar a fatura de R$ 620 cria uma despesa de R$ 620 na categoria Repasse a operadoras e mostra uma diferença de R$ 20 a cargo da associação. O resultado próprio não muda com o valor repassado.
- **CAP-3 Repasse da folha e do débito**
  - **intent:** O que é baixado pelo retorno da folha ou do débito em conta fica em trânsito. Quando o dinheiro cai, a tesouraria registra o repasse da remessa: data, conta, valor creditado. A taxa administrativa vira despesa, a diferença aparece, e o valor sai do trânsito para a conta. A baixa em massa da folha sem retorno sai da tela de Mensalidades.
  - **success:** Uma remessa com R$ 1.000 descontados e taxa de 2% fica em trânsito. Registrar o crédito de R$ 980 no BANESE tira R$ 1.000 do trânsito, põe R$ 1.000 no BANESE e lança R$ 20 de taxa, e a diferença fica zero. O botão "Baixar desconto em folha" não aparece mais.
- **CAP-4 Conferência com o extrato do banco (pronta para API)**
  - **intent:** A tesouraria importa o extrato de uma conta (OFX ou CSV). O sistema casa cada linha com um movimento da mesma conta (mesmo valor, data até 3 dias de diferença) e aponta PIX informados pelo app que batem com o valor. Linhas sem par podem virar lançamento (tarifa, por exemplo) ou ser ignoradas. A integração com a API do banco usa o mesmo formato normalizado e fica como conector configurável; enquanto a API não chega, o botão explica e o arquivo continua funcionando.
  - **success:** Um OFX com 3 linhas, 2 com movimento igual no sistema e 1 tarifa, deixa 2 conferidas automaticamente e 1 pendente; "Criar lançamento" na tarifa cria a despesa já conferida. Com o conector "API do banco" sem configurar, "Buscar pela API" mostra que aguarda a integração e não quebra.
- **CAP-5 Categorias, fornecedores e despesas completas**
  - **intent:** As categorias de receita e de despesa e as áreas (sede, clube, eventos, benefícios, administrativo) são editáveis. Existe cadastro de fornecedores. A despesa tem fornecedor, área, conta, anexo da nota ou do comprovante, pode ser parcelada e, acima de um valor configurável, precisa da aprovação da diretoria antes de ser paga.
  - **success:** Com aprovação acima de R$ 1.000, uma despesa de R$ 1.500 em 3 parcelas cria 3 contas a pagar "aguardando aprovação"; o botão Pagar fica bloqueado até a diretoria aprovar. Uma categoria nova aparece no formulário.
- **CAP-6 Fechamento do mês**
  - **intent:** Uma lista de conferência mostra o que falta no mês (mensalidades geradas, PIX conferidos, retornos lidos, repasses registrados, extrato conferido, despesas sem aprovação). Fechar grava os saldos e totais; um mês fechado não aceita alteração em mensalidades e lançamentos dele. Só o administrador reabre, com motivo, e isso fica registrado.
  - **success:** Fechar outubro e tentar desfazer um recebimento de outubro mostra "mês fechado" e nada muda. Reabrir com motivo libera de novo e fica no histórico do fechamento.
- **CAP-7 Painel, previsão, orçamento e recibo**
  - **intent:** Um painel mostra 12 meses de receitas e despesas, a receita por origem, a inadimplência mês a mês e a previsão do caixa para 30, 60 e 90 dias. O orçamento anual por categoria compara previsto com realizado. Qualquer recebimento gera recibo em PDF. O menu ganha o grupo Financeiro com Financeiro, Cobrança, Inadimplência e Planos e benefícios.
  - **success:** O painel mostra 12 colunas, a previsão de 30 dias considera as contas a pagar e a receber em aberto e as despesas fixas ainda não lançadas, o orçamento de 2026 com R$ 500/mês de energia mostra o realizado ao lado, e o recibo de uma mensalidade paga sai em PDF com valor por extenso.

## Constraints

- Tudo em `index.html`, módulo novo "v41 · onda 7" antes de "navegação"; `views.financeiro`, `formLanc` e `saldoCaixa` são reatribuídos no módulo. Ganchos das ondas anteriores não podem quebrar.
- Compatibilidade: sem contas cadastradas existe a "Conta principal" virtual com o `saldoInicial` antigo. O trânsito só vale a partir do mês `fin_config.geral.repasseDesde`; antes disso o recebimento da folha cai direto na conta principal, para não zerar o histórico.
- Nenhuma chave de API no navegador nem no banco. O conector só guarda provedor e situação; credenciais ficam em variáveis de ambiente do servidor (`api/banco-extrato.js`, `api/pix-webhook.js`, que respondem 501 até a integração).
- Bloqueio de mês fechado na camada de gravação (`escrever` embrulhado) para `fin_mens`, `fin_lanc` e `fin_transf`.
- Aprovar despesa: papéis admin e diretoria (e grupos com a tela Financeiro marcados como aprovadores ficam fora desta onda).
- LGPD: fechamento, reabertura, repasse, conciliação, aprovação e exportações vão para o lgpd_log.
- Nenhum dado de exemplo no código. `dados-exemplo/` atualizado, apresentação ASSOMISE regerada, teste headless com zero erros. Entrega com commit e push em origin/main.

## Non-goals

- Chamar API real de banco, PIX ou boleto (só conectores prontos e stubs no servidor).
- Contabilidade formal (partidas dobradas, plano de contas contábil, SPED).
- Rateio de despesa entre várias áreas.
- Aprovação em mais de um nível.

## Success signal

- No banco simulado: cadastrar Caixa e BANESE, receber em dinheiro e por PIX, transferir e ver os saldos; lançar a fatura de uma operadora e ver a diferença; ler um retorno da folha, ver o valor em trânsito e registrar o repasse com taxa; importar um OFX e conciliar; criar uma despesa parcelada acima do limite, aprovar e pagar; fechar o mês e ser barrado ao alterar; reabrir; abrir o painel, a previsão e o orçamento; baixar um recibo. Tudo sem erro.

## Assumptions

- Contas padrão sugeridas: Caixa da secretaria (Dinheiro) e BANESE conta corrente (PIX, Transferência, Boleto, Cartão). Folha e débito em conta caem em trânsito.
- Taxa administrativa da folha: a soma das taxas de cada linha da remessa (tipo de contrato); sem taxa na linha, usa `fin_config.geral.taxaFolhaPct` (padrão 0, provisório).
- O terceiro de cada cobrança: plano → operadora do plano; cartão → administradora (`app_config/beneficios.cartao.administradora`, padrão "Administradora do cartão"); telefonia → operadora da linha (esperado = custo da linha); vale → tipo do vale.
- O limite de aprovação padrão é 0 (desligado) até a associação informar.
- Formato de extrato aceito: OFX (STMTTRN) e CSV com data;descrição;valor (o separador e as colunas são reconhecidos pelo cabeçalho).

## Open Questions

- Quais contas bancárias a associação usa e quais formas caem em cada uma?
- O órgão repassa a folha em data fixa? O valor vem líquido da taxa? Qual a taxa?
- A associação paga cada operadora com uma fatura mensal única? Existe subsídio planejado?
- Qual banco e qual API (ou intermediador) vão ser usados para extrato, PIX com baixa automática e boleto?
- A partir de qual valor uma despesa precisa de aprovação, e quem aprova?
- Existe orçamento anual aprovado em assembleia para usar como previsto?
