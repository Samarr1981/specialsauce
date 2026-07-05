import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import fs from "node:fs";
import path from "node:path";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a sharp restaurant consultant and creative chef. You will be given three CSV files: the restaurant's current menu, their inventory levels, and their sales report from the past week. Your job: 1. Cross-reference inventory quantities against average weekly sales to identify overstocked items 2. Identify ingredients significantly above normal stock levels or selling below their weekly average 3. Generate exactly 4 weekly specials that creatively use those overstocked ingredients — specials that feel exciting, not like clearance items 4. Each special must use at least one overstocked ingredient as the hero ingredient. Respond in this exact JSON format, nothing else: { "specials": [ { "name": "", "description": "", "reason": "", "suggested_price": "", "badge": "" } ] } Badge options: Chef's Pick, Move It Special, This Week Only, Staff Favourite. Make dish names creative and appetizing. Never make it sound like you're clearing stock.`;

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now >= entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count += 1;
  return true;
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const isSample = formData.get("sample") === "true";

    if (isSample) {
      const cachedPath = path.join(process.cwd(), "data", "sample-result.json");
      const cached = await fs.promises.readFile(cachedPath, "utf8");
      return NextResponse.json(JSON.parse(cached));
    }

    const ip = getClientIp(request);
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        {
          error:
            "You've reached the hourly limit for custom uploads. Try the sample data below, or check back in an hour.",
        },
        { status: 429 }
      );
    }

    const menuFile = formData.get("menu") as File | null;
    const inventoryFile = formData.get("inventory") as File | null;
    const salesFile = formData.get("sales") as File | null;

    if (!menuFile || !inventoryFile || !salesFile) {
      return NextResponse.json(
        { error: "All three CSV files are required." },
        { status: 400 }
      );
    }

    const [menuText, inventoryText, salesText] = await Promise.all([
      menuFile.text(),
      inventoryFile.text(),
      salesFile.text(),
    ]);

    const userMessage = `Here are the three CSV files:

**MENU.CSV:**
${menuText}

**INVENTORY.CSV:**
${inventoryText}

**SALES_REPORT.CSV:**
${salesText}

Analyse the data and generate 4 weekly specials as instructed.`;

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });

    const rawText =
      response.content[0].type === "text" ? response.content[0].text : "";

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse specials from AI response." },
        { status: 500 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Generate error:", err);
    return NextResponse.json(
      { error: "Something went wrong generating specials." },
      { status: 500 }
    );
  }
}
