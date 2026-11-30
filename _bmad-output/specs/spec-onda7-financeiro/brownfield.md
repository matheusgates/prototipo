# Pontos de encaixe no index.html (Onda 7)

| Onde | O que reaproveitar |
|---|---|
| Etapa 2 · financeiro: `fin` {mens, lanc, fixas, cfg}, `finUI`, `totaisMes`, `saldoCaixa`, `finMens`, `finLanc`, `finFixas`, `finClick`, `ligarFin`, `formLanc`, `formFixa`, `gaveta`, `CAT_IN`, `CAT_OUT`, `FORMAS` | `views.financeiro` reatribuída com abas novas; `formLanc` reatribuída; `saldoCaixa` passa a somar as contas reais; CAT_IN/CAT_OUT mutados no lugar com as categorias da configuração |
| Cobrança (v33/v36): `o2Rem` (cob_remessas com `itens{k:{valor,taxa,ret{st}}}`, `retorno{valorOk}`), `FORMA_FOLHA`, `FORMA_DEB`, `o2LerRetorno` | repasse da remessa: bruto = soma das linhas ok, taxa = soma de `taxa` das linhas ok |
| Benefícios (v39): `o4.planos` (operadora), `o4.ades` (planoId), fin_lanc origem plano/cartao/telefonia/vale com `adesaoId`, `linhaId`, `custo`, `valeId` | agrupar a cobrança por terceiro |
| `informados()` | PIX informado que bate com linha do extrato |
| `pdfPrestacao`, `carregarPDF`, `exportarTabela`, `REL.push`, `registrar`, `o35Autor`, `comDesfazer`, `pendencias`, `assets` | recibo, relatórios, log, Ordem do dia, anexos |
| Menu: `.stages`, `o40MenuPrep` | grupo novo "Financeiro" e chamar `o40MenuPrep()` de novo |
| ganchos | iniciar → iniciarOnda41; clique → o41Click antes de o40Click; change → o41Change; route → ligarOnda41; `escrever` embrulhado para o mês fechado |

Coleções e campos novos:
- `fin_contas` {nome, tipo: caixa|banco|aplicacao, banco, agencia, numero, saldoInicial, formas[], ativa, ordem}. Virtuais: `_principal` (sem contas cadastradas) e `_transito`.
- `fin_transf` {de, para, valor, data, desc, origem: manual|repasse, repasseId, por}.
- `fin_repasses/{remessaId}` {tipo, comp, bruto, taxa, liquido, creditado, diferenca, data, conta, em, por}.
- `fin_extrato` {conta, data, valor, desc, fitid, importId, conc: {tipo: mov|lanc|ignorado, ref} | null}.
- `fornecedores` {nome, doc, contato, tel, pix, cat, ativo}.
- `fin_fechamentos/{AAAA-MM}` {fechado, em, por, saldos{conta:valor}, totais, reaberturas[{em, por, motivo}]}.
- `fin_orcamento/{AAAA}` {itens{cat:{tipo, mensal}}}.
- `app_config/fin_categorias` {in[], out[], areas[]}.
- `app_config/integracoes` {extrato:{provedor, ativo}, pix:{provedor, ativo}, boleto:{provedor, ativo}} (sem segredos).
- `fin_config/geral` ganha `repasseDesde`, `taxaFolhaPct`, `aprovarAcima`.
- `fin_lanc` ganha `conta`, `fornecedorId`, `area`, `anexo{assetId,url,ct,nome}`, `parc{n,de,grupo}`, `aprov{st,por,em,motivo}`, `terceiro`, `esperado`, `conc`. Itens de `fin_mens` ganham `conta`.
- `fin_lanc` novos: `rp-<terceiro>-<mês>` (fatura do terceiro, saída, origem repasse), `tx-<remessa>` (taxa administrativa, saída, origem taxa), `df-<remessa>` (diferença do repasse).

Fora do index.html:
- `api/banco-extrato.js` e `api/pix-webhook.js`: stubs na Vercel com o contrato documentado, respondem 501 enquanto não houver credenciais.
