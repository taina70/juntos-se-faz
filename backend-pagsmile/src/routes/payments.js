const express = require("express");
const crypto = require("crypto");
const db = require("../db");
const { createPixPayment } = require("../services/gateway");

const router = express.Router();

router.post("/", async (req, res) => {
  const { name, email, cpf, amount } = req.body;

  if (!name || !email || !cpf || !amount) {
    return res
      .status(400)
      .json({ error: "Preencha nome, e-mail, CPF e valor." });
  }

  const cpfDigits = cpf.replace(/\D/g, "");
  if (cpfDigits.length !== 11) {
    return res.status(400).json({ error: "CPF inválido." });
  }

  const outTradeNo = `pedido_${crypto.randomUUID()}`;

  try {
    // Chama o Mock do Gateway
    const gatewayResponse = await createPixPayment({
      outTradeNo,
      amount,
      customer: { name, email, cpf: cpfDigits },
    });

    // Inserção no PostgreSQL
    const insertQuery = `
      INSERT INTO payments (out_trade_no, trade_no, status, amount, customer_name, customer_email, customer_cpf, qr_code, qr_code_url, pay_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;
    const values = [
      outTradeNo,
      gatewayResponse.id,
      gatewayResponse.status,
      amount,
      name,
      email,
      cpfDigits,
      gatewayResponse.qr_code,
      gatewayResponse.qr_code_url,
      gatewayResponse.pay_url,
    ];

    const result = await db.query(insertQuery, values);
    const record = result.rows[0];

    return res.status(201).json({
      id: record.id,
      out_trade_no: record.out_trade_no,
      qr_code: record.qr_code,
      qr_code_url: record.qr_code_url,
      pay_url: record.pay_url,
      status: record.status,
    });
  } catch (err) {
    console.error("Erro ao criar pagamento:", err.message);
    return res.status(500).json({ error: "Erro ao processar pagamento." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM payments WHERE id = $1", [
      req.params.id,
    ]);
    const record = result.rows[0];

    if (!record)
      return res.status(404).json({ error: "Pagamento não encontrado." });

    return res.json({
      id: record.id,
      out_trade_no: record.out_trade_no,
      status: record.status,
      qr_code: record.qr_code,
      qr_code_url: record.qr_code_url,
      pay_url: record.pay_url,
      amount: record.amount,
    });
  } catch (err) {
    return res.status(500).json({ error: "Erro ao buscar pagamento." });
  }
});

module.exports = router;
