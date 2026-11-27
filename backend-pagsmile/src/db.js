const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Cria a tabela se não existir
const initDb = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      out_trade_no VARCHAR(255) UNIQUE NOT NULL,
      trade_no VARCHAR(255),
      status VARCHAR(50) DEFAULT 'PENDING',
      amount NUMERIC(10, 2) NOT NULL,
      customer_name VARCHAR(255),
      customer_email VARCHAR(255),
      customer_cpf VARCHAR(14),
      qr_code TEXT,
      qr_code_url TEXT,
      pay_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(query);
    console.log("✅ Tabela payments pronta no PostgreSQL");
  } catch (err) {
    console.error("❌ Erro ao criar tabela:", err);
  }
};

initDb();

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
