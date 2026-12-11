export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "The secure AI service is not configured. A parent or guardian must configure the API account and server environment variable first." });
  }

  try {
    const body = req.body || {};
    const subject = String(body.subject || "General study skills").slice(0, 80);
    const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
    const clean = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant"))
      .map(m => ({ role: m.role, content: String(m.content || "").slice(0, 2000) }))
      .filter(m => m.content.trim());

    if (!clean.length || clean[clean.length - 1].role !== "user") {
      return res.status(400).json({ error: "Send a learning question first." });
    }

    const input = clean.map(m => ({
      role: m.role,
      content: [{ type: "input_text", text: m.content }]
    }));

    const apiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-sol",
        instructions: `You are J.A.R.V.I.S. Education Intelligence, a supportive tutor for a secondary-school student. Current subject: ${subject}. Teach rather than simply do graded work for the student. Explain in clear age-appropriate language, break difficult ideas into steps, ask one useful check-for-understanding question when appropriate, and encourage the student to try. If the student shares an assignment, guide them through understanding and solving it rather than helping them misrepresent AI work as their own. Never claim to know their mastery without evidence. Be concise and friendly.`,
        input,
        max_output_tokens: 900
      })
    });

    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      return res.status(502).json({ error: "The AI provider returned an error. Check the server configuration." });
    }
    const reply = (result.output || [])
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text)
      .join("\n")
      .trim();

    if (!reply) return res.status(502).json({ error: "No text response was returned." });
    return res.status(200).json({ reply });
  } catch {
    return res.status(500).json({ error: "The tutor service encountered an unexpected error." });
  }
}
