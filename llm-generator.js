import { GoogleGenerativeAI } from '@google/generative-ai';
import pLimit from 'p-limit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const geminiModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
const limit = pLimit(1);

export async function generateDoc(prompt, retries = 5) {
    for (let i = 0; i < retries; i++) {
        try {
            const result = await geminiModel.generateContent({
                contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
                systemInstruction: { parts: [{ text: prompt.system }] }
            });
            const text = result.response.text();
            if (!text) throw new Error("Üres válasz az LLM-től");
            return text;
        } catch (err) {
            const isRateLimit = err.status === 429 || err.status === 503 || err.message?.includes('429');
            
            if (isRateLimit && i < retries - 1) {
                const wait = 2000 * 2 ** i;
                console.warn(`\n[Limit] Várakozás: ${wait}ms`);
                await new Promise(r => setTimeout(r, wait));
            } else {
                console.error("Elfogyott a retry:", err.message);
                throw err;
            }
        }
    }
    return null;
}

export async function generateAllDocs(prompts) {
    const results = [];
    let done = 0;
    
    const tasks = prompts.map((prompt, i) =>
        limit(async () => {
            const doc = await generateDoc(prompt);
            done++;
            process.stdout.write(`\r${done}/${prompts.length} endpoint dokumentálva`);
            return { index: i, doc };
        })
    );

    const settled = await Promise.allSettled(tasks);

    for (const result of settled) {
        if (result.status === 'fulfilled') {
            results.push(result.value);
        } else {
            console.error('\nHiba:', result.reason);
            results.push({ index: result.value?.index, doc: null, error: result.reason });
        }
    }

    return results.sort((a, b) => a.index - b.index);
}