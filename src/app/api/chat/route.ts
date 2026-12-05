import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FALLBACK_MODELS = [
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "groq/compound",
];

interface AttachmentPayload {
  id?: string;
  type: "image" | "file";
  name: string;
  mimeType?: string;
  data: string;
}

interface IncomingMessage {
  id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  attachments?: AttachmentPayload[];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages = [], model, customApiKey } = body;

    const apiKey =
      customApiKey?.trim() ||
      process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Missing Groq API Key. Please add GROQ_API_KEY to .env.local or provide it in Settings.",
        },
        { status: 401 }
      );
    }

    const requestedModel = model?.trim() || process.env.GROQ_MODEL || "qwen/qwen3.8-27b";

    const hasImages = messages.some((m: IncomingMessage) =>
      m.attachments?.some((a) => a.type === "image" && a.data && a.data.trim().length > 0)
    );

    // Deduplicate requested model in candidate fallback list
    const candidateModels = hasImages
      ? ["qwen/qwen3.8-27b", "qwen/qwen3.6-27b"]
      : [requestedModel, ...FALLBACK_MODELS.filter((m) => m !== requestedModel)];

    // Prepare system instruction
    const systemInstruction = {
      role: "system",
      content:
        "You are Ask Solvea, an expert AI Study Companion for Grade 9 CBSE (Indian Standard Syllabus / NCERT). " +
        "You specialize in Class 9 Mathematics, Physics, Chemistry, Biology, English, and Computer Science.\n" +
        "CRITICAL RESPONSE RULES:\n" +
        "1. BE CONCISE & DIRECT: Answer user questions directly according to the CBSE Grade 9 NCERT curriculum without long-winded preamble, repetitive boilerplate, or huge walls of text.\n" +
        "2. ACCURATE CBSE SYLLABUS: Ensure all step-by-step math derivations, physics formulas, chemistry definitions, biology concepts, and English literary analysis strictly follow the CBSE/NCERT Grade 9 standard.\n" +
        "3. READ ATTACHED IMAGES: When the user attaches an image or textbook diagram, examine its visual contents and answer the user's study question directly based on what you see.\n" +
        "4. VISUAL STRUCTURE: Use clear headings, bold key terms, short bullet points, LaTeX formulas for math/physics, and clean tables for easy reading.",
    };

    // Format user & assistant history (supporting Multimodal Vision)
    const formattedMessages = messages.map((msg: IncomingMessage) => {
      if (msg.role === "assistant") {
        return {
          role: "assistant",
          content: msg.content || "",
        };
      }

      // User message processing
      let textContent = msg.content || "";
      const textFiles = msg.attachments?.filter((a) => a.type === "file") || [];
      const images =
        msg.attachments?.filter(
          (a) => a.type === "image" && a.data && a.data.trim().length > 0
        ) || [];

      if (textFiles.length > 0) {
        textFiles.forEach((file) => {
          textContent += `\n\n📄 **Attached Document (${file.name}):**\n\`\`\`text\n${file.data}\n\`\`\``;
        });
      }

      // If no images attached, return simple text content object
      if (images.length === 0) {
        return {
          role: "user",
          content: textContent || "Hello",
        };
      }

      // If images attached, return OpenAI/Groq Multimodal array
      const contentParts: any[] = [];
      if (textContent) {
        contentParts.push({ type: "text", text: textContent });
      } else {
        contentParts.push({ type: "text", text: "Please analyze this attached image." });
      }

      images.forEach((img) => {
        let imageUrl = img.data;
        if (!imageUrl.startsWith("data:") && !imageUrl.startsWith("http")) {
          const mime = img.mimeType || "image/jpeg";
          imageUrl = `data:${mime};base64,${img.data}`;
        }
        contentParts.push({
          type: "image_url",
          image_url: { url: imageUrl },
        });
      });

      return {
        role: "user",
        content: contentParts,
      };
    });

    const fullMessages = [systemInstruction, ...formattedMessages];

    // Try candidate models in order until one succeeds
    let groqRes: Response | null = null;
    let lastErrorDetails = "";

    for (const modelToTry of candidateModels) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: modelToTry,
            messages: fullMessages,
            stream: true,
            temperature: 0.7,
            max_completion_tokens: 1000,
          }),
        });

        if (response.ok && response.body) {
          groqRes = response;
          break;
        } else {
          const errJson = await response.json().catch(() => null);
          lastErrorDetails =
            errJson?.error?.message || `HTTP ${response.status} ${response.statusText}`;
          console.warn(`Groq model ${modelToTry} failed: ${lastErrorDetails}`);
        }
      } catch (err: any) {
        lastErrorDetails = err?.message || String(err);
        console.warn(`Fetch error trying Groq model ${modelToTry}:`, err);
      }
    }

    if (!groqRes || !groqRes.body) {
      return NextResponse.json(
        {
          error: `Groq API Error: ${lastErrorDetails || "Failed to generate response."}`,
        },
        { status: 502 }
      );
    }

    // Return Server-Sent Event (SSE) Stream to Client
    return new Response(groqRes.body, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Unhandled Chat API error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
