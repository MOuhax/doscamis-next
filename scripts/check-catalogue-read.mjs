// Run with Node 24: node scripts/check-catalogue-read.mjs
import assert from "node:assert/strict";
import {
  readCatalogue,
  optionalCatalogueRead,
} from "../src/lib/readCatalogue.ts";

const offline = Object.assign(new Error("Database unreachable"), {
  code: "P1001",
});
const closed = Object.assign(new Error("Connection closed"), { code: "P1017" });
let calls = 0;
const category = await readCatalogue(async () => {
  if (++calls === 1) throw offline;
  if (calls === 2) throw closed;
  return { slug: "retro" };
});
assert.equal(category.slug, "retro");
assert.equal(calls, 3);

for (const [error, attempts] of [
  [offline, 3],
  [new Error("Query failed"), 1],
]) {
  calls = 0;
  await assert.rejects(
    readCatalogue(async () => {
      calls++;
      throw error;
    }),
    (caught) => caught === error,
  );
  assert.equal(calls, attempts);
}
assert.equal(await readCatalogue(async () => null), null);
console.log(
  "Catalogue read recovery, retry limit and error propagation passed.",
);

assert.deepEqual(await optionalCatalogueRead(Promise.reject(offline), []), []);
assert.equal(await optionalCatalogueRead(Promise.reject(closed), null), null);
assert.deepEqual(await optionalCatalogueRead(Promise.resolve(["shirt"]), []), [
  "shirt",
]);
await assert.rejects(
  optionalCatalogueRead(Promise.reject(new Error("Bad query")), []),
  /Bad query/,
);
console.log("Optional reads degrade only on connection failures.");
