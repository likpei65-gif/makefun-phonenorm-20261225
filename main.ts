import { readFileSync } from "node:fs";
// Country calling codes (longest-match) with typical national number lengths.
const CC: Record<string, number[]> = {
  "1":[10],"7":[10],"20":[9,10],"27":[9],"30":[10],"31":[9],"32":[8,9],"33":[9],
  "34":[9],"36":[8,9],"39":[9,10],"40":[9],"41":[9],"43":[10,11],"44":[10],
  "45":[8],"46":[7,8,9],"47":[8],"48":[9],"49":[10,11],"52":[10],"55":[10,11],
  "61":[9],"64":[8,9,10],"65":[8],"81":[10,11],"82":[9,10,11],"86":[11],
  "91":[10],"92":[10],"234":[10],"254":[9],"351":[9],"353":[9],"358":[9,10],
  "420":[9],"380":[9],"971":[9],"972":[9],"880":[10],"84":[9],"66":[9],"62":[9,10,11,12],
  "63":[10],"60":[9,10],"852":[8],"886":[9],"998":[9],"994":[9],"995":[9],"374":[8],
  "375":[9],"370":[8],"371":[8],"372":[7,8],"385":[8,9],"386":[8],"421":[9],"359":[8,9],
  "381":[8,9],"3852":[8],"56":[9],"57":[10],"51":[9],"54":[10,11],"58":[10],"593":[9],
  "598":[8],"595":[9],"591":[8],"502":[8],"503":[8],"504":[8],"505":[8],"506":[8],
  "507":[7,8],"53":[8],"509":[8],"1876":[7],"1242":[7],"1246":[7],"1268":[7],"1441":[7],
  "1473":[7],"1649":[7],"1664":[7],"1670":[7],"1671":[7],"1684":[7],"1758":[7],"1767":[7],
  "1784":[7],"1787":[7],"1809":[7],"1829":[7],"1849":[7],"1868":[7],"1869":[7],"1876":[7],
};
function normalize(raw: string): string {
  let s = raw.trim();
  const plus = s.startsWith("+");
  let d = s.replace(/\D/g, "");
  if (!d) return "";
  if (!plus && d.startsWith("00")) { d = d.slice(2); }
  else if (!plus && d.startsWith("011")) { d = d.slice(3); }
  else if (!plus) {
    // No international marker: NANP heuristics, else assume already CC-prefixed.
    if (d.length === 10) return "+1" + d;
    if (d.length === 11 && d.startsWith("1")) return "+" + d;
    if (d.startsWith("0")) d = d.slice(1); // trunk without country: best effort below
  }
  // Longest country-code match whose remaining length is plausible.
  for (const len of [4, 3, 2, 1]) {
    const cc = d.slice(0, len), rest = d.slice(len);
    if (CC[cc] && CC[cc].includes(rest.length)) return "+" + cc + rest.replace(/^0+/, (m) => cc === "39" ? m : "");
  }
  // Fallback: strip a trunk zero after a known CC, else return as-is.
  for (const len of [3, 2, 1]) {
    const cc = d.slice(0, len);
    if (CC[cc] && d[len] === "0") return "+" + cc + d.slice(len + 1);
  }
  return "+" + d;
}
const input = readFileSync(0, "utf8");
const lines = input.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
process.stdout.write(lines.map(normalize).join("\n") + (lines.length ? "\n" : ""));
