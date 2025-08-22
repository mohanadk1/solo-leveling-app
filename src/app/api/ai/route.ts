import { NextResponse } from "next/server";
import OpenAI from "openai";
import { TavilyClient } from "tavily";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const tavily = new TavilyClient({ apiKey: process.env.TAVILY_API_KEY as string });

export async function POST(req: Request) {
  try {
    const { goals = [], focus = ["training", "study", "health"] } = await req.json();

    // Light web search context to ground suggestions
    const search = await tavily.search({
      query: `actionable daily habit ideas for ${focus.join(", ")}; simple, measurable tasks`,
      search_depth: "basic",
      include_answer: true,
      max_results: 5,
    });

    const system =
      "You design Solo Leveling style quests. Output JSON array only. " +
      "Each quest: {title, description, xp, category in ['daily','training','study','health']}. " +
      "Quests must be measurable, finishable in a day, varied in difficulty. 6–10 items.";

    const user = [
      `User goals: ${goals.join("; ") || "build consistent habits, study better, improve health"}.`,
      `Grounding snippets: ${search?.answer ?? ""}`,
    ].join("\n");

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.7,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: { type: "json_object" }, // safer parsing
      // We'll wrap the array in an object in the prompt
    });

    // Expect: { quests: QuestLike[] }
    const parsed = JSON.parse(completion.choices[0].message.content ?? "{}");
    const quests = Array.isArray(parsed) ? parsed : parsed.quests ?? [];

    return NextResponse.json({ quests });
  } catch (e: any) {
    console.error(e);
    return NextResponse.json({ error: "AI generation failed" }, { status: 500 });
  }
}
