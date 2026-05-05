import { generateAllDocs } from './llm-generator.js';
import { validateAndFix } from './validator.js';
import { writeFileSync, mkdirSync } from 'fs';

const endpoints = [
    {
        method: 'GET',
        path: '/api/v1/status',
        summary: 'API státusz lekérdezése',
        description: 'Visszaadja a szerver aktuális állapotát és verzióját.',
        tags: ['System'],
        parameters: [],
        responses: {
            '200': { description: 'Rendszer online' },
            '500': { description: 'Belső szerverhiba' }
        }
    }
];

const prompts = endpoints.map(ep => ({
    system: `Te egy profi API dokumentáció szakértő vagy.
    Szabályok:
    - Mindig szerepeljen: leírás, paraméter tábla, request/response példa
    - Kódpéldák: cURL, Python requests
    - Nyelv: magyar
    Kimeneti formátum pontosan:
    ## {METHOD} {path}
    **Leírás:** ...
    ### Paraméterek
    ### Response
    ### Hibakódok
    ### Példák`,
    user: `Metódus: ${ep.method}\nÚtvonal: ${ep.path}\nLeírás: ${ep.description}\nVálaszok: ${JSON.stringify(ep.responses)}`
}));

async function runTest() {
    console.log('1. Dokumentáció generálása...');
    
    const docs = await generateAllDocs(prompts); 
    
    console.log('\n\n2. Generált dokumentum validálása a validator.js alapján...');
    
    const validatedDocs = await Promise.all(
        docs.map((d, i) => validateAndFix(d.doc, endpoints[i], prompts[i]))
    );

    console.log('\n3. Eredmény feldolgozása...');
    mkdirSync('./docs', { recursive: true });
    
    validatedDocs.forEach((v, i) => {
        if (v.valid) {
            const filename = `./docs/test-output.md`;
            writeFileSync(filename, v.doc);
            console.log(`\n- SIKER! A dokumentáció megfelel a formai követelményeknek.`);
            console.log(`- Eredmény kimentve ide: ${filename}\n`);
        } else {
            console.error(`\nHIBA: A dokumentum a javítási kísérletek után sem ment át a validáción!`);
            console.error(`Hiányzó vagy hibás részek:`, v.issues);
            console.log('\nEredeti LLM kimenet:\n', v.doc);
        }
    });
}

runTest().catch(console.error);