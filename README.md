# Difflin — Free Text / JSON / Code Diff Checker (runs 100% in your browser)

**Live demo:** https://qtnt2xxx-wq.github.io/difflin-web/

Difflin is a tiny, dependency-free text comparison tool. Paste two versions of
anything — prose, source code, config or JSON — and get an instant line diff and
word diff, with a unified-patch export you can drop into a PR review or a bug
report.

Everything runs **locally in the browser**. Nothing is uploaded to a server, there
is no signup, no rate limit and no telemetry, which makes it safe for private
snippets, contracts, logs and credentials-adjacent configs.

## Features

| Feature | Notes |
| --- | --- |
| Line diff | LCS dynamic programming, O(n·m) time / O(n·m) memory |
| Word-level diff | Inline highlighting inside changed lines |
| Unified patch export | `@@ -a,b +c,d @@` hunks, copy to clipboard |
| JSON aware | Auto-detects JSON and pretty-prints before comparing |
| Stats bar | added / removed / unchanged counters |
| Zero dependencies | No framework, no build step, no CDN required |
| Offline | Works from `file://` — just open `index.html` |

## Run it

```bash
git clone https://github.com/qtnt2xxx-wq/difflin-web.git
cd difflin-web
# any static server, or simply open the file:
python3 -m http.server 8080
# open http://localhost:8080
```

No install, no `npm install`, no bundler.

## Use the diff engine as a library

`diff.js` is a standalone ESM/CJS-compatible module (UMD-style global `Difflin`):

```js
const { diffLines, diffWords, toUnifiedPatch } = require('./diff.js');

const a = 'hello\nworld\n';
const b = 'hello\nthere\nworld\n';

console.log(diffLines(a, b));
// [ {type:'equal', value:'hello'},
//   {type:'insert', value:'there'},
//   {type:'equal', value:'world'} ]

console.log(toUnifiedPatch(diffLines(a, b), 3)); // ready to paste into a PR
```

### API

- `diffLines(oldText, newText) -> Array<{type, value}>` — `type` is `equal`, `insert` or `delete`.
- `diffWords(oldText, newText) -> Array<{type, value}>` — token-level diff on a single line.
- `toUnifiedPatch(changes, context = 3) -> string` — unified diff hunks.

## Tests

```bash
node --test tests
```

7 assertions cover identical input, pure insert, pure delete, mixed edits,
word diff and unified patch header formatting.

## How the engine works

1. Both inputs are normalised (`\r\n` → `\n`, trailing newline trimmed).
2. An LCS table is built with rolling rows, then backtracked to produce edit
   operations. This is the same approach `diff(1)` uses before heuristics.
3. Adjacent operations of the same type are coalesced, so you get readable hunks
   instead of one entry per character.
4. For word diffs, each changed line pair is split on word boundaries and the
   LCS is recomputed on tokens.

Complexity is quadratic, which is fine for the realistic use case (files up to a
few thousand lines). For giant files, pre-split the input into chunks.

## Support the project

Difflin is free and stays free. If it saved you time on a review or a debugging
session, you can tip:

- PayPal: https://paypal.me/buidangvinhquang
- Crypto (Base / EVM): `0x356d8dAE7Cb1A48869f7b3921C65373fA5B87404`

## License

MIT — do whatever you want, attribution appreciated.