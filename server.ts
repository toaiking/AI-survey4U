import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

export const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory simple storage for survey responses
let responses: any[] = [];

// Helper to send email to user
async function sendSurveyEmail(survey: any) {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER || "toaiking@gmail.com";
  const pass = process.env.SMTP_PASS || "naop mkni hkzl unoa";
  const targetEmail = process.env.RECEIVER_EMAIL || process.env.SMTP_USER || "toaiking@gmail.com";

  if (!host || !user || !pass) {
    console.log("⚠️ SMTP settings are missing in environment. Email simulated.");
    return { 
      success: false, 
      reason: "Thiếu cấu hình SMTP trong Secrets. Vui lòng thêm SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS." 
    };
  }

  try {
    let transporterOptions: any = {
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false
      }
    };

    // Nếu là Gmail, sử dụng cấu hình 'service: gmail' tích hợp sẵn của Nodemailer cực kỳ ổn định, tự xử lý SSL/TLS
    if (host.toLowerCase().includes("gmail") || user.toLowerCase().includes("gmail.com")) {
      transporterOptions = {
        service: "gmail",
        auth: {
          user,
          pass,
        },
        tls: {
          rejectUnauthorized: false
        }
      };
    }

    const transporter = nodemailer.createTransport(transporterOptions);

    const aiToolsHtml = Object.entries(survey.aiTools)
      .map(([tool, lvl]) => `<li><strong>${tool.toUpperCase()}</strong>: ${lvl === 'never' ? 'Chưa từng' : lvl === 'basic' ? 'Biết qua' : 'Dùng thường xuyên'}</li>`)
      .join("");

    const accountsHtml = (survey.accounts || []).map((acc: string) => `<li>${acc}</li>`).join("") || "<li>Không có tài khoản nào</li>";
    const devicesHtml = (survey.devices || []).map((dev: string) => `<li>${dev}</li>`).join("") || "<li>Không rõ</li>";

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
        <div style="text-align: center; margin-bottom: 25px;">
          <div style="display: inline-block; padding: 10px 20px; background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 9999px; color: #15803d; font-weight: bold; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">
            Khảo Sát Khóa Học AI Thực Chiến
          </div>
          <h2 style="color: #4f46e5; margin-top: 15px; margin-bottom: 5px; font-size: 24px; font-weight: 800;">Học Viên Mới Đăng Ký</h2>
          <p style="font-size: 14px; color: #64748b; margin-top: 0;">Thông tin chi tiết bảng khảo sát trước khóa học</p>
        </div>
        
        <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 13px; font-weight: 600; width: 140px;">Họ và tên:</td>
              <td style="padding: 8px 0; color: #0f172a; font-size: 14px; font-weight: 700;">${survey.fullName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 13px; font-weight: 600;">Số điện thoại:</td>
              <td style="padding: 8px 0; color: #334155; font-size: 14px; font-weight: 500;">${survey.phoneNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 13px; font-weight: 600;">Mức độ Tech:</td>
              <td style="padding: 8px 0; color: #b45309; font-size: 14px; font-weight: 700;">Mức ${survey.techLevel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 13px; font-weight: 600;">Tiếng Anh:</td>
              <td style="padding: 8px 0; color: #334155; font-size: 14px; font-weight: 500;">
                ${survey.englishDifficulty === 'none' ? 'Không vấn đề' : survey.englishDifficulty === 'some' ? 'Hơi khó khăn' : 'Rất khó khăn'}
              </td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="color: #0f172a; font-size: 14px; font-weight: 700; border-left: 3px solid #4f46e5; padding-left: 8px; margin-bottom: 10px;">Thiết bị mang theo lớp:</h3>
          <ul style="margin: 0; padding-left: 20px; color: #334155; font-size: 13px; line-height: 1.6;">
            ${devicesHtml}
          </ul>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="color: #0f172a; font-size: 14px; font-weight: 700; border-left: 3px solid #4f46e5; padding-left: 8px; margin-bottom: 10px;">Mức độ quen thuộc với các công cụ AI:</h3>
          <ul style="margin: 0; padding-left: 20px; color: #334155; font-size: 13px; line-height: 1.6;">
            ${aiToolsHtml}
          </ul>
        </div>

        <div style="margin-bottom: 20px;">
          <h3 style="color: #0f172a; font-size: 14px; font-weight: 700; border-left: 3px solid #4f46e5; padding-left: 8px; margin-bottom: 10px;">Tài khoản sẵn có:</h3>
          <ul style="margin: 0; padding-left: 20px; color: #334155; font-size: 13px; line-height: 1.6;">
            ${accountsHtml}
          </ul>
        </div>

        <div style="margin-bottom: 25px;">
          <h3 style="color: #0f172a; font-size: 14px; font-weight: 700; border-left: 3px solid #4f46e5; padding-left: 8px; margin-bottom: 10px;">Kỳ vọng cụ thể đối với khóa học:</h3>
          <div style="background-color: #f1f5f9; border-radius: 8px; padding: 15px; font-style: italic; color: #334155; font-size: 13px; line-height: 1.6;">
            "${survey.expectations}"
          </div>
        </div>

        <div style="text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 30px;">
          <p style="font-size: 11px; color: #94a3b8; margin: 0;">Báo cáo gửi tự động từ hệ thống AI Thực Tế.</p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"BTC Khóa Học AI" <${user}>`,
      to: targetEmail,
      subject: `[Khảo sát AI] Học viên mới: ${survey.fullName} - Mức ${survey.techLevel}`,
      html: htmlContent,
    });

    console.log(`✅ Email sent successfully to ${targetEmail} for ${survey.fullName}`);
    return { success: true };
  } catch (error: any) {
    console.error("❌ Error sending email through SMTP:", error);
    return { success: false, reason: error.message };
  }
}

// API to get all survey responses
app.get("/api/surveys", (req, res) => {
  res.json({
    responses,
    smtpConfigured: !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
    smtpInfo: {
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      user: process.env.SMTP_USER || "toaiking@gmail.com",
      hasPass: !!process.env.SMTP_PASS,
      targetEmail: process.env.RECEIVER_EMAIL || process.env.SMTP_USER || "toaiking@gmail.com",
      isDefaultGmail: !process.env.SMTP_USER || process.env.SMTP_USER === "toaiking@gmail.com"
    }
  });
});

// API to submit a new survey response
app.post("/api/surveys", async (req, res) => {
  const data = req.body;
  if (!data.fullName || !data.phoneNumber) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newResponse = {
    ...data,
    id: `resp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    timestamp: new Date().toISOString()
  };

  responses.unshift(newResponse);

  // Send the email notification in background
  const emailResult = await sendSurveyEmail(newResponse);

  res.status(201).json({
    response: newResponse,
    emailResult
  });
});

// API to seed database with responses
app.post("/api/surveys/seed", (req, res) => {
  const seed = req.body.seed || [];
  // Deduplicate on full name
  const beforeCount = responses.length;
  seed.forEach((item: any) => {
    if (!responses.some(r => r.fullName === item.fullName)) {
      responses.push({
        ...item,
        id: item.id || `resp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        timestamp: item.timestamp || new Date().toISOString()
      });
    }
  });

  res.json({ success: true, countAdded: responses.length - beforeCount, total: responses.length });
});

// API to clear all responses
app.post("/api/surveys/clear", (req, res) => {
  responses = [];
  res.json({ success: true });
});

// API to test SMTP connection and send a test email
app.post("/api/surveys/test-email", async (req, res) => {
  const sampleSurvey = {
    fullName: "Học Viên Thử Nghiệm (Test)",
    phoneNumber: "0999999999",
    techLevel: 3,
    englishDifficulty: "some",
    devices: ["PC/Laptop Windows"],
    aiTools: {
      chatgpt: "basic",
      gemini: "never",
      claude: "never",
      canva: "never"
    },
    accounts: ["chatgpt"],
    expectations: "Đây là email kiểm tra hệ thống kết nối SMTP tự động từ thiết lập AI Studio của bạn."
  };

  const result = await sendSurveyEmail(sampleSurvey);
  if (result.success) {
    res.json({ 
      success: true, 
      message: `Đã gửi email thử nghiệm thành công tới địa chỉ ${process.env.RECEIVER_EMAIL || process.env.SMTP_USER || "toaiking@gmail.com"}!` 
    });
  } else {
    res.status(500).json({ 
      success: false, 
      error: result.reason || "Lỗi không xác định khi kết nối SMTP" 
    });
  }
});

// API to delete an individual response
app.delete("/api/surveys/:id", (req, res) => {
  const { id } = req.params;
  responses = responses.filter(r => r.id !== id);
  res.json({ success: true });
});

// Serve static assets and SPA fallback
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

if (process.env.VERCEL !== "1") {
  startServer();
}
