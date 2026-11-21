import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/dbConfig.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.get("/", (req, res) => {
  res.send(
    "<body style='background-color: #000000;'><h1 style='color: #ffffff;'>Hello, World!</h1></body>",
  );
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  connectDB();
});