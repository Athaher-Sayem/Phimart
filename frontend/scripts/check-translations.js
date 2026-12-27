// Fails when a text passed to t() has no Bangla translation, or loses a {value} in it.
import { globSync, readFileSync } from "node:fs";

const bn = JSON.parse(readFileSync("src/lib/bn.json", "utf8"));
// Sent by the API and translated by variable, so they do not appear as t("...") in the code.
const fromApi = ["Not Paid", "Ready To Ship", "Shipped", "Delivered", "Canceled", "Online"];
const used = new Set(fromApi);
for (const file of globSync("src/**/*.{js,jsx}")) {
  for (const [, text] of readFileSync(file, "utf8").matchAll(/\bt\(\s*"([^"]+)"/g)) used.add(text);
}

const values = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
const problems = [
  ...[...used].filter((text) => !bn[text]).map((text) => `No translation: ${text}`),
  ...Object.keys(bn).filter((text) => !used.has(text)).map((text) => `Not used: ${text}`),
  ...Object.keys(bn)
    .filter((text) => values(text) !== values(bn[text]))
    .map((text) => `Different values: ${text}`),
];
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${used.size} texts translated`);
