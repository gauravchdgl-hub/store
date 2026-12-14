// Demo products with full product-page data (gallery, pack sizes, highlights, ingredients, nutrition,
// specifications, reviews and Q&A). Added ONCE on start-up, so the new product page can be seen with real
// content. They are normal products: edit or delete them in Admin → Products. Deleted demos are not re-added.
import { db, now } from './db.js';
import { refreshProduct, setProductCategory, brandId, refreshCounts } from './products.js';

const FLAG = 'demo_products_v12';

const DEMOS = [
  {
    handle: 'aashirvaad-whole-wheat-atta-demo', title: 'Aashirvaad Whole Wheat Atta', brand: 'Aashirvaad', cats: ['grains-flours', 'atta', 'groceries'],
    body: '<p>Aashirvaad Whole Wheat Atta is made from the finest quality wheat, carefully sourced and hygienically packed to retain its natural goodness. It gives you soft, tasty and fluffy rotis, perfect for everyday meals for you and your family.</p>',
    images: ['/t/demo/atta-1.webp', '/t/demo/atta-3.webp'], option: 'Pack Size', sold: 5200, rating: 4.8, ratingCount: 2431,
    variants: [['1 kg', 2.29, null, 40, 1000], ['2 kg', 4.49, null, 35, 2000], ['5 kg', 8.79, 10.99, 12, 5000], ['10 kg', 16.99, 19.99, 20, 10000]], pick: 2,
    info: {
      subtitle: '100% Whole Wheat | Superior MP Atta | Soft & Tasty Rotis',
      default_option: '5 kg',
      key_points: 'Made from 100% whole wheat\nRich in natural fibre and nutrients\nGives soft, delicious and fluffy rotis\nHygienically processed and packed\nA trusted Indian brand from ITC',
      highlights: '100% Whole Wheat||wheat\nNo Added Preservatives||flask\nRich in Fibre||leaf\nTrusted Indian Brand||checkcircle',
      ingredients: 'Whole Wheat (100%).\nAllergen information: contains gluten. Packed in a facility that also handles other cereals.',
      nutrition_facts: 'Serving size: 100 g\nEnergy: 364 kcal\nProtein: 12.1 g\nCarbohydrates: 73.6 g\nDietary Fibre: 11.2 g\nFat: 1.7 g\nSodium: 3 mg',
      how_to_use: 'Take the atta in a bowl, add water little by little and knead into a soft dough. Rest for 15 minutes, roll out and cook on a hot tawa until both sides are golden.',
      specifications: 'Brand: Aashirvaad\nType: Whole Wheat Atta\nPack Sizes: 1 kg, 2 kg, 5 kg, 10 kg\nShelf Life: 3 months\nStorage: Store in a cool, dry place in an airtight container\nCountry of Origin: India\nDiet: Vegetarian',
      reviews: 'Priya S.|5|12 Nov 2026|Rotis come out soft every time, just like at home in India. Packing was perfect.|yes\nMarco R.|5|02 Nov 2026|Fresh stock and fast delivery to Germany. Will order the 10 kg next time.|yes\nAnjali K.|4|21 Oct 2026|Good quality atta, slightly expensive but worth it for the taste.|yes',
      qa: 'Is this atta made from MP wheat?|Yes, it is made from superior quality MP (Madhya Pradesh) wheat.\nDoes it contain maida?|No, it is 100% whole wheat atta with no maida added.\nHow long does a 5 kg pack stay fresh?|About 3 months when stored airtight in a cool, dry place.',
    },
  },
  {
    handle: 'patanjali-pure-honey-demo', title: 'Patanjali Pure Honey', brand: 'Patanjali', cats: ['honey', 'honey-sweetners', 'groceries'],
    body: '<p>Patanjali Pure Honey is collected from natural sources and processed under strict quality checks to keep its natural taste, aroma and goodness. A healthy replacement for sugar in your tea, desserts and breakfast.</p>',
    images: ['/t/demo/honey-1.webp', '/t/demo/honey-2.webp'], option: 'Pack Size', sold: 4300, rating: 4.5, ratingCount: 4276,
    variants: [['250 g', 3.49, 4.29, 30, 250], ['500 g', 6.99, 8.49, 9, 500], ['1 kg', 12.99, 15.49, 25, 1000]], pick: 1,
    info: {
      subtitle: '100% Pure & Natural | No Added Sugar | Rich in Antioxidants',
      default_option: '500 g',
      key_points: 'Pure and natural honey\nNo added sugar or colour\nGreat with tea, milk and desserts\nNaturally rich in antioxidants\nQuality tested by Patanjali',
      highlights: '100% Pure Honey||leaf\nNo Added Sugar||flask\nNatural Antioxidants||leaf\nTrusted Indian Brand||checkcircle',
      ingredients: 'Honey (100%).\nNot recommended for infants below 12 months.',
      nutrition_facts: 'Serving size: 100 g\nEnergy: 319 kcal\nCarbohydrates: 79.6 g\nTotal Sugars: 79.6 g\nProtein: 0.3 g\nFat: 0 g',
      how_to_use: 'Take 1–2 teaspoons daily with warm water, tea, milk or spread on toast. Use a dry spoon.',
      specifications: 'Brand: Patanjali\nType: Honey\nPack Sizes: 250 g, 500 g, 1 kg\nShelf Life: 24 months\nStorage: Store at room temperature, away from sunlight\nCountry of Origin: India\nDiet: Vegetarian',
      reviews: 'Rahul M.|5|30 Nov 2026|Tastes pure and thick, exactly like the one we buy in India.|yes\nSofia L.|4|18 Nov 2026|Nice honey, arrived well packed in Spain.|yes',
      qa: 'Does the honey crystallise?|Natural honey can crystallise in cold weather. Keep the jar in warm water for a few minutes to make it liquid again.\nIs it suitable for vegans?|Honey is an animal product, so it is vegetarian but not vegan.',
    },
  },
  {
    handle: 'patanjali-chyawanprash-demo', title: 'Patanjali Chyawanprash', brand: 'Patanjali', cats: ['immunity-boosters', 'ayurvedic-supplements', 'health-wellness'],
    body: '<p>Patanjali Chyawanprash is a traditional Ayurvedic formulation made with amla and a blend of herbs and spices. Taken daily, it is a classic part of the Indian winter routine for the whole family.</p>',
    images: ['/t/demo/chyawan-1.webp', '/t/demo/chyawan-2.webp'], option: 'Pack Size', sold: 3100, rating: 4.7, ratingCount: 2348,
    variants: [['500 g', 6.49, 7.99, 28, 500], ['1 kg', 11.99, 14.99, 14, 1000]], pick: 1,
    info: {
      subtitle: 'Ayurvedic Formulation | With Amla & Herbs | For the Whole Family',
      default_option: '1 kg',
      key_points: 'Traditional Ayurvedic recipe\nMade with amla and natural herbs\nCan be taken by adults and children\nTasty with warm milk\nTrusted Indian brand',
      highlights: 'Ayurvedic Recipe||leaf\nNo Harmful Chemicals||flask\nWith Amla & Herbs||leaf\nTrusted Indian Brand||checkcircle',
      ingredients: 'Amla, sugar, ghee, honey, sesame oil and a blend of Ayurvedic herbs and spices (ashwagandha, pippali, giloy, cardamom, cinnamon and others).',
      nutrition_facts: 'Serving size: 10 g\nEnergy: 33 kcal\nCarbohydrates: 7.5 g\nProtein: 0.1 g\nFat: 0.3 g',
      how_to_use: 'Adults: 1–2 teaspoons twice a day with warm milk. Children: 1/2 teaspoon. Or as advised by your physician.',
      specifications: 'Brand: Patanjali\nType: Ayurvedic Chyawanprash\nPack Sizes: 500 g, 1 kg\nShelf Life: 24 months\nStorage: Keep in a cool, dry place\nCountry of Origin: India\nDiet: Vegetarian',
      reviews: 'Neha G.|5|05 Dec 2026|Same taste as at home, my kids love it with milk.|yes\nThomas W.|4|22 Nov 2026|Good product, fast shipping to the Netherlands.|yes',
      qa: 'Can children take it?|Yes, children can take half a teaspoon a day. For very young children please ask your doctor first.\nIs it sugar-free?|No, this version contains sugar.',
    },
  },
];

async function categoryId(handles) {
  for (const h of handles) { const c = await db.get('SELECT id FROM categories WHERE handle = ?', [h]); if (c) return c.id; }
  const any = await db.get('SELECT id FROM categories ORDER BY parent_id IS NOT NULL, id LIMIT 1');
  return any ? any.id : null;
}

export async function demoProducts() {
  const done = await db.get('SELECT v FROM settings WHERE k = ?', [FLAG]);
  if (done) return;
  let added = 0;
  for (const d of DEMOS) {
    if (await db.get('SELECT id FROM products WHERE handle = ?', [d.handle])) continue;
    const bid = await brandId(d.brand);
    const cid = await categoryId(d.cats);
    const t = now();
    const id = await db.insert('products', {
      handle: d.handle, title: d.title, body_html: d.body, brand_id: bid, category_id: cid, status: 'active', tax_class: 'standard',
      info: JSON.stringify(d.info), option_names: JSON.stringify([d.option]), sold: d.sold, rating: d.rating, rating_count: d.ratingCount,
      tags: 'demo', created_at: t, updated_at: t,
    });
    let k = 0;
    for (const url of d.images) await db.insert('product_images', { product_id: id, url, alt: d.title, sort: k++ });
    k = 0;
    for (const [title, price, compare, stock, grams] of d.variants) {
      await db.insert('variants', { product_id: id, title, option1: title, sku: `${d.handle.replace(/-demo$/, '')}-${title.replace(/\s+/g, '')}`.toUpperCase().slice(0, 60), price, compare_at: compare, stock, track: 1, weight_g: grams, sort: k++ });
    }
    if (cid) await setProductCategory(id, cid);
    await refreshProduct(id);
    added++;
  }
  await db.upsert('settings', { k: FLAG, v: now() }, ['k']);
  if (added) await refreshCounts();
  if (added) console.log(`Added ${added} demo products (see Admin → Products, tag "demo").`);
}
