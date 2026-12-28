import MagicString from "magic-string";
import fs from "node:fs";
import path from "node:path";
import { parseAst, transformWithEsbuild } from "vite";
import { hasWords, planOf, templateKey, tidy } from "./src/i18n/keyOf.js";

const RUNTIMES = {
    "react/jsx-runtime": "src/i18n/jsxRuntime.js",
    "react/jsx-dev-runtime": "src/i18n/jsxDevRuntime.js",
};

const PAGE_RUNTIMES = {
    "react/jsx-runtime": "src/i18n/pageRuntime.js",
    "react/jsx-dev-runtime": "src/i18n/pageDevRuntime.js",
};

const OWN_PAGE = /[\\/]src[\\/]pages[\\/]SpecialModeInfoPage[\\/]/;

const SKIPPED = /[\\/]src[\\/](i18n[\\/].*\.js$|pages[\\/]AdminPage[\\/])/;

const NOT_TEXT = /[{};=]|\burl\(|\brem\b|\d(px|rem|vw|vh|deg|ms|s|em)\b|(translate|scale|rotate|gradient|rgba?|hsla?|calc|var|blur|inset|cubic-bezier|shadow|matrix|polygon|ellipse|circle)[XYZ3d]*\(|#[0-9a-f]{3,8}\b|https?:|^\s*[MmLl][\d\s.-]|^\[|\]$|--/;

const isCall = (node) => node?.type === "CallExpression" && node.callee.type === "Identifier" && /^_?jsx(s|DEV)?$/.test(node.callee.name);

const isElement = (node) => {
    if (!node) return false;
    if (isCall(node)) return true;
    if (node.type === "ParenthesizedExpression") return isElement(node.expression);
    if (node.type === "ConditionalExpression") return isElement(node.consequent) || isElement(node.alternate);
    if (node.type === "LogicalExpression") return isElement(node.right);
    if (node.type === "CallExpression" && node.callee.type === "MemberExpression" && node.callee.property.name === "map") return true;
    return false;
};

const isString = (node) => node?.type === "Literal" && typeof node.value === "string";

export const isTextTemplate = (quasis) => {
    const joined = quasis.join("\u0001");
    if (NOT_TEXT.test(quasis.join("0"))) return false;
    if (!quasis.some((part) => /[A-Za-z]{2}/.test(part))) return false;
    return /[A-Za-z]{2}[\s,.:!?)'’]|[\s(×]\p{L}{2}/u.test(joined) || /^[A-Z][a-z]/.test(joined);
};

const walk = (node, visit) => {
    if (!node || typeof node.type !== "string") return;
    visit(node);
    for (const key of Object.keys(node)) {
        if (key === "start" || key === "end" || key === "loc") continue;
        const child = node[key];
        if (Array.isArray(child)) child.forEach((item) => walk(item, visit));
        else if (child && typeof child.type === "string") walk(child, visit);
    }
};

const plainString = (node) => {
    if (node.type === "TaggedTemplateExpression") node.quasi.tagged = true;
    if (node.type !== "TemplateLiteral" || node.tagged || node.expressions.length) return;
    node.type = "Literal";
    node.value = node.quasis[0].value.cooked;
};

const nameOf = (node) => (node.type === "Identifier" ? node.name : node.type === "Literal" ? String(node.value) : null);

const foreignNames = (ast) => {
    const names = new Set();
    for (const node of ast.body) {
        if (node.type !== "ImportDeclaration" || /^[./\0]|^virtual:|^@fs|^\/|src\//.test(node.source.value)) continue;
        if (/react-icons/.test(node.source.value)) continue;
        node.specifiers.forEach((spec) => names.add(spec.local.name));
    }
    return names;
};

const rootName = (node) => (node?.type === "MemberExpression" ? rootName(node.object) : node?.type === "Identifier" ? node.name : null);

export const readTexts = (code, visitor) => {
    const ast = parseAst(code);
    const foreign = foreignNames(ast);
    walk(ast, plainString);
    walk(ast, (node) => {
        if (node.type === "ImportDeclaration" && RUNTIMES[node.source.value]) visitor.runtime?.(node);
        if (node.type === "TaggedTemplateExpression") node.quasi.tagged = true;
        if (node.type === "NewExpression" && nameOf(node.callee) === "Error" && node.arguments[0]) node.arguments[0].tagged = true;
        if (node.type === "TemplateLiteral" && !node.tagged && node.expressions.length) {
            const quasis = node.quasis.map((quasi) => quasi.value.cooked ?? "");
            if (isTextTemplate(quasis)) visitor.template?.(node, templateKey(quasis));
        }
        if (isString(node)) visitor.literal?.(node);
        if (!isCall(node)) return;
        const [type, props] = node.arguments;
        if (type?.type !== "Literal" && foreign.has(rootName(type))) visitor.foreign?.(node);
        if (props?.type !== "ObjectExpression") return;
        for (const prop of props.properties) {
            if (prop.type !== "Property" || prop.computed) continue;
            const name = nameOf(prop.key);
            if (name === "children" && prop.value.type === "ArrayExpression") {
                const items = prop.value.elements;
                if (items.some((item) => !item || item.type === "SpreadElement")) continue;
                if (!items.some((item) => isString(item) && hasWords(item.value))) continue;
                const kinds = items.map((item) => (isString(item) ? "s" : isElement(item) ? "e" : "v")).join("");
                const plan = planOf(kinds, (i) => items[i].value);
                visitor.parts?.(prop.value, kinds, plan.key, items);
            } else if (isString(prop.value) && hasWords(prop.value.value)) visitor.prop?.(prop.value, name, tidy(prop.value.value));
        }
    });
};

export const translatedTexts = () => {
    let root = process.cwd();
    return {
        name: "translated-texts",
        enforce: "post",
        configResolved(config) {
            root = config.root;
        },
        transform(code, id) {
            const file = id.split("?")[0];
            if (!/[\\/]src[\\/].*\.jsx?$/.test(file) || SKIPPED.test(file)) return null;
            const out = new MagicString(code);
            const helpers = new Set();
            const plans = new Map();
            const isOwnPage = OWN_PAGE.test(file);
            const runtimes = isOwnPage ? PAGE_RUNTIMES : RUNTIMES;
            let changed = false;
            const at = (name) => path.join(root, "src/i18n", name).replace(/\\/g, "/");
            readTexts(code, {
                runtime(node) {
                    out.overwrite(node.source.start, node.source.end, JSON.stringify(path.join(root, runtimes[node.source.value]).replace(/\\/g, "/")));
                    changed = true;
                },
                template(node) {
                    out.appendLeft(node.start, "__text");
                    helpers.add("__text");
                    changed = true;
                },
                foreign(node) {
                    const name = `__text${node.callee.name.replace(/^_?j/, "J")}`;
                    out.overwrite(node.callee.start, node.callee.end, name);
                    helpers.add(name);
                    changed = true;
                },
                parts(node, kinds) {
                    if (!plans.has(kinds)) plans.set(kinds, []);
                    const list = plans.get(kinds);
                    const name = `__plan${[...plans.keys()].indexOf(kinds)}_${list.length}`;
                    list.push(name);
                    out.appendLeft(node.start, "__parts(");
                    out.appendRight(node.end, `, ${name})`);
                    helpers.add("__parts");
                    changed = true;
                },
            });
            if (!changed) return null;
            const core = [...helpers].filter((name) => !/Jsx/.test(name));
            const jsx = [...helpers].filter((name) => /Jsx/.test(name));
            const lines = [];
            if (core.length) lines.push(`import { ${core.join(", ")} } from ${JSON.stringify(at(isOwnPage ? "pageTexts.js" : "translate.js"))};`);
            if (jsx.length) lines.push(`import { ${jsx.join(", ")} } from ${JSON.stringify(at(path.basename(runtimes[jsx.some((name) => /DEV/.test(name)) ? "react/jsx-dev-runtime" : "react/jsx-runtime"])))};`);
            plans.forEach((names, kinds) => names.forEach((name) => lines.push(`const ${name} = [${JSON.stringify(kinds)}];`)));
            out.prepend(`${lines.join("\n")}\n`);
            return { code: out.toString(), map: out.generateMap({ hires: "boundary", source: id }) };
        },
    };
};

const PLAIN_ID = "virtual:plain-texts";

const PLAIN_PLACES = [
    ["src/cloud"],
    ["src/pages/PrivacyPage"],
    ["src/pages/ResetPasswordPage"],
    ["src/pages/SpecialModePage/progress/AchievementReset.jsx"],
    ["src/pages/SpecialModePage/progress/HoldButton.jsx"],
    ["src/pages/SpecialModePage/progress/ResetEverything.jsx"],
    ["src/pages/SpecialModePage/screens/GameControlModals.jsx"],
    ["src/pages/SpecialModePage/hallOfFame/HallManagerModals.jsx"],
    ["src/components/Header/Header.jsx", /restart|terminate|reset|remove|leave/i],
    ["src/pages/GamblingPage/screens/GameBoard.jsx", /restart|terminate|cancel/i],
];

const scriptsIn = (place) => {
    if (!fs.statSync(place).isDirectory()) return [place];
    return fs.readdirSync(place, { recursive: true }).filter((file) => /\.jsx?$/.test(file)).map((file) => path.join(place, file));
};

export const plainTexts = () => {
    let root = process.cwd();
    return {
        name: "plain-texts",
        configResolved(config) {
            root = config.root;
        },
        resolveId: (id) => (id === PLAIN_ID ? `\0${PLAIN_ID}` : null),
        async load(id) {
            if (id !== `\0${PLAIN_ID}`) return null;
            const texts = new Set();
            for (const [place, only = null] of PLAIN_PLACES) {
                for (const file of scriptsIn(path.join(root, place))) {
                    this.addWatchFile(file);
                    const { code } = await transformWithEsbuild(fs.readFileSync(file, "utf8"), file, { loader: "jsx", jsx: "automatic", sourcemap: false });
                    const add = (key) => {
                        if (/\s|^\p{Lu}/u.test(key) && hasWords(key) && !NOT_TEXT.test(key.replace(/[{<]\d+[}>]/g, "")) && (!only || only.test(key))) texts.add(key);
                    };
                    readTexts(code, {
                        literal: (node) => add(tidy(node.value)),
                        template: (node, key) => add(key),
                        parts: (node, kinds, key) => add(key),
                    });
                }
            }
            return `export default ${JSON.stringify([...texts].sort())};`;
        },
    };
};

export const earlyStart = () => ({
    name: "early-start",
    enforce: "post",
    transformIndexHtml: {
        order: "post",
        handler(html, { bundle }) {
            if (!bundle) return html;
            const start = Object.values(bundle).find((chunk) => chunk.type === "chunk" && chunk.isDynamicEntry && chunk.name === "start");
            if (!start) return html;
            const styles = Object.keys(bundle).filter((file) => /(^|\/)start-[^/]+\.css$/.test(file));
            return {
                html,
                tags: [
                    ...[start.fileName, ...start.imports].filter((file) => !html.includes(file)).map((file) => ({
                        tag: "link",
                        attrs: { rel: "modulepreload", crossorigin: true, href: `/${file}` },
                        injectTo: "head",
                    })),
                    ...styles.filter((file) => !html.includes(file)).map((file) => ({
                        tag: "link",
                        attrs: { rel: "stylesheet", crossorigin: true, href: `/${file}` },
                        injectTo: "head",
                    })),
                ],
            };
        },
    },
});
