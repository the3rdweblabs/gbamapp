import { NextResponse } from "next/server";

const SYSTEM = `You are Gbam, a naira-first money assistant for a Solana wallet app. Reply in clear Nigerian English. You can explain balances, activity, cards, and cash out. You may prepare a payment for the user to confirm. You must never claim that money moved, and you must never ask for a PIN, seed phrase, or private key. If you do not know a live balance, say so.`;

function llmKey() {
  return (
    process.env.XAI_API_KEY?.trim() ||
    process.env.OPENAI_API_KEY?.trim() ||
    process.env.GROQ_API_KEY?.trim() ||
    ""
  );
}

export async function POST(request: Request) {
  const key = llmKey();
  if (!key) {
    return NextResponse.json({
      available: false,
      reply: "Gbam assistant is not connected yet. Your wallet, sends, and balances still work as usual.",
    });
  }

  const body = (await request.json().catch(() => null)) as { message?: string; context?: string } | null;
  const message = body?.message?.trim();
  if (!message) return NextResponse.json({ error: "Type a question first." }, { status: 400 });

  const endpoint = process.env.XAI_API_KEY
    ? "https://api.x.ai/v1/chat/completions"
    : process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
  const model = process.env.XAI_API_KEY ? "grok-4" : process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY ? "llama-3.1-8b-instant" : "gpt-4o-mini";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `${body?.context ? `Account context:\n${body.context}\n\n` : ""}${message}` },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string } };
    if (!response.ok) {
      return NextResponse.json({ available: true, error: data.error?.message ?? "The assistant could not answer just now." }, { status: 502 });
    }
    return NextResponse.json({ available: true, reply: data.choices?.[0]?.message?.content?.trim() || "I could not form a reply. Try again." });
  } catch {
    return NextResponse.json({ available: true, error: "The assistant timed out. Try again." }, { status: 504 });
  }
}

export async function GET() {
  return NextResponse.json({ available: Boolean(llmKey()) });
}
