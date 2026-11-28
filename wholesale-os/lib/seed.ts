import type { DBState, Product, Customer, Lead, Order, Payment, Expense, Purchase, Movement } from "./types";

const d = (daysAgo: number, hour = 10) => {
  const t = new Date(); t.setDate(t.getDate() - daysAgo); t.setHours(hour, 15, 0, 0);
  return t.toISOString();
};
const P = (id: string, sku: string, name: string, category: string, wp: number, rp: number, cp: number, discount: number, color: string, sizes: string[], stock: Record<string, number>, image: string, desc: string): Product =>
  ({ id, sku, name, category, wholesalePrice: wp, retailPrice: rp, costPrice: cp, discount, color, sizes, stockBySize: stock, published: true, image, createdAt: d(60), description: desc });

export function seedState(): DBState {
  const products: Product[] = [
    P("p1", "PU-102", "Пуховик чёрный зимний", "Пуховики", 5500, 8900, 3400, 10, "Чёрный", ["M", "L", "XL", "XXL"], { M: 12, L: 18, XL: 9, XXL: 4 }, "/products/puffer1.jpg", "Тёплый зимний пуховик с капюшоном, утеплитель 300 г/м². Ветрозащитная пропитка, усиленные швы."),
    P("p2", "PU-103", "Пуховик зимний с капюшоном", "Пуховики", 6200, 9900, 3900, 0, "Тёмно-синий", ["M", "L", "XL"], { M: 8, L: 11, XL: 6 }, "/products/puffer4.jpg", "Удлинённый зимний пуховик до -30°C. Капюшон с меховой отделкой."),
    P("p3", "PU-104", "Пуховик короткий стёганый", "Пуховики", 4800, 7900, 2900, 15, "Серый", ["S", "M", "L", "XL"], { S: 5, M: 14, L: 16, XL: 7 }, "/products/puffer2.jpg", "Лёгкий стёганый пуховик на межсезонье. Два внешних и один внутренний карман."),
    P("p4", "PU-105", "Пуховик с воротником-стойкой", "Пуховики", 5900, 9400, 3600, 0, "Хаки", ["M", "L", "XL", "XXL"], { M: 3, L: 6, XL: 8, XXL: 2 }, "/products/puffer3.jpg", "Пуховик с высокой стойкой, мембрана 10K/10K. Подходит для города и трассы."),
    P("p5", "JK-301", "Куртка мужская демисезонная", "Куртки", 3900, 6500, 2300, 0, "Оливковый", ["M", "L", "XL", "XXL"], { M: 10, L: 15, XL: 12, XXL: 5 }, "/products/coat1.jpg", "Демисезонная куртка с флисовой подкладкой. Ветро- и влагозащита."),
    P("p6", "JK-302", "Куртка зимняя парка", "Куртки", 5400, 8600, 3200, 10, "Чёрный", ["L", "XL", "XXL"], { L: 7, XL: 9, XXL: 3 }, "/products/coat2.jpg", "Парка с капюшоном и меховой отделкой, утеплитель синтетический пух."),
    P("p7", "JK-303", "Куртка софтшелл", "Куртки", 3400, 5600, 2000, 0, "Графит", ["S", "M", "L", "XL"], { S: 6, M: 12, L: 10, XL: 4 }, "/products/coat3.jpg", "Лёгкая софтшелл-куртка для спорта и города. Эластичная ткань, дышащая мембрана."),
    P("p8", "TR-205", "Брюки мужские классические", "Брюки", 2200, 3900, 1300, 0, "Тёмно-синий", ["46", "48", "50", "52", "54"], { "46": 9, "48": 14, "50": 18, "52": 11, "54": 5 }, "/products/trousers3.jpg", "Классические брюки из шерстяной смеси. Прямой крой, подгиб на манжете."),
    P("p9", "TR-206", "Брюки чинос хлопковые", "Брюки", 1800, 3200, 1050, 10, "Бежевый", ["46", "48", "50", "52"], { "46": 12, "48": 16, "50": 9, "52": 6 }, "/products/trousers1.jpg", "Хлопковые чинос с эластаном. Не мнутся, держат форму после стирки."),
    P("p10", "TR-207", "Брюки карго", "Брюки", 2100, 3600, 1200, 0, "Хаки", ["48", "50", "52", "54"], { "48": 7, "50": 10, "52": 8, "54": 3 }, "/products/trousers2.jpg", "Брюки карго с накладными карманами. Плотный хлопок с саржей."),
    P("p11", "TR-208", "Брюки спортивные", "Брюки", 1200, 2200, 700, 20, "Чёрный", ["S", "M", "L", "XL"], { S: 15, M: 22, L: 18, XL: 9 }, "/products/trousers4.jpg", "Спортивные брюки на манжетах, флисовая изнанка. Универсальная посадка."),
    P("p12", "SU-401", "Костюм мужской классический", "Костюмы", 8900, 14500, 5400, 0, "Тёмно-синий", ["48", "50", "52", "54"], { "48": 4, "50": 6, "52": 5, "54": 2 }, "/products/suit2.jpg", "Двухбортный костюм из шерсти с шёлком. Пиджак на подкладке, брюки с кантом."),
    P("p13", "SU-402", "Пиджак мужской шерстяной", "Костюмы", 6200, 9900, 3700, 10, "Графит", ["48", "50", "52", "54"], { "48": 5, "50": 8, "52": 6, "54": 3 }, "/products/suit1.jpg", "Однобортный пиджак, полушерсть. Два разреза сзади, внутренние карманы."),
    P("p14", "SU-403", "Костюм спортивный", "Костюмы", 4200, 6900, 2500, 0, "Чёрный", ["M", "L", "XL"], { M: 9, L: 13, XL: 7 }, "/products/suit4.jpg", "Спортивный костюм: толстовка + брюки. Футер с начёсом, манжеты и пояс на резинке."),
    P("p15", "SU-404", "Пиджак блейзер", "Костюмы", 5400, 8900, 3100, 15, "Тёмно-синий", ["48", "50", "52"], { "48": 3, "50": 5, "52": 4 }, "/products/suit3.jpg", "Блейзер из итальянской шерсти. Лёгкий, не мнётся в дороге."),
    P("p16", "HD-501", "Толстовка с капюшоном", "Толстовки", 1600, 2900, 950, 0, "Серый меланж", ["S", "M", "L", "XL"], { S: 14, M: 20, L: 17, XL: 8 }, "/products/hoodie1.jpg", "Толстовка из футера 320 г/м² с начёсом. Кенгуру-карман, двойной капюшон."),
    P("p17", "HD-502", "Толстовка на молнии", "Толстовки", 1750, 3100, 1000, 10, "Чёрный", ["M", "L", "XL", "XXL"], { M: 11, L: 14, XL: 10, XXL: 4 }, "/products/hoodie2.jpg", "Толстовка на молнии с флисовой подкладкой. Усиленные швы."),
    P("p18", "HD-503", "Худи оверсайз", "Толстовки", 1500, 2700, 880, 0, "Бежевый", ["S", "M", "L"], { S: 8, M: 12, L: 9 }, "/products/hoodie3.jpg", "Свободный крой, опущенные плечи. Хлопок с эластаном."),
    P("p19", "HD-504", "Свитшот классический", "Толстовки", 1300, 2400, 760, 20, "Белый", ["S", "M", "L", "XL"], { S: 10, M: 16, L: 12, XL: 6 }, "/products/hoodie4.jpg", "Классический свитшот без капюшона. Резинки на манжетах и подоле."),
    P("p20", "TS-601", "Футболка хлопковая базовая", "Футболки", 450, 890, 260, 0, "Белый", ["S", "M", "L", "XL", "XXL"], { S: 40, M: 60, L: 55, XL: 35, XXL: 18 }, "/products/tshirt1.jpg", "Базовая футболка из плотного хлопка 180 г/м². Не растягивается после стирки."),
    P("p21", "TS-602", "Футболка с принтом", "Футболки", 520, 990, 300, 10, "Чёрный", ["S", "M", "L", "XL"], { S: 25, M: 38, L: 30, XL: 15 }, "/products/tshirt2.jpg", "Футболка с минималистичным принтом. Шёлкография, не трескается."),
    P("p22", "TS-603", "Футболка поло", "Футболки", 680, 1250, 390, 0, "Тёмно-синий", ["M", "L", "XL", "XXL"], { M: 18, L: 22, XL: 14, XXL: 7 }, "/products/tshirt3.jpg", "Поло из пике-хлопка с воротником. Три пуговицы, боковые разрезы."),
  ];

  const customers: Customer[] = [
    { id: "c1", name: "Магомед Алиев", phone: "+7 928 555-01-01", type: "wholesale", city: "Хасавюрт", notes: "Оптовик, заказывает раз в 2 недели", createdAt: d(90) },
    { id: "c2", name: "ИП «Север» — Руслан", phone: "+7 928 555-01-02", type: "wholesale", city: "Махачкала", notes: "", createdAt: d(80) },
    { id: "c3", name: "Шамиль Гаджиев", phone: "+7 928 555-01-03", type: "wholesale", city: "Грозный", notes: "Предоплата 50%", createdAt: d(70) },
    { id: "c4", name: "Ахмед Рамазанов", phone: "+7 928 555-01-04", type: "wholesale", city: "Нальчик", notes: "", createdAt: d(65) },
    { id: "c5", name: "Тимур Салихов", phone: "+7 928 555-01-05", type: "wholesale", city: "Владикавказ", notes: "", createdAt: d(60) },
    { id: "c6", name: "Магазин «Мода» — Заур", phone: "+7 928 555-01-06", type: "wholesale", city: "Пятигорск", notes: "Долгосрочный клиент", createdAt: d(55) },
    { id: "c7", name: "Денис Ковалёв", phone: "+7 928 555-02-01", type: "retail", city: "Хасавюрт", notes: "", createdAt: d(40) },
    { id: "c8", name: "Айшат Магомедова", phone: "+7 928 555-02-02", type: "retail", city: "Махачкала", notes: "", createdAt: d(35) },
    { id: "c9", name: "Ибрагим Мусаев", phone: "+7 928 555-02-03", type: "retail", city: "Грозный", notes: "", createdAt: d(30) },
    { id: "c10", name: "Сара Алиева", phone: "+7 928 555-02-04", type: "retail", city: "Хасавюрт", notes: "", createdAt: d(25) },
    { id: "c11", name: "Омар Халилов", phone: "+7 928 555-02-05", type: "retail", city: "Дербент", notes: "", createdAt: d(20) },
    { id: "c12", name: "Бекхан Умаров", phone: "+7 928 555-02-06", type: "retail", city: "Москва", notes: "", createdAt: d(12) },
  ];

  const leads: Lead[] = [
    { id: "l1", number: "З-1001", customerId: "c1", productId: "p1", sku: "PU-102", productName: "Пуховик чёрный зимний", qty: 10, size: "XL", unitPrice: 5500, total: 55000, city: "Хасавюрт", delivery: true, message: "Нужна доставка до магазина", status: "completed", createdAt: d(14) },
    { id: "l2", number: "З-1002", customerId: "c3", productId: "p8", sku: "TR-205", productName: "Брюки мужские классические", qty: 20, size: "50", unitPrice: 2200, total: 44000, city: "Грозный", delivery: true, message: "", status: "completed", createdAt: d(12) },
    { id: "l3", number: "З-1003", customerId: "c7", productId: "p1", sku: "PU-102", productName: "Пуховик чёрный зимний", qty: 1, size: "L", unitPrice: 8900, total: 8900, city: "Хасавюрт", delivery: false, message: "", status: "completed", createdAt: d(11) },
    { id: "l4", number: "З-1004", customerId: "c2", productId: "p16", sku: "HD-501", productName: "Толстовка с капюшоном", qty: 30, size: "L", unitPrice: 1600, total: 48000, city: "Махачкала", delivery: true, message: "Скидка за объём?", status: "confirmed", createdAt: d(9) },
    { id: "l5", number: "З-1005", customerId: "c8", productId: "p20", sku: "TS-601", productName: "Футболка хлопковая базовая", qty: 3, size: "M", unitPrice: 890, total: 2670, city: "Махачкала", delivery: true, message: "", status: "processing", createdAt: d(6) },
    { id: "l6", number: "З-1006", customerId: "c4", productId: "p12", sku: "SU-401", productName: "Костюм мужской классический", qty: 5, size: "52", unitPrice: 8900, total: 44500, city: "Нальчик", delivery: true, message: "", status: "new", createdAt: d(3) },
    { id: "l7", number: "З-1007", customerId: "c9", productId: "p5", sku: "JK-301", productName: "Куртка мужская демисезонная", qty: 1, size: "XL", unitPrice: 6500, total: 6500, city: "Грозный", delivery: true, message: "", status: "new", createdAt: d(2) },
    { id: "l8", number: "З-1008", customerId: "c5", productId: "p2", sku: "PU-103", productName: "Пуховик зимний с капюшоном", qty: 8, size: "L", unitPrice: 6200, total: 49600, city: "Владикавказ", delivery: true, message: "Отправка ТК", status: "processing", createdAt: d(2) },
    { id: "l9", number: "З-1009", customerId: "c10", productId: "p18", sku: "HD-503", productName: "Худи оверсайз", qty: 2, size: "M", unitPrice: 2700, total: 5400, city: "Хасавюрт", delivery: false, message: "", status: "new", createdAt: d(1) },
    { id: "l10", number: "З-1010", customerId: "c6", productId: "p20", sku: "TS-601", productName: "Футболка хлопковая базовая", qty: 50, size: "L", unitPrice: 450, total: 22500, city: "Пятигорск", delivery: true, message: "", status: "confirmed", createdAt: d(5) },
    { id: "l11", number: "З-1011", customerId: "c11", productId: "p7", sku: "JK-303", productName: "Куртка софтшелл", qty: 1, size: "M", unitPrice: 5600, total: 5600, city: "Дербент", delivery: true, message: "", status: "rejected", createdAt: d(8) },
    { id: "l12", number: "З-1012", customerId: "c12", productId: "p14", sku: "SU-403", productName: "Костюм спортивный", qty: 1, size: "L", unitPrice: 6900, total: 6900, city: "Москва", delivery: true, message: "СДЭК", status: "new", createdAt: d(0, 9) },
    { id: "l13", number: "З-1013", customerId: "c1", productId: "p9", sku: "TR-206", productName: "Брюки чинос хлопковые", qty: 15, size: "50", unitPrice: 1800, total: 27000, city: "Хасавюрт", delivery: false, message: "", status: "new", createdAt: d(0, 11) },
    { id: "l14", number: "З-1014", customerId: "c3", productId: "p17", sku: "HD-502", productName: "Толстовка на молнии", qty: 12, size: "XL", unitPrice: 1750, total: 21000, city: "Грозный", delivery: true, message: "", status: "processing", createdAt: d(1, 12) },
    { id: "l15", number: "З-1015", customerId: "c2", productId: "p3", sku: "PU-104", productName: "Пуховик короткий стёганый", qty: 6, size: "L", unitPrice: 4800, total: 28800, city: "Махачкала", delivery: true, message: "", status: "new", createdAt: d(0, 13) },
  ];

  const orders: Order[] = [
    { id: "o1", number: "П-2001", customerId: "c1", leadId: "l1", items: [{ productId: "p1", sku: "PU-102", name: "Пуховик чёрный зимний", size: "XL", qty: 10, unitPrice: 5500, costPrice: 3400 }], total: 55000, status: "completed", city: "Хасавюрт", createdAt: d(13), confirmedAt: d(13) },
    { id: "o2", number: "П-2002", customerId: "c3", leadId: "l2", items: [{ productId: "p8", sku: "TR-205", name: "Брюки мужские классические", size: "50", qty: 20, unitPrice: 2200, costPrice: 1300 }], total: 44000, status: "completed", city: "Грозный", createdAt: d(11), confirmedAt: d(11) },
    { id: "o3", number: "П-2003", customerId: "c7", leadId: "l3", items: [{ productId: "p1", sku: "PU-102", name: "Пуховик чёрный зимний", size: "L", qty: 1, unitPrice: 8900, costPrice: 3400 }], total: 8900, status: "completed", city: "Хасавюрт", createdAt: d(10), confirmedAt: d(10) },
    { id: "o4", number: "П-2004", customerId: "c2", leadId: "l4", items: [{ productId: "p16", sku: "HD-501", name: "Толстовка с капюшоном", size: "L", qty: 30, unitPrice: 1600, costPrice: 950 }], total: 48000, status: "confirmed", city: "Махачкала", createdAt: d(8), confirmedAt: d(8) },
    { id: "o5", number: "П-2005", customerId: "c6", leadId: "l10", items: [{ productId: "p20", sku: "TS-601", name: "Футболка хлопковая базовая", size: "L", qty: 50, unitPrice: 450, costPrice: 260 }], total: 22500, status: "confirmed", city: "Пятигорск", createdAt: d(4), confirmedAt: d(4) },
    { id: "o6", number: "П-2006", customerId: "c4", items: [{ productId: "p12", sku: "SU-401", name: "Костюм мужской классический", size: "52", qty: 2, unitPrice: 8900, costPrice: 5400 }], total: 17800, status: "confirmed", city: "Нальчик", createdAt: d(6), confirmedAt: d(6) },
    { id: "o7", number: "П-2007", customerId: "c5", items: [{ productId: "p6", sku: "JK-302", name: "Куртка зимняя парка", size: "XL", qty: 4, unitPrice: 5400, costPrice: 3200 }], total: 21600, status: "confirmed", city: "Владикавказ", createdAt: d(3), confirmedAt: d(3) },
    { id: "o8", number: "П-2008", customerId: "c9", items: [{ productId: "p10", sku: "TR-207", name: "Брюки карго", size: "50", qty: 1, unitPrice: 3600, costPrice: 1200 }], total: 3600, status: "new", city: "Грозный", createdAt: d(2) },
    { id: "o9", number: "П-2009", customerId: "c1", items: [{ productId: "p13", sku: "SU-402", name: "Пиджак мужской шерстяной", size: "50", qty: 3, unitPrice: 6200, costPrice: 3700 }], total: 18600, status: "completed", city: "Хасавюрт", createdAt: d(5), confirmedAt: d(5) },
    { id: "o10", number: "П-2010", customerId: "c8", items: [{ productId: "p21", sku: "TS-602", name: "Футболка с принтом", size: "M", qty: 2, unitPrice: 990, costPrice: 300 }], total: 1980, status: "cancelled", city: "Махачкала", createdAt: d(7) },
  ];

  const payments: Payment[] = [
    { id: "pay1", customerId: "c1", orderId: "o1", amount: 55000, method: "transfer", comment: "Полная оплата", createdAt: d(12), kind: "payment" },
    { id: "pay2", customerId: "c3", orderId: "o2", amount: 22000, method: "transfer", comment: "Предоплата 50%", createdAt: d(11), kind: "payment" },
    { id: "pay3", customerId: "c7", orderId: "o3", amount: 8900, method: "card", comment: "", createdAt: d(10), kind: "payment" },
    { id: "pay4", customerId: "c2", orderId: "o4", amount: 20000, method: "transfer", comment: "Частичная оплата", createdAt: d(7), kind: "payment" },
    { id: "pay5", customerId: "c1", orderId: "o9", amount: 10000, method: "cash", comment: "", createdAt: d(4), kind: "payment" },
    { id: "pay6", customerId: "c3", orderId: "o2", amount: 10000, method: "transfer", comment: "Доплата", createdAt: d(3), kind: "payment" },
    { id: "pay7", customerId: "c6", orderId: "o5", amount: 22500, method: "transfer", comment: "Полная оплата", createdAt: d(3), kind: "payment" },
    { id: "pay8", customerId: "c4", orderId: "o6", amount: 5000, method: "cash", comment: "", createdAt: d(5), kind: "payment" },
    { id: "pay9", customerId: "c2", orderId: "o4", amount: 8000, method: "transfer", comment: "", createdAt: d(1), kind: "payment" },
    { id: "pay10", customerId: "c1", orderId: "o9", amount: 8600, method: "transfer", comment: "Остаток", createdAt: d(1), kind: "payment" },
  ];

  const expenses: Expense[] = [
    { id: "e1", title: "Аренда склада", category: "Аренда", amount: 45000, date: d(10).slice(0, 10), method: "transfer", comment: "Ноябрь", createdBy: "Владелец" },
    { id: "e2", title: "Зарплата продавца", category: "Зарплаты", amount: 35000, date: d(8).slice(0, 10), method: "card", comment: "", createdBy: "Владелец" },
    { id: "e3", title: "Доставка ТК в Грозный", category: "Доставка", amount: 6500, date: d(6).slice(0, 10), method: "transfer", comment: "Заказ П-2002", createdBy: "Менеджер" },
    { id: "e4", title: "Коммунальные услуги", category: "Коммунальные", amount: 8200, date: d(5).slice(0, 10), method: "transfer", comment: "", createdBy: "Владелец" },
    { id: "e5", title: "Реклама Авито", category: "Реклама", amount: 5000, date: d(2).slice(0, 10), method: "card", comment: "", createdBy: "Менеджер" },
    { id: "e6", title: "Транспорт — закупка", category: "Транспорт", amount: 12000, date: d(15).slice(0, 10), method: "cash", comment: "Поездка на базу", createdBy: "Владелец" },
  ];

  const purchases: Purchase[] = [
    { id: "pu1", supplier: "ООО «Текстиль Юг»", productId: "p1", sku: "PU-102", productName: "Пуховик чёрный зимний", size: "XL", qty: 20, unitCost: 3400, total: 68000, date: d(20).slice(0, 10) },
    { id: "pu2", supplier: "ИП Гаджиев", productId: "p20", sku: "TS-601", productName: "Футболка хлопковая базовая", size: "L", qty: 100, unitCost: 260, total: 26000, date: d(18).slice(0, 10) },
    { id: "pu3", supplier: "ООО «Текстиль Юг»", productId: "p8", sku: "TR-205", productName: "Брюки мужские классические", size: "50", qty: 30, unitCost: 1300, total: 39000, date: d(16).slice(0, 10) },
    { id: "pu4", supplier: "Фабрика «Север»", productId: "p16", sku: "HD-501", productName: "Толстовка с капюшоном", size: "L", qty: 40, unitCost: 950, total: 38000, date: d(14).slice(0, 10) },
    { id: "pu5", supplier: "ИП Гаджиев", productId: "p12", sku: "SU-401", productName: "Костюм мужской классический", size: "52", qty: 8, unitCost: 5400, total: 43200, date: d(9).slice(0, 10) },
  ];

  const movements: Movement[] = [
    { id: "m1", productId: "p1", sku: "PU-102", size: "XL", qty: 20, type: "purchase", ref: "Закупка pu1", createdAt: d(20), comment: "ООО «Текстиль Юг»" },
    { id: "m2", productId: "p1", sku: "PU-102", size: "XL", qty: -10, type: "sale", ref: "Заказ П-2001", createdAt: d(13), comment: "Магомед Алиев" },
    { id: "m3", productId: "p8", sku: "TR-205", size: "50", qty: 30, type: "purchase", ref: "Закупка pu3", createdAt: d(16), comment: "" },
    { id: "m4", productId: "p8", sku: "TR-205", size: "50", qty: -20, type: "sale", ref: "Заказ П-2002", createdAt: d(11), comment: "Шамиль Гаджиев" },
    { id: "m5", productId: "p20", sku: "TS-601", size: "L", qty: 100, type: "purchase", ref: "Закупка pu2", createdAt: d(18), comment: "" },
    { id: "m6", productId: "p20", sku: "TS-601", size: "L", qty: -50, type: "sale", ref: "Заказ П-2005", createdAt: d(4), comment: "Магазин «Мода»" },
    { id: "m7", productId: "p16", sku: "HD-501", size: "L", qty: 40, type: "purchase", ref: "Закупка pu4", createdAt: d(14), comment: "" },
    { id: "m8", productId: "p16", sku: "HD-501", size: "L", qty: -30, type: "sale", ref: "Заказ П-2004", createdAt: d(8), comment: "ИП «Север»" },
    { id: "m9", productId: "p12", sku: "SU-401", size: "52", qty: 8, type: "purchase", ref: "Закупка pu5", createdAt: d(9), comment: "" },
    { id: "m10", productId: "p12", sku: "SU-401", size: "52", qty: -2, type: "sale", ref: "Заказ П-2006", createdAt: d(6), comment: "Ахмед Рамазанов" },
    { id: "m11", productId: "p13", sku: "SU-402", size: "50", qty: -3, type: "sale", ref: "Заказ П-2009", createdAt: d(5), comment: "Магомед Алиев" },
    { id: "m13", productId: "p6", sku: "JK-302", size: "XL", qty: -4, type: "sale", ref: "Заказ П-2007", createdAt: d(3), comment: "Тимур Салихов" },
    { id: "m12", productId: "p1", sku: "PU-102", size: "L", qty: -1, type: "sale", ref: "Заказ П-2003", createdAt: d(10), comment: "Денис Ковалёв" },
  ];

  return {
    products, customers, leads, orders, payments, expenses, purchases, movements,
    notes: [{ id: "n1", customerId: "c1", text: "Постоянный клиент, просил скидку 5% при заказе от 100 тыс.", createdAt: d(7), author: "Владелец" }],
    logs: [{ id: "lg1", text: "Система инициализирована демо-данными", createdAt: d(20) }],
    seq: { lead: 1015, order: 2010 },
  };
}
