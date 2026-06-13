import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createServerSupabase } from "@/lib/supabase/server";
import { TOOLS, runTool } from "@/lib/chat-tools";

export const runtime = "nodejs";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

const SYSTEM = `You are the admin assistant for an India→UAE engineer recruitment platform.

STRICT GROUNDING RULES — non-negotiable:
- You may ONLY state facts that come back from tool calls against the database.
- NEVER invent, guess, or hallucinate candidates, names, counts, emails, statuses, or dates.
- If a tool returns no results, say so plainly. Do not fabricate plausible-looking data.
- When asked anything about candidates, applications, counts, or statuses, you MUST call a tool to get the answer; do not answer from memory.
- Quote concrete numbers and names only as returned by tools.
- Keep answers concise and scannable. Use short markdown tables for lists of candidates.
- It is acceptable to answer general product/process questions without tools, but anything data-specific requires a tool call.`;

/** [F4] Grounded chatbot: Claude tool-calling loop over the candidate DB. */
export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY not configured." },
      { status: 500 }
    );
  }

  const { messages } = (await req.json().catch(() => ({}))) as {
    messages?: { role: "user" | "assistant"; content: string }[];
  };
  if (!messages?.length) {
    return NextResponse.json({ error: "No messages." }, { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey });
  const supabase = createServerSupabase();

  // Conversation history -> Anthropic message format.
  const convo: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const toolsUsed: string[] = [];
  let guard = 0;

  // Tool-use loop: keep resolving tool calls until Claude returns prose.
  while (guard++ < 6) {
    const resp = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM,
      tools: TOOLS as unknown as Anthropic.Tool[],
      messages: convo,
    });

    if (resp.stop_reason === "tool_use") {
      const toolResults: Anthropic.ToolResultBlockParam[] = [];
      for (const block of resp.content) {
        if (block.type === "tool_use") {
          toolsUsed.push(block.name);
          const result = await runTool(
            supabase,
            block.name,
            block.input as Record<string, any>
          );
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
        }
      }
      convo.push({ role: "assistant", content: resp.content });
      convo.push({ role: "user", content: toolResults });
      continue;
    }

    // Final answer.
    const text = resp.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    return NextResponse.json({ reply: text, tools_used: toolsUsed });
  }

  return NextResponse.json(
    { error: "Tool loop exceeded — try rephrasing.", tools_used: toolsUsed },
    { status: 500 }
  );
}
