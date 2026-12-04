-- ============================================================================
-- TasteBuzz — Initial Menu Seed Data (Editable BDT Prices)
-- ============================================================================
-- Run this AFTER running supabase/schema.sql.
-- Image paths point to the local assets/ folder so every dish renders right away.
-- You can edit prices, descriptions, or upload new photos anytime in admin.html.
-- ============================================================================

INSERT INTO public.menu_items (name, description, price, category, image_url, is_available, is_featured)
SELECT v.name, v.description, v.price, v.category, v.image_url, v.is_available, v.is_featured
FROM (
    VALUES
    -- ========================================================================
    -- HOMESTYLE MEALS
    -- ========================================================================
    (
        'Morog Polao with Chicken Roast',
        'Fragrant chinigura polao topped with slow-braised golden chicken roast, crispy beresta, pan-fried begun, fresh cucumber, and lime.',
        260.00,
        'Homestyle Meals',
        'assets/morogPolaw.webp',
        TRUE,
        TRUE
    ),
    (
        'Royal Morog Polao & Kabab Family Platter',
        'Festive home-cooked sharing tray of aromatic polao, rich chicken roast, shami kababs, spiced boiled eggs, golden potatoes, and crispy onions.',
        1250.00,
        'Homestyle Meals',
        'assets/largeMorogPolaw.webp',
        TRUE,
        FALSE
    ),
    (
        'Morog Polao & Egg Roast Trio Platter',
        'Three generous bowls of signature chicken polao paired with three bowls of rich spiced egg roast, fried eggplant, and fresh salad.',
        850.00,
        'Homestyle Meals',
        'assets/morogPolawPlatters.webp',
        TRUE,
        FALSE
    ),
    (
        'Grand Festive Biryani & Roast Platter',
        'Celebration-sized feast platter featuring saffron-scented rice, tender roast chicken, braised meat, shami kababs, eggs, and potatoes.',
        1450.00,
        'Homestyle Meals',
        'assets/largePlatter.webp',
        TRUE,
        FALSE
    ),
    (
        'Khichuri / Tehari Platter',
        'Comforting golden bhuna khichuri served with slow-cooked dark meat curry, roasted whole garlic, aloo bharta, begun bhaja, and salad.',
        320.00,
        'Homestyle Meals',
        'assets/khichuriPlatter.webp',
        TRUE,
        FALSE
    ),
    (
        'Chicken Bhuna Khichuri Platter',
        'Aromatic yellow chicken khichuri paired with homemade crispy cutlet, seasoned potatoes, fresh cucumber-tomato salad, and green chilies.',
        240.00,
        'Homestyle Meals',
        'assets/chikenKhichuri.webp',
        TRUE,
        FALSE
    ),
    (
        'Traditional Goose Meat Bhuna (Hansher Mangsho)',
        'Rich winter-style Bangladeshi goose meat slow-simmered with whole garlic and hand-ground warming spices until deeply tender.',
        480.00,
        'Homestyle Meals',
        'assets/gooseMeat.webp',
        TRUE,
        FALSE
    ),
    (
        'Kala Bhuna (Beef/Mutton)',
        'Authentic dark slow-braised beef or mutton bhuna caramelized in aromatic spices and mustard oil for unmistakable homestyle depth.',
        420.00,
        'Homestyle Meals',
        'assets/gooseMeat.webp',
        TRUE,
        FALSE
    ),
    (
        'Sesame Chilli Chicken',
        'Tender boneless chicken tossed in a glossy savory-spicy amber glaze with sautéed onions, colorful chilies, and toasted sesame seeds.',
        280.00,
        'Homestyle Meals',
        'assets/chilliChiken.webp',
        TRUE,
        FALSE
    ),
    (
        'Fried Rice with Chicken Skewers',
        'Fluffy wok-tossed vegetable egg fried rice served alongside smoky marinated homemade chicken skewers and house dipping sauce.',
        290.00,
        'Homestyle Meals',
        '',
        TRUE,
        FALSE
    ),
    (
        'Haleem with Beresta',
        'Slow-cooked velvety wheat, lentil, and spiced meat haleem finished with crispy fried onions, ginger juliennes, coriander, and lemon.',
        220.00,
        'Homestyle Meals',
        '',
        TRUE,
        FALSE
    ),
    (
        'Shami Kabab (4 pcs)',
        'Pan-seared spiced minced meat and chana dal patties, crisp on the outside and melt-in-the-mouth tender inside.',
        200.00,
        'Homestyle Meals',
        '',
        TRUE,
        FALSE
    ),
    (
        'Chicken Tandoori with Paratha/Naan',
        'Yogurt-and-spice marinated smoky chicken tandoori quarter paired with two freshly made flaky parathas or soft garlic naan.',
        280.00,
        'Homestyle Meals',
        '',
        TRUE,
        FALSE
    ),

    -- ========================================================================
    -- FAST FOOD & SNACKS
    -- ========================================================================
    (
        'Homemade Cheese & Chicken Sausage Pizza',
        'Hand-stretched soft-crust pizza loaded with melty mozzarella, savory chicken sausage, tender chicken bites, bell peppers, and black olives.',
        520.00,
        'Fast Food & Snacks',
        'assets/pizza1.webp',
        TRUE,
        FALSE
    ),
    (
        'Pepperoni & Chicken Feast Pizza',
        'Freshly baked golden crust topped with creamy cheese, bold pepperoni rounds, spiced chicken, olive rings, and fragrant Italian herbs.',
        580.00,
        'Fast Food & Snacks',
        'assets/pizza2.webp',
        TRUE,
        FALSE
    ),
    (
        'Smoky Sausage & Bell Pepper Pizza',
        'Crispy-edged homemade cheese pizza finished with smoky sausage slices, sweet yellow & green bell peppers, minced chicken, and oregano.',
        540.00,
        'Fast Food & Snacks',
        'assets/pizza3.webp',
        TRUE,
        FALSE
    ),
    (
        'Classic Homemade Cheese Pizza',
        'Customer-favorite oven-hot chicken and bell pepper cheese pizza — perfectly crisp outside, pillowy soft inside, and packed with flavor.',
        480.00,
        'Fast Food & Snacks',
        'assets/pizza4.webp',
        TRUE,
        FALSE
    ),
    (
        'Steamed Momos with Spicy Chutney (6 pcs)',
        'Delicate thin-wrapped pleated chicken momos filled with juicy seasoned stuffing, served with house roasted chili-sesame chutney.',
        180.00,
        'Fast Food & Snacks',
        'assets/momos1.webp',
        TRUE,
        FALSE
    ),
    (
        'Steamed Momos Sharing Platter (14 pcs)',
        'A generous party platter of fourteen freshly steamed juicy momos arranged around our signature fiery sesame-chili dipping bowl.',
        390.00,
        'Fast Food & Snacks',
        'assets/momos2.webp',
        TRUE,
        FALSE
    ),
    (
        'Burgers & Cheeseburgers with Fries',
        'Juicy homemade spiced chicken patty with melted cheddar, crisp lettuce, and creamy house sauce on a soft bun with golden fries.',
        240.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),
    (
        'Meatbox / Loaded Fries',
        'Crispy golden fries smothered in tender smoky chicken chunks, sliced sausage, creamy garlic mayo, and tangy chili drizzle.',
        260.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),
    (
        'Red-Sauce Pasta',
        'Al dente penne tossed in a rich homemade roasted tomato, garlic, and herb chicken sauce topped with melted cheese.',
        230.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),
    (
        'Crispy Fried Chicken (2 pcs)',
        'Double-crunch buttermilk-marinated homemade fried chicken cooked fresh to order with seasoned spice rub and chili dip.',
        220.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),
    (
        'Chicken Shawarma',
        'Warm handmade flatbread wrapped around smoky spiced grilled chicken, crisp veggies, pickles, and signature creamy garlic sauce.',
        160.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),
    (
        'Chotpoti & Fuchka',
        'Hygienically prepared street-style spicy chotpoti and crisp fuchka shells with tangy homemade tamarind water and grated egg.',
        140.00,
        'Fast Food & Snacks',
        '',
        TRUE,
        FALSE
    ),

    -- ========================================================================
    -- CUSTOM CAKES
    -- ========================================================================
    (
        'Signature Nut & Malai Cake',
        'Shibganj''s most-loved homemade cake — ultra-moist sponge soaked in rich saffron-cardamom malai cream and finished with crunchy roasted nuts.',
        850.00,
        'Custom Cakes',
        'assets/cake2.webp',
        TRUE,
        TRUE
    ),
    (
        'Rich Mocha Chocolate Chip Drip Cake',
        'Decadent mocha-whipped buttercream cake crowned with a dark chocolate ganache drip, handcrafted chocolate hearts, and rich choco chips.',
        950.00,
        'Custom Cakes',
        'assets/cake3.webp',
        TRUE,
        FALSE
    ),
    (
        'Custom Birthday & Celebration Cake',
        'Hand-piped buttercream celebration cake in your choice of flavor, color palette, and personalized inscription — baked fresh to order.',
        900.00,
        'Custom Cakes',
        'assets/cake7.webp',
        TRUE,
        FALSE
    ),
    (
        'Floral Ombré Rose Birthday Cake',
        'Soft pink-and-white ombré frosted cake adorned with silk roses, delicate butterflies, sugar pearls, and custom celebratory lettering.',
        1350.00,
        'Custom Cakes',
        'assets/cake4.webp',
        TRUE,
        FALSE
    ),
    (
        'Two-Tier Kids'' Theme Birthday Cake',
        'Joyful custom two-tier pastel buttercream cake tailored to your child''s favorite theme, colors, and milestone birthday topper.',
        1950.00,
        'Custom Cakes',
        'assets/cake1.webp',
        TRUE,
        FALSE
    ),
    (
        'Anniversary Red Heart Swirl Cake',
        'Elegant swirled cream cake accented with faceted red chocolate hearts, gold pearls, and a personalized anniversary inscription.',
        950.00,
        'Custom Cakes',
        'assets/cake5.webp',
        TRUE,
        FALSE
    ),
    (
        'Sculpted Pastel Butterfly Cake',
        'Whimsical hand-carved butterfly cake frosted in blush pink buttercream rosettes and tiny piped hearts for unforgettable celebrations.',
        1400.00,
        'Custom Cakes',
        'assets/cake6.webp',
        TRUE,
        FALSE
    ),
    (
        'Edible Photo Haldi & Wedding Cake',
        'Vibrant Gaye Holud or wedding celebration cake customized with an edible photo print and festive floral buttercream piping.',
        1550.00,
        'Custom Cakes',
        'assets/customizedCake1.webp',
        TRUE,
        FALSE
    ),
    (
        'Corporate & Milestone Custom Cake',
        'Large rectangular celebration cake crafted with custom Bengali/English edible logo or milestone print and refined corner rosettes.',
        1850.00,
        'Custom Cakes',
        'assets/customizedCake2.webp',
        TRUE,
        FALSE
    ),

    -- ========================================================================
    -- DESSERTS & PITHAS
    -- ========================================================================
    (
        'Caramel Pudding',
        'Silky, rich homemade baked egg pudding glazed in deep amber burnt-sugar caramel — smooth, lightly sweet, and melt-in-the-mouth.',
        350.00,
        'Desserts & Pithas',
        'assets/caramelEggPudding.webp',
        TRUE,
        FALSE
    ),
    (
        'Nakshi & Patishapta Pitha (6 pcs)',
        'Delicate traditional Bengali crepes swirled in festive colors and filled with rich homemade kheer, served with aromatic date jaggery.',
        240.00,
        'Desserts & Pithas',
        'assets/patishaptaPitha.webp',
        TRUE,
        FALSE
    ),
    (
        'Falooda & Firni',
        'Chilled royal rose falooda layered with silky vermicelli, sabja, jelly, and creamy homemade cardamom firni garnished with pistachios.',
        180.00,
        'Desserts & Pithas',
        '',
        TRUE,
        FALSE
    ),
    (
        'Jorda',
        'Fragrant festive sweet saffron polao studded with homemade mini sweet balls, raisins, almonds, and candied orange peel.',
        220.00,
        'Desserts & Pithas',
        '',
        TRUE,
        FALSE
    ),
    (
        'Sondesh',
        'Soft, delicately sweetened traditional Bengali chhena sondesh handcrafted in small batches with pure milk and subtle cardamom.',
        260.00,
        'Desserts & Pithas',
        '',
        TRUE,
        FALSE
    )
) AS v(name, description, price, category, image_url, is_available, is_featured)
WHERE NOT EXISTS (
    SELECT 1 FROM public.menu_items m WHERE m.name = v.name
);
