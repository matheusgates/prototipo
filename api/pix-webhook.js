// PIX com baixa automática: o banco (ou o intermediador) chama este endereço quando um PIX cai.
// Roda como função do servidor na Vercel: POST /api/pix-webhook
//
// PRONTO PARA RECEBER A INTEGRAÇÃO: enquanto as variáveis abaixo não existirem, responde 501.
// Para ligar:
//   1. Cadastrar a URL https://<seu-domínio>/api/pix-webhook no painel do provedor de PIX.
//   2. Preencher as variáveis de ambiente na Vercel.
//   3. Implementar validarAssinatura() e gravarBaixa() abaixo. A baixa precisa de um banco de dados no servidor
//      (o protótipo guarda os dados no navegador/artifact, que o servidor não alcança). O registro gravado deve
//      marcar a mensalidade como paga: fin_mens/<AAAA-MM>.itens.<associadoId> = { status:"pago", pagoEm, pagForma:"PIX", conta }.
//   4. Marcar "O servidor já tem as credenciais" em Financeiro › Ajustes › Integrações.
//
// Como achar a mensalidade: o app gera o QR com o txid MENS<AAAAMM><matrícula só com letras e números> (tela de pagamento do app, função pixPayload no index.html).
//
// Variáveis de ambiente:
//   PIX_PROVEDOR        ex.: "banese", "asaas", "efi", "mercadopago", "inter"
//   PIX_WEBHOOK_SECRET  segredo para validar a assinatura do aviso
//
// Corpo esperado (normalizado; cada provedor manda no seu formato, converter em lerAviso()):
//   { "pix": [ { "txid": "MENS2026110001", "valor": 134.00, "horario": "2026-11-10T14:03:00-03:00", "endToEndId": "E000..." } ] }
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ erro: "Use POST." });
  const { PIX_PROVEDOR, PIX_WEBHOOK_SECRET } = process.env;
  if (!PIX_PROVEDOR || !PIX_WEBHOOK_SECRET) return res.status(501).json({ erro: "PIX automático ainda não configurado." });
  if (!validarAssinatura(req, PIX_WEBHOOK_SECRET)) return res.status(401).json({ erro: "Assinatura inválida." });
  try {
    const avisos = lerAviso(PIX_PROVEDOR, req.body);
    for (const a of avisos) await gravarBaixa(a);
    return res.status(200).json({ recebidos: avisos.length });
  } catch (e) {
    return res.status(500).json({ erro: (e && e.message) || "Falha ao processar o aviso." });
  }
};

function validarAssinatura(req, segredo) { return false; }
function lerAviso(provedor, corpo) { return (corpo && Array.isArray(corpo.pix) ? corpo.pix : []); }
async function gravarBaixa(aviso) { throw new Error("Gravação da baixa ainda não implementada (precisa do banco de dados do servidor)."); }
