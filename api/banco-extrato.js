// Extrato da conta pela API do banco (Financeiro › Conferir extrato › "Buscar pela API do banco").
// Roda como função do servidor na Vercel: GET /api/banco-extrato?agencia=...&conta=...&de=AAAA-MM-DD&ate=AAAA-MM-DD
//
// PRONTO PARA RECEBER A INTEGRAÇÃO: enquanto as variáveis abaixo não existirem, responde 501 e o app
// continua usando o arquivo OFX/CSV. Para ligar, preencha buscarNoBanco() com a chamada do provedor escolhido
// e marque "O servidor já tem as credenciais" em Financeiro › Ajustes › Integrações.
//
// Variáveis de ambiente (Vercel › Settings › Environment Variables). Nunca coloque chave no código nem no app.
//   BANCO_PROVEDOR      ex.: "banese", "bb", "inter", "openfinance"
//   BANCO_CLIENT_ID     credenciais da API do banco
//   BANCO_CLIENT_SECRET
//   BANCO_CERT_PEM      (se o banco exigir certificado mTLS) conteúdo do certificado
//   BANCO_KEY_PEM       chave do certificado
//   EMAIL_TOKEN         a mesma senha de envio do e-mail: a equipe digita uma vez no app (cabeçalho x-envio-token)
//
// Resposta esperada pelo app (formato normalizado, igual ao que sai do OFX):
//   { "linhas": [ { "data": "2026-11-10", "valor": 134.00, "desc": "PIX RECEBIDO FULANO", "fitid": "id-único-do-banco" } ] }
//   valor positivo = crédito, negativo = débito. fitid evita importar a mesma linha duas vezes.
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ erro: "Use GET." });
  const { BANCO_PROVEDOR, BANCO_CLIENT_ID, BANCO_CLIENT_SECRET, EMAIL_TOKEN } = process.env;
  if (!BANCO_PROVEDOR || !BANCO_CLIENT_ID || !BANCO_CLIENT_SECRET) return res.status(501).json({ erro: "Integração com o banco ainda não configurada." });
  if (!EMAIL_TOKEN || req.headers["x-envio-token"] !== EMAIL_TOKEN) return res.status(401).json({ erro: "Senha de envio incorreta." });
  const { agencia = "", conta = "", de = "", ate = "" } = req.query || {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(de) || !/^\d{4}-\d{2}-\d{2}$/.test(ate)) return res.status(400).json({ erro: "Período inválido." });
  try {
    const linhas = await buscarNoBanco({ provedor: BANCO_PROVEDOR, agencia, conta, de, ate });
    return res.status(200).json({ linhas });
  } catch (e) {
    return res.status(502).json({ erro: (e && e.message) || "O banco não respondeu." });
  }
};

// Ponto único de integração: trocar pelo SDK ou pela chamada HTTP do provedor.
// Deve devolver [{ data, valor, desc, fitid }].
async function buscarNoBanco({ provedor }) {
  throw new Error(`Provedor "${provedor}" ainda não implementado.`);
}
