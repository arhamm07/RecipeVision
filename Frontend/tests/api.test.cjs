const test = require("node:test");
const assert = require("node:assert/strict");
const { discover, request } = require("../.tests/api.js");

global.location = { protocol: "http:", hostname: "127.0.0.1" };
const recipe = { title: "Soup", ingredients: ["salt"], instructions: ["Stir"] };
const signal = new AbortController().signal;

test("retrieval preserves zero photo weight and credentials", async () => {
  global.fetch = async (url, init) => {
    assert.ok(url.endsWith("/api/generate-recipe"));
    assert.equal(init.credentials, "include");
    assert.equal(init.signal, signal);
    assert.deepEqual(JSON.parse(init.body), { image: "photo", k: 2, alpha: 0 });
    return Response.json({ recipes: [{ ...recipe, total_time: 5 }] });
  };
  const data = await discover("photo", { generate: false, k: 2, alpha: 0 }, signal);
  assert.equal(data.recipes[0].totalTime, 5);
  assert.equal(data.imageUrl, "photo");
});

test("AI mode sends only the selected image and normalizes one recipe", async () => {
  global.fetch = async (url, init) => {
    assert.ok(url.endsWith("/generate-recipe-llm"));
    assert.deepEqual(JSON.parse(init.body), { image: "photo" });
    return Response.json({ recipe });
  };
  assert.equal((await discover("photo", { generate: true }, signal)).recipes.length, 1);
});

test("access errors and empty responses are visible", async () => {
  global.fetch = async () => Response.json({ message: "Sign in again" }, { status: 401 });
  await assert.rejects(request("/chats"), { status: 401, message: "Sign in again" });
  global.fetch = async () => Response.json({ recipes: [] });
  await assert.rejects(discover("photo", {}, signal), /No matches/);
});
