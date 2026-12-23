import poloLongSleeves from "@/assets/size-charts/client-polo-long-sleeves.png.asset.json";
import dressShirt from "@/assets/size-charts/client-dress-shirt.png.asset.json";
import shorts from "@/assets/size-charts/client-shorts.png.asset.json";
import trousers from "@/assets/size-charts/client-trousers.png.asset.json";
import hoodie from "@/assets/size-charts/client-hoodie.jpeg.asset.json";
import kids from "@/assets/size-charts/client-kids.jpeg.asset.json";
import children from "@/assets/size-charts/client-children.png.asset.json";
import poloShirt from "@/assets/size-charts/client-polo-shirt.png.asset.json";
import poloLongPhoto from "@/assets/size-charts/category-polo-long-sleeves.webp.asset.json";
import dressPhoto from "@/assets/size-charts/category-dress-shirt.webp.asset.json";
import shortsPhoto from "@/assets/size-charts/category-shorts.webp.asset.json";
import trousersPhoto from "@/assets/size-charts/category-trousers.webp.asset.json";
import hoodiePhoto from "@/assets/size-charts/category-hoodie.webp.asset.json";
import kidsPhoto from "@/assets/size-charts/category-kids.webp.asset.json";
import childrenPhoto from "@/assets/size-charts/category-children.webp.asset.json";
import poloPhoto from "@/assets/size-charts/category-polo-shirt.webp.asset.json";

// Hostinger does not serve Lovable asset paths. Keep the published asset origin.
const photoUrl = (asset: { url: string }) => `https://lead-pal-desk.lovable.app${asset.url}`;

export type SizeChart = {
  slug: string;
  name: string;
  group: string;
  categoryPhoto: string;
  categoryPhotoAlt: string;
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
    categoryPhoto: photoUrl(poloLongPhoto),
    categoryPhotoAlt: "Green long-sleeved polo shirt with collar and ribbed cuffs",
    photo: photoUrl(poloLongSleeves),
    photoAlt: "Long-sleeved polo shirts size chart supplied by the client",
    width: 997,
    height: 460,
  },
  {
    slug: "dress-shirt",
    name: "Dress Shirt",
    group: "Shirts",
    categoryPhoto: photoUrl(dressPhoto),
    categoryPhotoAlt: "Light blue short-sleeved dress shirt with full button front",
    photo: photoUrl(dressShirt),
    photoAlt: "Dress Shirt size chart supplied by the client",
    width: 1163,
    height: 1479,
  },
  {
    slug: "shorts",
    name: "Shorts",
    group: "Bottoms",
    categoryPhoto: photoUrl(shortsPhoto),
    categoryPhotoAlt: "Navy unisex beach shorts with drawstring waistband",
    photo: photoUrl(shorts),
    photoAlt: "Shorts size chart supplied by the client",
    width: 931,
    height: 267,
  },
  {
    slug: "trousers",
    name: "Trousers",
    group: "Bottoms",
    categoryPhoto: photoUrl(trousersPhoto),
    categoryPhotoAlt: "Charcoal full-length straight-leg trousers",
    photo: photoUrl(trousers),
    photoAlt: "Trousers size chart supplied by the client",
    width: 873,
    height: 422,
  },
  {
    slug: "hoodies",
    name: "Hoodie",
    group: "Layers",
    categoryPhoto: photoUrl(hoodiePhoto),
    categoryPhotoAlt: "Burgundy pullover hoodie with hood and kangaroo pocket",
    photo: photoUrl(hoodie),
    photoAlt: "Hoodie size chart supplied by the client",
    width: 579,
    height: 553,
  },
  {
    slug: "kids",
    name: "Kids",
    group: "Junior",
    categoryPhoto: photoUrl(kidsPhoto),
    categoryPhotoAlt: "Kids yellow T-shirt and navy shorts outfit",
    photo: photoUrl(kids),
    photoAlt: "Kids size chart supplied by the client",
    width: 1319,
    height: 522,
  },
  {
    slug: "children",
    name: "Children",
    group: "Junior",
    categoryPhoto: photoUrl(childrenPhoto),
    categoryPhotoAlt: "Children's teal sweatshirt and navy full-length joggers outfit",
    photo: photoUrl(children),
    photoAlt: "Children size chart supplied by the client",
    width: 485,
    height: 268,
  },
  {
    slug: "polo-half-sleeves",
    name: "Polo Shirt",
    group: "Polos",
    categoryPhoto: photoUrl(poloPhoto),
    categoryPhotoAlt: "Navy short-sleeved polo shirt with collar and short button placket",
    photo: photoUrl(poloShirt),
    photoAlt: "Polo Shirt size chart supplied by the client",
    width: 1600,
    height: 591,
  },
];

export function findSizeChart(slug: string) {
  return SIZE_CHARTS.find((chart) => chart.slug === slug);
}
