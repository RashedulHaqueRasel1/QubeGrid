import type { Collection, Product } from "@/types/theme.types";

const photo = (id: string, width = 900) => `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`;
/** A closer crop of the same photograph, used as the second gallery picture. */
const detail = (id: string, x = 0.5, y = 0.5) => `${photo(id)}&h=1125&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=1.9`;

export const DEFAULT_COLLECTIONS: Collection[] = [
  { id: "clothing", name: "Clothing", description: "Shirts, coats and knitwear for every season.", image: photo("1490481651871-ab68de25d43d", 1000) },
  { id: "bags", name: "Bags", description: "Leather handbags, wallets and everyday backpacks.", image: photo("1590874103328-eac38a683ce7", 1000) },
  { id: "home", name: "Home", description: "Furniture, lighting and tableware.", image: photo("1616486338812-3dadae4b4ace", 1000) },
  { id: "accessories", name: "Shoes & Accessories", description: "Leather shoes, watches and sunglasses.", image: photo("1614252235316-8c857d38b5f4", 1000) },
];

const CLOTHES = { optionName: "Size", optionValues: "S, M, L, XL" };
const SHOES = { optionName: "Size (EU)", optionValues: "40, 41, 42, 43, 44" };
const NONE = { optionName: "", optionValues: "" };

type Seed = Omit<Product, "image" | "image2"> & { photo: string; focus?: [number, number] };

const SEEDS: Seed[] = [
  { id: "p1", name: "Patterned Blue Shirt", price: 49, compareAt: 69, photo: "1596755094514-f87e34085b2c", focus: [0.5, 0.35], collectionId: "clothing", rating: 4.8, stock: 24, ...CLOTHES, description: "A button-up shirt in a small all-over print, with a soft collar and a chest pocket. Wear it buttoned or open over a T-shirt.", details: "100% cotton\nRegular fit\nMachine wash at 30°C" },
  { id: "p2", name: "Orange Woven Handbag", price: 129, compareAt: 159, photo: "1590874103328-eac38a683ce7", focus: [0.5, 0.6], collectionId: "bags", rating: 4.9, stock: 8, ...NONE, description: "A structured top-handle bag with a woven body and a smooth leather flap. Big enough for a phone, a wallet and a small book.", details: "Leather flap and handle\nWoven body\nZip pocket inside" },
  { id: "p3", name: "Stone Bottle Vases, Set of 3", price: 39, compareAt: 0, photo: "1565193566173-7a0ee3dbe261", focus: [0.7, 0.6], collectionId: "home", rating: 4.7, stock: 31, ...NONE, description: "Three matte bottle vases in different heights. Group them on a shelf or use each one for a single stem.", details: "Glazed stoneware\nWatertight inside\nWipe clean" },
  { id: "p4", name: "Green Suede Derby Shoes", price: 89, compareAt: 110, photo: "1560343090-f0409e92791a", focus: [0.55, 0.5], collectionId: "accessories", rating: 4.8, stock: 15, ...SHOES, description: "Lace-up derbies in deep green suede on a low stacked heel. They work with jeans as easily as with a suit.", details: "Suede upper\nLeather lining\nRubber-tipped heel" },
  { id: "p5", name: "Camel Belted Coat", price: 149, compareAt: 199, photo: "1539533018447-63fcce2678e3", focus: [0.5, 0.35], collectionId: "clothing", rating: 4.9, stock: 12, ...CLOTHES, description: "A knee-length double-breasted coat with wide lapels and a tie belt. It is cut with room for a jumper underneath.", details: "Wool blend\nFully lined\nDry clean only" },
  { id: "p6", name: "Black Sunglasses", price: 59, compareAt: 0, photo: "1572635196237-14b3f281503f", focus: [0.5, 0.5], collectionId: "accessories", rating: 4.6, stock: 40, ...NONE, description: "Square black frames with dark lenses. Light enough to forget you are wearing them.", details: "UV400 lenses\nAcetate frame\nHard case included" },
  { id: "p7", name: "Amber Glass Candle", price: 24, compareAt: 32, photo: "1602874801007-bd458bb1b8b6", focus: [0.5, 0.5], collectionId: "home", rating: 4.7, stock: 60, ...NONE, description: "A warm amber candle poured into a smoked glass jar you can keep and reuse.", details: "Soy wax blend\nCotton wick\nBurns for about 40 hours" },
  { id: "p8", name: "Navy Day Backpack", price: 79, compareAt: 0, photo: "1553062407-98eeb64c6a62", focus: [0.5, 0.55], collectionId: "bags", rating: 4.8, stock: 18, ...NONE, description: "A clean, simple backpack with a padded laptop sleeve and one wide front pocket.", details: "Fits a 15-inch laptop\nWater-resistant fabric\nPadded straps" },
  { id: "p9", name: "White Cotton T-Shirt", price: 22, compareAt: 0, photo: "1521572163474-6864f9cf17ab", focus: [0.5, 0.35], collectionId: "clothing", rating: 4.6, stock: 85, ...CLOTHES, description: "A plain crew-neck T-shirt in mid-weight cotton that keeps its shape after washing.", details: "100% cotton\nRegular fit\nMachine wash at 40°C" },
  { id: "p10", name: "Yellow Armchair", price: 340, compareAt: 420, photo: "1586023492125-27b2c045efd7", focus: [0.55, 0.65], collectionId: "home", rating: 4.8, stock: 5, ...NONE, description: "A compact reading chair with a curved back and tapered wooden legs, upholstered in mustard yellow.", details: "Solid wood legs\nFoam seat\nSeat height 43 cm" },
  { id: "p11", name: "Rust Bomber Jacket", price: 95, compareAt: 0, photo: "1591047139829-d91aecb6caea", focus: [0.5, 0.4], collectionId: "clothing", rating: 4.7, stock: 20, ...CLOTHES, description: "A light zip-up bomber in warm rust with ribbed cuffs and hem. Made for evenings when a coat is too much.", details: "Lightweight shell\nTwo side pockets\nMachine wash at 30°C" },
  { id: "p12", name: "Teal Leather Bag", price: 145, compareAt: 0, photo: "1594223274512-ad4803739b7c", focus: [0.55, 0.55], collectionId: "bags", rating: 4.9, stock: 6, ...NONE, description: "A small teal handbag with a brass clasp and a removable shoulder strap.", details: "Grained leather\nBrass hardware\nRemovable strap" },
  { id: "p13", name: "Grey Desk Lamp", price: 48, compareAt: 60, photo: "1507473885765-e6ed057f782c", focus: [0.5, 0.45], collectionId: "home", rating: 4.5, stock: 27, ...NONE, description: "A metal desk lamp with an adjustable arm and a wide shade that keeps glare off your screen.", details: "Adjustable arm\nE27 bulb, not included\n1.8 m cable" },
  { id: "p14", name: "Brown Leather Shoes", price: 135, compareAt: 0, photo: "1614252235316-8c857d38b5f4", focus: [0.6, 0.5], collectionId: "accessories", rating: 4.8, stock: 9, ...SHOES, description: "Full-grain leather lace-ups in a rich brown that deepens with wear.", details: "Full-grain leather\nStitched sole\nCan be resoled" },
  { id: "p15", name: "Fringed Knit Poncho", price: 64, compareAt: 80, photo: "1434389677669-e08b4cac3105", focus: [0.5, 0.45], collectionId: "clothing", rating: 4.6, stock: 14, ...NONE, description: "An open-knit poncho in natural cream with a fringed hem. One size, easy to layer.", details: "Cotton blend\nOne size\nHand wash" },
  { id: "p16", name: "Brown Leather Wallet", price: 42, compareAt: 0, photo: "1627123424574-724758594e93", focus: [0.5, 0.5], collectionId: "bags", rating: 4.7, stock: 33, ...NONE, description: "A slim fold-over wallet with six card slots and a full-length note pocket.", details: "Full-grain leather\nSix card slots\nFits a front pocket" },
  { id: "p17", name: "Stoneware Cup Set", price: 36, compareAt: 0, photo: "1610701596007-11502861dcfa", focus: [0.6, 0.6], collectionId: "home", rating: 4.8, stock: 22, ...NONE, description: "Cream and sand glazed cups with an unglazed base. Each one varies slightly in tone.", details: "Glazed stoneware\nDishwasher safe\nSet of 4" },
  { id: "p18", name: "Minimal White Watch", price: 110, compareAt: 0, photo: "1523275335684-37898b6baf30", focus: [0.5, 0.45], collectionId: "accessories", rating: 4.5, stock: 0, ...NONE, description: "A round black face on a plain white strap, with nothing on it you do not need.", details: "Silicone strap\nWater resistant to 30 m\n40 mm case" },
];

export const DEFAULT_PRODUCTS: Product[] = SEEDS.map(({ photo: id, focus, ...rest }) => ({ ...rest, image: photo(id), image2: detail(id, ...(focus ?? [0.5, 0.5])) }));
