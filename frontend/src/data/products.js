
const phone = (
  id, name, brand, price, originalPrice,
  storage, ram, color, condition, batteryHealth, stock
) => ({
  id: String(id),
  name,
  brand,
  price,
  originalPrice,
  storage,
  ram,
  color,
  condition,
  batteryHealth,
  stock,
  warranty: "6 Months",
  image: `/images/phone-${id}.webp`,
  description: `Refurbished ${name} with ${storage} storage, ${ram} RAM and ${batteryHealth}% battery health.`
});

export const products = [
  phone(1, "Apple iPhone 15 Pro", "Apple",
    74999, 134900, "128GB", "8GB",
    "Natural Titanium", "Excellent", 94, 4),

  phone(2, "Apple iPhone 15", "Apple",
    45999, 79900, "128GB", "6GB",
    "Blue", "Excellent", 92, 6),

  phone(3, "Apple iPhone 14 Pro", "Apple",
    54999, 129900, "256GB", "6GB",
    "Deep Purple", "Good", 88, 3),

  phone(4, "Apple iPhone 14", "Apple",
    35999, 69900, "128GB", "6GB",
    "Midnight", "Excellent", 91, 5),

  phone(5, "Apple iPhone 13", "Apple",
    27999, 59900, "128GB", "4GB",
    "Starlight", "Good", 87, 8),

  phone(6, "Apple iPhone 12", "Apple",
    21999, 49900, "128GB", "4GB",
    "Black", "Fair", 82, 4),

  phone(7, "Samsung Galaxy S24 Ultra", "Samsung",
    72999, 129999, "256GB", "12GB",
    "Titanium Gray", "Excellent", 96, 3),

  phone(8, "Samsung Galaxy S23 Ultra", "Samsung",
    49999, 124999, "256GB", "12GB",
    "Phantom Black", "Excellent", 93, 4),

  phone(9, "Samsung Galaxy S24", "Samsung",
    39999, 79999, "256GB", "8GB",
    "Onyx Black", "Good", 90, 5),

  phone(10, "Samsung Galaxy S23", "Samsung",
    29999, 74999, "128GB", "8GB",
    "Cream", "Good", 89, 6),

  phone(11, "Samsung Galaxy A55", "Samsung",
    18999, 39999, "128GB", "8GB",
    "Awesome Navy", "Excellent", 95, 7),

  phone(12, "OnePlus 12", "OnePlus",
    38999, 64999, "256GB", "12GB",
    "Flowy Emerald", "Excellent", 94, 4),

  phone(13, "OnePlus 11", "OnePlus",
    27999, 56999, "256GB", "16GB",
    "Titan Black", "Good", 88, 5),

  phone(14, "OnePlus Nord 4", "OnePlus",
    19999, 32999, "256GB", "8GB",
    "Mercurial Silver", "Excellent", 96, 8),

  phone(15, "Google Pixel 8 Pro", "Google",
    44999, 106999, "128GB", "12GB",
    "Bay", "Excellent", 92, 3),

  phone(16, "Google Pixel 8", "Google",
    29999, 75999, "128GB", "8GB",
    "Obsidian", "Good", 89, 4),

  phone(17, "Google Pixel 7", "Google",
    21999, 59999, "128GB", "8GB",
    "Snow", "Good", 86, 5),

  phone(18, "Nothing Phone (2)", "Nothing",
    24999, 44999, "256GB", "12GB",
    "Dark Gray", "Excellent", 93, 4),

  phone(19, "Nothing Phone (2a)", "Nothing",
    15999, 25999, "128GB", "8GB",
    "Milk", "Excellent", 95, 7),

  phone(20, "Xiaomi 14", "Xiaomi",
    34999, 69999, "512GB", "12GB",
    "Jade Green", "Good", 91, 5)
];

export const brands = [
  "All Brands",
  "Apple",
  "Samsung",
  "OnePlus",
  "Google",
  "Nothing",
  "Xiaomi"
];

export const conditions = [
  "All Conditions",
  "Excellent",
  "Good",
  "Fair"
];

export const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);

export const getDiscount = (price, originalPrice) =>
  Math.round(((originalPrice - price) / originalPrice) * 100);

export default products;
