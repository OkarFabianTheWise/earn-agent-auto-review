import OpenAI from "openai";

export async function reviewChunks(chunks: any[]) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new Error(
            "OPENAI_API_KEY environment variable is not set. Set it and retry (e.g. `export OPENAI_API_KEY=...`)."
        );
    }

    const client = new OpenAI({ apiKey });

    const results = [];

    for (const chunk of chunks) {
        const res = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: `Review this code chunk and summarize issues in bullet points.
Score quality from 1–10.

Filename: ${chunk.filename}
Chunk #${chunk.index}

--- CODE ---
${chunk.section}
`,
                },
            ],
        });

        results.push({
            filename: chunk.filename,
            chunk: chunk.index,
            summary: res?.choices[0]?.message.content,
        });
    }

    return results;
}
