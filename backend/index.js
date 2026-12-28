import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import graph from "./graph.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.post("/chat", async (req, res) => {
  try {
    const query = req.body?.query;

    if (typeof query !== "string" || query.trim().length === 0) {
      return res.status(400).json({
        error: "Query must be a non-empty string",
      });
    }

    const aiMsg = await graph.invoke({
      messages: [{ role: "user", content: query }],
    });
    const response = aiMsg.messages[aiMsg.messages.length - 1]?.content;

    return res.json({
      response,
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Something went wrong",
    });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server is running at ${port}`);
});
