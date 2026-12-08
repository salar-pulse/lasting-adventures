import { createRequire } from "node:module";
import fs from "node:fs";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("../../node_modules/typescript/lib/typescript.js");
const mode = process.argv[2] ?? "trip";
const html = fs.readFileSync(process.argv[3], "utf8");
const name = process.argv[4] ?? "";
const file = mode === "hub" ? "src/lib/format-hub.ts" : "src/lib/format-body.ts";
const source = fs.readFileSync(new URL("../../" + file, import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  fileName: file,
}).outputText;
const module = { exports: {} };
vm.runInNewContext(`(function (exports, module) {\n${compiled}\n})`, { exports: module.exports, module })(module.exports, module);
const result = mode === "faq" ? module.exports.formatFaqBody(html) : mode === "hub" ? module.exports.formatHubPage(html, name) : module.exports.formatTripBody(html, name);
process.stdout.write(JSON.stringify(result));
