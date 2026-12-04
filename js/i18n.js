/**
 * TasteBuzz — Bilingual Internationalization Module (English / বাংলা)
 * ===================================================================
 * Default language: English ('en').
 * Clicking the navbar toggle switches the entire storefront instantly to
 * Bangla ('bn') and back to English ('en'), including dynamic menu cards,
 * spotlight blocks, cart drawer, checkout, custom cake form, and modals.
 */

(function () {
    'use strict';

    const LANG_STORAGE_KEY = 'tastebuzz_lang_v1';
    const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

    const CATEGORY_LABELS = {
        en: {
            All: 'All',
            'Homestyle Meals': 'Homestyle Meals',
            'Fast Food & Snacks': 'Fast Food & Snacks',
            'Custom Cakes': 'Custom Cakes',
            'Desserts & Pithas': 'Desserts & Pithas'
        },
        bn: {
            All: 'সব খাবার',
            'Homestyle Meals': 'ঘরোয়া খাবার',
            'Fast Food & Snacks': 'ফাস্ট ফুড ও নাস্তা',
            'Custom Cakes': 'কাস্টম কেক',
            'Desserts & Pithas': 'ডেজার্ট ও পিঠা'
        }
    };

    /**
     * Authentic Bangla names & descriptions for all TasteBuzz dishes
     * (works seamlessly with both the preview catalog and live Supabase rows).
     */
    const DISH_TRANSLATIONS_BN = {
        'Morog Polao with Chicken Roast': {
            name: 'মোরগ পোলাও ও চিকেন রোস্ট',
            description: 'সুগন্ধি চিনিগুঁড়া পোলাওয়ের সাথে ধীরে রান্না করা সোনালি চিকেন রোস্ট, মচমচে বেরেস্তা, বেগুন ভাজা, শসা ও লেবু।'
        },
        'Signature Nut & Malai Cake': {
            name: 'সিগনেচার নাট অ্যান্ড মালাই কেক',
            description: 'শিবগঞ্জের সবচেয়ে জনপ্রিয় ঘরোয়া কেক — জাফরান-এলাচ মালাই ক্রিমে ভেজানো নরম স্পঞ্জ ও ভাজা বাদামের দারুণ স্বাদ।'
        },
        'Royal Morog Polao & Kabab Family Platter': {
            name: 'রয়্যাল মোরগ পোলাও ও কাবাব ফ্যামিলি প্ল্যাটার',
            description: 'পরিবার ও উৎসবের জন্য সুগন্ধি পোলাও, শাহী চিকেন রোস্ট, শামি কাবাব, ডিম, ভাজা আলু ও মচমচে বেরেস্তার বড় প্ল্যাটার।'
        },
        'Morog Polao & Egg Roast Trio Platter': {
            name: 'মোরগ পোলাও ও ডিম রোস্ট ৩ জনের প্ল্যাটার',
            description: 'তিন বাটি সিগনেচার মোরগ পোলাওয়ের সাথে তিন বাটি মশলাদার ডিম রোস্ট, বেগুন ভাজা ও টাটকা সালাদ।'
        },
        'Grand Festive Biryani & Roast Platter': {
            name: 'গ্র্যান্ড ফেস্টিভ বিরিয়ানি ও রোস্ট প্ল্যাটার',
            description: 'জাফরান সুবাসিত ভাত, নরম চিকেন রোস্ট, ভুনা মাংস, শামি কাবাব, ডিম ও আলু দিয়ে সাজানো উৎসবের বিশাল প্ল্যাটার।'
        },
        'Khichuri / Tehari Platter': {
            name: 'ভুনা খিচুড়ি / তেহারি প্ল্যাটার',
            description: 'গরম সোনালি ভুনা খিচুড়ির সাথে ঘন কালা ভুনা মাংস, আস্ত রসুন, আলু ভর্তা, বেগুন ভাজা ও টাটকা সালাদ।'
        },
        'Chicken Bhuna Khichuri Platter': {
            name: 'চিকেন ভুনা খিচুড়ি প্ল্যাটার',
            description: 'সুগন্ধি হলুদ চিকেন খিচুড়ির সাথে ঘরোয়া মচমচে কাটলেট, মশলাদার আলু, শসা-টমেটো সালাদ ও কাঁচা মরিচ।'
        },
        'Traditional Goose Meat Bhuna (Hansher Mangsho)': {
            name: 'ঐতিহ্যবাহী হাঁসের মাংস ভুনা',
            description: 'আস্ত রসুন ও হাতে বাটা গরম মশলা দিয়ে ধীরে কষানো ঘন, নরম ও দারুণ সুস্বাদু হাঁসের মাংস ভুনা।'
        },
        'Kala Bhuna (Beef/Mutton)': {
            name: 'কালা ভুনা (গরু / খাসি)',
            description: 'সরিষার তেল ও খাঁটি ঘরোয়া মশলায় দীর্ঘ সময় ধরে কষানো ঐতিহ্যবাহী ঘন কালা ভুনা।'
        },
        'Sesame Chilli Chicken': {
            name: 'সিসেমি চিলি চিকেন',
            description: 'নরম বোনলেস চিকেন ঝাল-মিষ্টি ঘন সস, ভাজা পেঁয়াজ, রঙিন মরিচ ও ভাজা তিল ছড়িয়ে তৈরি।'
        },
        'Fried Rice with Chicken Skewers': {
            name: 'ফ্রাইড রাইস ও চিকেন স্কিউয়ার্স',
            description: 'ঝরঝরে এগ-ভেজিটেবল ফ্রাইড রাইসের সাথে ধোঁয়াটে মশলাদার ঘরোয়া চিকেন স্কিউয়ার্স ও স্পেশাল সস।'
        },
        'Haleem with Beresta': {
            name: 'বেরেস্তা দিয়ে শাহী হালিম',
            description: 'ডাল, গম ও মশলাদার মাংসে ধীরে রান্না করা ঘন হালিম — উপরে মচমচে বেরেস্তা, আদা কুচি, ধনেপাতা ও লেবু।'
        },
        'Shami Kabab (4 pcs)': {
            name: 'শামি কাবাব (৪ পিস)',
            description: 'বাইরে মচমচে ও ভেতরে নরম — মশলাদার কিমা ও ছোলার ডালে তৈরি ঘরোয়া শামি কাবাব।'
        },
        'Chicken Tandoori with Paratha/Naan': {
            name: 'চিকেন তন্দুরি ও পরোটা / নান',
            description: 'দই ও ঘরোয়া মশলায় ম্যারিনেট করা ধোঁয়াটে চিকেন তন্দুরির সাথে ২টি গরম পরোটা বা নরম গার্লিক নান।'
        },
        'Homemade Cheese & Chicken Sausage Pizza': {
            name: 'হোমমেড চিজ ও চিকেন সসেজ পিজ্জা',
            description: 'হাতে তৈরি নরম ক্রাস্টের উপর গলানো মোজারেলা, চিকেন সসেজ, চিকেন কিউব, ক্যাপসিকাম ও ব্ল্যাক অলিভ।'
        },
        'Pepperoni & Chicken Feast Pizza': {
            name: 'পেপেরনি ও চিকেন ফিস্ট পিজ্জা',
            description: 'সোনালি ক্রাস্টে ভরপুর চিজ, পেপেরনি স্লাইস, মশলাদার চিকেন, অলিভ ও সুগন্ধি ইতালিয়ান হার্বস।'
        },
        'Smoky Sausage & Bell Pepper Pizza': {
            name: 'স্মোকি সসেজ ও বেল পেপার পিজ্জা',
            description: 'বাইরে হালকা মচমচে ঘরোয়া পিজ্জা — স্মোকি সসেজ, রঙিন ক্যাপসিকাম, মিন্সড চিকেন ও অরিগ্যানোয় ভরপুর।'
        },
        'Classic Homemade Cheese Pizza': {
            name: 'ক্লাসিক হোমমেড চিজ পিজ্জা',
            description: 'ক্রেতাদের সবচেয়ে প্রিয় গরম গরম চিকেন-চিজ পিজ্জা — বাইরে মচমচে, ভেতরে নরম ও স্বাদে অতুলনীয়।'
        },
        'Steamed Momos with Spicy Chutney (6 pcs)': {
            name: 'স্টিমড মোমো ও ঝাল চাটনি (৬ পিস)',
            description: 'পাতলা আবরণে রসালো মশলাদার চিকেন পুরে ভরা ঘরোয়া মোমো, সাথে ঝাল রোস্টেড চিলি-সিসেমি চাটনি।'
        },
        'Steamed Momos Sharing Platter (14 pcs)': {
            name: 'স্টিমড মোমো শেয়ারিং প্ল্যাটার (১৪ পিস)',
            description: 'আড্ডা বা পরিবারের জন্য ১৪ পিস টাটকা ভাপানো রসালো মোমো ও আমাদের সিগনেচার ঝাল চাটনির প্ল্যাটার।'
        },
        'Burgers & Cheeseburgers with Fries': {
            name: 'বার্গার ও চিজবার্গার সাথে ফ্রাইজ',
            description: 'নরম বানের ভেতর রসালো ঘরোয়া চিকেন প্যাটি, গলানো চিজ, টাটকা লেটুস ও হাউস সস, সাথে মচমচে ফ্রাইজ।'
        },
        'Meatbox / Loaded Fries': {
            name: 'মিটবক্স / লোডেড ফ্রাইজ',
            description: 'মচমচে ফ্রেঞ্চ ফ্রাইয়ের উপর স্মোকি চিকেন, সসেজ, ক্রিমি গার্লিক মেয়ো ও ঝাল চিলি সসের দারুণ মিশ্রণ।'
        },
        'Red-Sauce Pasta': {
            name: 'রেড-সস চিকেন পাস্তা',
            description: 'ঘরোয়া রোস্টেড টমেটো, রসুন ও হার্বস সসে রান্না করা চিকেন পাস্তা, উপরে গলানো চিজের স্তর।'
        },
        'Crispy Fried Chicken (2 pcs)': {
            name: 'ক্রিস্পি ফ্রাইড চিকেন (২ পিস)',
            description: 'মশলাদার বাটারমিল্কে ম্যারিনেট করা ডাবল-ক্রাঞ্চ ঘরোয়া ফ্রাইড চিকেন ও স্পাইসি ডিপিং সস।'
        },
        'Chicken Shawarma': {
            name: 'চিকেন শাওয়ার্মা',
            description: 'হাতে তৈরি নরম রুটির ভেতর স্মোকি গ্রিলড চিকেন, টাটকা সবজি ও ক্রিমি গার্লিক সসের মোড়ক।'
        },
        'Chotpoti & Fuchka': {
            name: 'চটপটি ও ফুচকা',
            description: 'সম্পূর্ণ ঘরোয়া পরিচ্ছন্ন পরিবেশে তৈরি ঝাল চটপটি ও মচমচে ফুচকা, সাথে টক-ঝাল তেঁতুল পানি ও ডিম।'
        },
        'Rich Mocha Chocolate Chip Drip Cake': {
            name: 'রিচ মোকা চকলেট চিপ ড্রিপ কেক',
            description: 'মোকা বাটারক্রিম, ঘন ডার্ক চকলেট ড্রিপ, হাতে তৈরি চকলেট হার্ট ও প্রচুর চকো চিপসে সাজানো কেক।'
        },
        'Custom Birthday & Celebration Cake': {
            name: 'কাস্টম জন্মদিন ও উৎসবের কেক',
            description: 'আপনার পছন্দের ফ্লেভার, রঙ ও নাম লিখে হাতে পাইপিং করা টাটকা বাটারক্রিম সেলিব্রেশন কেক।'
        },
        'Floral Ombré Rose Birthday Cake': {
            name: 'ফ্লোরাল অম্ব্রে রোজ জন্মদিনের কেক',
            description: 'গোলাপি-সাদা অম্ব্রে ফিনিশ, গোলাপ ফুল, প্রজাপতি ও সুগার পার্ল দিয়ে সাজানো দৃষ্টিনন্দন কেক।'
        },
        "Two-Tier Kids' Theme Birthday Cake": {
            name: 'টু-টিয়ার কিডস থিম জন্মদিনের কেক',
            description: 'সোনামণিদের প্রিয় থিম, পেস্টেল রঙ ও নাম দিয়ে তৈরি দুই স্তরের বিশেষ জন্মদিনের কেক।'
        },
        'Anniversary Red Heart Swirl Cake': {
            name: 'অ্যানিভার্সারি রেড হার্ট কেক',
            description: 'সাদা সুইর্ল ক্রিমের উপর লাল চকলেট হার্ট, গোল্ডেন পার্ল ও পছন্দের বার্তায় সাজানো বিবাহবার্ষিকীর কেক।'
        },
        'Sculpted Pastel Butterfly Cake': {
            name: 'প্রজাপতি আকৃতির পেস্টেল কেক',
            description: 'হাতে খোদাই করা প্রজাপতি শেপের উপর গোলাপি রোজেট ক্রিম ও মিষ্টি হার্ট পাইপিং করা স্পেশাল কেক।'
        },
        'Edible Photo Haldi & Wedding Cake': {
            name: 'এডিবল ফটো হলুদ ও বিয়ের কেক',
            description: 'গায়ে হলুদ বা বিয়ের আয়োজনের জন্য খাওয়া যায় এমন ছবিসহ উজ্জ্বল রঙিন ফ্লোরাল কাস্টম কেক।'
        },
        'Corporate & Milestone Custom Cake': {
            name: 'কর্পোরেট ও প্রতিষ্ঠানিক মাইলস্টোন কেক',
            description: 'প্রতিষ্ঠানের লোগো বা বাংলা/ইংরেজি বার্তার এডিবল প্রিন্টসহ বড় আয়তাকার বিশেষ উৎসবের কেক।'
        },
        'Caramel Pudding': {
            name: 'ক্যারামেল এগ পুডিং',
            description: 'ঘন সোনালি ক্যারামেল সিরাপে মোড়ানো মসৃণ, হালকা মিষ্টি ও মুখে গলে যাওয়া ঘরোয়া ডিমের পুডিং।'
        },
        'Nakshi & Patishapta Pitha (6 pcs)': {
            name: 'নকশি ও পাটিসাপটা পিঠা (৬ পিস)',
            description: 'ঐতিহ্যবাহী নকশা করা নরম পাটিসাপটার ভেতর ঘরোয়া ক্ষীরের পুর, সাথে খাঁটি খেজুরের গুড়ের সিরা।'
        },
        'Falooda & Firni': {
            name: 'শাহী ফালুদা ও ফিরনি',
            description: 'ঠান্ডা গোলাপি ফালুদা, সেমাই, তোকমা, জেলি এবং পেস্তাবাদাম ছড়ানো সুগন্ধি এলাচ ফিরনি।'
        },
        'Jorda': {
            name: 'শাহী জর্দা',
            description: 'জাফরান সুবাসিত মিষ্টি জর্দা পোলাও — ছোট মিষ্টি, কিশমিশ, বাদাম ও মোরব্বায় ভরপুর।'
        },
        'Sondesh': {
            name: 'খাঁটি দুধের সন্দেশ',
            description: 'খাঁটি দুধের ছানা ও হালকা এলাচ সুবাসে অল্প ব্যাচে হাতে তৈরি নরম ঐতিহ্যবাহী বাঙালি সন্দেশ।'
        }
    };

    const TRANSLATIONS = {
        en: {
            'meta.title': 'TasteBuzz — Where Every Meal Feels Like Home | Online Home Kitchen in Shibganj',
            // Utility bar
            'util.tagline': 'Where Every Meal Feels Like Home',
            'util.online': '100% Online Home Kitchen',
            'util.area': 'Serving Shibganj, Bangladesh',
            'util.facebook': 'Facebook',
            'util.whatsapp': 'WhatsApp',
            'util.wa_default_msg': 'Hi TasteBuzz! I would like to place an online food order in Shibganj.',
            // Navbar
            'nav.subtitle': 'Online Home Kitchen',
            'nav.home': 'Home',
            'nav.menu': 'Menu',
            'nav.cakes': 'Custom Cakes',
            'nav.story': 'Our Story',
            'nav.reviews': 'Reviews',
            'nav.cart_btn': 'Your Order',
            // Hero
            'hero.eyebrow': '100% Online Home Kitchen • Shibganj',
            'hero.title_html': 'Where Every Meal <span class="italic font-semibold text-amberhover">Feels Like Home</span>',
            'hero.subtagline': '“Homemade food cooked with love”',
            'hero.intro_html': 'Freshly prepared Bangladeshi homestyle platters, comforting evening snacks, traditional pithas, and bespoke celebration cakes — cooked to order in <strong class="font-semibold text-charcoal">Afroza Rahman Chowdhury’s</strong> home kitchen and delivered straight to your doorstep across Shibganj.',
            'hero.cta_menu': 'Explore Menu',
            'hero.cta_cake': 'Custom Cake Order',
            'hero.stat1_val': '100%',
            'hero.stat1_lbl': 'Online Home Delivery',
            'hero.stat2_val': 'Fresh',
            'hero.stat2_lbl': 'Cooked to Order Daily',
            'hero.stat3_val': 'Shibganj',
            'hero.stat3_lbl': 'Doorstep Home Service',
            'hero.inset_tag': 'Kitchen Favorite',
            'hero.inset_title': 'Homestyle Platters & Handcrafted Cakes',
            'hero.inset_sub': 'Zero preservatives • Delivered hot',
            // Categories
            'cat.eyebrow': 'Browse the Kitchen',
            'cat.title': 'Explore by Category',
            'cat.subtitle': 'Tap any kitchen collection below to filter our fresh online menu instantly.',
            'cat.c1_badge': 'Signature Meals',
            'cat.c1_title': 'Homestyle Meals',
            'cat.c1_desc': 'Morog Polao, Khichuri, Bhuna & Platters',
            'cat.c2_badge': 'Evening Cravings',
            'cat.c2_title': 'Fast Food & Snacks',
            'cat.c2_desc': 'Homemade Pizza, Momos, Burgers & Pasta',
            'cat.c3_badge': 'Home Bakery',
            'cat.c3_title': 'Custom Cakes',
            'cat.c3_desc': 'Malai, Birthday, Anniversary & Haldi Cakes',
            'cat.c4_badge': 'Sweet Traditions',
            'cat.c4_title': 'Desserts & Pithas',
            'cat.c4_desc': 'Caramel Pudding, Patishapta, Falooda & More',
            // Spotlight
            'spot.eyebrow': "Chef's Editorial Picks",
            'spot.title': 'House Favorite Spotlight',
            'spot.subtitle': "The dishes Shibganj families order again and again — handcrafted in small batches right from Afroza's home kitchen.",
            'spot.badge': '★ House Favorite',
            'spot.label_0': 'Most Ordered Platter',
            'spot.label_1': 'Signature Home Bakery',
            'spot.label_2': "Chef's Choice",
            'spot.price_label': 'Homemade Price',
            // Menu Section
            'menu.eyebrow': 'Freshly Prepared Online Menu',
            'menu.title': 'Order From Our Home Kitchen',
            'menu.subtitle': 'Every dish is cooked fresh after you order. Add your favorites to your order bag and enjoy home delivery anywhere in Shibganj.',
            'menu.search_placeholder': 'Search Morog Polao, Pizza, Cake...',
            'menu.currency_note': 'All prices in Bangladeshi Taka (BDT ৳)',
            'menu.loading': 'Loading fresh dishes...',
            'menu.empty_title': 'No matching dishes found',
            'menu.empty_desc': 'Try searching another dish name or clear your filters to browse all TasteBuzz home-cooked favorites.',
            'menu.reset_btn': 'Show All Dishes',
            'menu.add_to_cart': 'Add to Cart',
            'menu.favorite_badge': '★ Favorite',
            'menu.fallback_note': 'Freshly made to order at home',
            'menu.live_badge': 'Live Kitchen Menu',
            'menu.preview_badge': 'Catalog Preview • Connect Supabase in <code>js/config.js</code>',
            'menu.count_zero': '0 dishes found',
            'menu.count_limited': 'Showing {visible} of {total} homemade dishes',
            'menu.count_all': 'Showing {total} dishes across all categories',
            'menu.count_cat': 'Showing {total} dishes in {category}',
            'menu.view_all': 'View All {total} Menu Dishes',
            'menu.show_fewer': 'Show Fewer Dishes',
            // Custom Cakes Section
            'cake.eyebrow': 'Bespoke Home Bakery',
            'cake.title': 'Custom Celebration Cakes, Baked Fresh for Your Moment',
            'cake.desc_html': 'From Shibganj’s favorite <strong class="text-charcoal font-semibold">Nut &amp; Malai Cake</strong> and rich chocolate drip cakes to two-tier kids’ themes, floral birthdays, Gaye Holud edible-photo cakes, and community milestones — every cake is baked fresh to order at home.',
            'cake.tip': 'Tap any real TasteBuzz cake below to use it as inspiration in your inquiry form.',
            'cake.t1': 'Rosette Malai',
            'cake.t2': 'Mocha Drip',
            'cake.t3': 'Purple Rosette',
            'cake.t4': '2-Tier Kids',
            'cake.t5': 'Floral Ombré',
            'cake.t6': 'Anniversary',
            'cake.t7': 'Butterfly Shape',
            'cake.t8': 'Haldi Photo',
            'cake.t9': 'Milestone Print',
            'cake.form_title': 'Custom Cake Pre-Order Inquiry',
            'cake.form_sub': 'Pre-order at least 24–48 hours ahead for custom designs & flavors. Afroza will confirm price and design details directly.',
            'cake.lbl_name': 'Your Name *',
            'cake.ph_name': 'e.g., Sadia Nipa',
            'cake.lbl_phone': 'Phone Number *',
            'cake.ph_phone': '01XXXXXXXXX',
            'cake.lbl_date': 'Event / Delivery Date *',
            'cake.lbl_weight': 'Weight in Pounds *',
            'cake.w_05': '0.5 lb (Mini Celebration)',
            'cake.w_10': '1 lb (Standard)',
            'cake.w_15': '1.5 lb (Medium)',
            'cake.w_20': '2 lb (Family Party)',
            'cake.w_25': '2.5 lb',
            'cake.w_30': '3 lb+ (Multi-Tier / Grand Event)',
            'cake.lbl_theme': 'Cake Flavor & Theme *',
            'cake.ph_theme': 'e.g., Signature Nut & Malai Cake, Chocolate Drip, Floral Birthday',
            'cake.lbl_address': 'Delivery Address in Shibganj *',
            'cake.ph_address': 'House, Road / Para, Area in Shibganj',
            'cake.lbl_msg': 'Inscription & Custom Message',
            'cake.ph_msg': 'Name to write on the cake, preferred colors, delivery time, or dietary notes...',
            'cake.submit_btn': 'Submit Custom Cake Inquiry',
            'cake.submitting': 'Submitting Inquiry...',
            // Story Section
            'story.eyebrow': 'Meet the Home Kitchen',
            'story.title': 'Cooked with Love by Afroza Rahman Chowdhury',
            'story.chef_name': 'Afroza Rahman Chowdhury',
            'story.chef_role': 'Founder, Home Chef & Baker',
            'story.p1': 'TasteBuzz began with a simple belief: the most memorable meals don’t come from hurried commercial kitchens — they come from a warm home stove, fresh hand-picked spices, and genuine care for the people you are feeding.',
            'story.p2_html': 'Operating strictly as a <strong class="text-charcoal font-semibold">100% online home kitchen in Shibganj</strong>, Afroza prepares every Morog Polao platter, batch of thin-wrapped momos, oven-hot homemade pizza, traditional pitha, and custom celebration cake strictly to order. Because there is no crowded storefront or sitting inventory, every box leaves the kitchen at peak freshness and arrives straight at your home.',
            'story.b1_title': 'Home-Grade Hygiene',
            'story.b1_desc': 'Prepared in a spotless family kitchen with strict cleanliness at every step.',
            'story.b2_title': 'Made-to-Order Only',
            'story.b2_desc': 'Zero stale display food — cooked fresh when your online order comes in.',
            'story.b3_title': 'Pure Ingredients',
            'story.b3_desc': 'Quality oil, real dairy cream, whole spices, and zero artificial tasting shortcuts.',
            // Reviews Section
            'rev.eyebrow': 'Customer Love',
            'rev.title': 'What Shibganj Families Say',
            'rev.subtitle': 'Real stories from neighbors and families who celebrate birthdays, family dinners, and evening cravings with TasteBuzz.',
            'rev.loc': 'Shibganj',
            'rev.verified_badge': 'Verified Order',
            'rev.r1_quote': '“I’ve tried their Momos, Falooda, Cake, and Pasta — every single item exceeded expectations! The momos have a wonderfully thin wrap with juicy filling, and everything tastes so healthy, fresh, and genuinely homemade.”',
            'rev.r1_name': 'Sadia Nipa',
            'rev.r1_item': 'Momos, Falooda, Cake & Pasta',
            'rev.r2_quote': '“The Signature Nut & Malai Cake is unforgettable — so moist, richly creamy, and balanced with crunchy nuts. Easily the most recommended homemade cake in Shibganj!”',
            'rev.r2_name': 'Anika Tabassum',
            'rev.r2_item': 'Nut & Malai Cake',
            'rev.r3_quote': '“Absolutely delicious! The pizza was fresh, hot, and full of flavor. The crust was perfectly crispy on the outside and soft inside.”',
            'rev.r3_name': 'Verified Pizza Review',
            'rev.r3_item': 'Homemade Cheese Pizza',
            'rev.r4_quote': '“Tastes better than a café. You can tell right away it’s freshly prepared with real ingredients and care rather than rushed restaurant shortcuts.”',
            'rev.r4_name': 'Mehedi Hassan',
            'rev.r4_item': 'Regular TasteBuzz Customer',
            'rev.r5_quote': '“Truly family-approved homemade taste right here in Shibganj. Whenever we have guests or want a special meal at home without worrying about hygiene or quality, TasteBuzz is our go-to online kitchen.”',
            'rev.r5_name': 'Imtiaz Ahmmed',
            'rev.r5_item': 'Family-Approved Homemade Taste',
            // How It Works
            'how.eyebrow': 'Simple & 100% Online',
            'how.title': 'How Online Ordering Works',
            'how.s1_num': '01',
            'how.s1_title': 'Pick Your Dishes',
            'how.s1_desc': 'Explore our homestyle meals, oven-fresh pizzas, momos, pithas, and custom cakes, and add your favorites to your bag.',
            'how.s2_num': '02',
            'how.s2_title': 'Place Your Order Online',
            'how.s2_desc': 'Share your Shibganj delivery location, preferred time, and payment choice (Cash on Delivery, bKash, or Nagad) — no login needed.',
            'how.s3_num': '03',
            'how.s3_title': 'Freshly Cooked at Home & Delivered to Your Door',
            'how.s3_desc': 'Afroza prepares your meal fresh in her home kitchen and delivers it warm straight to your doorstep in Shibganj.',
            // Footer
            'foot.tagline': 'Where Every Meal Feels Like Home',
            'foot.desc_html': 'Homemade food cooked with love by <span class="text-zinc-200 font-medium">Afroza Rahman Chowdhury</span>. Prepared fresh to order and delivered right to your door.',
            'foot.badge': '100% Online Home Kitchen • Serving Shibganj, Bangladesh',
            'foot.menu_heading': 'Kitchen Menu',
            'foot.cake_link': 'Custom Cake Pre-Order',
            'foot.connect_heading': 'Order & Connect Online',
            'foot.online_note': 'Online orders & home delivery only across Shibganj, Bangladesh.',
            'foot.fb_link': 'TasteBuzz on Facebook',
            'foot.wa_link': 'Message on WhatsApp',
            'foot.wa_msg': "Hello TasteBuzz! I'd like to ask about ordering homemade food in Shibganj.",
            'foot.rights': 'TasteBuzz • Online Home Kitchen, Shibganj, Bangladesh. All rights reserved.',
            'foot.admin': 'Admin Login',
            // Mobile Cart & Cart Drawer
            'cart.mobile_view': 'View Your Order',
            'cart.drawer_title': 'Your TasteBuzz Order',
            'cart.drawer_sub': 'Freshly cooked at home • Delivery in Shibganj',
            'cart.empty_title': 'Your order bag is empty',
            'cart.empty_desc': 'Add homemade Morog Polao, pizzas, momos, cakes, or pithas from our menu to get started.',
            'cart.browse_btn': 'Browse Menu',
            'cart.selected_dishes': 'Selected Dishes',
            'cart.clear_btn': 'Clear Bag',
            'cart.each': 'each',
            'cart.subtotal': 'Subtotal',
            'cart.delivery_label': 'Home Delivery (Shibganj)',
            'cart.delivery_note': 'Confirmed on call/message',
            'cart.total': 'Order Total',
            'cart.form_title': 'Delivery Details',
            'cart.form_sub': 'No account required — enter your Shibganj delivery details below.',
            'cart.lbl_name': 'Full Name *',
            'cart.ph_name': 'Your full name',
            'cart.lbl_phone': 'Phone Number *',
            'cart.ph_phone': '01XXXXXXXXX',
            'cart.lbl_address': 'Delivery Address / Area in Shibganj *',
            'cart.ph_address': 'House, Para / Moholla, Landmark in Shibganj',
            'cart.lbl_notes': 'Delivery Notes / Preferred Time',
            'cart.ph_notes': 'e.g., Deliver around 7:30 PM, less spicy',
            'cart.lbl_payment': 'Payment Method *',
            'cart.pay_cod': 'Cash on Delivery',
            'cart.pay_bkash': 'bKash',
            'cart.pay_nagad': 'Nagad',
            'cart.submit_btn': 'Confirm & Place Order',
            'cart.submitting': 'Placing Order...',
            // Order Confirmation Modal
            'modal.order_id': 'Order ID',
            'modal.total_amount': 'Total Amount',
            'modal.preview_note_html': 'Preview Mode: Connect Supabase in <code>js/config.js</code> to save orders directly to your database.',
            'modal.wa_btn': 'Send Order Summary on WhatsApp',
            'modal.back_btn': 'Back to TasteBuzz',
            'modal.reg_badge': 'Order Confirmed',
            'modal.reg_title': 'Thank You for Ordering!',
            'modal.reg_sub': "Afroza's home kitchen has received your order and will begin preparing your dishes fresh to order.",
            'modal.cake_badge': 'Cake Inquiry Sent',
            'modal.cake_title': 'Custom Cake Request Received!',
            'modal.cake_sub': 'Afroza will review your theme, event date, and weight details and contact you shortly to confirm the final design and price.',
            'modal.cake_theme': 'Theme/Flavor:',
            'modal.cake_weight': 'Weight:',
            'modal.cake_date': 'Event Date:',
            'modal.cake_area': 'Delivery Area:',
            // Toasts
            'toast.added': 'Added "{name}" to your order',
            'toast.cleared': 'Order bag cleared',
            'toast.empty_cart': 'Your order bag is empty.',
            'toast.fill_checkout': 'Please fill in your name, phone number, and Shibganj delivery address.',
            'toast.fill_cake': 'Please complete all required custom cake details.',
            'toast.order_error': 'Could not submit order right now. Please check your connection or try WhatsApp.',
            'toast.cake_error': 'Could not submit inquiry right now. Please try again.',
            'toast.cake_selected': 'Selected "{theme}" as cake inspiration',
            'toast.wa_missing': 'Add your TasteBuzz WhatsApp number in js/config.js to enable direct WhatsApp chat.',
            'toast.lang_switched': 'Switched to English'
        },
        bn: {
            'meta.title': 'TasteBuzz — প্রতিটি খাবারেই ঘরের স্বাদ | শিবগঞ্জের ১০০% অনলাইন হোম কিচেন',
            // Utility bar
            'util.tagline': 'প্রতিটি খাবারেই ঘরের স্বাদ',
            'util.online': '১০০% অনলাইন হোম কিচেন',
            'util.area': 'শিবগঞ্জ, বাংলাদেশে হোম ডেলিভারি',
            'util.facebook': 'ফেসবুক',
            'util.whatsapp': 'হোয়াটসঅ্যাপ',
            'util.wa_default_msg': 'আসসালামু আলাইকুম TasteBuzz! আমি শিবগঞ্জে অনলাইনে খাবার অর্ডার করতে চাই।',
            // Navbar
            'nav.subtitle': 'অনলাইন হোম কিচেন',
            'nav.home': 'হোম',
            'nav.menu': 'মেনু',
            'nav.cakes': 'কাস্টম কেক',
            'nav.story': 'আমাদের গল্প',
            'nav.reviews': 'রিভিউ',
            'nav.cart_btn': 'আপনার অর্ডার',
            // Hero
            'hero.eyebrow': '১০০% অনলাইন হোম কিচেন • শিবগঞ্জ',
            'hero.title_html': 'প্রতিটি খাবারেই <span class="italic font-semibold text-amberhover">ঘরের স্বাদ ও ভালোবাসা</span>',
            'hero.subtagline': '“ভালোবাসায় রান্না করা খাঁটি ঘরোয়া খাবার”',
            'hero.intro_html': 'শিবগঞ্জে <strong class="font-semibold text-charcoal">আফরোজা রহমান চৌধুরীর</strong> নিজস্ব হোম কিচেনে অর্ডার অনুযায়ী টাটকা তৈরি বাঙালি ঘরোয়া প্ল্যাটার, বিকেলের নাস্তা, ঐতিহ্যবাহী পিঠা এবং উৎসবের কাস্টম কেক — সরাসরি আপনার ঘরের দরজায় পৌঁছে যাবে।',
            'hero.cta_menu': 'মেনু দেখুন',
            'hero.cta_cake': 'কাস্টম কেক অর্ডার',
            'hero.stat1_val': '১০০%',
            'hero.stat1_lbl': 'অনলাইন হোম ডেলিভারি',
            'hero.stat2_val': 'টাটকা',
            'hero.stat2_lbl': 'প্রতিদিন অর্ডারে রান্না',
            'hero.stat3_val': 'শিবগঞ্জ',
            'hero.stat3_lbl': 'বাসায় হোম সার্ভিস',
            'hero.inset_tag': 'কিচেন ফেভারিট',
            'hero.inset_title': 'ঘরোয়া প্ল্যাটার ও হাতে তৈরি কেক',
            'hero.inset_sub': 'কোনো প্রিজারভেটিভ নেই • গরম গরম ডেলিভারি',
            // Categories
            'cat.eyebrow': 'কিচেন কালেকশন',
            'cat.title': 'ক্যাটাগরি অনুযায়ী দেখুন',
            'cat.subtitle': 'পছন্দের যেকোনো ক্যাটাগরিতে ক্লিক করে সরাসরি আমাদের টাটকা অনলাইন মেনু ফিল্টার করুন।',
            'cat.c1_badge': 'সিগনেচার খাবার',
            'cat.c1_title': 'ঘরোয়া খাবার',
            'cat.c1_desc': 'মোরগ পোলাও, খিচুড়ি, ভুনা ও ফ্যামিলি প্ল্যাটার',
            'cat.c2_badge': 'বিকেলের নাস্তা',
            'cat.c2_title': 'ফাস্ট ফুড ও নাস্তা',
            'cat.c2_desc': 'হোমমেড পিজ্জা, মোমো, বার্গার ও পাস্তা',
            'cat.c3_badge': 'হোম বেকারি',
            'cat.c3_title': 'কাস্টম কেক',
            'cat.c3_desc': 'মালাই, জন্মদিন, বিবাহবার্ষিকী ও হলুদের কেক',
            'cat.c4_badge': 'মিষ্টি ঐতিহ্য',
            'cat.c4_title': 'ডেজার্ট ও পিঠা',
            'cat.c4_desc': 'ক্যারামেল পুডিং, পাটিসাপটা, ফালুদা ও সন্দেশ',
            // Spotlight
            'spot.eyebrow': 'শেফের বিশেষ পছন্দ',
            'spot.title': 'আমাদের সেরা ও জনপ্রিয় খাবার',
            'spot.subtitle': 'শিবগঞ্জের পরিবারগুলো যে খাবারগুলো বারবার অর্ডার করেন — আফরোজার হোম কিচেনে অল্প ব্যাচে যত্ন নিয়ে তৈরি।',
            'spot.badge': '★ সবার প্রিয়',
            'spot.label_0': 'সর্বাধিক অর্ডারকৃত প্ল্যাটার',
            'spot.label_1': 'সিগনেচার হোম বেকারি',
            'spot.label_2': 'শেফের স্পেশাল',
            'spot.price_label': 'ঘরোয়া মূল্য',
            // Menu Section
            'menu.eyebrow': 'টাটকা অনলাইন মেনু',
            'menu.title': 'আমাদের হোম কিচেন থেকে অর্ডার করুন',
            'menu.subtitle': 'আপনার অর্ডার পাওয়ার পরই প্রতিটি খাবার টাটকা রান্না করা হয়। পছন্দের খাবার কার্টে যোগ করুন আর শিবগঞ্জের যেকোনো এলাকায় হোম ডেলিভারি নিন।',
            'menu.search_placeholder': 'মোরগ পোলাও, পিজ্জা, কেক খুঁজুন...',
            'menu.currency_note': 'সকল মূল্য বাংলাদেশী টাকায় (৳)',
            'menu.loading': 'টাটকা খাবার লোড হচ্ছে...',
            'menu.empty_title': 'কোনো মিল পাওয়া যায়নি',
            'menu.empty_desc': 'অন্য কোনো খাবারের নাম লিখে খুঁজুন অথবা ফিল্টার রিসেট করে TasteBuzz-এর সব ঘরোয়া খাবার দেখুন।',
            'menu.reset_btn': 'সব খাবার দেখুন',
            'menu.add_to_cart': 'কার্টে যোগ করুন',
            'menu.favorite_badge': '★ জনপ্রিয়',
            'menu.fallback_note': 'অর্ডার অনুযায়ী ঘরে টাটকা তৈরি',
            'menu.live_badge': 'লাইভ কিচেন মেনু',
            'menu.preview_badge': 'প্রিভিউ মেনু • <code>js/config.js</code>-এ Supabase যুক্ত করুন',
            'menu.count_zero': '০টি খাবার পাওয়া গেছে',
            'menu.count_limited': 'মোট {total}টি ঘরোয়া খাবারের মধ্যে {visible}টি দেখানো হচ্ছে',
            'menu.count_all': 'সকল ক্যাটাগরিতে মোট {total}টি খাবার দেখানো হচ্ছে',
            'menu.count_cat': '{category} ক্যাটাগরিতে {total}টি খাবার দেখানো হচ্ছে',
            'menu.view_all': 'সব {total}টি খাবার একসাথে দেখুন',
            'menu.show_fewer': 'কম খাবার দেখুন',
            // Custom Cakes Section
            'cake.eyebrow': 'কাস্টম হোম বেকারি',
            'cake.title': 'আপনার প্রিয় মুহূর্তের জন্য টাটকা কাস্টম কেক',
            'cake.desc_html': 'শিবগঞ্জের সবার প্রিয় <strong class="text-charcoal font-semibold">নাট অ্যান্ড মালাই কেক</strong> ও রিচ চকলেট ড্রিপ কেক থেকে শুরু করে বাচ্চাদের টু-টিয়ার থিম, ফ্লোরাল জন্মদিন, গায়ে হলুদের এডিবল ফটো কেক ও প্রাতিষ্ঠানিক উৎসবের কেক — প্রতিটিই ঘরে টাটকা বেক করা হয়।',
            'cake.tip': 'নিচের যেকোনো আসল TasteBuzz কেকের ছবিতে ক্লিক করলে ফর্মে থিমটি স্বয়ংক্রিয়ভাবে বসে যাবে।',
            'cake.t1': 'রোজেট মালাই',
            'cake.t2': 'মোকা ড্রিপ',
            'cake.t3': 'পার্পল রোজেট',
            'cake.t4': '২-টিয়ার কিডস',
            'cake.t5': 'ফ্লোরাল অম্ব্রে',
            'cake.t6': 'অ্যানিভার্সারি',
            'cake.t7': 'প্রজাপতি কেক',
            'cake.t8': 'হলুদের ফটো কেক',
            'cake.t9': 'মাইলস্টোন প্রিন্ট',
            'cake.form_title': 'কাস্টম কেক প্রি-অর্ডার ফর্ম',
            'cake.form_sub': 'কাস্টম ডিজাইন ও ফ্লেভারের জন্য অন্তত ২৪–৪৮ ঘণ্টা আগে প্রি-অর্ডার করুন। আফরোজা নিজেই যোগাযোগ করে ডিজাইন ও দাম নিশ্চিত করবেন।',
            'cake.lbl_name': 'আপনার নাম *',
            'cake.ph_name': 'যেমন: সাদিয়া নিপা',
            'cake.lbl_phone': 'মোবাইল নম্বর *',
            'cake.ph_phone': '01XXXXXXXXX',
            'cake.lbl_date': 'অনুষ্ঠান / ডেলিভারির তারিখ *',
            'cake.lbl_weight': 'কেকের ওজন (পাউন্ড) *',
            'cake.w_05': '০.৫ পাউন্ড (মিনি সেলিব্রেশন)',
            'cake.w_10': '১ পাউন্ড (স্ট্যান্ডার্ড)',
            'cake.w_15': '১.৫ পাউন্ড (মিডিয়াম)',
            'cake.w_20': '২ পাউন্ড (ফ্যামিলি পার্টি)',
            'cake.w_25': '২.৫ পাউন্ড',
            'cake.w_30': '৩ পাউন্ড+ (মাল্টি-টিয়ার / বড় আয়োজন)',
            'cake.lbl_theme': 'কেকের ফ্লেভার ও থিম *',
            'cake.ph_theme': 'যেমন: সিগনেচার নাট অ্যান্ড মালাই কেক, চকলেট ড্রিপ, ফ্লোরাল জন্মদিন',
            'cake.lbl_address': 'শিবগঞ্জে ডেলিভারির ঠিকানা *',
            'cake.ph_address': 'বাড়ি, পাড়া / মহল্লা, শিবগঞ্জের এলাকা',
            'cake.lbl_msg': 'কেকের উপরের লেখা ও বিশেষ নির্দেশনা',
            'cake.ph_msg': 'কেকের উপর যে নাম বা শুভেচ্ছা লিখবেন, পছন্দের রঙ বা ডেলিভারির সময় লিখুন...',
            'cake.submit_btn': 'কাস্টম কেক অনুরোধ পাঠান',
            'cake.submitting': 'অনুরোধ পাঠানো হচ্ছে...',
            // Story Section
            'story.eyebrow': 'আমাদের হোম কিচেন',
            'story.title': 'আফরোজা রহমান চৌধুরীর ভালোবাসায় রান্না করা',
            'story.chef_name': 'আফরোজা রহমান চৌধুরী',
            'story.chef_role': 'প্রতিষ্ঠাতা, হোম শেফ ও বেকার',
            'story.p1': 'একটি সহজ বিশ্বাস থেকেই TasteBuzz-এর পথচলা শুরু: সেরা স্বাদের খাবার কোনো ব্যস্ত বাণিজ্যিক রান্নাঘর থেকে নয় — আসে ঘরের উষ্ণ চুলা, হাতে বাটা খাঁটি মশলা আর পরিবারের মতো যত্ন থেকে।',
            'story.p2_html': 'শিবগঞ্জে সম্পূর্ণ <strong class="text-charcoal font-semibold">১০০% অনলাইন হোম কিচেন</strong> হিসেবে পরিচালিত TasteBuzz-এ প্রতিটি মোরগ পোলাও প্ল্যাটার, পাতলা আবরণের মোমো, গরম হোমমেড পিজ্জা, ঐতিহ্যবাহী পিঠা এবং কাস্টম কেক অর্ডার পাওয়ার পরই টাটকা তৈরি হয়। কোনো দোকান বা বাসি মজুত না থাকায় প্রতিটি বক্স সর্বোচ্চ সতেজতা নিয়ে সরাসরি আপনার বাড়িতে পৌঁছায়।',
            'story.b1_title': 'ঘরোয়া পরিচ্ছন্নতা',
            'story.b1_desc': 'প্রতিটি ধাপে সর্বোচ্চ স্বাস্থ্যবিধি মেনে ঘরের পরিষ্কার রান্নাঘরে তৈরি।',
            'story.b2_title': 'শুধু অর্ডারেই রান্না',
            'story.b2_desc': 'কোনো বাসি খাবার নয় — আপনার অনলাইন অর্ডারের পরই টাটকা তৈরি হয়।',
            'story.b3_title': 'খাঁটি উপকরণ',
            'story.b3_desc': 'মানসম্মত তেল, খাঁটি দুধ-ক্রিম ও আস্ত মশলা — কোনো কৃত্রিম স্বাদবর্ধক নয়।',
            // Reviews Section
            'rev.eyebrow': 'ক্রেতাদের ভালোবাসা',
            'rev.title': 'শিবগঞ্জের পরিবারগুলো যা বলছেন',
            'rev.subtitle': 'জন্মদিন, পারিবারিক দাওয়াত কিংবা বিকেলের আড্ডায় যাঁরা TasteBuzz-এর ঘরোয়া স্বাদে ভরসা রাখেন, তাঁদের বাস্তব অভিজ্ঞতা।',
            'rev.loc': 'শিবগঞ্জ',
            'rev.verified_badge': 'ভেরিফায়েড অর্ডার',
            'rev.r1_quote': '“এখানকার মোমো, ফালুদা, কেক আর পাস্তা সবই খেয়েছি — প্রতিটি খাবারই দারুণ! মোমোর আবরণ খুব পাতলা আর ভেতরের পুর একদম রসালো, সবকিছুই খুব স্বাস্থ্যকর আর ঘরোয়া স্বাদের।”',
            'rev.r1_name': 'সাদিয়া নিপা',
            'rev.r1_item': 'মোমো, ফালুদা, কেক ও পাস্তা',
            'rev.r2_quote': '“নাট অ্যান্ড মালাই কেকের স্বাদ সত্যিই ভোলার মতো নয় — ভীষণ নরম, ক্রিমি আর বাদামের দারুণ ব্যালান্স। শিবগঞ্জে হোমমেড কেকের জন্য নিঃসন্দেহে সেরা!”',
            'rev.r2_name': 'আনিকা তাবাসসুম',
            'rev.r2_item': 'নাট অ্যান্ড মালাই কেক',
            'rev.r3_quote': '“অসাধারণ স্বাদ! পিজ্জাটা একদম টাটকা, গরম আর ফ্লেভারে ভরপুর ছিল। ক্রাস্টটা বাইরে দারুণ মচমচে আর ভেতরে একদম নরম।”',
            'rev.r3_name': 'ভেরিফায়েড পিজ্জা রিভিউ',
            'rev.r3_item': 'হোমমেড চিজ পিজ্জা',
            'rev.r4_quote': '“যেকোনো ক্যাফের চেয়েও বেশি মজার। মুখে দিলেই বোঝা যায় খাঁটি উপকরণ আর যত্ন নিয়ে ঘরে তৈরি করা হয়েছে।”',
            'rev.r4_name': 'মেহেদী হাসান',
            'rev.r4_item': 'নিয়মিত TasteBuzz ক্রেতা',
            'rev.r5_quote': '“শিবগঞ্জে পুরো পরিবারের পছন্দের খাঁটি ঘরোয়া স্বাদ। বাসায় অতিথি এলে কিংবা স্বাস্থ্যকর ভালো খাবার খেতে চাইলে TasteBuzz-ই আমাদের প্রথম ভরসা।”',
            'rev.r5_name': 'ইমতিয়াজ আহমেদ',
            'rev.r5_item': 'পরিবারের পছন্দের ঘরোয়া স্বাদ',
            // How It Works
            'how.eyebrow': 'সহজ ও ১০০% অনলাইন',
            'how.title': 'অনলাইনে অর্ডার করার নিয়ম',
            'how.s1_num': '০১',
            'how.s1_title': 'পছন্দের খাবার বেছে নিন',
            'how.s1_desc': 'আমাদের ঘরোয়া খাবার, গরম পিজ্জা, মোমো, পিঠা কিংবা কাস্টম কেক দেখে পছন্দের আইটেম কার্টে যোগ করুন।',
            'how.s2_num': '০২',
            'how.s2_title': 'অনলাইনে অর্ডার দিন',
            'how.s2_desc': 'শিবগঞ্জে ডেলিভারির ঠিকানা, সময় এবং পেমেন্ট মাধ্যম (ক্যাশ অন ডেলিভারি, বিকাশ বা নগদ) দিয়ে অর্ডার নিশ্চিত করুন — কোনো লগইন লাগবে না।',
            'how.s3_num': '০৩',
            'how.s3_title': 'ঘরে টাটকা রান্না ও আপনার দরজায় ডেলিভারি',
            'how.s3_desc': 'আফরোজা নিজের হোম কিচেনে টাটকা রান্না করে গরম গরম আপনার বাসার দরজায় পৌঁছে দেবেন।',
            // Footer
            'foot.tagline': 'প্রতিটি খাবারেই ঘরের স্বাদ',
            'foot.desc_html': '<span class="text-zinc-200 font-medium">আফরোজা রহমান চৌধুরীর</span> ভালোবাসায় রান্না করা ঘরোয়া খাবার। অর্ডার অনুযায়ী টাটকা তৈরি হয়ে সরাসরি পৌঁছে যায় আপনার ঘরে।',
            'foot.badge': '১০০% অনলাইন হোম কিচেন • শিবগঞ্জ, বাংলাদেশে সার্ভিস',
            'foot.menu_heading': 'কিচেন মেনু',
            'foot.cake_link': 'কাস্টম কেক প্রি-অর্ডার',
            'foot.connect_heading': 'অনলাইনে অর্ডার ও যোগাযোগ',
            'foot.online_note': 'শিবগঞ্জ, বাংলাদেশে শুধুমাত্র অনলাইন অর্ডার ও হোম ডেলিভারি সার্ভিস।',
            'foot.fb_link': 'ফেসবুকে TasteBuzz',
            'foot.wa_link': 'হোয়াটসঅ্যাপে মেসেজ করুন',
            'foot.wa_msg': 'আসসালামু আলাইকুম TasteBuzz! আমি শিবগঞ্জে ঘরোয়া খাবার অর্ডার সম্পর্কে জানতে চাই।',
            'foot.rights': 'TasteBuzz • অনলাইন হোম কিচেন, শিবগঞ্জ, বাংলাদেশ। সর্বস্বত্ব সংরক্ষিত।',
            'foot.admin': 'অ্যাডমিন লগইন',
            // Mobile Cart & Cart Drawer
            'cart.mobile_view': 'আপনার অর্ডার দেখুন',
            'cart.drawer_title': 'আপনার TasteBuzz অর্ডার',
            'cart.drawer_sub': 'ঘরে টাটকা রান্না • শিবগঞ্জে হোম ডেলিভারি',
            'cart.empty_title': 'আপনার অর্ডার ব্যাগ খালি',
            'cart.empty_desc': 'অর্ডার শুরু করতে মেনু থেকে মোরগ পোলাও, পিজ্জা, মোমো, কেক বা পিঠা যোগ করুন।',
            'cart.browse_btn': 'মেনু দেখুন',
            'cart.selected_dishes': 'নির্বাচিত খাবারসমূহ',
            'cart.clear_btn': 'সব মুছুন',
            'cart.each': 'প্রতিটি',
            'cart.subtotal': 'সাবটোটাল',
            'cart.delivery_label': 'হোম ডেলিভারি (শিবগঞ্জ)',
            'cart.delivery_note': 'কল বা মেসেজে নিশ্চিত করা হবে',
            'cart.total': 'সর্বমোট মূল্য',
            'cart.form_title': 'ডেলিভারির তথ্য',
            'cart.form_sub': 'কোনো অ্যাকাউন্ট লাগবে না — নিচে আপনার শিবগঞ্জের ঠিকানা ও তথ্য দিন।',
            'cart.lbl_name': 'পূর্ণ নাম *',
            'cart.ph_name': 'আপনার নাম লিখুন',
            'cart.lbl_phone': 'মোবাইল নম্বর *',
            'cart.ph_phone': '01XXXXXXXXX',
            'cart.lbl_address': 'শিবগঞ্জে ডেলিভারির ঠিকানা / এলাকা *',
            'cart.ph_address': 'বাড়ি, পাড়া / মহল্লা, শিবগঞ্জের পরিচিত স্থান',
            'cart.lbl_notes': 'ডেলিভারি নোট / পছন্দের সময়',
            'cart.ph_notes': 'যেমন: সন্ধ্যা ৭:৩০টার দিকে ডেলিভারি, ঝাল কম দেবেন',
            'cart.lbl_payment': 'পেমেন্ট মাধ্যম *',
            'cart.pay_cod': 'ক্যাশ অন ডেলিভারি',
            'cart.pay_bkash': 'বিকাশ',
            'cart.pay_nagad': 'নগদ',
            'cart.submit_btn': 'অর্ডার কনফার্ম করুন',
            'cart.submitting': 'অর্ডার পাঠানো হচ্ছে...',
            // Order Confirmation Modal
            'modal.order_id': 'অর্ডার আইডি',
            'modal.total_amount': 'সর্বমোট মূল্য',
            'modal.preview_note_html': 'প্রিভিউ মোড: ডাটাবেসে অর্ডার সংরক্ষণ করতে <code>js/config.js</code>-এ Supabase যুক্ত করুন।',
            'modal.wa_btn': 'হোয়াটসঅ্যাপে অর্ডার সামারি পাঠান',
            'modal.back_btn': 'TasteBuzz-এ ফিরে যান',
            'modal.reg_badge': 'অর্ডার গৃহীত হয়েছে',
            'modal.reg_title': 'অর্ডারের জন্য ধন্যবাদ!',
            'modal.reg_sub': 'আফরোজার হোম কিচেন আপনার অর্ডারটি পেয়েছে এবং শীঘ্রই ডেলিভারির সময় জানিয়ে দেবে।',
            'modal.cake_badge': 'কেক অনুরোধ পাঠানো হয়েছে',
            'modal.cake_title': 'কাস্টম কেকের অনুরোধ গৃহীত হয়েছে!',
            'modal.cake_sub': 'আফরোজা আপনার থিম, তারিখ ও ওজন দেখে শীঘ্রই যোগাযোগ করে চূড়ান্ত ডিজাইন ও দাম নিশ্চিত করবেন।',
            'modal.cake_theme': 'থিম/ফ্লেভার:',
            'modal.cake_weight': 'ওজন:',
            'modal.cake_date': 'অনুষ্ঠানের তারিখ:',
            'modal.cake_area': 'ডেলিভারি এলাকা:',
            // Toasts
            'toast.added': '“{name}” আপনার অর্ডারে যোগ হয়েছে',
            'toast.cleared': 'অর্ডার ব্যাগ খালি করা হয়েছে',
            'toast.empty_cart': 'আপনার অর্ডার ব্যাগ খালি রয়েছে।',
            'toast.fill_checkout': 'অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং শিবগঞ্জের ঠিকানা লিখুন।',
            'toast.fill_cake': 'অনুগ্রহ করে কাস্টম কেকের প্রয়োজনীয় সব তথ্য পূরণ করুন।',
            'toast.order_error': 'এই মুহূর্তে অর্ডার পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখুন অথবা হোয়াটসঅ্যাপে অর্ডার দিন।',
            'toast.cake_error': 'এই মুহূর্তে অনুরোধ পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
            'toast.cake_selected': 'কেকের আইডিয়া হিসেবে “{theme}” নির্বাচন করা হয়েছে',
            'toast.wa_missing': 'সরাসরি হোয়াটসঅ্যাপ চ্যাট চালু করতে js/config.js-এ আপনার নম্বর যুক্ত করুন।',
            'toast.lang_switched': 'বাংলা ভাষায় পরিবর্তন করা হয়েছে'
        }
    };

    const CAKE_THEMES_BN = {
        'Signature Pink Rosette & Butterfly Malai Cake': 'সিগনেচার পিংক রোজেট ও বাটারফ্লাই মালাই কেক',
        'Rich Mocha Chocolate Chip Drip Cake': 'রিচ মোকা চকলেট চিপ ড্রিপ কেক',
        'Purple Cascade Rosette & Gold Pearl Cake': 'পার্পল রোজেট ও গোল্ড পার্ল কেক',
        'Two-Tier Kids Birthday Theme Cake': 'টু-টিয়ার কিডস জন্মদিনের থিম কেক',
        'Pink Ombre Floral & Rose Birthday Cake': 'পিংক অম্ব্রে ফ্লোরাল ও রোজ জন্মদিনের কেক',
        'Anniversary Red Heart Swirl Cake': 'অ্যানিভার্সারি রেড হার্ট সুইর্ল কেক',
        'Sculpted Pastel Butterfly Theme Cake': 'প্রজাপতি আকৃতির পেস্টেল থিম কেক',
        'Edible Photo Haldi Night Theme Cake': 'গায়ে হলুদের এডিবল ফটো থিম কেক',
        'Corporate & Institutional Milestone Cake': 'কর্পোরেট ও প্রতিষ্ঠানিক মাইলস্টোন কেক'
    };

    // Default to English ('en') unless user explicitly clicked Bangla previously
    let currentLang = loadSavedLang();

    function loadSavedLang() {
        try {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            return saved === 'bn' ? 'bn' : 'en';
        } catch {
            return 'en';
        }
    }

    function getLang() {
        return currentLang;
    }

    function t(key, vars = {}) {
        const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
        let text = dict[key] !== undefined ? dict[key] : TRANSLATIONS.en[key] || key;
        Object.keys(vars).forEach((k) => {
            text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
        });
        return text;
    }

    function localizeDigits(value) {
        const str = String(value);
        if (currentLang !== 'bn') return str;
        return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
    }

    function formatPrice(amount) {
        const TB = window.TasteBuzzSupabase;
        const formatted = TB ? TB.formatBDT(amount) : `৳ ${amount}`;
        return localizeDigits(formatted);
    }

    function getCategoryLabel(category) {
        const map = CATEGORY_LABELS[currentLang] || CATEGORY_LABELS.en;
        return map[category] || category;
    }

    function getDishText(item) {
        if (!item) return { name: '', description: '' };
        if (currentLang === 'bn' && DISH_TRANSLATIONS_BN[item.name]) {
            return DISH_TRANSLATIONS_BN[item.name];
        }
        return {
            name: item.name || '',
            description: item.description || ''
        };
    }

    function getCakeThemeLabel(enTheme) {
        if (currentLang === 'bn' && CAKE_THEMES_BN[enTheme]) {
            return CAKE_THEMES_BN[enTheme];
        }
        return enTheme;
    }

    function updateToggleButtonsUI() {
        document.querySelectorAll('[data-lang-option]').forEach((btn) => {
            const opt = btn.getAttribute('data-lang-option');
            const isActive = opt === currentLang;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-pressed', String(isActive));
        });
    }

    function applyDomTranslations() {
        document.documentElement.lang = currentLang;
        document.title = t('meta.title');

        document.querySelectorAll('[data-i18n]').forEach((node) => {
            const key = node.getAttribute('data-i18n');
            if (key) node.textContent = t(key);
        });

        document.querySelectorAll('[data-i18n-html]').forEach((node) => {
            const key = node.getAttribute('data-i18n-html');
            if (key) node.innerHTML = t(key);
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
            const key = node.getAttribute('data-i18n-placeholder');
            if (key) node.setAttribute('placeholder', t(key));
        });

        document.querySelectorAll('[data-i18n-wa-key]').forEach((node) => {
            const key = node.getAttribute('data-i18n-wa-key');
            if (key) node.setAttribute('data-whatsapp-link', t(key));
        });

        // Localize footer year digits
        const yearEl = document.getElementById('footer-year');
        if (yearEl) {
            yearEl.textContent = localizeDigits(new Date().getFullYear());
        }

        updateToggleButtonsUI();
    }

    function setLang(lang, announce = true) {
        const next = lang === 'bn' ? 'bn' : 'en';
        currentLang = next;
        try {
            localStorage.setItem(LANG_STORAGE_KEY, next);
        } catch {
            // Ignore storage restrictions
        }
        applyDomTranslations();
        window.dispatchEvent(new CustomEvent('tastebuzz:langchange', { detail: { lang: next, announce } }));
    }

    function toggleLang() {
        setLang(currentLang === 'en' ? 'bn' : 'en', true);
    }

    window.TasteBuzzI18n = {
        getLang,
        setLang,
        toggleLang,
        t,
        localizeDigits,
        formatPrice,
        getCategoryLabel,
        getDishText,
        getCakeThemeLabel,
        applyDomTranslations
    };
})();
