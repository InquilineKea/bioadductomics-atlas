import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const rows=fs.readFileSync('records.txt','utf8').trim().split(/\r?\n/).filter(r=>r&&!r.startsWith('#')).map(r=>r.split('|')[0].replace(/^\+/,''));
const html=fs.readFileSync('index.html','utf8'),ids=[...html.matchAll(/class="record" data-id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(ids.length,rows.length);
assert.deepEqual(new Set(ids),new Set(rows));
assert(html.includes('canonical" href="https://inquilinekea.github.io/bioadductomics-atlas/'));
assert(html.includes('Protein%20Damage%20Atlas.html#home'));
assert(Buffer.byteLength(html)<800000);
assert(!html.includes('={"rows":'));
for(let k of rows)assert(html.includes('q='+encodeURIComponent(k)));
console.log(JSON.stringify({passed:true,recordCount:rows.length,bytes:Buffer.byteLength(html),fullRuntimeNotEmbedded:true}))
