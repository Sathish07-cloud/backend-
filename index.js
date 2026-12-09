require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const data = require("./db/db");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/task");
const userRoutes = require("./routes/user");

const app = express();

const defaultOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://sri-eshwar-final-project-frontend-2.vercel.app",
];

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins]);

app.set("trust proxy", 1);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/task", taskRoutes);
app.use("/api/v1/user", userRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "The data is running properly",
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  data
    .connect()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`APP is running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.log("Not able to connect:", err.message);
    });
}

module.exports = app;
