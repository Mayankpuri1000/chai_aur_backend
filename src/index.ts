import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./config/dbConfig.js";
import cors from "cors";
import cookieParser from "cookie-parser";

// Import routes and controllers
import { userRouter } from "./routes/user.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

//CORS Configuration
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
})); 

// Basic middleware to parse JSON requests
app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Routes configuration
app.use("/api/v1/users", userRouter);

app.get("/", (req, res) => {
  res.send(
    "<body style='background-color: #000000;'><h1 style='color: #ffffff;'>Hello, World!</h1></body>",
  );
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  connectDB();
});