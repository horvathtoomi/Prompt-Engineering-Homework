import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';

function assembleDocSite(endpoints, docs, config) {
    const outDir = config.outputDir || './docs';
    mkdirSync(outDir, { recursive: true });

    const groups = {};
    endpoints.forEach((ep, i) => {
        const tag = ep.tags[0] || 'Általános';
        groups[tag] ??= [];
        groups[tag].push({ ep, doc: docs[i].doc });
    });

    const sidebar = [];

    for (const [tag, items] of Object.entries(groups)) {
        const groupDir = path.join(outDir, slugify(tag));
        mkdirSync(groupDir, { recursive: true });
        const sidebarItems = [];

        for (const { ep, doc } of items) {
            const filename = `${ep.method.toLowerCase()}-${slugify(ep.path)}.md`;
            const filepath = path.join(groupDir, filename);

            const content = [
                '---',
                `title: "${ep.method} ${ep.path}"`,
                `sidebar_label: "${ep.summary || ep.path}"`,
                `tags: [${ep.tags.map(t => `"${t}"`).join(', ')}]`,
                '---',
                '',
                doc
            ].join('');

            writeFileSync(filepath, content);
            sidebarItems.push(filepath);
        }
        sidebar.push({ type: 'category', label: tag, items: sidebarItems });
    }

    writeFileSync(
        path.join(outDir, 'sidebar.json'),
        JSON.stringify(sidebar, null, 2)
    );

    console.log(`${endpoints.length} endpoint dokumentálva → ${outDir}`);
}

assembleDocSite(endpoints, validated, { outputDir: './docs/api' });