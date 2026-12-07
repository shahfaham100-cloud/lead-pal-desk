import poloHalfSleeves from "@/assets/size-charts/polo-half-sleeves.png.asset.json";
import poloLongSleeves from "@/assets/size-charts/polo-long-sleeves.png.asset.json";
import roundNeckFullSleeves from "@/assets/size-charts/round-neck-full-sleeves.png.asset.json";
import tshirts from "@/assets/size-charts/tshirts.jpg.asset.json";
import hoodies from "@/assets/size-charts/hoodies.jpg.asset.json";
import jumpers from "@/assets/size-charts/jumper-brown.png.asset.json";
import trousers from "@/assets/size-charts/trousers.jpg.asset.json";
import shorts from "@/assets/size-charts/shorts.jpg.asset.json";
import hats from "@/assets/size-charts/hats.jpg.asset.json";

// Use the asset-serving origin explicitly: Hostinger does not serve Lovable's asset paths.
const photoUrl = (asset: { url: string }) => `https://lead-pal-desk.lovable.app${asset.url}`;

export type Measurement = number | [number, number];
export type SizeChart = {
  slug: string;
  name: string;
  group: string;
  photo: string;
  photoAlt: string;
  photoFit?: "contain";
  columns: string[];
  rows: { size: string; measurements: Measurement[] }[];
  measuring: string;
  source: { name: string; url: string };
};

// Published body measurements, not finished-garment measurements.
const clothingSource = {
  name: "Tommy Hilfiger men's size guide",
  url: "https://au.tommy.com/size_guide_mens",
};
const topRows: SizeChart["rows"] = [
  {
    size: "XS",
    measurements: [
      [88, 92],
      [78, 82],
      [37, 38],
    ],
  },
  {
    size: "S",
    measurements: [
      [93, 97],
      [83, 87],
      [38, 39],
    ],
  },
  {
    size: "M",
    measurements: [
      [98, 102],
      [88, 92],
      [40, 41],
    ],
  },
  {
    size: "L",
    measurements: [
      [103, 108],
      [93, 98],
      [42, 43],
    ],
  },
  {
    size: "XL",
    measurements: [
      [109, 114],
      [99, 104],
      [44, 45],
    ],
  },
  {
    size: "XXL",
    measurements: [
      [115, 120],
      [105, 110],
      [45, 46],
    ],
  },
  {
    size: "3XL",
    measurements: [
      [121, 126],
      [111, 116],
      [46, 47],
    ],
  },
];
const bottomRows: SizeChart["rows"] = [
  {
    size: "XS",
    measurements: [
      [74, 81],
      [84, 91],
      [51, 54],
    ],
  },
  {
    size: "S",
    measurements: [
      [82, 86],
      [92, 97],
      [54, 56],
    ],
  },
  {
    size: "M",
    measurements: [
      [86, 90],
      [97, 102],
      [56, 58],
    ],
  },
  {
    size: "L",
    measurements: [
      [91, 96],
      [103, 108],
      [58, 60],
    ],
  },
  {
    size: "XL",
    measurements: [
      [97, 101],
      [109, 113],
      [61, 62],
    ],
  },
  {
    size: "XXL",
    measurements: [
      [102, 106],
      [114, 118],
      [63, 64],
    ],
  },
];
const topReference = {
  columns: ["Chest", "Waist", "Neck"],
  rows: topRows,
  source: clothingSource,
  measuring:
    "Body measurements, not garment dimensions. Measure around the fullest part of the chest, the natural waist and the base of the neck. Keep the tape level and comfortably loose.",
};
const bottomReference = {
  columns: ["Waist", "Hip", "Thigh"],
  rows: bottomRows,
  source: clothingSource,
  measuring:
    "Body measurements, not garment dimensions. Measure around the waist, the fullest part of the hips and the widest part of the thigh. Garment length depends on the selected style.",
};

export const SIZE_CHARTS: SizeChart[] = [
  {
    slug: "polo-half-sleeves",
    name: "Polo Half Sleeves",
    group: "Polos",
    photo: photoUrl(poloHalfSleeves),
    photoAlt: "Dark green half-sleeved polo shirt on a hanger",
    photoFit: "contain",
    ...topReference,
  },
  {
    slug: "polo-long-sleeves",
    name: "Polo Long Sleeves",
    group: "Polos",
    photo: photoUrl(poloLongSleeves),
    photoAlt: "Green long-sleeved polo shirt with ribbed cuffs",
    photoFit: "contain",
    ...topReference,
  },
  {
    slug: "round-neck-full-sleeves",
    name: "Round Neck Full Sleeves",
    group: "T-shirts",
    photo: photoUrl(roundNeckFullSleeves),
    photoAlt: "Navy round-neck full-sleeved T-shirt",
    photoFit: "contain",
    ...topReference,
  },
  {
    slug: "round-neck-t-shirts",
    name: "Round Neck T-Shirts",
    group: "T-shirts",
    photo: photoUrl(tshirts),
    photoAlt: "Plain white round-neck T-shirt",
    ...topReference,
  },
  {
    slug: "hoodies",
    name: "Hoodies",
    group: "Layers",
    photo: photoUrl(hoodies),
    photoAlt: "Grey pullover hoodie with ribbed cuffs",
    ...topReference,
  },
  {
    slug: "jumpers",
    name: "Jumpers",
    group: "Layers",
    photo: photoUrl(jumpers),
    photoAlt: "Brown round-neck knitted jumper with long sleeves",
    photoFit: "contain",
    ...topReference,
  },
  {
    slug: "trousers",
    name: "Trousers",
    group: "Bottoms",
    photo: photoUrl(trousers),
    photoAlt: "Khaki trousers with tapered legs",
    ...bottomReference,
  },
  {
    slug: "shorts",
    name: "Shorts",
    group: "Bottoms",
    photo: photoUrl(shorts),
    photoAlt: "Light denim shorts laid flat",
    ...bottomReference,
  },
  {
    slug: "hats",
    name: "Hats",
    group: "Headwear",
    photo: photoUrl(hats),
    photoAlt: "White adjustable trucker cap",
    columns: ["Head circumference"],
    rows: ["XS", "S", "M", "L", "XL", "XXL", "3XL"].map((size, i) => ({
      size,
      measurements: [[52 + i * 2, 53 + i * 2]],
    })),
    measuring:
      "Measure head circumference just above the eyebrows and ears. Adjustable caps may cover several sizes; confirm the closure range with the supplier.",
    source: {
      name: "Hatshopping international hat size guide",
      url: "https://www.hatshopping.com/Size-guide.html",
    },
  },
];

export function findSizeChart(slug: string) {
  return SIZE_CHARTS.find((chart) => chart.slug === slug);
}

export function displayMeasurement(cm: Measurement, unit: "cm" | "in"): string {
  if (Array.isArray(cm)) return cm.map((value) => displayMeasurement(value, unit)).join("–");
  return unit === "cm" ? String(cm) : (cm / 2.54).toFixed(1);
}
