require("dotenv").config();
const express = require("express");
const cors = require("cors");
const paymentsRouter = require("./routes/payments");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/payments", paymentsRouter);

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);
});
