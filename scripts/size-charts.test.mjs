import { expect, test } from "bun:test";
import { displayMeasurement, findSizeChart, SIZE_CHARTS } from "../src/lib/size-charts.ts";

test("each requested garment category has a distinct chart", () => {
  for (const slug of [
    "polo-half-sleeves",
    "polo-long-sleeves",
    "round-neck-full-sleeves",
    "round-neck-t-shirts",
    "hoodies",
    "jumpers",
    "trousers",
    "shorts",
    "hats",
  ]) {
    expect(findSizeChart(slug)?.slug).toBe(slug);
  }
  expect(new Set(SIZE_CHARTS.map((chart) => chart.slug)).size).toBe(SIZE_CHARTS.length);
  expect(findSizeChart("not-a-category")).toBeUndefined();
});

test("converting centimetres to inches uses 2.54 centimetres per inch", () => {
  expect(displayMeasurement(25.4, "in")).toBe("10.0");
  expect(displayMeasurement(25.4, "cm")).toBe("25.4");
  expect(displayMeasurement([25.4, 50.8], "in")).toBe("10.0–20.0");
});

test("online references retain their published medium-size measurements", () => {
  expect(findSizeChart("hoodies")?.rows.find((row) => row.size === "M")?.measurements).toEqual([
    [98, 102],
    [88, 92],
    [40, 41],
  ]);
  expect(findSizeChart("trousers")?.rows.find((row) => row.size === "M")?.measurements).toEqual([
    [86, 90],
    [97, 102],
    [56, 58],
  ]);
  expect(findSizeChart("hats")?.rows.find((row) => row.size === "M")?.measurements).toEqual([
    [56, 57],
  ]);
});
