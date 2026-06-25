# 📋 Khảo Sát Khóa Học AI Thực Tế

Trang khảo sát học viên – gửi kết quả thẳng về Gmail, deploy trên Vercel.

## 🚀 Deploy lên Vercel (3 bước)

### Bước 1: Push lên GitHub
```bash
git init
git add .
git commit -m "init: survey app"
git remote add origin https://github.com/YOUR_USERNAME/ai-survey.git
git push -u origin main
```

### Bước 2: Import vào Vercel
1. Vào [vercel.com](https://vercel.com) → **Add New Project**
2. Chọn repo vừa tạo
3. Vercel tự detect framework là Vite → nhấn **Deploy**

### Bước 3: Thêm Environment Variables
Trong Vercel Dashboard → Settings → **Environment Variables**, thêm:

| Key | Value |
|-----|-------|
| `SMTP_USER` | `toaiking@gmail.com` |
| `SMTP_PASS` | `tvcr ceze zsao boqq` |
| `RECEIVER_EMAIL` | `toaiking@gmail.com` |

→ Nhấn **Redeploy** để áp dụng.

## ✅ Kết quả
- Học viên điền form → nhấn gửi → email đến `toaiking@gmail.com` ngay lập tức
- Dashboard giảng viên xem tất cả phản hồi (footer của trang)
