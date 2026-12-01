const express = require("express");
const app = express();
const data = require("./db/db");
data.connect();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: "*",
  }),
);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "The data is running properly",
  });
});

app.listen(20000, async () => {
  console.log("APP is running");
});
