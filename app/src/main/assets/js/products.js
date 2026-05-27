const CATEGORIES = [
    { id: 'all', name: 'All Departments' },
    { id: 'electronics', name: 'Electronics & Gadgets' },
    { id: 'fashion', name: 'Fashion & Apparel' },
    { id: 'home', name: 'Home & Kitchen' },
    { id: 'beauty', name: 'Beauty & Personal Care' },
    { id: 'books', name: 'Books & Literature' }
];

const PRODUCTS = [
    {
        id: 'elec-1',
        title: 'AuraSound Max Pro Wireless Headset',
        description: 'Experience pure audio bliss with active hybrid noise cancellation, 50-hour battery life, spatial audio tracking, and ultra-soft memory foam earcups. Seamlessly switch between your devices with Bluetooth 5.3 multipoint connectivity.',
        category: 'electronics',
        price: 199.99,
        originalPrice: 299.99,
        discountPercentage: 33,
        rating: 4.8,
        stock: 14,
        imageGradient: 'linear-gradient(135deg, #2c3e50, #00d2ff)',
        specs: {
            'Brand': 'AuraSound',
            'Color': 'Carbon Black',
            'Connectivity': 'Wireless, Bluetooth 5.3',
            'Battery Life': 'Up to 50 hours',
            'Noise Control': 'Active Noise Cancellation'
        },
        reviews: [
            { user: 'Sarah K.', rating: 5, comment: 'Absolutely incredible sound quality. The noise cancellation blocks out everything on my daily train commute!', date: 'May 12, 2026' },
            { user: 'Marcus L.', rating: 4, comment: 'Very comfortable for long working sessions. Battery life is as advertised. Highly recommend.', date: 'May 20, 2026' }
        ]
    },
    {
        id: 'elec-2',
        title: 'VividPixel 4K Ultra Short Throw Projector',
        description: 'Bring the cinema experience home. Project up to a 120-inch screen from just inches away from the wall. Features 2500 ANSI Lumens, Android TV built-in, and premium Harman Kardon speakers for breathtaking visuals and audio.',
        category: 'electronics',
        price: 1299.00,
        originalPrice: 1599.00,
        discountPercentage: 18,
        rating: 4.7,
        stock: 5,
        imageGradient: 'linear-gradient(135deg, #1f4037, #99f2c8)',
        specs: {
            'Brand': 'VividPixel',
            'Resolution': '4K UHD (3840 x 2160)',
            'Brightness': '2500 ANSI Lumens',
            'Sound': 'Harman Kardon Dual 15W',
            'Platform': 'Smart Android TV'
        },
        reviews: [
            { user: 'David W.', rating: 5, comment: 'The picture is incredibly sharp even with some ambient light. Easy setup and looks beautiful in my living room.', date: 'April 30, 2026' }
        ]
    },
    {
        id: 'elec-3',
        title: 'Chronos Fit 3 Active Smartwatch',
        description: 'Your ultimate health companion. Monitors blood oxygen levels, heart rate variability, sleep stages, and body temperature. Features a sleek borderless AMOLED display, built-in GPS, and is water-resistant up to 50m.',
        category: 'electronics',
        price: 149.50,
        originalPrice: 199.00,
        discountPercentage: 25,
        rating: 4.5,
        stock: 22,
        imageGradient: 'linear-gradient(135deg, #614e1a, #febd69)',
        specs: {
            'Brand': 'Chronos',
            'Display': '1.78" AMOLED',
            'Water Resistance': '5 ATM (50m)',
            'Sensors': 'GPS, Heart Rate, SpO2, Temp',
            'Battery Life': 'Up to 10 days'
        },
        reviews: [
            { user: 'Emma R.', rating: 4, comment: 'Fantastic fitness tracker. The sleep staging analysis is very detailed. Charging is super fast.', date: 'May 15, 2026' }
        ]
    },
    {
        id: 'fash-1',
        title: 'Apex Breathe Running Shoes',
        description: 'Engineered for speed and ultimate comfort. Featuring a high-rebound responsive midsole, breathable woven mesh upper, and a durable traction outsole designed to grip any surface in wet or dry conditions.',
        category: 'fashion',
        price: 89.99,
        originalPrice: 120.00,
        discountPercentage: 25,
        rating: 4.6,
        stock: 35,
        imageGradient: 'linear-gradient(135deg, #f857a6, #ff5858)',
        specs: {
            'Brand': 'Apex Sport',
            'Material': 'Woven Mesh & Synthetic',
            'Closure': 'Lace-Up',
            'Arch Support': 'Neutral',
            'Weight': '8.2 oz'
        },
        reviews: [
            { user: 'John D.', rating: 5, comment: 'Feels like running on clouds. Fits perfectly true to size. Will buy another pair in grey!', date: 'May 22, 2026' }
        ]
    },
    {
        id: 'fash-2',
        title: 'Sartorial Tailored Wool Blend Overcoat',
        description: 'Elevate your winter wardrobe with this classic, double-breasted overcoat. Tailored from a premium Italian wool blend for exceptional warmth and structured elegance. Features inner security pockets and satin lining.',
        category: 'fashion',
        price: 249.00,
        originalPrice: 350.00,
        discountPercentage: 28,
        rating: 4.9,
        stock: 8,
        imageGradient: 'linear-gradient(135deg, #3d3e3f, #111111)',
        specs: {
            'Brand': 'Sartorial',
            'Material': '60% Wool, 30% Polyester, 10% Other fibers',
            'Fit': 'Slim Tailored Fit',
            'Care': 'Dry Clean Only',
            'Design': 'Double-Breasted with Notch Lapel'
        },
        reviews: [
            { user: 'James C.', rating: 5, comment: 'Superb craftsmanship. The fit is perfect and the wool feels heavy and high quality. Standard-setting coat.', date: 'May 04, 2026' }
        ]
    },
    {
        id: 'home-1',
        title: 'Barista Touch Espresso Machine',
        description: 'Brew professional café-quality espresso at home. The intuitive touchscreen display guides you step-by-step to grind, dose, and froth milk. Features an integrated conical burr grinder and automatic microfoam texturing.',
        category: 'home',
        price: 699.99,
        originalPrice: 799.99,
        discountPercentage: 12,
        rating: 4.8,
        stock: 6,
        imageGradient: 'linear-gradient(135deg, #4da0b0, #d39d38)',
        specs: {
            'Brand': 'Caffeinate',
            'Capacity': '2.0 Liters',
            'Pressure': '15 Bar Italian Pump',
            'Grinder Settings': '30 Grind Settings',
            'Steam Wand': 'Automatic Microfoam Texturing'
        },
        reviews: [
            { user: 'Elena P.', rating: 5, comment: 'My favorite appliance! Makes coffee making so fun and repeatable. The automated frothing is magic.', date: 'May 18, 2026' }
        ]
    },
    {
        id: 'home-2',
        title: 'AeroPur Air Purifier Pro',
        description: 'Clean, fresh air for your entire home. Equipped with a true H13 HEPA filter capturing 99.97% of airborne particles down to 0.1 microns, including pollen, smoke, and pet dander. Whisper-quiet night mode included.',
        category: 'home',
        price: 120.00,
        originalPrice: 149.00,
        discountPercentage: 19,
        rating: 4.4,
        stock: 19,
        imageGradient: 'linear-gradient(135deg, #30cfd0, #330867)',
        specs: {
            'Brand': 'AeroPur',
            'Coverage': 'Up to 500 sq ft',
            'Filter Type': 'True HEPA H13 & Carbon',
            'Noise Level': '22dB - 50dB',
            'CADR': '250 CFM'
        },
        reviews: [
            { user: 'Robert G.', rating: 4, comment: 'Helped tremendously with my spring allergies. Very quiet on the auto setting.', date: 'May 09, 2026' }
        ]
    },
    {
        id: 'beauty-1',
        title: 'HydroGlow Hyaluronic Serum Deluxe',
        description: 'Lock in intense hydration and restore youthful radiance. Infused with multi-weight hyaluronic acid, vitamin B5, and organic botanical extracts to plump fine lines and deeply hydrate all skin layers without greasy residue.',
        category: 'beauty',
        price: 38.00,
        originalPrice: 48.00,
        discountPercentage: 20,
        rating: 4.7,
        stock: 50,
        imageGradient: 'linear-gradient(135deg, #e0c3fc, #8ec5fc)',
        specs: {
            'Brand': 'GlowLab',
            'Volume': '1.7 fl oz / 50ml',
            'Skin Type': 'All (Sensitive Safe)',
            'Key Ingredients': 'Hyaluronic Acid 2%, Vitamin B5',
            'Cruelty-Free': 'Yes, PETA Certified'
        },
        reviews: [
            { user: 'Lily T.', rating: 5, comment: 'My skin has never felt softer or looked plumper. I use it twice a day, morning and night.', date: 'May 25, 2026' }
        ]
    },
    {
        id: 'beauty-2',
        title: 'Revitalize Ionic Hair Dryer',
        description: 'Cut your drying time in half. Intelligent heat control checks air temperature 40 times a second to prevent extreme heat damage. Emits millions of negative ions to eliminate static and boost shine.',
        category: 'beauty',
        price: 180.00,
        originalPrice: 220.00,
        discountPercentage: 18,
        rating: 4.6,
        stock: 12,
        imageGradient: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
        specs: {
            'Brand': 'Glossy',
            'Power': '1600 Watts',
            'Speed Settings': '3 Speed Levels',
            'Heat Settings': '4 Temperature Levels',
            'Attachments': 'Diffuser, Concentrator, Flyaway attachment'
        },
        reviews: [
            { user: 'Jessica B.', rating: 5, comment: 'Worth every single penny. It dries my long, thick hair in under 8 minutes without frizz!', date: 'May 11, 2026' }
        ]
    },
    {
        id: 'books-1',
        title: 'The Algorithm of Tomorrow',
        description: 'A gripping, critically-acclaimed sci-fi thriller about an AI development company that accidentally initiates the singularity, leading to a global race for survival and ethical consciousness. Written by renowned physicist Dr. Raymond Vance.',
        category: 'books',
        price: 14.99,
        originalPrice: 24.99,
        discountPercentage: 40,
        rating: 4.9,
        stock: 42,
        imageGradient: 'linear-gradient(135deg, #e65c00, #f9d423)',
        specs: {
            'Author': 'Dr. Raymond Vance',
            'Publisher': 'Horizon Science Press',
            'Format': 'Hardcover',
            'Pages': '412 pages',
            'Language': 'English'
        },
        reviews: [
            { user: 'Arthur P.', rating: 5, comment: 'Mind-bending ideas paired with excellent character development. I read it in two sittings!', date: 'April 28, 2026' }
        ]
    },
    {
        id: 'books-2',
        title: 'Culinary Journeys: Global Heritage Cooking',
        description: 'Explore the worlds richest culinary traditions with over 150 authentic recipes from 35 countries. Features stunning step-by-step photography, heritage stories, and ingredient guides to transform you into a global master chef.',
        category: 'books',
        price: 29.99,
        originalPrice: 45.00,
        discountPercentage: 33,
        rating: 4.8,
        stock: 15,
        imageGradient: 'linear-gradient(135deg, #11998e, #38ef7d)',
        specs: {
            'Author': 'Chef Monica Russo',
            'Publisher': 'Gourmet World Press',
            'Format': 'Hardcover / Coffee Table Book',
            'Pages': '320 pages',
            'ISBN': '978-3-16-148410-0'
        },
        reviews: [
            { user: 'Gabriella H.', rating: 5, comment: 'Every recipe I tried turned out absolutely phenomenal. The stories behind them are inspiring.', date: 'May 14, 2026' }
        ]
    }
];
