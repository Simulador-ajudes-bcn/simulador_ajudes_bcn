window.wagtailMarkdown = window.wagtailMarkdown || {};
window.wagtailMarkdown.options = window.wagtailMarkdown.options || {};
window.wagtailMarkdown.options.spellChecker = false;
window.wagtailMarkdown.options.forceSync = true;
window.wagtailMarkdown.options.toolbar = [
    'bold', 'italic', 'heading', '|',    'quote', 'unordered-list', 'ordered-list', '|',    'link', 'image', '|',    'preview', 'side-by-side', 'fullscreen', '|'
];

/*
Al array anterior del toolbar podem afegir buttons únicament afegint:
    {
        name: 'pasteSpecial',
        action: function (editor) {
            isShiftPressed = true;
            const text = navigator.clipboard.readText();
            editor.value(text)
        },
        className: 'fa fa-paste',
        title: 'Paste cleaned',
    },
*/

// Funció que fa una neteja previa al html abans de convertir-lo a Markdown. Així ens assegurem
// que no fem parser de tags i atributs que no siguin necessaris, això sobretot és útil amb taules.
const cleanHTML = (html) => {
    const cleanHTML = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['table', 'tr', 'th', 'td', 'a', 'b', 'ul', 'li', 'p', 'h1', 'h2', 'h3', 'h4'],
        ALLOWED_ATTR: ['href']
    });

    const allowedAttributes = ["href"]
    const doc = new DOMParser().parseFromString(cleanHTML, 'text/html');
    doc.querySelectorAll('*').forEach(
        el => Array.from(el.attributes).forEach(
            attr => !allowedAttributes.includes(attr.name) && el.removeAttribute(attr.name)
        )
    );

    return doc.body.innerHTML;
}

const getTurndownService = (convertTablesToMD) => {
    const turndownService = new TurndownService();
    turndownService.use(turndownPluginGfm.gfm);
    if (convertTablesToMD) {
        turndownService.addRule('enhancedTables', {
            filter: ['table'],
            replacement: (content, node) => {
                const rows = node.querySelectorAll('tr');
                let markdownTable = '';

                rows.forEach((row, rowIndex) => {
                    const cells = row.querySelectorAll('th, td');
                    let rowText = '|';

                    cells.forEach(cell => {
                        const cellText = cell.textContent.trim().replace(/\n/g, ' ');
                        rowText += ` ${cellText} |`;
                    });
                    markdownTable += rowText + '\n';
                    if (rowIndex === 0) {
                        markdownTable += '|' + ' --- |'.repeat(cells.length) + '\n';
                    }
                });
                return markdownTable;
            }
        });
    }
    return turndownService;
}

/*
 * Aquí controlem el shift, que serà útil per controlar com enganxem.
 */
let isShiftPressed = false;
document.addEventListener("keydown", function (e) {
    if (e.key === "Shift") {
        isShiftPressed = true;
    }
});

document.addEventListener("keyup", function (e) {
    if (e.key === "Shift") {
        isShiftPressed = false;
    }
})
/*
 * Fins aquí el shift...
 */

const setPasteEventToEditor = (editor) => {
    editor.addEventListener('paste', function (e) {
        e.preventDefault();
        e.stopPropagation();

        const pastedText = (e.clipboardData || window.clipboardData).getData('text/plain');
        const pastedHTML = (e.clipboardData || window.clipboardData).getData('text/html');

        if (pastedHTML) {
            const cleanedHTML = cleanHTML(pastedHTML);
            const turndownService = getTurndownService(isShiftPressed);
            const markdown = turndownService.turndown(cleanedHTML);
            document.execCommand("insertText", false, markdown);
        } else {
            document.execCommand("insertText", false, pastedText);
        }

    }, { capture: true });
};

document.addEventListener("DOMContentLoaded", function() {
   Array.from(document.querySelectorAll(".EasyMDEContainer")).forEach((editor) => setPasteEventToEditor(editor));
});

document.addEventListener('easymde-added', (event) => {
    setPasteEventToEditor(document.getElementById(event.detail.easymdeId).parentNode);
});