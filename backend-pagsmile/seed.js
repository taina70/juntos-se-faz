const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const mockPayments = [
  {
    out_trade_no: "pedido_seed_001",
    trade_no: "payments_seed_001",
    status: "PAID",
    amount: 149.9,
    customer_name: "Ana Silva",
    customer_email: "ana.silva@email.com",
    customer_cpf: "11122233344",
    qr_code: "00020126580014br.gov.bcb.pix...",
    qr_code_url:
      "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Seed1",
    pay_url: "https://checkout.mock.com/pay/seed1",
  },
  {
    out_trade_no: "pedido_seed_002",
    trade_no: "payments_seed_002",
    status: "PENDING",
    amount: 29.9,
    customer_name: "Carlos Souza",
    customer_email: "carlos.souza@email.com",
    customer_cpf: "55566677788",
    qr_code: "00020126580014br.gov.bcb.pix...",
    qr_code_url:
      "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Seed2",
    pay_url: "https://checkout.mock.com/pay/seed2",
  },
  {
    out_trade_no: "pedido_seed_003",
    trade_no: "payments_seed_003",
    status: "EXPIRED",
    amount: 99.0,
    customer_name: "Mariana Costa",
    customer_email: "mariana.costa@email.com",
    customer_cpf: "99988877766",
    qr_code: "00020126580014br.gov.bcb.pix...",
    qr_code_url:
      "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=Seed3",
    pay_url: "https://checkout.mock.com/pay/seed3",
  },
];

async function seed() {
  try {
    // Verifica se já existem pagamentos para não duplicar toda vez que subir
    const res = await pool.query("SELECT COUNT(*) FROM payments");
    if (parseInt(res.rows[0].count) > 0) {
      console.log("O banco já possui dados. Seed ignorado.");
      return;
    }

    const insertQuery = `
      INSERT INTO payments (out_trade_no, trade_no, status, amount, customer_name, customer_email, customer_cpf, qr_code, qr_code_url, pay_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    `;

    for (const p of mockPayments) {
      await pool.query(insertQuery, [
        p.out_trade_no,
        p.trade_no,
        p.status,
        p.amount,
        p.customer_name,
        p.customer_email,
        p.customer_cpf,
        p.qr_code,
        p.qr_code_url,
        p.pay_url,
      ]);
    }

    console.log("✅ Seed de pagamentos executado com sucesso!");
  } catch (err) {
    console.error("❌ Erro ao executar seed:", err);
  } finally {
    pool.end();
  }
}

seed();
