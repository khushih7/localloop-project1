/**
 * Demo content for LocalLoop. Every record below is stored in MongoDB on first
 * boot so the app is never empty for a demo or a judging walkthrough.
 */
export const SAMPLE_BUSINESSES = [
  {
    /* This owner is the public vendor demo account: vendor@localloop.test / demo1234 */
    owner: { name: 'Ravi Kumar', email: 'vendor@localloop.test', phone: '+91 98450 11223' },
    business: {
      name: 'Green Basket Grocers',
      category: 'Grocery',
      tagline: 'Fresh produce and daily essentials from nearby farms',
      description:
        'A neighbourhood grocery run by the Kumar family since 2009. We stock farm-fresh fruit and vegetables every morning, along with everyday staples, dairy and cold-pressed oils. Ask us for a weekly basket and we will have it packed and ready for pickup.',
      address: { line1: '12, 100 Feet Road', area: 'Indiranagar', city: 'Bengaluru', pincode: '560038' },
      phone: '+91 98450 11223',
      email: 'hello@greenbasket.test',
      openingHours: 'Daily · 7:00 AM – 10:00 PM',
      tags: ['Fresh produce', 'Organic picks', 'Weekly baskets'],
      featured: true,
      bookable: false,
    },
    products: [
      {
        name: 'Alphonso Mangoes',
        price: 180,
        unit: 'per kg',
        imageUrl: '/images/products/alphonso-mangoes.jpg',
        description: 'Ratnagiri Alphonso, ripened naturally and hand-picked this morning.',
      },
      {
        name: 'Organic Tomatoes',
        price: 45,
        unit: 'per kg',
        imageUrl: '/images/products/organic-tomatoes.jpg',
        description: 'Grown without synthetic pesticides by farmers in Kolar.',
      },
      {
        name: 'Farm Fresh Milk',
        price: 62,
        unit: 'per litre',
        imageUrl: '/images/products/farm-fresh-milk.jpg',
        description: 'Chilled full-cream milk from a local dairy, delivered daily.',
      },
      {
        name: 'Whole Wheat Atta',
        price: 285,
        unit: 'per 5 kg',
        imageUrl: '/images/products/whole-wheat-atta.jpg',
        description: 'Stone-ground sharbati wheat flour for soft rotis.',
      },
      {
        name: 'Cold Pressed Coconut Oil',
        price: 320,
        unit: 'per 500 ml',
        imageUrl: '/images/products/coconut-oil.jpg',
        description: 'Single-origin, wood-pressed coconut oil for cooking and hair care.',
      },
      {
        name: 'Basmati Rice',
        price: 140,
        unit: 'per kg',
        imageUrl: '/images/products/basmati-rice.jpg',
        description: 'Aged long-grain basmati that cooks up fluffy every time.',
      },
    ],
    offers: [
      {
        title: 'Weekend Fresh Sale',
        description: '15% off all fruit and vegetables every Saturday and Sunday. Pickup or in-store.',
        discountLabel: '15% OFF',
        code: 'FRESH15',
        daysValid: 30,
      },
    ],
  },
  {
    owner: { name: 'Meera Iyer', email: 'meera@localloop.test', phone: '+91 98860 44551' },
    business: {
      name: 'Kalaa Threads',
      category: 'Clothing',
      tagline: 'Handloom sarees, block prints and made-to-measure tailoring',
      description:
        'We work directly with handloom weavers across Karnataka and Tamil Nadu. Alongside our racks of sarees, kurtas and linen shirts, our in-house tailor handles blouse stitching, alterations and custom fits with a five-day turnaround.',
      address: { line1: '48, 11th Main, 4th Block', area: 'Jayanagar', city: 'Bengaluru', pincode: '560011' },
      phone: '+91 98860 44551',
      email: 'studio@kalaathreads.test',
      openingHours: 'Mon – Sat · 10:30 AM – 8:00 PM',
      tags: ['Handloom', 'Custom tailoring', 'Block print'],
      featured: true,
      bookable: true,
    },
    products: [
      { name: 'Handloom Cotton Saree', price: 2450, unit: 'per piece', description: 'Soft Mangalagiri cotton with a contrast temple border.' },
      { name: 'Block Print Kurta', price: 1290, unit: 'per piece', description: 'Breathable cotton kurta hand-block printed in Bagru.' },
      { name: 'Linen Shirt', price: 1650, unit: 'per piece', description: 'Relaxed-fit pure linen shirt, ideal for Bengaluru summers.' },
      { name: 'Custom Blouse Stitching', price: 850, unit: 'per blouse', kind: 'service', durationMins: 60, description: 'Measurements taken in store, lined and piped to your design.' },
      { name: 'Fabric Bundle', price: 720, unit: 'per 2.5 m', description: 'Unstitched handloom cotton for your own tailor or project.' },
    ],
    offers: [
      {
        title: 'Festive Collection',
        description: 'Flat ₹300 off on sarees and kurta sets above ₹2,000 until the end of the month.',
        discountLabel: '₹300 OFF',
        code: 'KALAA300',
        daysValid: 25,
      },
    ],
  },
  {
    owner: { name: 'Arjun Rao', email: 'arjun@localloop.test', phone: '+91 97400 33221' },
    business: {
      name: 'Volt & Wire Electronics',
      category: 'Electronics',
      tagline: 'Accessories, repairs and honest advice for everyday gadgets',
      description:
        'A compact electronics store for chargers, cables, storage and desk gear. We test every accessory before it leaves the counter and offer a 30-day replacement guarantee. Bring in a faulty gadget and our technician will tell you whether it is worth repairing.',
      address: { line1: '7, 5th Cross, 6th Block', area: 'Koramangala', city: 'Bengaluru', pincode: '560095' },
      phone: '+91 97400 33221',
      email: 'shop@voltandwire.test',
      openingHours: 'Mon – Sat · 10:00 AM – 8:30 PM',
      tags: ['Accessories', '30-day replacement', 'Gadget repair'],
      featured: false,
      bookable: false,
    },
    products: [
      { name: 'USB-C Fast Charger 65W', price: 1499, unit: 'per piece', description: 'GaN charger with two USB-C ports and Indian plug pins.' },
      { name: 'Wireless Mouse', price: 699, unit: 'per piece', description: 'Silent-click 2.4 GHz mouse with 12-month battery life.' },
      { name: '10,000 mAh Power Bank', price: 1199, unit: 'per piece', description: 'Slim power bank with 22.5W fast charging and USB-C input.' },
      { name: 'HDMI 2.1 Cable (2 m)', price: 549, unit: 'per piece', description: '8K-ready braided cable for laptops, consoles and TVs.' },
      { name: 'LED Desk Lamp', price: 899, unit: 'per piece', description: 'Three brightness levels with a flexible neck and USB port.' },
    ],
    offers: [
      {
        title: 'Monsoon Protection Plan',
        description: 'One year of surge protection cover free with any charger or power bank.',
        discountLabel: 'FREE COVER',
        code: '',
        daysValid: 45,
      },
    ],
  },
  {
    owner: { name: 'Lakshmi Prasad', email: 'lakshmi@localloop.test', phone: '+91 99000 77665' },
    business: {
      name: "Amma's Kitchen",
      category: 'Food',
      tagline: 'Home-style South Indian meals cooked fresh every day',
      description:
        'A small family kitchen serving the food we grew up on: ghee podi dosas, filter coffee and a daily thali that changes with the season. Everything is cooked to order in small batches, with a pure-vegetarian menu and a couple of weekend specials.',
      address: { line1: '21, 27th Main, Sector 2', area: 'HSR Layout', city: 'Bengaluru', pincode: '560102' },
      phone: '+91 99000 77665',
      email: 'orders@ammaskitchen.test',
      openingHours: 'Tue – Sun · 8:00 AM – 3:00 PM, 6:00 PM – 9:30 PM',
      tags: ['Home-style', 'Pure veg', 'Filter coffee'],
      featured: true,
      bookable: false,
    },
    products: [
      { name: 'Ghee Podi Dosa', price: 90, unit: 'per plate', description: 'Crisp dosa dusted with house-made gunpowder and ghee.' },
      { name: 'Home-style Veg Thali', price: 180, unit: 'per thali', description: 'Two curries, dal, rasam, rice, chapati and a sweet.' },
      { name: 'Filter Coffee', price: 40, unit: 'per cup', description: 'Chicory blend brewed in a traditional metal tumbler.' },
      { name: 'Weekend Mutton Biryani', price: 280, unit: 'per plate', description: 'Slow-cooked seeraga samba biryani, available Saturday and Sunday.' },
      { name: 'Mini Tiffin Box', price: 120, unit: 'per box', description: 'Idli, vada, pongal and chutney in a takeaway box.' },
    ],
    offers: [
      {
        title: 'Lunch Combo',
        description: 'Thali plus filter coffee for ₹199 between 12 PM and 3 PM on weekdays.',
        discountLabel: 'COMBO ₹199',
        code: 'LUNCH199',
        daysValid: 20,
      },
    ],
  },
];

SAMPLE_BUSINESSES.push(
  {
    owner: { name: 'Sneha Kulkarni', email: 'sneha@localloop.test', phone: '+91 98455 66112' },
    business: {
      name: 'Glow Studio Salon',
      category: 'Salon',
      tagline: 'Unhurried hair and beauty care for the whole family',
      description:
        'A four-chair studio that keeps appointments spaced out so you are never rushed. Our stylists specialise in cuts for curly hair, ammonia-free colour and bridal looks. Walk-ins are welcome when a chair is free, but booking ahead is the easiest way to get your preferred stylist.',
      address: { line1: '305, 12th Main Road', area: 'Indiranagar', city: 'Bengaluru', pincode: '560038' },
      phone: '+91 98455 66112',
      email: 'hello@glowstudio.test',
      openingHours: 'Tue – Sun · 10:00 AM – 8:00 PM',
      tags: ['Curly hair', 'Bridal', 'Ammonia-free colour'],
      featured: true,
      bookable: true,
    },
    products: [
      { name: 'Haircut & Styling', price: 600, unit: 'per visit', kind: 'service', durationMins: 45, description: 'Consultation, wash, precision cut and a finish blow-dry.' },
      { name: 'Hair Spa', price: 1200, unit: 'per session', kind: 'service', durationMins: 60, description: 'Deep-conditioning ritual with a scalp massage and steam.' },
      { name: 'Bridal Makeup', price: 8500, unit: 'per booking', kind: 'service', durationMins: 180, description: 'HD base, draping and hair styling, with a trial on request.' },
      { name: 'Gel Manicure', price: 900, unit: 'per session', kind: 'service', durationMins: 50, description: 'Cuticle care, shaping and a long-wear gel colour of your choice.' },
      { name: 'Beard Trim & Shape', price: 250, unit: 'per visit', kind: 'service', durationMins: 20, description: 'Clipper work with a hot towel finish and beard oil.' },
    ],
    offers: [
      {
        title: 'Weekday Glow',
        description: '20% off any hair spa between Tuesday and Thursday, 11 AM to 4 PM.',
        discountLabel: '20% OFF',
        code: 'GLOW20',
        daysValid: 30,
      },
    ],
  },
  {
    owner: { name: 'Imran Sheikh', email: 'imran@localloop.test', phone: '+91 90080 44119' },
    business: {
      name: 'FixIt Fast Repairs',
      category: 'Repair',
      tagline: 'Phone, laptop and home appliance repairs with a 90-day warranty',
      description:
        'An independent repair workshop run by two technicians with a combined twenty years of experience. We diagnose in front of you, quote before starting and use genuine or grade-A parts. Every repair carries a 90-day service warranty and we offer pickup within 5 km.',
      address: { line1: '14, Hope Farm Junction', area: 'Whitefield', city: 'Bengaluru', pincode: '560066' },
      phone: '+91 90080 44119',
      email: 'service@fixitfast.test',
      openingHours: 'Mon – Sat · 9:30 AM – 8:00 PM',
      tags: ['90-day warranty', 'Free diagnosis', 'Pickup available'],
      featured: false,
      bookable: true,
    },
    products: [
      { name: 'Mobile Screen Replacement', price: 1800, unit: 'starting price', kind: 'service', durationMins: 60, description: 'Original-grade display for most Android and iPhone models.' },
      { name: 'Laptop Service & Cleaning', price: 950, unit: 'per device', kind: 'service', durationMins: 90, description: 'Thermal paste change, fan cleaning and a full diagnostic report.' },
      { name: 'Washing Machine Repair', price: 650, unit: 'per visit', kind: 'service', durationMins: 60, description: 'Drain, drum and control-board faults for front and top load machines.' },
      { name: 'AC Deep Cleaning', price: 1200, unit: 'per unit', kind: 'service', durationMins: 120, description: 'Coil wash, filter clean and gas pressure check for split ACs.' },
      { name: 'Mixer Grinder Repair', price: 350, unit: 'per repair', kind: 'service', durationMins: 45, description: 'Motor, coupler and switch repairs for all major brands.' },
    ],
    offers: [
      {
        title: 'Free Pickup & Drop',
        description: 'We collect and return your device free of charge within 5 km on repairs above ₹1,000.',
        discountLabel: 'FREE PICKUP',
        code: '',
        daysValid: 40,
      },
    ],
  },
  {
    owner: { name: 'Deepa Shenoy', email: 'deepa@localloop.test', phone: '+91 98440 22087' },
    business: {
      name: 'Paper Lane Stationery',
      category: 'Stationery',
      tagline: 'Notebooks, art supplies and custom printing for students',
      description:
        'A forty-year-old stationery shop that still knows most of its customers by name. We keep school and college supplies, art materials and office essentials, and we print custom notebooks, letterheads and exam pads while you wait.',
      address: { line1: '9, Sampige Road', area: 'Malleshwaram', city: 'Bengaluru', pincode: '560003' },
      phone: '+91 98440 22087',
      email: 'shop@paperlane.test',
      openingHours: 'Mon – Sat · 9:00 AM – 8:30 PM',
      tags: ['School supplies', 'Custom printing', 'Art materials'],
      featured: false,
      bookable: false,
    },
    products: [
      { name: 'A5 Hardbound Notebook', price: 249, unit: 'per piece', description: '192 dotted pages with a lay-flat binding and ribbon marker.' },
      { name: 'Fountain Pen', price: 450, unit: 'per piece', description: 'Fine-nib piston pen with a converter and two ink cartridges.' },
      { name: 'A4 Print Pack (500 sheets)', price: 320, unit: 'per pack', description: '75 GSM bright-white paper for everyday printing.' },
      { name: 'Desk Organiser', price: 599, unit: 'per piece', description: 'Five-compartment metal organiser for pens, clips and cards.' },
      { name: 'Sketch Pen Set (24)', price: 399, unit: 'per set', description: 'Water-based, non-toxic colours with a fine and broad tip.' },
      { name: 'Custom Notebook Printing', price: 650, unit: 'per 10 books', kind: 'service', durationMins: 60, description: 'Printed covers and ruled pages with your school or brand name.' },
    ],
    offers: [
      {
        title: 'Back to School',
        description: '10% off on all stationery orders above ₹999. Show this offer at the counter.',
        discountLabel: '10% OFF',
        code: 'SCHOOL10',
        daysValid: 35,
      },
    ],
  },
  {
    owner: { name: 'Sunil Gowda', email: 'sunil@localloop.test', phone: '+91 99860 55443' },
    business: {
      name: 'Bright Wash Laundry',
      category: 'Other Services',
      tagline: 'Wash, fold, iron and dry cleaning with same-day options',
      description:
        'A modern laundry with industrial machines and a gentle hand for delicate fabrics. Drop off in the morning and collect the same evening, or ask for our free pickup slot within 4 km. Sarees, suits and curtains are handled by our dry-cleaning partner.',
      address: { line1: '66, 80 Feet Road, 4th Block', area: 'Koramangala', city: 'Bengaluru', pincode: '560034' },
      phone: '+91 99860 55443',
      email: 'care@brightwash.test',
      openingHours: 'Daily · 8:00 AM – 9:00 PM',
      tags: ['Same-day', 'Free pickup', 'Dry cleaning'],
      featured: false,
      bookable: true,
    },
    products: [
      { name: 'Wash & Fold', price: 79, unit: 'per kg', kind: 'service', durationMins: 0, description: 'Everyday laundry washed, dried and folded in 24 hours.' },
      { name: 'Dry Cleaning – Suit', price: 350, unit: 'per piece', kind: 'service', durationMins: 0, description: 'Solvent clean, press and protective cover for two-piece suits.' },
      { name: 'Shoe Cleaning', price: 299, unit: 'per pair', kind: 'service', durationMins: 0, description: 'Deep clean and deodorise for sneakers, leather and canvas.' },
      { name: 'Ironing (5 items)', price: 120, unit: 'per 5 items', kind: 'service', durationMins: 0, description: 'Crisp steam pressing, ready the same day.' },
      { name: 'Curtain Dry Clean', price: 450, unit: 'per panel', kind: 'service', durationMins: 0, description: 'Dust removal, dry clean and fold for heavy drapes.' },
    ],
    offers: [
      {
        title: 'Monthly Saver',
        description: '25% off your first wash & fold order above 5 kg. New customers only.',
        discountLabel: '25% OFF',
        code: 'WASH25',
        daysValid: 28,
      },
    ],
  }
);

SAMPLE_BUSINESSES.push(
  {
    owner: { name: 'Manjunath B', email: 'manju@localloop.test', phone: '+91 94480 99112' },
    business: {
      name: 'Namma Cycle Works',
      category: 'Repair',
      tagline: 'Cycle servicing, spares and rentals since 1998',
      description:
        'A cycle workshop for everyone who rides to work, school or the nearest trail. We service road bikes, hybrids and kids cycles, stock common spares and rent out well-maintained hybrids for a day or a weekend. Bring your cycle in for a free 10-minute check-up any morning.',
      address: { line1: '32, 30th Cross, 4th T Block', area: 'Jayanagar', city: 'Bengaluru', pincode: '560041' },
      phone: '+91 94480 99112',
      email: 'ride@nammacycle.test',
      openingHours: 'Mon – Sat · 8:30 AM – 7:30 PM',
      tags: ['Cycle service', 'Rentals', 'Genuine spares'],
      featured: false,
      bookable: true,
    },
    products: [
      { name: 'Basic Tune-Up', price: 450, unit: 'per cycle', kind: 'service', durationMins: 60, description: 'Brake adjustment, gear indexing, chain lube and tyre pressure.' },
      { name: 'Full Service', price: 1200, unit: 'per cycle', kind: 'service', durationMins: 180, description: 'Complete strip-down, bearing service, drivetrain clean and rebuild.' },
      { name: 'Gear Adjustment', price: 250, unit: 'per cycle', kind: 'service', durationMins: 30, description: 'Front and rear derailleur tuning for smooth shifting.' },
      { name: 'Tubeless Tyre Fix', price: 180, unit: 'per tyre', kind: 'service', durationMins: 30, description: 'Puncture sealing and sealant top-up for tubeless setups.' },
      { name: 'Hybrid Cycle Rental', price: 350, unit: 'per day', kind: 'service', durationMins: 0, description: 'Serviced 21-speed hybrid with a helmet and lock included.' },
    ],
    offers: [
      {
        title: 'Free Chain Lube',
        description: 'Complimentary chain clean and lube with every full service this month.',
        discountLabel: 'FREE LUBE',
        code: '',
        daysValid: 30,
      },
    ],
  },
  {
    owner: { name: 'Aditi Bose', email: 'aditi@localloop.test', phone: '+91 90080 11992' },
    business: {
      name: 'Chai & Chapter Cafe',
      category: 'Food',
      tagline: 'Slow chai, strong coffee and shelves of borrowed books',
      description:
        'A ten-seat cafe tucked above a bookshop. We brew loose-leaf chai by the pot, pull espresso from a local roaster and bake a small batch of brownies every afternoon. The books on the shelves are free to read while you are here, and the wifi password is on the wall.',
      address: { line1: '5, 7th Main, 2nd Stage', area: 'Indiranagar', city: 'Bengaluru', pincode: '560038' },
      phone: '+91 90080 11992',
      email: 'hello@chaiandchapter.test',
      openingHours: 'Daily · 9:00 AM – 10:00 PM',
      tags: ['Loose-leaf chai', 'Local roast', 'Book cafe'],
      featured: false,
      bookable: false,
    },
    products: [
      { name: 'Masala Chai', price: 60, unit: 'per cup', description: 'Assam leaf brewed with ginger, cardamom and fresh mint.' },
      { name: 'Cold Brew', price: 180, unit: 'per glass', description: 'Eighteen-hour steep of a Chikmagalur single origin.' },
      { name: 'Chicken Sandwich', price: 220, unit: 'per serving', description: 'Grilled sourdough, herbed chicken and a mustard mayo.' },
      { name: 'Chocolate Brownie', price: 150, unit: 'per piece', description: 'Fudgy 70% dark chocolate brownie, baked fresh at 4 PM.' },
      { name: 'Cheese Maggi', price: 120, unit: 'per bowl', description: 'The classic, upgraded with butter, cheese and a fried egg on request.' },
    ],
    offers: [
      {
        title: 'Study Hours',
        description: '15% off any beverage between 3 PM and 6 PM with a valid student ID.',
        discountLabel: '15% OFF',
        code: 'STUDY15',
        daysValid: 60,
      },
    ],
  },
  {
    owner: { name: 'Farah Khan', email: 'farah@localloop.test', phone: '+91 98800 66554' },
    business: {
      name: 'Petal & Pot Florist',
      category: 'Other Services',
      tagline: 'Seasonal flowers, plants and gift hampers arranged by hand',
      description:
        'We source flowers twice a week from the KR Market wholesale growers and arrange them the same day. Order a hand-tied bouquet for a birthday, a potted plant for a new home or a custom hamper for a team. Same-day delivery is available for orders placed before 2 PM.',
      address: { line1: '18, 24th Main, Sector 1', area: 'HSR Layout', city: 'Bengaluru', pincode: '560102' },
      phone: '+91 98800 66554',
      email: 'hello@petalandpot.test',
      openingHours: 'Mon – Sat · 9:00 AM – 8:00 PM',
      tags: ['Same-day delivery', 'Seasonal blooms', 'Gift hampers'],
      featured: false,
      bookable: false,
    },
    products: [
      { name: 'Seasonal Bouquet', price: 650, unit: 'per bouquet', description: 'A hand-tied mix of the week’s best blooms, wrapped in kraft paper.' },
      { name: 'Potted Areca Palm', price: 850, unit: 'per pot', description: 'Air-purifying indoor palm in a terracotta pot with care notes.' },
      { name: 'Rose Bunch (10 stems)', price: 350, unit: 'per bunch', description: 'Farm-fresh roses with foliage, trimmed and ready to arrange.' },
      { name: 'Custom Gift Hamper', price: 1500, unit: 'per hamper', description: 'Flowers, a plant and a handwritten note, boxed for gifting.' },
      { name: 'Weekly Flower Subscription', price: 1200, unit: 'per month', kind: 'service', durationMins: 0, description: 'Four weekly bunches delivered to your home or office.' },
    ],
    offers: [
      {
        title: 'Free Same-Day Delivery',
        description: 'Free delivery on orders above ₹999 within 5 km, ordered before 2 PM.',
        discountLabel: 'FREE DELIVERY',
        code: '',
        daysValid: 25,
      },
    ],
  },
  {
    owner: { name: 'Vikram Sharma', email: 'vikram@localloop.test', phone: '+91 99450 33218' },
    business: {
      name: 'Sharma Tailors & Alterations',
      category: 'Clothing',
      tagline: 'Precise stitching and alterations with a five-day turnaround',
      description:
        'A tailoring shop that has fitted three generations of families in the neighbourhood. We stitch shirts, trousers, kurtas and blouses from your fabric or ours, and take on alterations, zip replacements and resizing. Measurements are saved on file so repeat orders are quick.',
      address: { line1: '77, 8th Cross, 2nd Main', area: 'Malleshwaram', city: 'Bengaluru', pincode: '560003' },
      phone: '+91 99450 33218',
      email: 'stitch@sharmatailors.test',
      openingHours: 'Mon – Sat · 10:00 AM – 8:00 PM',
      tags: ['Custom stitching', 'Alterations', 'Five-day delivery'],
      featured: false,
      bookable: true,
    },
    products: [
      { name: 'Shirt Stitching', price: 550, unit: 'per shirt', kind: 'service', durationMins: 120, description: 'Slim or regular fit with your choice of collar and cuffs.' },
      { name: 'Trouser Alteration', price: 250, unit: 'per pair', kind: 'service', durationMins: 60, description: 'Waist, length and taper adjustments on finished trousers.' },
      { name: 'Blouse Stitching', price: 700, unit: 'per blouse', kind: 'service', durationMins: 150, description: 'Lined blouse with piping, darts and a back opening of your choice.' },
      { name: 'Kurta Stitching', price: 800, unit: 'per kurta', kind: 'service', durationMins: 180, description: 'Straight or A-line kurta with side slits and a mandarin collar.' },
      { name: 'Zip Replacement', price: 150, unit: 'per garment', kind: 'service', durationMins: 30, description: 'New metal or nylon zip fitted on bags, dresses and trousers.' },
    ],
    offers: [
      {
        title: 'Bulk Order Discount',
        description: '15% off when you bring five or more garments for stitching or alteration.',
        discountLabel: '15% OFF',
        code: 'BULK15',
        daysValid: 50,
      },
    ],
  }
);
