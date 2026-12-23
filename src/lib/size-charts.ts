import poloLongSleeves from "@/assets/size-charts/client-polo-long-sleeves.png.asset.json";
import dressShirt from "@/assets/size-charts/client-dress-shirt.png.asset.json";
import shorts from "@/assets/size-charts/client-shorts.png.asset.json";
import trousers from "@/assets/size-charts/client-trousers.png.asset.json";
import hoodie from "@/assets/size-charts/client-hoodie.jpeg.asset.json";
import kids from "@/assets/size-charts/client-kids.jpeg.asset.json";
import children from "@/assets/size-charts/client-children.png.asset.json";
import poloShirt from "@/assets/size-charts/client-polo-shirt.png.asset.json";

// Hostinger does not serve Lovable asset paths. Keep the published asset origin.
const photoUrl = (asset: { url: string }) => `https://lead-pal-desk.lovable.app${asset.url}`;

export type SizeChart = {
  slug: string;
  name: string;
  group: string;
  photo: string;
  photoAlt: string;
  width: number;
  height: number;
};

// Original client charts: preserve their printed values and units without conversion.
export const SIZE_CHARTS: SizeChart[] = [
  {
    slug: "polo-long-sleeves",
    name: "Long-sleeved polo shirts",
    group: "Polos",
    photo: photoUrl(poloLongSleeves),
    photoAlt: "Long-sleeved polo shirts size chart supplied by the client",
    width: 997,
    height: 460,
  },
  {
    slug: "dress-shirt",
    name: "Dress Shirt",
    group: "Shirts",
    photo: photoUrl(dressShirt),
    photoAlt: "Dress Shirt size chart supplied by the client",
    width: 1163,
    height: 1479,
  },
  {
    slug: "shorts",
    name: "Shorts",
    group: "Bottoms",
    photo: photoUrl(shorts),
    photoAlt: "Shorts size chart supplied by the client",
    width: 931,
    height: 267,
  },
  {
    slug: "trousers",
    name: "Trousers",
    group: "Bottoms",
    photo: photoUrl(trousers),
    photoAlt: "Trousers size chart supplied by the client",
    width: 873,
    height: 422,
  },
  {
    slug: "hoodies",
    name: "Hoodie",
    group: "Layers",
    photo: photoUrl(hoodie),
    photoAlt: "Hoodie size chart supplied by the client",
    width: 579,
    height: 553,
  },
  {
    slug: "kids",
    name: "Kids",
    group: "Junior",
    photo: photoUrl(kids),
    photoAlt: "Kids size chart supplied by the client",
    width: 1319,
    height: 522,
  },
  {
    slug: "children",
    name: "Children",
    group: "Junior",
    photo: photoUrl(children),
    photoAlt: "Children size chart supplied by the client",
    width: 485,
    height: 268,
  },
  {
    slug: "polo-half-sleeves",
    name: "Polo Shirt",
    group: "Polos",
    photo: photoUrl(poloShirt),
    photoAlt: "Polo Shirt size chart supplied by the client",
    width: 1600,
    height: 591,
  },
];

export function findSizeChart(slug: string) {
  return SIZE_CHARTS.find((chart) => chart.slug === slug);
}
