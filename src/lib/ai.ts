import { createServerFn } from "@tanstack/react-start";

const FEATHERLESS_API_URL = "https://api.featherless.ai/v1/chat/completions";

export const chatWithAI = createServerFn({ method: "POST" })
  .handler(async ({ data }: { data: { messages: { role: string; content: string }[] } }) => {
    const apiKey = process.env.FEATHERLESS_API_KEY;
    const model = process.env.FEATHERLESS_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct";

    if (!apiKey) {
      throw new Error("FEATHERLESS_API_KEY is not set");
    }

    try {
      const response = await fetch(FEATHERLESS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: "system",
              content: "You are Aether, a forensic AI assistant for the AIVENTRA platform. You help investigators analyze evidence, find contradictions, and suggest next steps. Be concise, professional, and thorough. You support multiple languages including English, Tamil, Hindi, and Telugu.",
            },
            ...data.messages,
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Featherless API error: ${error}`);
      }

      const result = await response.json();
      return result.choices[0].message.content;
    } catch (error) {
      console.error("AI Chat Error:", error);
      throw error;
    }
  });

export const generateAssessment = createServerFn({ method: "POST" })
  .inputValidator((d: { topic: string; context?: string }) => d)
  .handler(async ({ data }) => {
    const apiKey = process.env.FEATHERLESS_API_KEY;
    const model = process.env.FEATHERLESS_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct";

    if (!apiKey) throw new Error("FEATHERLESS_API_KEY is not set");

    const prompt = `You are a Forensic AI system. Provide a professional, concise forensic assessment for the following topic: ${data.topic}. 
    ${data.context ? `Additional context: ${data.context}` : ""}
    Respond in a structured format suitable for an investigation dashboard. Keep it futuristic and data-driven. Use bullet points for recommendations.`;

    try {
      const response = await fetch(FEATHERLESS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.6,
          max_tokens: 500,
        }),
      });

      if (!response.ok) throw new Error("API Error");
      const result = await response.json();
      return result.choices[0].message.content;
    } catch (error) {
      console.error("Assessment Error:", error);
      return "Unable to generate automated assessment at this time.";
    }
  });

export const callFastAPI = createServerFn({ method: "GET" })
  .inputValidator((d: { endpoint: string }) => d)
  .handler(async ({ data }) => {
    const baseUrl = process.env.FASTAPI_URL || "http://localhost:8000";
    try {
      const response = await fetch(`${baseUrl}${data.endpoint}`);
      if (!response.ok) throw new Error("FastAPI Error");
      return await response.json();
    } catch (error) {
      console.error("FastAPI Fetch Error:", error);
      return { error: "FastAPI is offline" };
    }
  });

export const analyzeForensicReport = createServerFn({ method: "POST" })
  .inputValidator((d: { filename: string; content?: string }) => d)
  .handler(async ({ data }) => {
    const apiKey = process.env.FEATHERLESS_API_KEY;
    const model = process.env.FEATHERLESS_MODEL || "meta-llama/Meta-Llama-3.1-8B-Instruct";

    if (!apiKey) throw new Error("FEATHERLESS_API_KEY is not set");

    const prompt = `You are a Senior Forensic Pathologist AI. Analyze the following autopsy report (Filename: ${data.filename}). 
    Extract structured data in JSON format with exactly these keys:
    1. "injuries": array of objects with { l: string (label), c: number (confidence 0-100), severity: "critical" | "warning" }
    2. "observations": array of objects with { l: string (label), v: string (value), t: "critical" | "warning" | "violet" | "magenta" }
    3. "causeOfDeath": { primary: string, confidence: number, secondary: string }
    4. "reasoning": array of objects with { t: string (title), d: string (detail) }
    5. "keywords": array of strings (forensic keywords)

    Report Content: ${data.content || "Simulate a highly suspicious strangulation case with blunt force trauma."}
    
    Respond ONLY with a valid JSON object. Do not include markdown code blocks.`;

    try {
      const response = await fetch(FEATHERLESS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) throw new Error("API Error");
      const result = await response.json();
      return JSON.parse(result.choices[0].message.content.trim());
    } catch (error) {
      console.error("Analysis Error:", error);
      throw error;
    }
  });
