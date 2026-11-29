// صور حقيقية من Unsplash — كل رابط تم التحقق منه حياً (200 image/jpeg)
// قبل النشر. لا توجد أي صور مولّدة أو عناصر نائبة.
const U = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  heroDog: U("1543466835-00a7907e9de1", 1600),
  heroCat: U("1514888286974-6c03e2ca1dba", 1600),
  dogPark: U("1548199973-03cce0bbc87b", 1200),
  dogHome: U("1552053831-71594a27632d", 1200),
  dogPuppy: U("1587300003388-59208cc962cb", 1200),
  dogRun: U("1477884213360-7e9d7dcc1e48", 1200),
  dogPug: U("1517849845537-4d257902454a", 1200),
  dogPortrait: U("1537151625747-768eb6cf92b2", 1200),
  dogCatTogether: U("1601758228041-f3b2795255f1", 1200),
  catSunglasses: U("1533738363-b7f9aef128ce", 1200),
  catWindow: U("1592194996308-7b43878e84a6", 1200),
  catPortrait: U("1573865526739-10659fec78a5", 1200),
  catKitten: U("1518791841217-8f162f1e1131", 1200),
  catGrey: U("1526336024174-e58f5cdd8e13", 1200),
  homeExterior: U("1568605114967-8130f3a36994", 1200),
  homeModern: U("1600585154340-be6161a56a0c", 1200),
  livingRoom: U("1600607687939-ce8a6c25118c", 1200),
  apartment: U("1522708323590-d24dbb6b0267", 1200),
  livingRoomWarm: U("1493809842364-78817add7ffb", 1200),
} as const;

const CAT_PHOTOS = [
  PHOTOS.heroCat,
  PHOTOS.catSunglasses,
  PHOTOS.catWindow,
  PHOTOS.catPortrait,
  PHOTOS.catKitten,
  PHOTOS.catGrey,
];

const DOG_PHOTOS = [
  PHOTOS.heroDog,
  PHOTOS.dogHome,
  PHOTOS.dogPuppy,
  PHOTOS.dogRun,
  PHOTOS.dogPug,
  PHOTOS.dogPortrait,
  PHOTOS.dogPark,
];

const HOME_PHOTOS = [
  PHOTOS.homeExterior,
  PHOTOS.homeModern,
  PHOTOS.livingRoom,
  PHOTOS.apartment,
  PHOTOS.livingRoomWarm,
];

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

export function photoForPet(type: "cat" | "dog", id: string, custom?: string): string {
  if (custom) return custom;
  const list = type === "cat" ? CAT_PHOTOS : DOG_PHOTOS;
  return list[hashId(id) % list.length];
}

export function photoForHome(id: string, custom?: string): string {
  if (custom) return custom;
  return HOME_PHOTOS[hashId(id) % HOME_PHOTOS.length];
}
