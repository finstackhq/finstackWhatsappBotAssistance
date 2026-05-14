const express = require("express");
const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

// WhatsApp webhook route
const whatsappRoute = require("./src/route/whatsappRoute");
app.use("/", whatsappRoute);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Finstack WhatsApp bot server running on port ${PORT}`);
});
