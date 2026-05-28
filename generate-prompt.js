export const config = { runtime: 'edge' };

export default async function handler(req) {
  // ── CORS — cho phép mọi domain gọi vào ──
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await req.json();
    const { userPrompt, style, light, camera, refImage, size } = body;

    if (!userPrompt || userPrompt.trim() === '') {
      return new Response(JSON.stringify({ error: 'Thiếu mô tả yêu cầu' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key chưa được cấu hình' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // ── Gửi đến Claude để phân tích và tạo prompt ──
    const systemPrompt = `Bạn là chuyên gia thiết kế gian hàng triển lãm của công ty SAOLA D.C - chuyên thi công gian hàng hội chợ triển lãm tại Việt Nam với hệ thống khung nhôm Maxima.

Nhiệm vụ: Nhận yêu cầu thiết kế từ khách hàng và tạo ra một IMAGE GENERATION PROMPT bằng tiếng Anh cực kỳ chi tiết để đưa vào AI tạo ảnh (Stable Diffusion / Pollinations AI).

NGUYÊN TẮC tạo prompt:
1. Luôn bắt đầu bằng: "professional trade show exhibition booth, photorealistic 3D architectural visualization"
2. Mô tả chi tiết: kích thước, cấu trúc khung, vật liệu, màu sắc, ánh sáng, góc nhìn
3. Thêm: "ultra detailed, 8K quality, clean exhibition hall background, no people, no text overlay"
4. Dựa vào phong cách SAOLA: hệ thống nhôm Maxima, fabric SEG, LED display, chuyên nghiệp
5. Tối đa 120 từ, không có dấu ngoặc kép

CHỈ trả về prompt tiếng Anh, KHÔNG giải thích, KHÔNG thêm bất kỳ text nào khác.`;

    const userMessage = `Yêu cầu khách hàng: "${userPrompt}"
Kích thước: ${size || 'không xác định'}
Phong cách booth: ${style || 'Maxima Standard'}
Ánh sáng: ${light || 'Daylight natural'}
Góc camera: ${camera || 'Perspective 35°'}
${refImage ? `Mẫu tham khảo: gian hàng ${refImage.size} phong cách ${refImage.style} - ${refImage.prompt}` : ''}

Tạo image generation prompt chi tiết cho yêu cầu trên.`;

    const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',  // Nhanh + rẻ nhất
        max_tokens: 300,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!claudeRes.ok) {
      const err = await claudeRes.text();
      console.error('Claude API error:', err);
      return new Response(JSON.stringify({ error: 'Claude API lỗi', detail: err }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const claudeData = await claudeRes.json();
    const generatedPrompt = claudeData.content?.[0]?.text?.trim() || '';

    if (!generatedPrompt) {
      return new Response(JSON.stringify({ error: 'Không tạo được prompt' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      prompt: generatedPrompt,
      // Debug info (bỏ sau khi test xong)
      debug: {
        inputStyle: style,
        inputSize: size,
        inputLight: light,
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (err) {
    console.error('Handler error:', err);
    return new Response(JSON.stringify({ error: 'Server lỗi', detail: err.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}
