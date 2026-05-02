const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const fallbackAnalyze = (title, description) => {
  const text = `${title} ${description}`.toLowerCase();

  let category = "Other";
  let priority = "Medium";

  if (text.includes("internet") || text.includes("wifi") || text.includes("computer") || text.includes("login")) {
    category = "IT";
  } else if (text.includes("water") || text.includes("leak") || text.includes("electric") || text.includes("broken")) {
    category = "Maintenance";
  } else if (text.includes("clean") || text.includes("dirty") || text.includes("garbage")) {
    category = "Cleaning";
  } else if (text.includes("theft") || text.includes("fight") || text.includes("security")) {
    category = "Security";
  }

  if (text.includes("urgent") || text.includes("danger") || text.includes("leak") || text.includes("not working")) {
    priority = "High";
  } else if (text.includes("minor") || text.includes("small")) {
    priority = "Low";
  }

  return {
    category,
    priority,
    summary: description.length > 120 ? description.substring(0, 120) + "..." : description,
  };
};

exports.analyzeComplaint = async (title, description) => {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_key_here") {
      return fallbackAnalyze(title, description);
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            'Return ONLY valid JSON with this exact structure: {"category":"IT|Maintenance|Cleaning|Security|Other","priority":"Low|Medium|High","summary":"short summary"}',
        },
        {
          role: "user",
          content: `Title: ${title}\nDescription: ${description}`,
        },
      ],
    });

    const raw = response.choices[0].message.content;
    return JSON.parse(raw);
  } catch (error) {
    return fallbackAnalyze(title, description);
  }
};

exports.improveComplaintDescription = async (text) => {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === "your_openai_key_here") {
      return `The issue reported is: ${text}. This problem should be reviewed and resolved by the concerned department as soon as possible.`;
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        {
          role: "system",
        content: `
Rewrite the complaint into a clear, professional, detailed complaint description.

Rules:
- DO NOT include Subject line
- DO NOT include greetings (Dear, Hello, etc.)
- DO NOT include signatures (Sincerely, Regards, Name, Contact details)
- DO NOT format as email or letter
- Only return a clean paragraph description
- Keep it under 255 words
- Do not add fake details

Return ONLY the improved description.
`
        },
        {
          role: "user",
          content: text,
        },
      ],
    });

    return response.choices[0].message.content.trim();
  } catch (error) {
    return `The issue reported is: ${text}. This problem should be reviewed and resolved by the concerned department as soon as possible.`;
  }
};