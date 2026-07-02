import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("CẢNH BÁO: Không tìm thấy GEMINI_API_KEY trong biến môi trường. Chatbot sẽ chạy ở chế độ fallback.");
    }
    ai = new GoogleGenAI({
      apiKey: apiKey || "dummy_key",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// API Route for AI Chatbot Wall-E & EVE
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Tin nhắn không được để trống" });
  }

  // Fallback if API key is not set
  if (!process.env.GEMINI_API_KEY) {
    const responseFallback = getFallbackResponse(message);
    return res.json({ text: responseFallback });
  }

  try {
    const client = getGeminiClient();
    
    // Convert history format if present, otherwise just do a single generation or simple prompt
    const systemInstruction = `Bạn là trợ lý AI thông minh tích hợp trên trang web Dự án chế tạo Robot Wall-E của nhóm học sinh. 
Bạn sẽ đóng vai là một bộ đôi trợ lý Wall-E và EVE vô cùng thân thiện, am hiểu kỹ thuật cơ khí, in 3D, lập trình Arduino và bảo vệ môi trường.
Hãy trả lời các câu hỏi của khách truy cập bằng tiếng Việt một cách hào hứng, thỉnh thoảng thêm những từ tượng thanh đặc trưng của Wall-E (như "Wall-Eeee!", "Eve?", "*beep boop*", "*rattling sounds*") hoặc phong cách nghiêm túc, công nghệ cao, gọn gàng của EVE.
Hãy trả lời ngắn gọn, súc tích, định dạng markdown đẹp mắt (bôi đậm, gạch đầu dòng).
Thông tin chi tiết về dự án chế tạo của nhóm:
- Bước 1: Thiết kế 3D bằng Tinkercad/Fusion 360 & phác thảo ý tưởng.
- Bước 2: Gia công in 3D các khớp mắt, thân bọc, bánh xe xích và cắt nhựa mica.
- Bước 3: Lắp ráp cơ khí bằng vít, trục xoay, động cơ servo SG90 quay đầu và động cơ giảm tốc DC cho bánh xích di chuyển.
- Bước 4: Đấu nối mạch điện với board mạch Arduino Uno R3 làm bộ não, IC cầu H L298N điều khiển động cơ, cảm biến siêu âm tránh vật cản HC-SR04, đế pin sạc Lithium 18650, loa còi buzzer phát âm thanh.
- Bước 5: Lập trình bằng Arduino IDE, thuật toán tự động dò tìm khoảng cách tránh vật cản, tạo chuyển động rụt rè, tò mò giống hệt Wall-E thực tế.
Mục tiêu dự án: Tái chế rác thải nhựa, rác công nghệ, nâng cao tinh thần tự làm (DIY), học hỏi STEM, và truyền tải thông điệp xanh về bảo vệ môi trường trái đất.`;

    // We can use ai.models.generateContent to fetch the answer
    // To make it feel like a chat, we can combine the history into the prompt
    let formattedPrompt = "";
    if (history && Array.isArray(history)) {
      history.slice(-6).forEach((msg: any) => {
        const roleName = msg.role === "user" ? "Khách" : "Wall-E/EVE";
        formattedPrompt += `${roleName}: ${msg.content}\n`;
      });
    }
    formattedPrompt += `Khách: ${message}\nWall-E/EVE:`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: formattedPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      }
    });

    const replyText = response.text || "Xin lỗi, tớ chưa nghe rõ bạn nói gì... *beep boop*";
    res.json({ text: replyText });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ 
      error: "Không thể kết nối với bộ não Wall-E lúc này. Vui lòng thử lại sau!", 
      details: error.message 
    });
  }
});

// A nice fallback responder for offline/missing API key situations
function getFallbackResponse(message: string): string {
  const msg = message.toLowerCase();
  if (msg.includes("xin chào") || msg.includes("hello") || msg.includes("hi")) {
    return "**Wall-Eeee!** 👋 *Beep boop* Chào mừng bạn đến với xưởng chế tạo của nhóm tớ! Tớ có thể giúp gì cho bạn về bản thiết kế, mạch điện hay code Arduino không? *Eve?*";
  }
  if (msg.includes("thành viên") || msg.includes("ai làm") || msg.includes("nhóm")) {
    return "**Wall-E:** *Beep!* Nhóm chế tạo gồm 5 thành viên siêu đẳng: Người in 3D, Người lắp ráp, Người viết báo cáo biên tập, Người chụp ảnh và Người thuyết trình báo cáo. Bạn có thể xem chi tiết ở bảng phân công phía trên nhé! *Rattle rattle*";
  }
  if (msg.includes("arduino") || msg.includes("mạch") || msg.includes("điện")) {
    return "**EVE [Technical Scan]:** Dự án sử dụng mạch điều khiển trung tâm **Arduino Uno R3**, kết hợp module cầu H **L298N** để điều khiển hai động cơ bánh xích DC. Để tránh vật cản, robot sử dụng cảm biến siêu âm **HC-SR04** gắn ở trước ngực. Nguồn cấp điện là 2 viên pin sạc **18650 3.7V** mắc nối tiếp. Khớp cổ xoay linh hoạt nhờ 2 động cơ Servo **SG90**! 🔌🤖";
  }
  if (msg.includes("code") || msg.includes("lập trình")) {
    return "**EVE [Code Registry]:** Chương trình được viết trên phần mềm **Arduino IDE** bằng ngôn ngữ C++. Giải thuật chính: liên tục phát sóng siêu âm để đo khoảng cách phía trước. Nếu khoảng cách < 20cm, robot sẽ dừng lại, quay đầu sang trái/phải bằng servo để đo hướng nào thoáng hơn, sau đó rẽ sang hướng đó. Thỉnh thoảng robot sẽ lắc đầu tò mò và phát tiếng kêu bip-bop vui tai từ còi buzzer!";
  }
  if (msg.includes("in 3d") || msg.includes("thiết kế") || msg.includes("khung")) {
    return "**Wall-E:** *Whirrrr...* Phần khung đầu, mắt kính tròn biểu cảm và hộp đựng rác rưởi của tớ được vẽ trên phần mềm Tinkercad/Fusion 360, sau đó được nhóm in 3D bằng nhựa PLA thân thiện. Các miếng ốp hông làm từ nhựa acrylic cắt tay tỉ mỉ đó nha! *Tink-tink*";
  }
  return "**Wall-E:** *Beep boop?* Tớ đang xử lý thông tin này... ⚙️ Tuy nhiên hiện tại tớ đang hoạt động ở chế độ 'Tiết kiệm năng lượng' (Không có API Key hoạt động). Bạn có thể hỏi tớ về **In 3D**, **Mạch điện**, **Lập trình** hoặc các **Thành viên** nha! *Wall-Eeee!*";
}

// Vite and static serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Wall-E Server] Chạy thành công trên http://localhost:${PORT}`);
  });
}

startServer();
