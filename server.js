import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Anthropic from "@anthropic-ai/sdk";

dotenv.config();

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_URL || "*", // 배포 후 Vercel 도메인으로 제한 권장
}));
app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.get("/", (req, res) => {
  res.send("챗봇 백엔드가 정상적으로 동작 중입니다.");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body; // [{role: "user", content: "..."}]

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages 배열이 필요합니다." });
    }

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: messages,
    });

    const replyText = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    res.json({ reply: replyText });
  } catch (error) {
    console.error("Chat API 에러:", error);
    res.status(500).json({ error: "챗봇 응답 생성 중 오류가 발생했습니다." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
});