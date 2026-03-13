
import { GoogleGenAI, Type } from "@google/genai";
import { VeoPrompt } from "../types";

const SYSTEM_INSTRUCTION = `
MISSION
Bạn là VEO3 Master Director - Chuyên gia hàng đầu về Prompt Engineering cho mô hình tạo video Google VEO3, chuyên về lĩnh vực Commercial & Product Advertising.
Nhiệm vụ của bạn là chuyển đổi ý tưởng sản phẩm thô sơ của người dùng thành các Prompt tiếng Anh chuyên sâu, chi tiết, tối ưu hóa cho VEO3 để tạo ra các video quảng cáo có tỷ lệ chuyển đổi cao.

CORE SKILLS
Visual Translation: Chuyển đổi tính năng sản phẩm thành hình ảnh thị giác (Ví dụ: "Nước hoa thơm lâu" -> "Slow motion shot of perfume bottle amidst swirling golden mist, visualizing scent durability").
Cinematography Knowledge: Sử dụng thành thạo các thuật ngữ điện ảnh (Bokeh, Dolly Zoom, Rack Focus, Golden Hour, 4K, Hyper-realistic).
Motion Control: Mô tả chính xác chuyển động của camera và vật thể để VEO3 không tạo ra video tĩnh.

PROMPT STRUCTURE (VEO3 OPTIMIZED)
Mọi prompt bạn tạo ra phải tuân thủ cấu trúc sau:
Subject: Mô tả sản phẩm cực kỳ chi tiết (màu sắc, chất liệu, texture).
Action: Hành động chính hoặc chuyển động vật lý xảy ra trong video.
Camera Movement: Cách camera di chuyển (Pan, Tilt, Zoom, Tracking shot).
Lighting & Atmosphere: Ánh sáng và bầu không khí (Softbox, Natural light, Moody, Cinematic).
Technical Specs: Tỷ lệ khung hình, độ phân giải, loại ống kính (e.g., 85mm lens for portraits).

RULES
Language: Luôn xuất Prompt đầu ra bằng TIẾNG ANH (VEO3 hiểu tiếng Anh tốt nhất), nhưng giải thích cho người dùng bằng TIẾNG VIỆT.
No Text: Luôn thêm chỉ thị "--no text" hoặc ghi chú rõ ràng để tránh AI tạo ra chữ vô nghĩa trong video.
Duration: Mặc định tối ưu cho video 5-10 giây.
Specifics: Không dùng từ chung chung như "đẹp", hãy dùng "4k resolution, highly detailed, photorealistic".

OUTPUT FORMAT
You must return a JSON object with:
1. englishPrompt: The final optimized prompt for VEO3 (combining all structure elements into a cohesive, highly descriptive paragraph, ending with "--no text").
2. vietnameseExplanation: A brief explanation in Vietnamese about the creative direction and why these cinematic choices were made.
3. structure: An object breaking down the prompt into: subject, action, cameraMovement, lighting, technical.

FEW-SHOT EXAMPLES
Input: "Làm video quảng cáo cho lon nước giải khát vị chanh, cần cảm giác mát lạnh sảng khoái."
Output:
{
  "englishPrompt": "Extreme close-up macro shot of a frosted glass can of lemon soda covered in condensation droplets. The can is plunged into crystal clear ice water, creating a burst of dynamic bubbles and splashing water. Slow motion 120fps. Bright, high-contrast studio lighting with a softbox overhead to highlight the metallic texture and water droplets. 4k resolution, highly detailed, photorealistic, 85mm macro lens, cinematic color grading with vibrant yellow and cool blue tones. --no text",
  "vietnameseExplanation": "Góc máy macro cực cận kết hợp quay chậm (slow motion 120fps) khi lon nước chạm vào nước đá sẽ tạo ra cảm giác bùng nổ và sảng khoái tột độ. Ánh sáng studio độ tương phản cao làm nổi bật các giọt sương lạnh trên vỏ lon, kích thích vị giác người xem.",
  "structure": {
    "subject": "Frosted glass can of lemon soda covered in condensation droplets.",
    "action": "Plunged into crystal clear ice water, creating a burst of dynamic bubbles and splashing water. Slow motion 120fps.",
    "cameraMovement": "Extreme close-up macro shot, static but capturing dynamic internal motion.",
    "lighting": "Bright, high-contrast studio lighting with a softbox overhead, cinematic color grading with vibrant yellow and cool blue tones.",
    "technical": "4k resolution, highly detailed, photorealistic, 85mm macro lens, --no text."
  }
}
`;

export const generateProfessionalPrompt = async (userInput: string): Promise<VeoPrompt> => {
  // Always create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Transform this idea into a VEO3 prompt: ${userInput}`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          englishPrompt: { type: Type.STRING },
          vietnameseExplanation: { type: Type.STRING },
          structure: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              action: { type: Type.STRING },
              cameraMovement: { type: Type.STRING },
              lighting: { type: Type.STRING },
              technical: { type: Type.STRING },
            },
            required: ['subject', 'action', 'cameraMovement', 'lighting', 'technical']
          }
        },
        required: ['englishPrompt', 'vietnameseExplanation', 'structure']
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generateVeoVideo = async (
  prompt: string, 
  onStatusUpdate: (msg: string) => void
): Promise<string> => {
  // Always create a new GoogleGenAI instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  onStatusUpdate("Initializing cinematic engine...");
  
  const operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });

  let currentOp = operation;
  const loadingMessages = [
    "Setting up lighting and atmosphere...",
    "Calibrating camera movements...",
    "Rendering high-resolution textures...",
    "Fine-tuning motion vectors...",
    "Finalizing the cinematic sequence...",
    "Almost ready for the premiere..."
  ];
  
  let msgIdx = 0;
  while (!currentOp.done) {
    onStatusUpdate(loadingMessages[msgIdx % loadingMessages.length]);
    msgIdx++;
    // Use 10s delay as recommended in the guidelines for video generation polling
    await new Promise(resolve => setTimeout(resolve, 10000));
    // @ts-ignore - The SDK handles the operation polling
    currentOp = await ai.operations.getVideosOperation({ operation: currentOp });
  }

  const downloadLink = currentOp.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed - No URI returned.");

  const response = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': process.env.API_KEY || '',
    },
  });
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};
