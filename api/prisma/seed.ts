import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Add it to your environment or .env file.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const demoUser = {
  email: 'admin@koshino.local',
  fullName: 'Koshino Demo Administrator',
};

const localizedDatasets = [
  {
    locale: 'fa',
    tenant: { slug: 'koshino-demo', name: 'فروشگاه نمونه کوشینو' },
    warehouses: [
      { code: 'WH-THR', name: 'انبار مرکزی تهران', address: 'تهران، شهرک صنعتی چهاردانگه' },
      { code: 'WH-KRJ', name: 'انبار پشتیبان کرج', address: 'البرز، کرج، منطقه صنعتی' },
    ],
    locations: [
      { warehouse: 0, code: 'A-01', name: 'قفسه A، طبقه ۱' },
      { warehouse: 0, code: 'A-02', name: 'قفسه A، طبقه ۲' },
      { warehouse: 0, code: 'B-01', name: 'قفسه B، طبقه ۱' },
      { warehouse: 0, code: 'C-01', name: 'بخش کالای دیجیتال' },
      { warehouse: 1, code: 'A-01', name: 'قفسه A، طبقه ۱' },
      { warehouse: 1, code: 'B-01', name: 'قفسه B، طبقه ۱' },
    ],
    categories: [
      { slug: 'electronics', name: 'کالای دیجیتال', parentSlug: null },
      { slug: 'computer-accessories', name: 'لوازم جانبی کامپیوتر', parentSlug: 'electronics' },
      { slug: 'mobile-accessories', name: 'لوازم جانبی موبایل', parentSlug: 'electronics' },
      { slug: 'office-supplies', name: 'لوازم اداری', parentSlug: null },
      { slug: 'network-equipment', name: 'تجهیزات شبکه', parentSlug: null },
      { slug: 'consumables', name: 'مواد مصرفی', parentSlug: null },
    ],
    units: [
      { key: 'piece', name: 'عدد', symbol: 'عدد' },
      { key: 'pack', name: 'بسته', symbol: 'بسته' },
      { key: 'meter', name: 'متر', symbol: 'متر' },
      { key: 'kg', name: 'کیلوگرم', symbol: 'کیلوگرم' },
    ],
    products: [
      { slug: 'wireless-mouse', name: 'ماوس بی‌سیم Logitech M185', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'ماوس بی‌سیم مناسب استفاده اداری و روزمره.', variant: { sku: 'LOG-M185-GRY', barcode: '5099206020001', name: 'خاکستری', cost: '650000', sale: '890000', attributes: { color: 'gray' } } },
      { slug: 'keyboard-k120', name: 'کیبورد Logitech K120', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'صفحه‌کلید باسیم با چیدمان استاندارد.', variant: { sku: 'LOG-K120-BLK', barcode: '5099206020002', name: 'مشکی', cost: '720000', sale: '950000', attributes: { color: 'black', layout: 'US' } } },
      { slug: 'usb-flash-32', name: 'فلش مموری SanDisk 32GB', brand: 'SanDisk', category: 'electronics', unit: 'piece', description: 'فلش مموری ۳۲ گیگابایتی USB 3.0.', variant: { sku: 'SD-USB-32', barcode: '619659136001', name: '۳۲ گیگابایت', cost: '380000', sale: '520000', attributes: { capacity: '32GB', interface: 'USB 3.0' } } },
      { slug: 'hdmi-cable-2m', name: 'کابل HDMI دو متری', brand: 'Ugreen', category: 'computer-accessories', unit: 'piece', description: 'کابل HDMI برای اتصال نمایشگر و تجهیزات صوتی‌تصویری.', variant: { sku: 'UG-HDMI-2M', barcode: '6957303800012', name: '۲ متر', cost: '210000', sale: '320000', attributes: { length: '2m' } } },
      { slug: 'cat6-cable', name: 'کابل شبکه Cat6', brand: 'D-Link', category: 'network-equipment', unit: 'meter', description: 'کابل شبکه مناسب زیرساخت شبکه داخلی.', variant: { sku: 'DL-CAT6-001', barcode: '790069000001', name: 'حلقه / متری', cost: '45000', sale: '65000', attributes: { category: 'Cat6' } } },
      { slug: 'a4-paper', name: 'کاغذ A4 بسته ۵۰۰ عددی', brand: 'Copy Max', category: 'office-supplies', unit: 'pack', description: 'کاغذ A4 مناسب چاپگر و مصارف اداری.', variant: { sku: 'PAPER-A4-500', barcode: '626000100001', name: '۸۰ گرم', cost: '185000', sale: '245000', attributes: { size: 'A4', weight: '80gsm', sheets: 500 } } },
      { slug: 'printer-toner-85a', name: 'تونر پرینتر HP 85A', brand: 'HP', category: 'consumables', unit: 'piece', description: 'کارتریج تونر مشکی سازگار با پرینترهای منتخب HP.', variant: { sku: 'HP-85A-BLK', barcode: '884962000085', name: 'مشکی', cost: '1250000', sale: '1590000', attributes: { color: 'black' } } },
      { slug: 'phone-charger-20w', name: 'شارژر USB-C 20W', brand: 'Anker', category: 'mobile-accessories', unit: 'piece', description: 'شارژر دیواری USB-C با توان خروجی ۲۰ وات.', variant: { sku: 'ANK-20W-WHT', barcode: '194644100001', name: 'سفید', cost: '890000', sale: '1190000', attributes: { power: '20W', color: 'white' } } },
    ],
    movementNotes: [
      'خرید اولیه از تأمین‌کننده', 'خروج بابت سفارش فروش', 'رسید خرید کیبورد', 'ارسال برای مشتریان',
      'تأمین موجودی فلش مموری', 'فروش حضوری', 'ورود کابل شبکه به انبار', 'مصرف در پروژه شبکه',
      'اصلاح موجودی پس از شمارش دوره‌ای', 'رسید شارژرهای جدید',
    ],
  },
  {
    locale: 'en',
    tenant: { slug: 'koshino-demo-en', name: 'Koshino Demo Store' },
    warehouses: [
      { code: 'WH-THR', name: 'Central Warehouse', address: 'Industrial District, Tehran, Iran' },
      { code: 'WH-KRJ', name: 'Karaj Distribution Warehouse', address: 'Industrial Area, Karaj, Alborz, Iran' },
    ],
    locations: [
      { warehouse: 0, code: 'A-01', name: 'Rack A, Level 1' },
      { warehouse: 0, code: 'A-02', name: 'Rack A, Level 2' },
      { warehouse: 0, code: 'B-01', name: 'Rack B, Level 1' },
      { warehouse: 0, code: 'C-01', name: 'Digital Products Section' },
      { warehouse: 1, code: 'A-01', name: 'Rack A, Level 1' },
      { warehouse: 1, code: 'B-01', name: 'Rack B, Level 1' },
    ],
    categories: [
      { slug: 'electronics', name: 'Electronics', parentSlug: null },
      { slug: 'computer-accessories', name: 'Computer Accessories', parentSlug: 'electronics' },
      { slug: 'mobile-accessories', name: 'Mobile Accessories', parentSlug: 'electronics' },
      { slug: 'office-supplies', name: 'Office Supplies', parentSlug: null },
      { slug: 'network-equipment', name: 'Networking Equipment', parentSlug: null },
      { slug: 'consumables', name: 'Consumables', parentSlug: null },
    ],
    units: [
      { key: 'piece', name: 'Piece', symbol: 'pcs' },
      { key: 'pack', name: 'Pack', symbol: 'pack' },
      { key: 'meter', name: 'Meter', symbol: 'm' },
      { key: 'kg', name: 'Kilogram', symbol: 'kg' },
    ],
    products: [
      { slug: 'wireless-mouse', name: 'Logitech M185 Wireless Mouse', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'A reliable wireless mouse for everyday and office use.', variant: { sku: 'LOG-M185-GRY', barcode: '5099206020001', name: 'Gray', cost: '650000', sale: '890000', attributes: { color: 'gray' } } },
      { slug: 'keyboard-k120', name: 'Logitech K120 Wired Keyboard', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'A durable wired keyboard with a standard layout.', variant: { sku: 'LOG-K120-BLK', barcode: '5099206020002', name: 'Black', cost: '720000', sale: '950000', attributes: { color: 'black', layout: 'US' } } },
      { slug: 'usb-flash-32', name: 'SanDisk 32GB USB Flash Drive', brand: 'SanDisk', category: 'electronics', unit: 'piece', description: 'A 32GB USB 3.0 flash drive for everyday file storage.', variant: { sku: 'SD-USB-32', barcode: '619659136001', name: '32 GB', cost: '380000', sale: '520000', attributes: { capacity: '32GB', interface: 'USB 3.0' } } },
      { slug: 'hdmi-cable-2m', name: 'Ugreen 2m HDMI Cable', brand: 'Ugreen', category: 'computer-accessories', unit: 'piece', description: 'An HDMI cable for connecting displays and audiovisual devices.', variant: { sku: 'UG-HDMI-2M', barcode: '6957303800012', name: '2 meters', cost: '210000', sale: '320000', attributes: { length: '2m' } } },
      { slug: 'cat6-cable', name: 'Cat6 Ethernet Cable', brand: 'D-Link', category: 'network-equipment', unit: 'meter', description: 'Cat6 network cable for structured local network installations.', variant: { sku: 'DL-CAT6-001', barcode: '790069000001', name: 'By the Meter', cost: '45000', sale: '65000', attributes: { category: 'Cat6' } } },
      { slug: 'a4-paper', name: 'A4 Copy Paper, 500 Sheets', brand: 'Copy Max', category: 'office-supplies', unit: 'pack', description: 'A4 copy paper suitable for office and printer use.', variant: { sku: 'PAPER-A4-500', barcode: '626000100001', name: '80 gsm', cost: '185000', sale: '245000', attributes: { size: 'A4', weight: '80gsm', sheets: 500 } } },
      { slug: 'printer-toner-85a', name: 'HP 85A Black Toner Cartridge', brand: 'HP', category: 'consumables', unit: 'piece', description: 'A black toner cartridge compatible with selected HP printers.', variant: { sku: 'HP-85A-BLK', barcode: '884962000085', name: 'Black', cost: '1250000', sale: '1590000', attributes: { color: 'black' } } },
      { slug: 'phone-charger-20w', name: 'Anker 20W USB-C Charger', brand: 'Anker', category: 'mobile-accessories', unit: 'piece', description: 'A 20W USB-C wall charger for compatible mobile devices.', variant: { sku: 'ANK-20W-WHT', barcode: '194644100001', name: 'White', cost: '890000', sale: '1190000', attributes: { power: '20W', color: 'white' } } },
    ],
    movementNotes: [
      'Initial stock received from supplier', 'Stock issued for a sales order', 'Keyboard purchase received', 'Items dispatched to customers',
      'Flash drive stock replenishment', 'In-store sale', 'Network cable received into warehouse', 'Used for a network installation project',
      'Stock adjusted after cycle count', 'New charger shipment received',
    ],
  },
  {
    locale: 'ar',
    tenant: { slug: 'koshino-demo-ar', name: 'متجر كوشينو التجريبي' },
    warehouses: [
      { code: 'WH-THR', name: 'المستودع المركزي', address: 'المنطقة الصناعية، طهران، إيران' },
      { code: 'WH-KRJ', name: 'مستودع التوزيع في كرج', address: 'المنطقة الصناعية، كرج، ألبرز، إيران' },
    ],
    locations: [
      { warehouse: 0, code: 'A-01', name: 'الرف A، المستوى 1' },
      { warehouse: 0, code: 'A-02', name: 'الرف A، المستوى 2' },
      { warehouse: 0, code: 'B-01', name: 'الرف B، المستوى 1' },
      { warehouse: 0, code: 'C-01', name: 'قسم المنتجات الرقمية' },
      { warehouse: 1, code: 'A-01', name: 'الرف A، المستوى 1' },
      { warehouse: 1, code: 'B-01', name: 'الرف B، المستوى 1' },
    ],
    categories: [
      { slug: 'electronics', name: 'الإلكترونيات', parentSlug: null },
      { slug: 'computer-accessories', name: 'ملحقات الكمبيوتر', parentSlug: 'electronics' },
      { slug: 'mobile-accessories', name: 'ملحقات الهواتف', parentSlug: 'electronics' },
      { slug: 'office-supplies', name: 'المستلزمات المكتبية', parentSlug: null },
      { slug: 'network-equipment', name: 'معدات الشبكات', parentSlug: null },
      { slug: 'consumables', name: 'المواد الاستهلاكية', parentSlug: null },
    ],
    units: [
      { key: 'piece', name: 'قطعة', symbol: 'قطعة' },
      { key: 'pack', name: 'عبوة', symbol: 'عبوة' },
      { key: 'meter', name: 'متر', symbol: 'م' },
      { key: 'kg', name: 'كيلوغرام', symbol: 'كجم' },
    ],
    products: [
      { slug: 'wireless-mouse', name: 'فأرة Logitech M185 لاسلكية', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'فأرة لاسلكية عملية للاستخدام اليومي والمكتبي.', variant: { sku: 'LOG-M185-GRY', barcode: '5099206020001', name: 'رمادي', cost: '650000', sale: '890000', attributes: { color: 'gray' } } },
      { slug: 'keyboard-k120', name: 'لوحة مفاتيح Logitech K120 سلكية', brand: 'Logitech', category: 'computer-accessories', unit: 'piece', description: 'لوحة مفاتيح سلكية متينة بتصميم قياسي.', variant: { sku: 'LOG-K120-BLK', barcode: '5099206020002', name: 'أسود', cost: '720000', sale: '950000', attributes: { color: 'black', layout: 'US' } } },
      { slug: 'usb-flash-32', name: 'ذاكرة SanDisk USB بسعة 32GB', brand: 'SanDisk', category: 'electronics', unit: 'piece', description: 'ذاكرة USB 3.0 بسعة 32 جيجابايت لحفظ الملفات.', variant: { sku: 'SD-USB-32', barcode: '619659136001', name: '32 جيجابايت', cost: '380000', sale: '520000', attributes: { capacity: '32GB', interface: 'USB 3.0' } } },
      { slug: 'hdmi-cable-2m', name: 'كابل Ugreen HDMI بطول مترين', brand: 'Ugreen', category: 'computer-accessories', unit: 'piece', description: 'كابل HDMI لتوصيل الشاشات وأجهزة الصوت والصورة.', variant: { sku: 'UG-HDMI-2M', barcode: '6957303800012', name: 'متران', cost: '210000', sale: '320000', attributes: { length: '2m' } } },
      { slug: 'cat6-cable', name: 'كابل شبكة Cat6', brand: 'D-Link', category: 'network-equipment', unit: 'meter', description: 'كابل شبكة Cat6 مناسب للبنية التحتية للشبكات المحلية.', variant: { sku: 'DL-CAT6-001', barcode: '790069000001', name: 'حسب المتر', cost: '45000', sale: '65000', attributes: { category: 'Cat6' } } },
      { slug: 'a4-paper', name: 'ورق A4، عبوة 500 ورقة', brand: 'Copy Max', category: 'office-supplies', unit: 'pack', description: 'ورق A4 مناسب للطابعات والاستخدامات المكتبية.', variant: { sku: 'PAPER-A4-500', barcode: '626000100001', name: '80 غرام', cost: '185000', sale: '245000', attributes: { size: 'A4', weight: '80gsm', sheets: 500 } } },
      { slug: 'printer-toner-85a', name: 'خرطوشة حبر HP 85A سوداء', brand: 'HP', category: 'consumables', unit: 'piece', description: 'خرطوشة حبر سوداء متوافقة مع طابعات HP محددة.', variant: { sku: 'HP-85A-BLK', barcode: '884962000085', name: 'أسود', cost: '1250000', sale: '1590000', attributes: { color: 'black' } } },
      { slug: 'phone-charger-20w', name: 'شاحن Anker USB-C بقدرة 20W', brand: 'Anker', category: 'mobile-accessories', unit: 'piece', description: 'شاحن جداري USB-C بقدرة 20 واط للأجهزة المتوافقة.', variant: { sku: 'ANK-20W-WHT', barcode: '194644100001', name: 'أبيض', cost: '890000', sale: '1190000', attributes: { power: '20W', color: 'white' } } },
    ],
    movementNotes: [
      'استلام مخزون أولي من المورد', 'صرف مخزون لطلب بيع', 'استلام مشتريات لوحة المفاتيح', 'إرسال المنتجات إلى العملاء',
      'إعادة تزويد مخزون وحدات USB', 'عملية بيع مباشرة', 'استلام كابلات الشبكة في المستودع', 'استخدام في مشروع تركيب شبكة',
      'تعديل المخزون بعد الجرد الدوري', 'استلام شحنة شواحن جديدة',
    ],
  },
] as const;

async function seedDataset(dataset: (typeof localizedDatasets)[number], userId: string) {
  const { locale } = dataset;
  console.log(`\n🌱 Seeding ${locale.toUpperCase()} dataset...`);

  const tenant = await prisma.tenant.upsert({
    where: { slug: dataset.tenant.slug },
    update: { name: dataset.tenant.name, status: 'ACTIVE', plan: 'PRO', trialEndsAt: null },
    create: { name: dataset.tenant.name, slug: dataset.tenant.slug, status: 'ACTIVE', plan: 'PRO' },
  });

  await prisma.membership.upsert({
    where: { userId_tenantId: { userId, tenantId: tenant.id } },
    update: { role: 'OWNER' },
    create: { userId, tenantId: tenant.id, role: 'OWNER' },
  });

  const warehouses = [];
  for (const [index, item] of dataset.warehouses.entries()) {
    const warehouse = await prisma.warehouse.upsert({
      where: { tenantId_code: { tenantId: tenant.id, code: item.code } },
      update: { name: item.name, address: item.address, isActive: true },
      create: { tenantId: tenant.id, code: item.code, name: item.name, address: item.address },
    });
    warehouses.push(warehouse);
  }

  const locations = [];
  for (const item of dataset.locations) {
    const warehouse = warehouses[item.warehouse];
    const location = await prisma.location.upsert({
      where: { warehouseId_code: { warehouseId: warehouse.id, code: item.code } },
      update: { name: item.name, isActive: true, tenantId: tenant.id },
      create: { tenantId: tenant.id, warehouseId: warehouse.id, code: item.code, name: item.name },
    });
    locations.push(location);
  }

  const categories = new Map<string, { id: string }>();
  for (const item of dataset.categories) {
    const parent = item.parentSlug ? categories.get(item.parentSlug) : null;
    const category = await prisma.category.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: item.slug } },
      update: { name: item.name, parentId: parent?.id ?? null },
      create: { tenantId: tenant.id, slug: item.slug, name: item.name, parentId: parent?.id ?? null },
    });
    categories.set(item.slug, category);
  }

  const units = new Map<string, { id: string }>();
  for (const item of dataset.units) {
    const unit = await prisma.unit.upsert({
      where: { tenantId_symbol: { tenantId: tenant.id, symbol: item.symbol } },
      update: { name: item.name },
      create: { tenantId: tenant.id, name: item.name, symbol: item.symbol },
    });
    units.set(item.key, unit);
  }

  const variants: Array<{ id: string; sku: string }> = [];
  for (const item of dataset.products) {
    const product = await prisma.product.upsert({
      where: { tenantId_slug: { tenantId: tenant.id, slug: item.slug } },
      update: {
        name: item.name,
        brand: item.brand,
        description: item.description,
        categoryId: categories.get(item.category)!.id,
        unitId: units.get(item.unit)!.id,
        isActive: true,
      },
      create: {
        tenantId: tenant.id,
        slug: item.slug,
        name: item.name,
        brand: item.brand,
        description: item.description,
        categoryId: categories.get(item.category)!.id,
        unitId: units.get(item.unit)!.id,
      },
    });

    const variant = await prisma.productVariant.upsert({
      where: { tenantId_sku: { tenantId: tenant.id, sku: item.variant.sku } },
      update: {
        productId: product.id,
        barcode: item.variant.barcode,
        name: item.variant.name,
        attributes: item.variant.attributes,
        costPrice: item.variant.cost,
        salePrice: item.variant.sale,
        isActive: true,
      },
      create: {
        tenantId: tenant.id,
        productId: product.id,
        sku: item.variant.sku,
        barcode: item.variant.barcode,
        name: item.variant.name,
        attributes: item.variant.attributes,
        costPrice: item.variant.cost,
        salePrice: item.variant.sale,
      },
    });
    variants.push({ id: variant.id, sku: variant.sku });
  }

  const stockRows = [
    { sku: 'LOG-M185-GRY', warehouse: 0, location: 0, quantity: 42, reserved: 3, minStock: 10, maxStock: 100 },
    { sku: 'LOG-M185-GRY', warehouse: 1, location: 4, quantity: 12, reserved: 0, minStock: 5, maxStock: 40 },
    { sku: 'LOG-K120-BLK', warehouse: 0, location: 1, quantity: 8, reserved: 1, minStock: 10, maxStock: 80 },
    { sku: 'SD-USB-32', warehouse: 0, location: 2, quantity: 65, reserved: 5, minStock: 15, maxStock: 150 },
    { sku: 'UG-HDMI-2M', warehouse: 0, location: 2, quantity: 24, reserved: 2, minStock: 8, maxStock: 60 },
    { sku: 'DL-CAT6-001', warehouse: 1, location: 5, quantity: 180, reserved: 10, minStock: 50, maxStock: 500 },
    { sku: 'PAPER-A4-500', warehouse: 0, location: 0, quantity: 6, reserved: 0, minStock: 10, maxStock: 100 },
    { sku: 'HP-85A-BLK', warehouse: 0, location: 3, quantity: 0, reserved: 0, minStock: 4, maxStock: 30 },
    { sku: 'ANK-20W-WHT', warehouse: 1, location: 4, quantity: 19, reserved: 2, minStock: 5, maxStock: 50 },
  ];

  const variantBySku = new Map(variants.map((variant) => [variant.sku, variant]));
  for (const row of stockRows) {
    const variant = variantBySku.get(row.sku)!;
    const warehouse = warehouses[row.warehouse];
    const location = locations[row.location];
    await prisma.inventory.upsert({
      where: {
        warehouseId_locationId_variantId: {
          warehouseId: warehouse.id,
          locationId: location.id,
          variantId: variant.id,
        },
      },
      update: {
        tenantId: tenant.id,
        quantity: row.quantity,
        reserved: row.reserved,
        minStock: row.minStock,
        maxStock: row.maxStock,
      },
      create: {
        tenantId: tenant.id,
        warehouseId: warehouse.id,
        locationId: location.id,
        variantId: variant.id,
        quantity: row.quantity,
        reserved: row.reserved,
        minStock: row.minStock,
        maxStock: row.maxStock,
      },
    });
  }

  const movementDefinitions = [
    { sku: 'LOG-M185-GRY', warehouse: 0, location: 0, type: 'IN', reason: 'PURCHASE', quantity: 50, days: 12 },
    { sku: 'LOG-M185-GRY', warehouse: 0, location: 0, type: 'OUT', reason: 'SALE', quantity: 8, days: 9 },
    { sku: 'LOG-K120-BLK', warehouse: 0, location: 1, type: 'IN', reason: 'PURCHASE', quantity: 20, days: 8 },
    { sku: 'LOG-K120-BLK', warehouse: 0, location: 1, type: 'OUT', reason: 'SALE', quantity: 12, days: 3 },
    { sku: 'SD-USB-32', warehouse: 0, location: 2, type: 'IN', reason: 'PURCHASE', quantity: 70, days: 7 },
    { sku: 'SD-USB-32', warehouse: 0, location: 2, type: 'OUT', reason: 'SALE', quantity: 5, days: 2 },
    { sku: 'DL-CAT6-001', warehouse: 1, location: 5, type: 'IN', reason: 'PURCHASE', quantity: 200, days: 6 },
    { sku: 'DL-CAT6-001', warehouse: 1, location: 5, type: 'OUT', reason: 'SALE', quantity: 20, days: 1 },
    { sku: 'PAPER-A4-500', warehouse: 0, location: 0, type: 'ADJUSTMENT', reason: 'RECOUNT', quantity: -2, days: 1 },
    { sku: 'ANK-20W-WHT', warehouse: 1, location: 4, type: 'IN', reason: 'PURCHASE', quantity: 21, days: 4 },
  ] as const;

  for (const [index, item] of movementDefinitions.entries()) {
    const variant = variantBySku.get(item.sku)!;
    const warehouse = warehouses[item.warehouse];
    const location = locations[item.location];
    const sequence = String(index + 1).padStart(3, '0');
    const id = locale === 'fa' ? `seed_move_${sequence}` : `seed_${locale}_move_${sequence}`;
    await prisma.stockMovement.upsert({
      where: { id },
      update: {
        tenantId: tenant.id,
        variantId: variant.id,
        warehouseId: warehouse.id,
        locationId: location.id,
        type: item.type,
        reason: item.reason,
        quantity: item.quantity,
        note: dataset.movementNotes[index],
        createdById: userId,
        createdAt: daysAgo(item.days),
      },
      create: {
        id,
        tenantId: tenant.id,
        variantId: variant.id,
        warehouseId: warehouse.id,
        locationId: location.id,
        type: item.type,
        reason: item.reason,
        quantity: item.quantity,
        referenceType: 'MANUAL',
        referenceId: `SEED-${locale.toUpperCase()}-${index + 1}`,
        note: dataset.movementNotes[index],
        createdById: userId,
        createdAt: daysAgo(item.days),
      },
    });
  }

  const auditDefinitions = [
    { action: 'CREATE', entity: 'Product', entityId: 'wireless-mouse', days: 12, after: { name: dataset.products[0].name, sku: 'LOG-M185-GRY' } },
    { action: 'STOCK_IN', entity: 'Inventory', entityId: 'LOG-M185-GRY', days: 12, after: { quantity: 50, reason: 'PURCHASE' } },
    { action: 'STOCK_OUT', entity: 'Inventory', entityId: 'LOG-K120-BLK', days: 3, after: { quantity: 12, reason: 'SALE' } },
    { action: 'UPDATE', entity: 'Inventory', entityId: 'PAPER-A4-500', days: 1, before: { quantity: 8 }, after: { quantity: 6, reason: 'RECOUNT' } },
  ] as const;

  for (const [index, item] of auditDefinitions.entries()) {
    const sequence = String(index + 1).padStart(3, '0');
    const id = locale === 'fa' ? `seed_audit_${sequence}` : `seed_${locale}_audit_${sequence}`;
    await prisma.auditLog.upsert({
      where: { id },
      update: {
        tenantId: tenant.id,
        userId,
        action: item.action,
        entity: item.entity,
        entityId: item.entityId,
        before: 'before' in item ? item.before : undefined,
        after: item.after,
        createdAt: daysAgo(item.days),
      },
      create: {
        id,
        tenantId: tenant.id,
        userId,
        action: item.action,
        entity: item.entity,
        entityId: item.entityId,
        before: 'before' in item ? item.before : undefined,
        after: item.after,
        createdAt: daysAgo(item.days),
      },
    });
  }

  console.log(`✅ ${locale.toUpperCase()} dataset ready: ${tenant.name}`);
  console.log(`   Tenant: ${tenant.slug}`);
  console.log(`   Warehouses: ${warehouses.length}`);
  console.log(`   Products: ${dataset.products.length}`);
  console.log(`   Variants: ${variants.length}`);
  console.log(`   Inventory rows: ${stockRows.length}`);
  console.log(`   Stock movements: ${movementDefinitions.length}`);
}

async function main() {
  console.log('🌱 Starting Koshino multilingual warehouse demo seeder...');

  const user = await prisma.user.upsert({
    where: { email: demoUser.email },
    update: {
      fullName: demoUser.fullName,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
    },
    create: {
      email: demoUser.email,
      fullName: demoUser.fullName,
      status: 'ACTIVE',
      emailVerifiedAt: new Date(),
      // No password is set. Configure a password separately if this account must sign in.
      passwordHash: null,
    },
  });

  for (const dataset of localizedDatasets) {
    await seedDataset(dataset, user.id);
  }

  console.log('\n🎉 All three language datasets have been seeded for the same user.');
  console.log(`Admin: ${user.email}`);
  console.log('Tenants: koshino-demo (fa), koshino-demo-en (en), koshino-demo-ar (ar)');
}

main()
  .catch((error) => {
    console.error('❌ Seeder failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });