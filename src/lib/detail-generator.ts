import OpenAI from "openai";
import { ArticleSummary } from "@/types";

const client = new OpenAI({
  baseURL: "https://models.inference.ai.azure.com",
  apiKey: process.env.GITHUB_TOKEN!,
});

const modelName = process.env.AI_MODEL || "gpt-4o-mini";

function buildDetailPrompt(article: ArticleSummary): string {
  const sourcesList = article.sources
    .map(
      (src) =>
        `- ${src.name} (${src.url}): ${src.perspective}`
    )
    .join("\n");

  return `You are a senior investigative journalist. Write a detailed, long-form analysis (at least 1000 words) of the following news story, drawing on multiple source perspectives.

STORY: ${article.title}
SUMMARY: ${article.summary}

SOURCES AND THEIR PERSPECTIVES:
${sourcesList}

Write a comprehensive analysis with the following structure:

1. **Overview** — Set the scene. What happened, when, where, and who is involved.

2. **Key Details** — Expand on the facts with depth. Include context that a casual reader might miss.

3. **Perspectives & Viewpoints** — This is the core section. Compare and contrast how different sources cover this story. Some may support certain aspects while others oppose them. Highlight:
   - Points of agreement across sources
   - Points of disagreement or contrasting emphasis
   - Regional or ideological angles that shape coverage
   - Any notable omissions by specific sources

4. **Broader Context** — How does this story fit into larger trends? Provide historical context, related events, or policy implications.

5. **What to Watch** — What developments might follow? What should readers pay attention to next?

6. **Infographics** — Include 2-4 Mermaid diagrams throughout the analysis (placed inline where relevant, not all at the end). Choose diagram types that best illustrate the story:
   - **flowchart TD** — for cause-and-effect chains, decision trees, or process flows
   - **timeline** — for chronological sequences of events
   - **mindmap** — for mapping key stakeholders, relationships, or themes
   - **pie** — for proportions, market share, poll results, or budget breakdowns
   - **graph LR** — for relationship maps between entities (people, organizations, countries)
   - **xychart-beta** — for numerical trends or comparisons

   Use fenced code blocks with the language tag mermaid. Example:
   \`\`\`mermaid
   flowchart TD
       A[Event Occurs] --> B[Government Response]
       B --> C[Public Reaction]
       B --> D[International Response]
   \`\`\`

Requirements:
- Write at least 1000 words (not counting diagram code)
- Use clear, accessible English suitable for a general audience
- Reference specific sources by name when comparing viewpoints
- Be balanced and analytical, not opinionated
- Use paragraph form with section headers (markdown ## headers)
- Place diagrams inline within the relevant section, not clustered together
- Each diagram must have a brief introductory sentence before it
- Keep Mermaid syntax simple and valid — avoid special characters in node labels (use quotes for labels with special chars)
- Do NOT include any JSON formatting — write in plain markdown with mermaid code blocks`;
}

function buildDetailPromptZh(article: ArticleSummary): string {
  const sourcesList = article.sources
    .slice(0, 4)
    .map((src) => `- ${src.name}: ${src.perspective}`)
    .join("\n");

  return `撰寫以下新聞的詳細分析（至少800字），包含Mermaid資訊圖表。

標題：${article.title}
摘要：${article.summary}

來源觀點：
${sourcesList}

結構：
## 概述（事件背景）
## 關鍵細節
## 各方觀點（比較來源報導角度的共識和分歧）
## 更廣泛背景
## 後續關注

插入1-2個Mermaid圖表（繁體中文標籤）：
\`\`\`mermaid
flowchart TD
    A["事件"] --> B["影響"]
\`\`\`

要求：繁體中文、至少800字、來源名稱保留英文、markdown格式、客觀分析`;
}

export async function generateDetail(
  article: ArticleSummary
): Promise<{ detailEn: string; detailZh: string }> {
  // Generate English and Chinese analyses in parallel (avoids translation token limits)
  const [enResponse, zhResponse] = await Promise.all([
    client.chat.completions.create({
      model: modelName,
      messages: [
        {
          role: "system",
          content:
            "You are an experienced investigative journalist who writes detailed, balanced news analyses comparing multiple source perspectives. Write in markdown format. You are also skilled at creating informative Mermaid diagrams to visualize data, relationships, timelines, and processes.",
        },
        { role: "user", content: buildDetailPrompt(article) },
      ],
      temperature: 0.4,
      max_tokens: 4000,
    }),
    client.chat.completions.create({
      model: modelName,
      messages: [
        {
          role: "system",
          content:
            "你是一位經驗豐富的調查記者，擅長撰寫比較多個新聞來源觀點的詳細分析文章。使用markdown格式撰寫，並善於製作Mermaid資訊圖表。",
        },
        { role: "user", content: buildDetailPromptZh(article) },
      ],
      temperature: 0.4,
      max_tokens: 4000,
    }),
  ]);

  const detailEn = enResponse.choices[0]?.message?.content;
  if (!detailEn) {
    throw new Error("Empty detail response from GitHub Models");
  }

  const detailZh = zhResponse.choices[0]?.message?.content;
  if (!detailZh) {
    throw new Error("Empty Chinese detail response from GitHub Models");
  }

  return { detailEn, detailZh };
}
