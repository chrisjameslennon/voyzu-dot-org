import assert from "node:assert/strict";
import test from "node:test";
import { filterSelectOptions, getDropdownPosition } from "../src/components/lib/select-options.ts";

const options = [
  { value: "nz", label: "New Zealand", code: "NZL" },
  { value: "au", label: "Australia", code: "AUS" },
  { value: "us", label: "United States" },
];

test("select suggestions match labels, values and codes case-insensitively", () => {
  assert.deepEqual(filterSelectOptions(options, "ZEAL"), [options[0]]);
  assert.deepEqual(filterSelectOptions(options, "NZ"), [options[0]]);
  assert.deepEqual(filterSelectOptions(options, "AUS"), [options[1]]);
  assert.deepEqual(filterSelectOptions(options, "custom value"), []);
  assert.deepEqual(filterSelectOptions(options, ""), options);
});

test("dropdown opens below or above depending on available space", () => {
  assert.deepEqual(getDropdownPosition({ top: 100, bottom: 140, left: 20, right: 220, width: 200 }, 800, 600, "trigger", "left"),
    { top: 144, left: 20, width: 200, maxHeight: 325 });
  assert.deepEqual(getDropdownPosition({ top: 500, bottom: 540, left: 600, right: 800, width: 200 }, 800, 600, 300, "right"),
    { bottom: 104, left: 492, width: 300, maxHeight: 325 });
});

test("dropdown width and alignment are clamped to the viewport", () => {
  assert.deepEqual(getDropdownPosition({ top: 100, bottom: 140, left: 0, right: 400, width: 400 }, 320, 600, "trigger", "left"),
    { top: 144, left: 8, width: 304, maxHeight: 325 });
});
