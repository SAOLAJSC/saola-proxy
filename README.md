# SAOLA AI Booth Designer — Vercel Proxy

Backend proxy bảo vệ Anthropic API key, dùng Claude phân tích yêu cầu thiết kế gian hàng.

## Cấu trúc
```
saola-proxy/
├── api/
│   └── generate-prompt.js   ← Edge Function chính
├── vercel.json              ← Cấu hình Vercel
└── README.md
```

## Deploy lên Vercel

### Bước 1: Tạo repo GitHub
1. Vào github.com → New repository
2. Đặt tên: `saola-proxy`
3. Public hoặc Private đều được
4. Upload 3 file này lên

### Bước 2: Import vào Vercel
1. Vào vercel.com → "Add New Project"
2. Import repo `saola-proxy` từ GitHub
3. Bấm Deploy (không cần cấu hình gì thêm)

### Bước 3: Thêm API Key
1. Vào project vừa deploy → Settings → Environment Variables
2. Thêm:
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-api03-...` (key của bạn)
3. Bấm Save → Redeploy

### Bước 4: Lấy URL
Sau deploy sẽ có URL dạng: `https://saola-proxy.vercel.app`
Endpoint: `https://saola-proxy.vercel.app/api/generate-prompt`

## Test thử
```bash
curl -X POST https://saola-proxy.vercel.app/api/generate-prompt \
  -H "Content-Type: application/json" \
  -d '{"userPrompt":"gian hàng 3x3m màu xanh","style":"Maxima Standard","size":"3×3m","light":"Daylight natural","camera":"Perspective 35°"}'
```
