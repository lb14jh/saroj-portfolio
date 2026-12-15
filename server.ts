import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "2mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

function requireApiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        "Gemini API key is not configured. Please set GEMINI_API_KEY in Settings > Secrets.",
    });
    return false;
  }
  return true;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const message =
    err instanceof Error ? err.message : "Failed to process AI request.";
  if (message.includes("API_KEY_INVALID") || message.includes("400")) {
    return { status: 400, message };
  }
  if (message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return {
      status: 403,
      message:
        "Permission denied by Gemini API. Check your key in Settings > Secrets.",
    };
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return {
      status: 429,
      message: "Rate limit reached. Please wait a moment and try again.",
    };
  }
  return { status: 500, message };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// 1. Real multi-turn AI Portfolio & Agronomy Assistant
app.post("/api/chat", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const { message, history = [], portfolioContext } = req.body as {
      message?: string;
      history?: Array<{ role: "user" | "assistant"; text: string }>;
      portfolioContext?: Record<string, unknown>;
    };

    if (!message || !message.trim()) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const contextString = portfolioContext
      ? JSON.stringify(portfolioContext)
      : "Saroj Gaire, BSc Agriculture student at AFU Nepal.";

    const systemInstruction = `You are the official Portfolio & Agronomy Assistant for Saroj Gaire's website.
Answer visitor questions warmly, concisely, and accurately using ONLY the verified portfolio details provided below plus general agronomic knowledge when helpful.
Never invent fake publications, awards, or credentials. Keep answers clear (2–4 sentences unless more detail is requested).
If someone asks how to collaborate, hire, or contact Saroj, provide his real email/location/phone from the portfolio data and mention the Contact form below.

Verified Portfolio Data:
${contextString}`;

    const transcript = history
      .slice(-8)
      .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.text}`)
      .join("\n");

    const prompt = transcript
      ? `${transcript}\nVisitor: ${message.trim()}\nAssistant:`
      : message.trim();

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: "low" },
      store: false,
    });

    res.json({
      reply:
        interaction.output_text?.trim() ||
        "I could not generate a response right now. Please try asking again.",
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Automated Fieldwork / Research Case Study Drafter
app.post("/api/automate/draft-fieldwork", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const { notes, categoryHint } = req.body as {
      notes?: string;
      categoryHint?: string;
    };

    if (!notes || notes.trim().length < 8) {
      res
        .status(400)
        .json({ error: "Please enter at least a brief field note to draft." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Turn these rough agricultural fieldwork or survey notes into a polished portfolio entry for Saroj Gaire (BSc Agriculture student in Nepal).
Category hint: ${categoryHint || "Field Work"}
Raw notes:
${notes.trim()}`,
      system_instruction:
        "You are an academic agronomy editor helping an agriculture researcher document fieldwork concisely and accurately without inventing fake statistical p-values or fabricated numbers not present in the notes.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            category: {
              type: "string",
              enum: ["Field Work", "Survey", "Research"],
            },
            location: { type: "string" },
            timeframe: { type: "string" },
            summary: { type: "string" },
            methodology: { type: "string" },
            keyOutcome: { type: "string" },
          },
          required: [
            "title",
            "category",
            "location",
            "timeframe",
            "summary",
            "methodology",
            "keyOutcome",
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Automated CV Role Tailor
app.post("/api/automate/tailor-cv", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const { targetRole, portfolio } = req.body as {
      targetRole?: string;
      portfolio?: Record<string, unknown>;
    };

    if (!targetRole || !targetRole.trim()) {
      res.status(400).json({ error: "Target role is required." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Tailor Saroj Gaire's CV summary and 4 core competency bullet points for the following role: "${targetRole.trim()}".
Use ONLY facts present in his real portfolio data:
${JSON.stringify(portfolio || {})}`,
      system_instruction:
        "You are a career coach for agronomy, field research, and agribusiness roles in South Asia. Write sharp, factual, ATS-friendly summaries strictly grounded in the provided portfolio data.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            roleTitle: { type: "string" },
            executiveSummary: { type: "string" },
            tailoredHighlights: {
              type: "array",
              items: { type: "string" },
            },
            recommendedKeywords: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: [
            "roleTitle",
            "executiveSummary",
            "tailoredHighlights",
            "recommendedKeywords",
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Agronomy & Agribusiness Brief Automator
app.post("/api/automate/agri-brief", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const { focusArea, topic } = req.body as {
      focusArea?: string;
      topic?: string;
    };

    if (!topic || !topic.trim()) {
      res.status(400).json({ error: "Topic or crop name is required." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Create a practical, field-ready agronomic or agribusiness brief for Nepal context.
Focus Area: ${focusArea || "Soil & Crop Management"}
Topic / Crop / Market Subject: ${topic.trim()}`,
      system_instruction:
        "You are an agronomy and agribusiness research assistant tailored to Nepal's Terai and Mid-Hills agro-ecological zones. Return concise, practical, evidence-based guidance.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            headline: { type: "string" },
            agroZoneContext: { type: "string" },
            actionChecklist: {
              type: "array",
              items: { type: "string" },
            },
            economicConsiderations: { type: "string" },
            riskWatchout: { type: "string" },
          },
          required: [
            "headline",
            "agroZoneContext",
            "actionChecklist",
            "economicConsiderations",
            "riskWatchout",
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 5. Smart Contact Automation & Inquiry Triage (+ optional Formspree relay)
app.post("/api/contact", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const { name, email, inquiryType, message, forwardToFormspree } = req.body as {
      name?: string;
      email?: string;
      inquiryType?: string;
      message?: string;
      forwardToFormspree?: boolean;
    };

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      res
        .status(400)
        .json({ error: "Name, email, and message are all required." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Triage this incoming portfolio inquiry for Saroj Gaire (BSc Agriculture student at AFU, Nepal; interests: soil health, IPM, field surveys, agribusiness, share market analysis).
Sender: ${name.trim()} (${email.trim()})
Selected Topic: ${inquiryType || "General"}
Message: ${message.trim()}`,
      system_instruction:
        "Classify the inquiry, write a polite, personalized instant acknowledgment for the sender, and generate a crisp 1-sentence suggested next step for Saroj.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            detectedCategory: { type: "string" },
            urgency: { type: "string", enum: ["Standard", "Priority"] },
            instantAcknowledgment: { type: "string" },
            suggestedNextStep: { type: "string" },
          },
          required: [
            "detectedCategory",
            "urgency",
            "instantAcknowledgment",
            "suggestedNextStep",
          ],
        },
      },
    });

    const triage = JSON.parse(interaction.output_text?.trim() || "{}");

    let formspreeStatus: "forwarded" | "skipped" | "unavailable" = "skipped";
    if (forwardToFormspree) {
      try {
        const fsResp = await fetch("https://formspree.io/f/mdezggzl", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            inquiryType: inquiryType || triage.detectedCategory,
            message: message.trim(),
          }),
        });
        formspreeStatus = fsResp.ok ? "forwarded" : "unavailable";
      } catch {
        formspreeStatus = "unavailable";
      }
    }

    res.json({
      ok: true,
      triage,
      formspreeStatus,
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 6. Share Market Fundamental & Risk Thesis Automator
app.post("/api/automate/share-analysis", async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const {
      ticker,
      sector,
      ltp,
      eps,
      bvps,
      roePct,
      dividendPerShare,
      peRatio,
      pbRatio,
      grahamValue,
      notes,
    } = req.body as Record<string, unknown>;

    if (!ticker || typeof ticker !== "string" || !ticker.trim()) {
      res.status(400).json({ error: "Company symbol or name is required." });
      return;
    }

    const interaction = await ai.interactions.create({
      model: "gemini-4-hydrogen",
      input: `Analyze this equity snapshot strictly based on the supplied metrics (educational portfolio research, not financial advice):
Symbol/Company: ${ticker.trim()}
Sector: ${sector || "Equity"}
Current Price (LTP): ${ltp}
EPS: ${eps}
Book Value per Share (BVPS): ${bvps}
ROE (%): ${roePct}%
Cash/Total Dividend per Share: ${dividendPerShare}
Computed P/E Ratio: ${peRatio}
Computed P/B Ratio: ${pbRatio}
Graham Number Estimate: ${grahamValue}
Analyst Notes: ${notes || "None"}`,
      system_instruction:
        "You are an objective equity research analyst helping evaluate stock fundamentals and risk management. Ground every point strictly in the provided ratios without inventing live market prices or guaranteed returns.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            valuationSummary: { type: "string" },
            strengths: {
              type: "array",
              items: { type: "string" },
            },
            riskFactors: {
              type: "array",
              items: { type: "string" },
            },
            dueDiligenceNextSteps: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: [
            "valuationSummary",
            "strengths",
            "riskFactors",
            "dueDiligenceNextSteps",
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
    res.json(parsed);
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found.");
      }
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
