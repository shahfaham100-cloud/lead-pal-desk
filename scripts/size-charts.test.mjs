import { expect, test } from "bun:test";
import { findSizeChart, SIZE_CHARTS } from "../src/lib/size-charts.ts";

test("the catalogue contains exactly the eight client categories in supplied order", () => {
  expect(SIZE_CHARTS.map((chart) => chart.name)).toEqual([
    "Long-sleeved polo shirts",
    "Dress Shirt",
    "Shorts",
    "Trousers",
    "Hoodie",
    "Kids",
    "Children",
    "Polo Shirt",
  ]);
  expect(new Set(SIZE_CHARTS.map((chart) => chart.slug)).size).toBe(8);
  expect(findSizeChart("not-a-category")).toBeUndefined();
});

test("each category uses its corresponding original client chart", () => {
  const expected = {
    "polo-long-sleeves": "client-polo-long-sleeves.png",
    "dress-shirt": "client-dress-shirt.png",
    shorts: "client-shorts.png",
    trousers: "client-trousers.png",
    hoodies: "client-hoodie.jpeg",
    kids: "client-kids.jpeg",
    children: "client-children.png",
    "polo-half-sleeves": "client-polo-shirt.png",
  };
  for (const [slug, filename] of Object.entries(expected)) {
    expect(findSizeChart(slug)?.photo).toEndWith(`/${filename}`);
    expect(findSizeChart(slug)?.photo).toStartWith(
      "https://lead-pal-desk.lovable.app/__l5e/assets-v1/",
    );
  }
});

test("former dummy-only categories are no longer offered", () => {
  for (const slug of ["round-neck-full-sleeves", "round-neck-t-shirts", "jumpers", "hats"]) {
    expect(findSizeChart(slug)).toBeUndefined();
  }
});
