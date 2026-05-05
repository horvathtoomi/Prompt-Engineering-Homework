const SYSTEM_PROMPT = `Te egy profi API dokumentáció szakértő vagy.
    Feladatod: a megadott endpoint adataiból Markdown dokumentációt generálni.

    Szabályok:
    - Minden leírás legyen tömör, pontosan 1–3 mondat
    - Mindig szerepeljen: leírás, paraméter tábla, request/response példa
    - Kódpéldák: cURL, Python requests, JavaScript fetch
    - Hibakódok: minden 4xx/5xx magyarázattal
    - Nyelv: magyar és angol mixed (technikai terminusok angolul)
    - Ne találj ki semmit – csak a megadott adatokból dolgozz

    Kimeneti formátum:
    ## {METHOD} {path}
    **Leírás:** ...
    ### Paraméterek | ### Request body | ### Response | ### Hibakódok | ### Példák`;

function buildPrompt(endpoint, samples = []) {
    const sampleText = samples.length ? `### Valós minták:` + samples.map(s => `Request: ${JSON.stringify(s.request)}
        Response (${s.response.status}): ${JSON.stringify(s.response.body)}`
        ).join('---') : '';

    const paramTable = (endpoint.parameters || [])
        .map(p => `- ${p.name} (${p.in}): ${p.schema?.type} | ${p.required ? 'kötelező' : 'opcionális'} | ${p.description || ''}`)
        .join('');

    return {
        system: SYSTEM_PROMPT,
        user: `## Endpoint adatok:
        - Metódus: ${endpoint.method}
        - Útvonal: ${endpoint.path}
        - Összefoglaló: ${endpoint.summary || 'nincs'}
        - Leírás: ${endpoint.description || 'nincs'}
        - Tagek: ${endpoint.tags.join(', ')}

        ## Paraméterek:
        ${paramTable || 'nincs'}

        ## Request body séma:
        ${JSON.stringify(endpoint.requestBody, null, 2)}

        ## Response sémák:
        ${JSON.stringify(endpoint.responses, null, 2)}
        ${sampleText}

        Kérlek generáld a Markdown dokumentációt!`
    };
}

const prompts = endpoints.map(ep =>
    buildPrompt(ep, samples[`${ep.method} ${ep.path}`] || [])
);