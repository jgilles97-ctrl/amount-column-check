// Run with Node 20+ from the directory containing this file. No packages required.
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const read = f => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r\n?/g, "\n");
const html = read("amount-column-check.html");
const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
assert.ok(policy.includes("default-src 'none'"));
assert.ok(policy.includes("connect-src 'none'"));
assert.ok(!/unsafe-inline|unsafe-eval|https?:/.test(policy));
const tags = Array.from(html.matchAll(/<(style|script)\b[^>]*>([\s\S]*?)<\/\1>/g));
assert.equal(tags.length, 3);
for (const [,kind,code] of tags) {
  const hash = createHash("sha256").update(code).digest("base64");
  assert.ok(policy.split(";").find(s => s.trim().startsWith(kind + "-src ")).includes("'sha256-" + hash + "'"));
}
assert.ok(!/\b(?:src|action|on[a-z]+)\s*=/i.test(html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, "")));
assert.deepEqual([...html.matchAll(/\bhref="([^"]+)"/g)].map(m => m[1]), ["https://cenluma.com/invoice-cleanup/"]);
const scripts = tags.filter(([_,type]) => type === "script").map(x => x[2]);
assert.ok(!/fetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|innerHTML|document\.cookie|serviceWorker|window\.open|requestSubmit|\.submit\(|\beval\s*\(|\.clipboard\b/.test(scripts.join("\n")));
assert.equal(scripts.length,2);
// Load only our own pure parser from the release file. Compile, but don't run, its DOM code.
new Function(scripts[1]);
const api = new Function(scripts[0] + "\nreturn AmountCheck;")();
const {parse,inspect} = api;
const examples = JSON.parse(read("test-cases.json"));
assert.equal(examples.length, new Set(examples.map(x => JSON.stringify(x.slice(0, 2)))).size);
let accepted = 0;
for (const [currency,raw,expected] of examples) {
  const result = parse(raw,currency);
  assert.equal(result.value,expected,JSON.stringify([currency,raw]));
  if (expected === null) {
    assert.ok(result.reason);
    assert.equal(result.cents,undefined);
  } else {
    assert.equal(typeof result.cents,"bigint");
    assert.equal(result.reason,undefined);
    accepted++;
  }
}
let combinations = 0;
for (const [currency,symbol] of [["USD","$"],["EUR","€"],["GBP","£"]]) {
  for (const [separator,grouping] of [[",","."],[".",","]]) {
    for (const n of ["0","5","70","912","1234","90537","1000000","9999999999999"]) {
      for (const fraction of ["0","1","9","00","01","99"]) {
        for (const grouped of [true,false]) {
          const whole = grouped ? n.replace(/\B(?=(\d{3})+(?!\d))/g,grouping) : n;
          for (const unit of ["",symbol,symbol+" "]) {
            const raw = unit + whole + separator + fraction;
            const norm = n + "." + fraction.padEnd(2,"0");
            const credit = norm === "0.00" ? norm : "-" + norm;
            for (const [input,expected] of [[raw,norm],["-"+raw,credit],["("+raw+")",credit]]) {
              const result = parse(input,currency);
              assert.equal(result.value,expected);
              assert.equal(parse(result.value,currency).value,expected);
              combinations++;
            }
          }
        }
      }
    }
  }
}
assert.equal(combinations,5184);
const mixed = inspect("$5\r\n7,9\r\n(3.09)\r\n","USD");
assert.equal(mixed.column,"5.00\n7.90\n-3.09");
assert.equal(mixed.sum,"9.81");
assert.deepEqual(mixed.rows.map(row=>row.offset),[0,3,7]);
assert.equal(inspect("0,1\n0,2\n-0,30","EUR").sum,"0.00");
assert.equal(inspect("0.10\n0.20","USD").sum,"0.30");
assert.equal(inspect("7\n7\n(7)","GBP").column,"7.00\n7.00\n-7.00");
for (const item of ["1,234","1.234","5-","$5 CR","5.00 DR","@5","=10+10","+1","5;00","7,9\t4","\u200b5","\u200d5","\u202e5","<b>50</b>","0".repeat(81),""," "]) {
  const bad = inspect("1\n"+item+"\n9","USD");
  assert.equal(bad.held,1,item);
  assert.equal(bad.rows[1].line,2);
  assert.equal(bad.column,"");
  assert.equal(bad.sum,null);
}
assert.equal(inspect("","USD").rows.length,0);
assert.equal(inspect("\n","USD").held,1);
assert.equal(inspect("\n1\n\n","USD").held,2);
assert.equal(inspect("1\n2\n\n","USD").held,1);
assert.equal(inspect("1\r2\r3\r","EUR").sum,"6.00");
assert.equal(inspect("1,000.00\n-1.000,00","USD").sum,"0.00");
assert.equal(inspect("1\n$2","EUR").held,1);
const big = new Array(2000).fill("9999999999999.99").join("\n");
assert.equal(inspect(big,"USD").sum,"19999999999999980.00");
assert.ok(inspect(big+"\n0","USD").error);
assert.ok(inspect("0".repeat(100001),"EUR").error);
assert.equal(inspect("0".repeat(100000),"EUR").held,1);
console.log(JSON.stringify({examples:examples.length,accepted,held:examples.length-accepted,combinations,
  policy:"matched",rowLimit:2000,processedMaximumSum:inspect(big,"USD").sum}));
