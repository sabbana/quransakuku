import assert from "node:assert/strict";
import { test } from "node:test";
import { type Visit, addHistoryVisit } from "./history.mts";

test("a repeated visit moves to the top and updates its mode and time without duplicating the entry", () => {
  const first: Visit = { id: "dummy-edition:1:1", mode: "page", at: 100 };
  const second: Visit = { id: "dummy-edition:1:2", mode: "page", at: 200 };
  const latest: Visit = { ...first, mode: "verse", at: 300 };
  assert.deepEqual(addHistoryVisit([second, first], latest), [latest, second]);
});

test("history retains only the 30 most recent entries", () => {
  const history = Array.from({ length: 30 }, (_, index): Visit => ({
    id: `dummy-edition:1:${index + 1}`, mode: "page", at: 100 - index,
  }));
  const visit: Visit = { id: "dummy-edition:2:1", mode: "verse", at: 101 };
  assert.deepEqual(addHistoryVisit(history, visit), [visit, ...history.slice(0, 29)]);
});
