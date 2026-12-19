/**
 * Idempotent seed (client repo owns the BetterAuth instance).
 * Run: npm run seed   (--force to re-seed data sections)
 * Creates: admin/seller/pending/buyer users, 8 categories, 42 listings,
 * ~15 orders with payments across 6 months, reviews, notifications.
 */
import { MongoClient, ObjectId } from "mongodb";
import { auth } from "../lib/auth";

const URI = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bechedaw";
const FORCE = process.argv.includes("--force");

const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const CATEGORIES = [
  { name: "Electronics", description: "Phones, laptops, cameras and gadgets", image: U("photo-1519389950473-47ba0277781c") },
  { name: "Furniture", description: "Sofas, tables, beds and storage", image: U("photo-1555041469-a586c61ea9bc") },
  { name: "Vehicles", description: "Cars, motorcycles and bicycles", image: U("photo-1494976388531-d1058494cdd8") },
  { name: "Books", description: "Novels, textbooks and comics", image: U("photo-1512820790803-83ca734da794") },
  { name: "Fashion", description: "Clothing, shoes and accessories", image: U("photo-1445205170230-053b83016050") },
  { name: "Home Appliances", description: "Fridges, TVs, washing machines and more", image: U("photo-1556911220-bff31c812dba") },
  { name: "Sports & Outdoors", description: "Fitness, cycling and outdoor gear", image: U("photo-1461896836934-ffe607ba8211") },
  { name: "Kids & Toys", description: "Toys, strollers and kids' gear", image: U("photo-1515488042361-ee00e0ddd4e4") },
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

type L = {
  title: string;
  description: string;
  images: string[];
  price: number;
  category: string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  status?: string;
  featured?: boolean;
  views?: number;
};

const LISTINGS: L[] = [
  { title: "iPhone 13 Pro 256GB — Sierra Blue, battery 91%", description: "Used very carefully with case and tempered glass since day one. Battery health 91%. Includes box, cable and original receipt from Bashundhara City. No scratches, Face ID and cameras perfect. Selling because upgraded to iPhone 15.", images: [U("photo-1632661674596-df8be070a5c5"), U("photo-1510557880182-3d4d3cba35a5")], price: 68500, category: "Electronics", condition: "like-new", location: "Dhaka", featured: true, views: 420 },
  { title: "Samsung Galaxy S22 — 8GB/256GB, with bill", description: "Official Samsung BD edition with cash memo. Display flawless, always used with cover. Dual SIM, excellent performance for gaming and photography. Exchange possible with iPhone plus cash difference.", images: [U("photo-1610945415295-d9bbf067e59c")], price: 42000, category: "Electronics", condition: "used", location: "Chattogram", views: 310 },
  { title: "Dell XPS 15 9510 — i7, RTX 3050, 512GB SSD", description: "Perfect for video editing, coding and light gaming. 16GB RAM, 512GB NVMe, 4K OLED display. Bought 14 months ago, still under local service warranty. Selling with original charger and laptop bag.", images: [U("photo-1496181133206-80ce9b88a853"), U("photo-1531297484001-80022131f5a1")], price: 118000, category: "Electronics", condition: "like-new", location: "Dhaka", featured: true, views: 380 },
  { title: "MacBook Air M1 256GB — cycle count 112", description: "Lightweight M1 MacBook Air in great working order. Battery cycle count only 112. Ideal for students and office work. Includes charger. No dents or scratches on body or screen.", images: [U("photo-1517336714731-489689fd1ca8")], price: 72000, category: "Electronics", condition: "used", location: "Sylhet", views: 290 },
  { title: "Sony WH-1000XM4 noise cancelling headphones", description: "Industry-leading noise cancellation, 30-hour battery. Ear cushions replaced last month. Comes with hard case and cable. Dhaka pickup or courier anywhere in Bangladesh.", images: [U("photo-1505740420928-5e560c06d30e")], price: 16500, category: "Electronics", condition: "used", location: "Dhaka", views: 205 },
  { title: "Canon EOS R50 mirrorless camera with 18-45mm lens", description: "Bought for a photography course, barely used (shutter count under 3,000). Includes kit lens, two batteries, charger and camera bag. Perfect starter cinema camera with 4K video.", images: [U("photo-1516035069371-29a1b244cc32"), U("photo-1526170375885-4d8ecf77b99f")], price: 88000, category: "Electronics", condition: "like-new", location: "Khulna", views: 260 },
  { title: "Apple Watch Series 8 GPS 45mm — Midnight", description: "Apple Watch Series 8 in excellent condition. Screen protector since purchase. Includes sport band and charger. Battery lasts full day easily. Reasonable offers welcome.", images: [U("photo-1546868871-7041f2a55e12")], price: 24000, category: "Electronics", condition: "used", location: "Dhaka", views: 180 },
  { title: "Gaming PC — Ryzen 5 5600, RTX 3060, 32GB RAM", description: "Custom built gaming PC running everything at 1080p ultra. Includes 27-inch 165Hz monitor, mechanical keyboard and gaming mouse. Selling full setup together. Test before buying welcome in Rajshahi.", images: [U("photo-1587831990711-23ca6441447b")], price: 95000, category: "Electronics", condition: "used", location: "Rajshahi", views: 340, featured: true },
  { title: "3-seater fabric sofa — charcoal grey, like new", description: "Comfortable 3-seater sofa bought 8 months ago for a new flat, moving abroad so must sell. No stains or pet damage, cushions still firm. Buyer arranges pickup from Mirpur, Dhaka.", images: [U("photo-1555041469-a586c61ea9bc"), U("photo-1493663284031-b7e3aefcae8e")], price: 32000, category: "Furniture", condition: "like-new", location: "Dhaka", featured: true, views: 230 },
  { title: "Solid gamari wood dining table with 6 chairs", description: "Handmade solid wood dining set from a Chittagong workshop. Very sturdy, no wobble. Dimensions 5ft x 3ft. Normal wear on tabletop consistent with family use. Delivery negotiable within Chattogram.", images: [U("photo-1577140917170-285929fb55b7")], price: 28500, category: "Furniture", condition: "used", location: "Chattogram", views: 150 },
  { title: "Queen size bed with storage — engineered wood", description: "Queen bed (5ft x 6.5ft) with hydraulic storage underneath. Mattress not included. Disassembled and ready for pickup in Uttara. First come first served.", images: [U("photo-1505693416388-ac5ce068fe85")], price: 18500, category: "Furniture", condition: "used", location: "Dhaka", views: 120 },
  { title: "Ergonomic office chair with lumbar support", description: "Mesh ergonomic chair with adjustable headrest and armrests. Bought for home office, used lightly for a year. All mechanisms work smoothly. Great for long work sessions.", images: [U("photo-1592078615290-033ee584e267")], price: 7500, category: "Furniture", condition: "used", location: "Sylhet", views: 98 },
  { title: "Antique-style teak bookshelf — 5 shelves", description: "Beautiful teak bookshelf with carved details, perfect for a reading corner. Very solid construction. Small scratch on one corner, visible in photos. Pickup from Dhanmondi.", images: [U("photo-1594620302200-9a762244a156")], price: 14000, category: "Furniture", condition: "refurbished", location: "Dhaka", views: 87 },
  { title: "Toyota Corolla Axio 2016 — octane, fully loaded", description: "Well-maintained Axio withpush start, navigation and leather seats. Regular servicing done at authorized workshop with records. Papers up to date, name transfer ready. Serious buyers only please.", images: [U("photo-1621007947382-bb3c3994e3fb")], price: 1450000, category: "Vehicles", condition: "used", location: "Dhaka", views: 500, featured: true },
  { title: "Honda CB150R motorcycle 2019 — fresh condition", description: "Honda CB150R with only 18,000 km run. Fresh engine oil and chain serviced. Both tyres in good shape. Dhaka metro registration, papers clear. Test ride available in Barishal.", images: [U("photo-1558981403-c5f9899a28bc")], price: 245000, category: "Vehicles", condition: "used", location: "Barishal", views: 410 },
  { title: "Hero Splendor Plus 2021 — mileage king", description: "Fuel-efficient commuter bike, perfect for daily office rides. 12,500 km run, single-handed use. All papers updated. Small fairing scratch on left side, purely cosmetic.", images: [U("photo-1568772585407-9361f9bf3a87")], price: 105000, category: "Vehicles", condition: "used", location: "Khulna", views: 275 },
  { title: "Phoenix mountain cycle — 21 gear, disc brake", description: "21-speed mountain bike with dual disc brakes. Ridden for one season, mostly on city roads. New tube fitted last month. Includes lock and bottle holder. Great starter cycle.", images: [U("photo-1485965120184-e220f721d03e")], price: 13500, category: "Vehicles", condition: "used", location: "Rajshahi", views: 140 },
  { title: "Complete book set — Harry Potter (7 books, English)", description: "Full Harry Potter series in English paperback, good readable condition. Some yellowed pages (normal for age) but bindings intact. Perfect for young readers. Whole set sold together.", images: [U("photo-1512820790803-83ca734da794")], price: 1800, category: "Books", condition: "used", location: "Dhaka", views: 65 },
  { title: "HSC textbook bundle 2024 — all subjects", description: "Complete HSC science bundle: physics, chemistry, biology, higher math with test papers. Marked with pencil lightly in places. Very helpful for HSC 2025/26 candidates in Sylhet region.", images: [U("photo-1544716278-ca5e3f4abd8c")], price: 2500, category: "Books", condition: "used", location: "Sylhet", views: 88 },
  { title: "Atomic Habits + 4 self-help books bundle", description: "Five popular self-help books including Atomic Habits, Deep Work and The Psychology of Money. All in good condition, read once. Selling as a bundle only.", images: [U("photo-1543002588-bfa74002ed7e")], price: 1200, category: "Books", condition: "like-new", location: "Chattogram", views: 52 },
  { title: "Men's winter jacket — size L, barely worn", description: "Imported padded winter jacket, size Large. Worn twice last winter, fits true to size. Warm and windproof, great for northern trips. Dry cleaned and ready.", images: [U("photo-1551028719-00167b16eac5")], price: 2200, category: "Fashion", condition: "like-new", location: "Dhaka", views: 76 },
  { title: "Nike Air Max sneakers — UK 9, original box", description: "Original Nike Air Max (UK 9) with box and bill. Used for a few months, soles in excellent shape. Selling because size runs slightly small for me. Meet in Gulshan or courier.", images: [U("photo-1542291026-7eec264c27ff")], price: 6500, category: "Fashion", condition: "used", location: "Dhaka", views: 190 },
  { title: "Leather handbag — women's, tan colour", description: "Genuine leather handbag in tan, spacious with inner pockets and adjustable strap. Light signs of use on corners. Elegant for office or occasions.", images: [U("photo-1584917865442-de89df76afd3")], price: 3400, category: "Fashion", condition: "used", location: "Khulna", views: 110 },
  { title: "Samsung 55-inch Crystal UHD 4K Smart TV", description: "55-inch Samsung Crystal UHD TV, bought 2 years ago. Display perfect, no dead pixels. Wall mount included. Selling because upgrading to a projector setup. Demo available.", images: [U("photo-1593359677879-a4bb92f829d1")], price: 58000, category: "Home Appliances", condition: "used", location: "Dhaka", views: 330, featured: true },
  { title: "Whirlpool double-door fridge 305L — frost free", description: "305-litre frost-free refrigerator in perfect cooling condition. Compressor replaced under warranty last year. Ideal for family use. Buyer arranges transport from Cumilla.", images: [U("photo-1571175443880-49e1d25b2bc5")], price: 38000, category: "Home Appliances", condition: "refurbished", location: "Cumilla", views: 210 },
  { title: "Front-load washing machine 8kg — LG", description: "LG 8kg front-load washing machine with inverter motor. Washes quietly, no vibration issues. Includes drain hose. Selling due to relocation abroad.", images: [U("photo-1545173168-9f1947eebb7f")], price: 29000, category: "Home Appliances", condition: "used", location: "Dhaka", views: 175 },
  { title: "Microwave oven 28L — convection, grill + bake", description: "28-litre convection microwave with grill and baking modes. Heats evenly, turntable works. Light scratches on top panel only. Perfect for small families and bachelors.", images: [U("photo-1574269909862-7e1d70bb8078")], price: 8500, category: "Home Appliances", condition: "used", location: "Narayanganj", views: 95 },
  { title: "Adjustable dumbbell set 2x10kg + bench", description: "Adjustable dumbbells (2.5–10kg each side) plus foldable workout bench. Used during lockdown fitness phase, still in great shape. Pickup from Chattogram gym area.", images: [U("photo-1571019613454-1cb2f99b2d8b")], price: 9800, category: "Sports & Outdoors", condition: "used", location: "Chattogram", views: 160 },
  { title: "Camping tent 4-person + sleeping bags x2", description: "4-person dome tent used on two Sajek trips. No leaks, all poles and pegs present. Two sleeping bags included. Great for weekend mountain trips.", images: [U("photo-1504280390367-361c6d9f38f4")], price: 5200, category: "Sports & Outdoors", condition: "used", location: "Dhaka", views: 84 },
  { title: "Road cycle — drop bar, alloy frame", description: "Lightweight alloy road bike with drop handlebars. Shimano groupset, freshly tuned. Size 54cm frame suits riders 5'7\"–6'. Includes bottle cages and a spare tube.", images: [U("photo-1507035895480-2b3156c31fc8")], price: 32000, category: "Sports & Outdoors", condition: "like-new", location: "Dhaka", views: 145 },
  { title: "LEGO City set bundle — 6 sets with manuals", description: "Six LEGO City sets with instruction manuals and most pieces sorted. My son has outgrown them. Selling as one bundle — great value for LEGO lovers.", images: [U("photo-1558060370-d644479cb6f7")], price: 4500, category: "Kids & Toys", condition: "used", location: "Sylhet", views: 72 },
  { title: "Baby stroller — foldable, recline function", description: "Foldable baby stroller with reclining seat and large storage basket. Used for about a year, fabric washed and clean. Wheels roll smooth, brakes work.", images: [U("photo-1591348278863-a8fb3887e2aa")], price: 6800, category: "Kids & Toys", condition: "used", location: "Dhaka", views: 66 },
  { title: "PS5 DualSense controller — white, rarely used", description: "Extra DualSense controller bought as spare, used maybe ten hours total. No stick drift, battery holds charge well. Selling as I mostly play with the first controller.", images: [U("photo-1606144042614-b2417e99c4e3")], price: 5500, category: "Electronics", condition: "like-new", location: "Dhaka", views: 220 },
  { title: "Canon EF 50mm f/1.8 STM prime lens", description: "Nifty-fifty prime lens with beautiful bokeh for portraits. Glass clean, autofocus fast and silent. Includes hood and both caps. Mounts on any Canon EF body.", images: [U("photo-1617005082133-548c4dd27f35")], price: 9500, category: "Electronics", condition: "used", location: "Rajshahi", views: 130 },
  { title: "Wooden study desk with drawer unit", description: "Compact study desk (4ft) with three drawers. Laminated top, very sturdy legs. Perfect for students. Minor edge wear. Pickup from Khulna city centre.", images: [U("photo-1518455027359-f3f8164ba6bd")], price: 5600, category: "Furniture", condition: "used", location: "Khulna", views: 58 },
  { title: "Honda Activa-like scooter — 110cc, 2020 model", description: "Easy-ride 110cc scooter, ideal for city errands. Electric start works, CVT belt replaced recently. Papers updated till 2026. Genuinely economical to run.", images: [U("photo-1591370874773-6702e8f12fd8")], price: 128000, category: "Vehicles", condition: "used", location: "Narayanganj", views: 240 },
  { title: "Vintage film camera — fully serviced", description: "Classic 35mm film camera, fully serviced with new light seals and calibrated meter. Includes 50mm lens and strap. A joy for film photography lovers.", images: [U("photo-1495121605193-b116b5b9c5fe")], price: 12500, category: "Electronics", condition: "refurbished", location: "Dhaka", views: 105 },
  { title: "⧗ Pending review — gaming chair RGB", description: "RGB gaming chair with footrest. (Seed listing awaiting moderation.)", images: [U("photo-1598550476439-6847785fcea6")], price: 11000, category: "Furniture", condition: "like-new", location: "Dhaka", status: "pending", views: 10 },
  { title: "⧗ Pending review — drone DJI Mini 2", description: "DJI Mini 2 fly-more combo. (Seed listing awaiting moderation.)", images: [U("photo-1473968512647-3e447244af8f")], price: 52000, category: "Electronics", condition: "used", location: "Chattogram", status: "pending", views: 5 },
  { title: "⧗ Pending review — imported air fryer 5L", description: "5-litre digital air fryer. (Seed listing awaiting moderation.)", images: [U("photo-1626074353765-517a681e40be")], price: 7800, category: "Home Appliances", condition: "new", location: "Sylhet", status: "pending", views: 3 },
  { title: "Rejected sample — counterfeit branded watch", description: "This seed listing demonstrates rejection: counterfeit goods are removed by moderators.", images: [U("photo-1524592094714-0f0654e20314")], price: 1500, category: "Fashion", condition: "new", location: "Dhaka", status: "rejected", views: 0 },
  { title: "Sony camera sold example — a6400 body", description: "Sold seed listing: Sony a6400 body in excellent condition, sold to a buyer in Dhaka. Demonstrates sold state.", images: [U("photo-1502920917128-1aa500764cbd")], price: 76000, category: "Electronics", condition: "used", location: "Dhaka", status: "sold", views: 480 },
  { title: "Sold example — treadmill foldable", description: "Sold seed listing: foldable motorized treadmill, sold and delivered. Demonstrates sold state.", images: [U("photo-1534438327276-14e5300c3a48")], price: 33500, category: "Sports & Outdoors", condition: "used", location: "Dhaka", status: "sold", views: 390 },
];

const REVIEW_COMMENTS: [number, string][] = [
  [5, "Exactly as described, well packed and delivered in two days. Seller replied quickly to every message. Highly recommended!"],
  [5, "Great communication and the item was even better than the photos. Would happily buy from this seller again."],
  [4, "Item in good condition and honest description. Delivery took a day longer than expected but overall satisfied."],
  [5, "Smooth transaction from start to finish. The product works perfectly and packaging was very careful."],
  [4, "Good value for money. Small scratch not shown in photos but seller apologized and offered a discount. Fair dealing."],
  [5, "Bought for my sister and she loves it. Fast shipping inside Dhaka and very polite seller. Five stars!"],
  [3, "Item works fine but took four days to arrive. Product itself matches the description, so three stars overall."],
  [5, "Excellent experience — tested the item before paying via courier handover. Genuine and trustworthy seller."],
  [4, "Pretty good condition for a used item. Photos were accurate. Would recommend with confidence to other buyers."],
  [5, "Perfect transaction. Item received exactly as pictured, fair price, and the seller even included a small gift."],
];

async function ensureUser(
  db: ReturnType<MongoClient["db"]>,
  spec: { name: string; email: string; password: string; image: string; role: string; sellerStatus: string | null; businessName?: string; businessDescription?: string },
): Promise<string> {
  const users = db.collection("users");
  const existing = await users.findOne({ email: spec.email });
  if (existing) {
    console.log(`  user exists: ${spec.email}`);
    return existing._id.toHexString();
  }
  const result = await auth.api.signUpEmail({
    body: {
      name: spec.name,
      email: spec.email,
      password: spec.password,
      image: spec.image,
      role: spec.role,
      ...(spec.businessName ? { businessName: spec.businessName, businessDescription: spec.businessDescription ?? "" } : {}),
    },
  });
  const userId = result.user.id;
  await users.updateOne(
    { _id: new ObjectId(userId) },
    {
      $set: {
        role: spec.role,
        sellerStatus: spec.sellerStatus,
        wishlist: [],
        isBanned: false,
        ...(spec.businessName ? { businessName: spec.businessName, businessDescription: spec.businessDescription ?? "" } : {}),
      },
    },
  );
  console.log(`  created user: ${spec.email} (${userId})`);
  return userId;
}

function monthsAgo(n: number): Date {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  d.setDate(5 + (n * 3) % 20);
  return d;
}

async function main() {
  const client = new MongoClient(URI);
  await client.connect();
  const db = client.db();
  console.log(`Seeding ${db.databaseName} (force=${FORCE})…`);

  // Indexes (subset mirrored from server ensureIndexes).
  await Promise.all([
    db.collection("categories").createIndex({ slug: 1 }, { unique: true }),
    db.collection("payments").createIndex({ transactionId: 1 }, { unique: true }),
    db.collection("payments").createIndex({ orderId: 1 }, { unique: true, partialFilterExpression: { status: "paid" }, name: "one_paid_payment_per_order" }),
    db.collection("reviews").createIndex({ orderId: 1 }, { unique: true }),
    db.collection("sellerApplications").createIndex({ userId: 1 }, { unique: true, partialFilterExpression: { status: "pending" }, name: "one_pending_application_per_user" }),
  ]);

  const seeded = await db.collection("categories").findOne({ slug: "sports-outdoors" });
  if (seeded && !FORCE) {
    console.log("Already seeded (use --force to re-run). Verifying users exist…");
  }

  // Users
  const adminId = await ensureUser(db, {
    name: "Bechedaw Admin",
    email: "admin@bechedaw.com",
    password: "Admin123",
    image: U("photo-1472099645785-5658abf4ff4e"),
    role: "admin",
    sellerStatus: null,
  });
  const sellerId = await ensureUser(db, {
    name: "Arif Hasan",
    email: "seller@bechedaw.com",
    password: "Seller123",
    image: U("photo-1500648767791-00dcc994a43e"),
    role: "seller",
    sellerStatus: "approved",
    businessName: "Arif's Gadget House",
    businessDescription: "Trusted seller of pre-owned phones, laptops and cameras from Dhaka. Every device tested and photographed honestly.",
  });
  const pendingId = await ensureUser(db, {
    name: "Nusrat Jahan",
    email: "pending@bechedaw.com",
    password: "Pending123",
    image: U("photo-1494790108377-be9c29b29330"),
    role: "seller",
    sellerStatus: "pending",
    businessName: "Nusrat Fashion Corner",
    businessDescription: "Women's fashion and accessories seller from Chattogram.",
  });
  const buyerId = await ensureUser(db, {
    name: "Tanvir Ahmed",
    email: "buyer@bechedaw.com",
    password: "Buyer123",
    image: U("photo-1506794778202-cad84cf45f1d"),
    role: "user",
    sellerStatus: null,
  });

  // Applications (approved for Arif, pending for Nusrat) — audit rows.
  const apps = db.collection("sellerApplications");
  if (!(await apps.findOne({ userId: sellerId }))) {
    await apps.insertOne({
      _id: new ObjectId(),
      userId: sellerId,
      businessName: "Arif's Gadget House",
      businessDescription: "Trusted seller of pre-owned phones, laptops and cameras from Dhaka. Every device tested and photographed honestly.",
      nidOrDocument: U("photo-1454391304352-2bf4678b1a7a"),
      status: "approved",
      reviewedBy: adminId,
      reviewedAt: monthsAgo(6),
      createdAt: monthsAgo(6),
    });
  }
  if (!(await apps.findOne({ userId: pendingId, status: "pending" }))) {
    await apps.insertOne({
      _id: new ObjectId(),
      userId: pendingId,
      businessName: "Nusrat Fashion Corner",
      businessDescription: "Women's fashion and accessories seller from Chattogram.",
      nidOrDocument: U("photo-1454391304352-2bf4678b1a7a"),
      status: "pending",
      createdAt: monthsAgo(0),
    });
  }

  if (seeded && !FORCE) {
    console.log("Seed data already present — skipping catalog/orders. Done.");
    await client.close();
    return;
  }

  // Categories (upsert by slug)
  const catIds = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const slug = slugify(cat.name);
    const res = await db.collection("categories").findOneAndUpdate(
      { slug },
      { $setOnInsert: { _id: new ObjectId(), name: cat.name, slug, description: cat.description, image: cat.image, isActive: true, createdAt: monthsAgo(6) } },
      { upsert: true, returnDocument: "after" },
    );
    catIds.set(cat.name, res!._id.toHexString());
  }

  // Listings (upsert by title)
  const listingIds: string[] = [];
  for (const [i, l] of LISTINGS.entries()) {
    const categoryId = catIds.get(l.category)!;
    const createdAt = monthsAgo(Math.min(5, Math.floor(i / 8)));
    const doc = {
      title: l.title,
      description: l.description,
      images: l.images,
      price: l.price,
      categoryId,
      condition: l.condition,
      location: l.location,
      sellerId: l.status === "pending" ? pendingId : sellerId,
      status: l.status ?? "approved",
      ...(l.status === "rejected" ? { rejectionReason: "Counterfeit branded goods are not allowed on Bechedaw." } : {}),
      isFeatured: Boolean(l.featured),
      views: l.views ?? 40,
      deletedAt: null,
      createdAt,
      updatedAt: createdAt,
    };
    const res = await db.collection("listings").findOneAndUpdate(
      { title: l.title },
      { $setOnInsert: doc },
      { upsert: true, returnDocument: "after" },
    );
    listingIds.push(res!._id.toHexString());
  }

  // Orders across last 6 months (~15) + payments + 1 refund-requested.
  const approvedListings = LISTINGS.map((l, i) => ({ l, id: listingIds[i]! })).filter((x) => (x.l.status ?? "approved") === "approved");
  const orders = db.collection("orders");
  const payments = db.collection("payments");
  const reviews = db.collection("reviews");
  const deliveredOrderIds: { orderId: string; listingId: string; sellerId: string }[] = [];

  const orderPlan: { status: string; paymentStatus: string }[] = [
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "delivered", paymentStatus: "paid" },
    { status: "shipped", paymentStatus: "paid" },
    { status: "confirmed", paymentStatus: "paid" },
    { status: "confirmed", paymentStatus: "paid" }, // refund-requested below
    { status: "pending", paymentStatus: "unpaid" },
    { status: "cancelled", paymentStatus: "unpaid" },
    { status: "refunded", paymentStatus: "refunded" },
    { status: "delivered", paymentStatus: "paid" },
  ];

  for (const [idx, plan] of orderPlan.entries()) {
    const entry = approvedListings[idx % approvedListings.length]!;
    const createdAt = monthsAgo(Math.floor(idx / 3) % 6);
    // Idempotent across --force runs: reuse the order created for this seed slot.
    const seedKey = `seed-order-${idx}`;
    const existingOrder =
      (await orders.findOne({ seedKey } as never)) ??
      (await orders.findOne({ buyerId, listingId: entry.id }));
    if (existingOrder && !(existingOrder as { seedKey?: string }).seedKey) {
      await orders.updateOne({ _id: existingOrder._id }, { $set: { seedKey } });
    }
    const orderId = existingOrder?._id ?? new ObjectId();
    const history = [
      { status: "pending", at: createdAt, by: buyerId },
      ...(plan.paymentStatus === "paid" || plan.paymentStatus === "refunded" ? [{ status: "confirmed", at: createdAt, by: buyerId }] : []),
      ...(plan.status === "shipped" || plan.status === "delivered" ? [{ status: "shipped", at: createdAt, by: sellerId }] : []),
      ...(plan.status === "delivered" ? [{ status: "delivered", at: createdAt, by: buyerId }] : []),
      ...(plan.status === "cancelled" ? [{ status: "cancelled", at: createdAt, by: buyerId }] : []),
      ...(plan.status === "refunded" ? [{ status: "refunded", at: createdAt, by: adminId }] : []),
    ];
    const refundRequest =
      idx === 10
        ? { reason: "Item arrived with a faded screen that wasn't visible in photos. Requesting refund per policy.", at: createdAt, by: buyerId }
        : null;

    await orders.updateOne(
      { _id: orderId },
      {
        $setOnInsert: {
          _id: orderId,
          seedKey,
          buyerId,
          sellerId,
          listingId: entry.id,
          amount: entry.l.price,
          status: plan.status,
          paymentStatus: plan.paymentStatus,
          shippingAddress: {
            fullName: "Tanvir Ahmed",
            phone: "+8801700000000",
            line1: "House 12, Road 5, Dhanmondi",
            city: "Dhaka",
            postalCode: "1205",
          },
          listingSnapshot: { title: entry.l.title, image: entry.l.images[0]!, price: entry.l.price, condition: entry.l.condition },
          statusHistory: history,
          refundRequest,
          createdAt,
          updatedAt: createdAt,
        },
      },
      { upsert: true },
    );

    if (plan.paymentStatus === "paid" || plan.paymentStatus === "refunded") {
      await payments.updateOne(
        { orderId: orderId.toHexString(), status: plan.paymentStatus === "refunded" ? "refunded" : "paid" },
        {
          $setOnInsert: {
            _id: new ObjectId(),
            orderId: orderId.toHexString(),
            transactionId: `TXN-${crypto.randomUUID()}`,
            amount: entry.l.price,
            method: "stripe",
            status: plan.paymentStatus === "refunded" ? "refunded" : "paid",
            stripeSessionId: `cs_test_seed_${idx}`,
            gatewayResponse: { id: `cs_test_seed_${idx}`, payment_status: "paid", amount_total: entry.l.price * 100, currency: "bdt" },
            createdAt,
          },
        },
        { upsert: true },
      );
    }
    if (plan.status === "delivered") {
      deliveredOrderIds.push({ orderId: orderId.toHexString(), listingId: entry.id, sellerId });
    }
  }

  // Reviews (~10) on delivered orders.
  for (const [i, item] of deliveredOrderIds.slice(0, REVIEW_COMMENTS.length).entries()) {
    const [rating, comment] = REVIEW_COMMENTS[i]!;
    await reviews.updateOne(
      { orderId: item.orderId },
      {
        $setOnInsert: {
          _id: new ObjectId(),
          orderId: item.orderId,
          reviewerId: buyerId,
          sellerId: item.sellerId,
          listingId: item.listingId,
          rating,
          comment,
          createdAt: monthsAgo(Math.min(5, Math.floor(i / 2))),
        },
      },
      { upsert: true },
    );
  }

  // Wishlist for buyer (first 3 approved).
  await db.collection("users").updateOne(
    { _id: new ObjectId(buyerId) },
    { $set: { wishlist: approvedListings.slice(0, 3).map((x) => x.id) } },
  );

  // Notifications sample.
  const notifs = db.collection("notifications");
  const samples: { userId: string; type: string; title: string; body: string; link: string }[] = [
    { userId: pendingId, type: "application_pending", title: "Application received", body: "We received your seller application. An admin will review it shortly.", link: "/dashboard/user/become-seller" },
    { userId: buyerId, type: "order_delivered", title: "Order delivered", body: "Your recent order was marked delivered. You can now leave a review.", link: "/dashboard/user/orders" },
    { userId: sellerId, type: "review_received", title: "New review received", body: "You received a 5-star review. Keep up the great work!", link: "/dashboard/seller" },
    { userId: adminId, type: "refund_requested", title: "Refund requested", body: "A buyer requested a refund — check Orders.", link: "/dashboard/admin/orders" },
  ];
  for (const s of samples) {
    const exists = await notifs.findOne({ userId: s.userId, type: s.type, title: s.title });
    if (!exists) {
      await notifs.insertOne({ _id: new ObjectId(), ...s, isRead: false, createdAt: monthsAgo(0) });
    }
  }

  console.log(`Seed complete: 4 users, 8 categories, ${LISTINGS.length} listings, ${orderPlan.length} orders, ${Math.min(deliveredOrderIds.length, REVIEW_COMMENTS.length)} reviews.`);
  await client.close();
  // BetterAuth's cached MongoClient (lib/auth) keeps the event loop alive.
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
