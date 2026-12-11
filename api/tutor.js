export default async function handler(req, res) {

  if (req.method !== "POST") {

    return res.status(405).json({

      error: "Method not allowed"

    });

  }

  const apiKey = process.env.OPENAI_API_KEY;

  const model = process.env.OPENAI_MODEL;

  if (!apiKey || !model) {

    return res.status(503).json({

      error: "AI backend is not configured."

    });

  }

  try {

    const { subject, messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {

      return res.status(400).json({

        error: "No learning question provided."

      });

    }

    const cleanMessages = messages

      .filter(m =>

        m &&

        ["user", "assistant"].includes(m.role)

      )

      .slice(-10)

      .map(m => ({

        role: m.role,

        content: String(m.content || "").slice(0, 2000)

      }));

    if (

      cleanMessages.length === 0 ||

      cleanMessages[cleanMessages.length - 1].role !== "user"

    ) {

      return res.status(400).json({

        error: "Please send a question."

      });

    }

    const response = await fetch(

      "https://api.openai.com/v1/responses",

      {

        method: "POST",

        headers: {

          "Authorization": `Bearer ${apiKey}`,

          "Content-Type": "application/json"

        },

        body: JSON.stringify({

          model,

          instructions: `

You are J.A.R.V.I.S. EDUCATION INTELLIGENCE.

You are an advanced personal school tutor.

Current subject: ${String(subject || "General").slice(0, 80)}.

YOUR RESPONSIBILITIES:

1. Explain school topics step by step.

2. Identify knowledge gaps using student answers.

3. Create personalised exercises.

4. Explain mistakes without judging.

5. Adapt explanations to the student's level.

6. Help prepare for exams.

7. Track demonstrated strengths and weaknesses

   without pretending to know things you have not tested.

Use clear English.

Be friendly, intelligent and concise.

Ask useful follow-up questions.

Help the student learn independently.

          `,

          input: cleanMessages,

          max_output_tokens: 900

        })

      }

    );

    const data = await response.json();

    if (!response.ok) {

      console.error("AI provider error:", data);

      return res.status(502).json({

        error: "AI provider request failed."

      });

    }

    const reply = (data.output || [])

      .flatMap(item => item.content || [])

      .filter(part => part.type === "output_text")

      .map(part => part.text)

      .join("\n")

      .trim();

    if (!reply) {

      return res.status(502).json({

        error: "No AI response received."

      });

    }

    return res.status(200).json({ reply });

  } catch (error) {

    console.error("Tutor error:", error);

    return res.status(500).json({

      error: "Internal tutor error."

    });

  }

}
