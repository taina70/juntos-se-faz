const crypto = require("crypto");

// Como não temos as credenciais reais, forçamos o uso do Mock
const IS_MOCK = true;

async function createPixPayment({ outTradeNo, amount, customer }) {
  if (!IS_MOCK) {
    // Aqui ficaria o código real de integração com a Juntos Se Faz / Pagsmile
    throw new Error("Integração real não configurada.");
  }

  console.log(
    `[MOCK GATEWAY] Gerando PIX simulado para ${customer.name} no valor de R$ ${amount}`,
  );

  // Simulando um pequeno delay de rede (como se estivesse chamando a API externa)
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Gerando um ID no padrão do gateway (ex: payments_123456789)
  const paymentId = `payments_${crypto.randomBytes(8).toString("hex")}`;

  // Simulando o QR Code (Aqui seria o payload EMV real do PIX)
  // Isso é apenas uma string de exemplo formatada como PIX
  const qrCodePayload = `00020126580014br.gov.bcb.pix0136${paymentId}5204000053039865405${amount.toFixed(2)}5802BR5913${customer.name.substring(0, 13).toUpperCase()}6008BRASILIA62070503***6304ABCD`;

  // URL de um QR Code falso para facilitar os testes no frontend
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrCodePayload)}`;

  return {
    id: paymentId,
    status: "pending", // Status inicial sempre pendente
    qr_code: qrCodePayload,
    qr_code_url: qrCodeUrl,
    pay_url: `https://checkout.mock.com/pay/${paymentId}`,
    amount: amount,
  };
}

// Simulando a consulta de status (para o frontend fazer o polling)
async function checkPaymentStatus(paymentId) {
  // Aqui nós poderíamos simular uma lógica de "após 30 segundos, vira pago"
  // Mas por enquanto, vamos retornar pendente.
  // Em um caso real, consultaríamos a API do gateway.
  return { status: "pending" };
}

module.exports = { createPixPayment, checkPaymentStatus };
