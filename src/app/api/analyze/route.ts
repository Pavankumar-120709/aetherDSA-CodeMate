import { NextResponse } from "next/server";
import { genAI, SYSTEM_PROMPT } from "@/lib/gemini";

// Helper for exponential backoff retries on transient errors (503/429)
async function generateWithRetry(model: any, prompt: string, retries = 3, delay = 1500) {
  for (let i = 0; i < retries; i++) {
    try {
      return await model.generateContentStream(prompt);
    } catch (err: any) {
      const errMsg = err?.message || "";
      const is503 = errMsg.includes("503") || err?.status === 503;
      const is429 = errMsg.includes("429") || err?.status === 429;
      
      if ((is503 || is429) && i < retries - 1) {
        console.warn(`[Gemini] Transient error (${is503 ? "503" : "429"}). Retrying in ${delay}ms... (Attempt ${i + 1}/${retries})`);
        await new Promise((res) => setTimeout(res, delay));
        delay *= 2; // Double the backoff duration
        continue;
      }
      throw err;
    }
  }
}

export async function POST(req: Request) {
  try {
    const { code, language } = await req.json();

    if (!code || typeof code !== "string") {
      return NextResponse.json(
        { error: "Invalid code submission. Code must be a string." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error: "Gemini API key is not configured. Please set GEMINI_API_KEY in your env variables.",
        },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.1,
      },
    });

    const userPrompt = `Language: ${language}\n\nCode to analyze:\n${code}`;

    // Execute with retry logic
    const resultStream = await generateWithRetry(model, userPrompt);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of resultStream.stream) {
            const text = chunk.text();
            controller.enqueue(encoder.encode(text));
          }
          controller.close();
        } catch (streamError: any) {
          console.error("Error during streaming generation:", streamError);
          controller.error(streamError);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error: any) {
    console.error("API Error in analyze route:", error);
    return NextResponse.json(
      { error: error?.message || "An unexpected error occurred during code analysis." },
      { status: 500 }
    );
  }
}
