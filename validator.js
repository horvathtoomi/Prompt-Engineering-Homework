import { marked } from 'marked';
import { generateDoc } from './llm-generator.js';

export function validateDoc(markdownText, endpoint) {
    const issues = [];

    if (!markdownText) {
        return { valid: false, issues: [{ type: 'missing_doc', detail: 'Nem generálódott dokumentáció (null kimenet).' }] };
    }

    const required = ['## ', '### Response', '### Hibakódok', '### Példák'];
    for (const section of required) {
        if (!markdownText.includes(section)) {
            issues.push({ type: 'missing_section', detail: section });
        }
    }

    const jsonBlocks = [...markdownText.matchAll(/```json([\s\S]*?)```/g)];
    for (const [, json] of jsonBlocks) {
        try { JSON.parse(json); }
        catch (e) { 
            issues.push({ type: 'invalid_json', detail: e.message });
        }
    }

    if (!markdownText.includes(endpoint.method) ||
        !markdownText.includes(endpoint.path)) {
        issues.push({ type: 'wrong_endpoint', detail: 'Method/path eltérés' });
    }

    const requiredParams = (endpoint.parameters || [])
        .filter(p => p.required)
        .map(p => p.name);
    for (const param of requiredParams) {
        if (!markdownText.includes(param)) {
            issues.push({ type: 'missing_param', detail: param });
        }
    }
    return { valid: issues.length === 0, issues };
}

export async function validateAndFix(doc, endpoint, prompt) {
    let { valid, issues } = validateDoc(doc, endpoint);
    let attempts = 0;

    while (!valid && attempts++ < 2) {
        const fixPrompt = { 
            ...prompt, user: prompt.user + `\n
            Hiba: az előző generálásban ezek hiányoztak/hibásak:
            ${
                issues.map(i => `- ${i.type}: ${i.detail}`).join('\n')
            }
            Kérlek javítsd!`
        };
        
        try {
            doc = await generateDoc(fixPrompt);
            ({ valid, issues } = validateDoc(doc, endpoint));
        } catch (e) {
            issues.push({ type: 'generation_error', detail: e.message });
            break;
        }
    }
    return { doc, valid, issues };
}