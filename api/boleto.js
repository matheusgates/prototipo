// Boleto registrado (emissão e consulta). Roda na Vercel: POST /api/boleto (emitir) e GET /api/boleto?id=... (consultar).
//
// PRONTO PARA RECEBER A INTEGRAÇÃO: enquanto as variáveis abaixo não existirem, responde 501 e a cobrança por
// boleto continua como hoje (arquivo/planilha de boletos pagos em Cobrança).
//
// Variáveis de ambiente:
//   BOLETO_PROVEDOR       ex.: "banese", "asaas", "efi", "inter"
//   BOLETO_CLIENT_ID      credenciais do provedor
//   BOLETO_CLIENT_SECRET
//   EMAIL_TOKEN           senha de envio da equipe (cabeçalho x-envio-token)
//
// Emitir (POST) — corpo: { associadoId, nome, cpf, valor, vencimento: "AAAA-MM-DD", referencia: "mensalidade 2026-11" }
// Resposta: { id, linhaDigitavel, codigoBarras, pdfUrl, pixCopiaECola? }
// Consultar (GET ?id=) — resposta: { id, status: "aberto"|"pago"|"cancelado", pagoEm?, valorPago? }
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const { BOLETO_PROVEDOR, BOLETO_CLIENT_ID, BOLETO_CLIENT_SECRET, EMAIL_TOKEN } = process.env;
  if (!BOLETO_PROVEDOR || !BOLETO_CLIENT_ID || !BOLETO_CLIENT_SECRET) return res.status(501).json({ erro: "Boleto registrado ainda não configurado." });
  if (!EMAIL_TOKEN || req.headers["x-envio-token"] !== EMAIL_TOKEN) return res.status(401).json({ erro: "Senha de envio incorreta." });
  return res.status(501).json({ erro: `Provedor "${BOLETO_PROVEDOR}" ainda não implementado.` });
};
