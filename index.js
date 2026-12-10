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
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([...defaultOrigins, ...configuredOrigins]);
const isProduction =
  process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.set("trust proxy", 1);
app.use(cors(corsOptions));

app.use((req, res, next) => {
  if (!isProduction) {
    return next();
  }

  const host = req.headers.host || "";
  const isLocalHost =
    host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const proto = req.headers["x-forwarded-proto"];
  const isHttps = req.secure || proto === "https";

  res.setHeader(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );

  if (!isLocalHost && !isHttps) {
    return res.redirect(301, `https://${host}${req.originalUrl}`);
  }

  return next();
});

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
