import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      wish_id?: string;
    };

    const prompt = body.prompt?.trim();
    if (!prompt) {
      return NextResponse.json(
        { error: "Missing illustration prompt." },
        { status: 400 }
      );
    }

    const geminiKey =
      process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    let lastError: string | null = null;

    if (geminiKey) {
      const geminiImageModels = [
        "gemini-2.5-flash-image",
        "gemini-2.0-flash-exp-image-generation",
      ];

      for (const model of geminiImageModels) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseModalities: ["IMAGE"],
              },
            }),
          }
        );

        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{
              content?: {
                parts?: Array<{
                  inlineData?: { mimeType?: string; data?: string };
                }>;
              };
            }>;
          };
          const parts = data.candidates?.[0]?.content?.parts ?? [];
          const imagePart = parts.find((p) => p.inlineData?.data);
          if (imagePart?.inlineData?.data) {
            const mime = imagePart.inlineData.mimeType || "image/png";
            return NextResponse.json({
              imageUrl: `data:${mime};base64,${imagePart.inlineData.data}`,
            });
          }
        } else {
          const errText = await res.text().catch(() => "");
          lastError = `Gemini ${model} (${res.status}): ${errText || res.statusText}`;
          console.error(lastError);
        }
      }

      const imagenModels = ["imagen-4.0-generate-001"];

      for (const model of imagenModels) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              instances: [{ prompt }],
              parameters: {
                sampleCount: 1,
                aspectRatio: "16:9",
              },
            }),
          }
        );

        if (res.ok) {
          const data = (await res.json()) as {
            predictions?: Array<{ bytesBase64Encoded?: string; mimeType?: string }>;
          };
          const prediction = data.predictions?.[0];
          if (prediction?.bytesBase64Encoded) {
            const mime = prediction.mimeType || "image/png";
            return NextResponse.json({
              imageUrl: `data:${mime};base64,${prediction.bytesBase64Encoded}`,
            });
          }
        } else {
          const errText = await res.text().catch(() => "");
          lastError = `Gemini ${model} (${res.status}): ${errText || res.statusText}`;
          console.error(lastError);
        }
      }
    }

    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-image-1",
          prompt,
          size: "1536x1024",
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          data?: Array<{ b64_json?: string; url?: string }>;
        };
        const item = data.data?.[0];
        if (item?.b64_json) {
          return NextResponse.json({
            imageUrl: `data:image/png;base64,${item.b64_json}`,
          });
        }
        if (item?.url) {
          return NextResponse.json({ imageUrl: item.url });
        }
      }
    }

    if (lastError) {
      return NextResponse.json({ error: lastError }, { status: 502 });
    }

    return NextResponse.json(
      {
        error:
          "Image generation requires GEMINI_API_KEY or OPENAI_API_KEY in the server environment.",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("Failed to generate illustration:", error);
    const detail = error instanceof Error ? error.message : String(error);
    const cause =
      error instanceof Error && error.cause
        ? ` (${error.cause instanceof Error ? error.cause.message : String(error.cause)})`
        : "";
    return NextResponse.json(
      { error: `Failed to generate illustration: ${detail}${cause}` },
      { status: 500 }
    );
  }
}
