/**
 * TasteBuzz — Public Storefront Application Logic (Vanilla JS + Supabase + Bilingual EN/বাংলা)
 * ============================================================================================
 * Handles:
 *  - Live menu fetching from Supabase `menu_items` (with built-in catalog fallback)
 *  - Dynamic House Favorite Spotlight (`is_featured = true`)
 *  - Category filtering, Explore-by-Category clicks, and bilingual (EN + বাংলা) live search
 *  - Persistent shopping cart (`localStorage`) + inline card quantity steppers
 *  - Slide-over Cart & Checkout Drawer submitting to Supabase `orders`
 *  - Custom Cake portfolio selector & pre-order inquiry (`order_type = 'custom_cake'`)
 *  - Order Confirmation Modal + WhatsApp summary generator
 *  - Instant English / Bangla switching across all static & dynamic storefront UI
 */

(function () {
    'use strict';

    const TB = window.TasteBuzzSupabase;
    const I18N = window.TasteBuzzI18n;
    const { client, isConfigured, formatBDT, generateOrderNumber, buildWhatsAppUrl, escapeHtml } = TB;
    const { t, localizeDigits, formatPrice, getCategoryLabel, getDishText, getCakeThemeLabel } = I18N;

    const CART_STORAGE_KEY = 'tastebuzz_cart_v1';
    const INITIAL_ALL_VISIBLE = 12;

    /**
     * Built-in TasteBuzz menu catalog (mirrors supabase/seed.sql).
     * Automatically shown if Supabase credentials are not configured yet so the
     * site works beautifully out-of-the-box for previewing.
     */
    const FALLBACK_MENU = [
        {
            id: 'tb-morog-polao',
            name: 'Morog Polao with Chicken Roast',
            description: 'Fragrant chinigura polao topped with slow-braised golden chicken roast, crispy beresta, pan-fried begun, fresh cucumber, and lime.',
            price: 260,
            category: 'Homestyle Meals',
            image_url: 'assets/morogPolaw.webp',
            is_available: true,
            is_featured: true
        },
        {
            id: 'tb-nut-malai-cake',
            name: 'Signature Nut & Malai Cake',
            description: "Shibganj's most-loved homemade cake — ultra-moist sponge soaked in rich saffron-cardamom malai cream and finished with crunchy roasted nuts.",
            price: 850,
            category: 'Custom Cakes',
            image_url: 'assets/cake2.webp',
            is_available: true,
            is_featured: true
        },
        {
            id: 'tb-royal-morog-platter',
            name: 'Royal Morog Polao & Kabab Family Platter',
            description: 'Festive home-cooked sharing tray of aromatic polao, rich chicken roast, shami kababs, spiced boiled eggs, golden potatoes, and crispy onions.',
            price: 1250,
            category: 'Homestyle Meals',
            image_url: 'assets/largeMorogPolaw.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-trio-polao',
            name: 'Morog Polao & Egg Roast Trio Platter',
            description: 'Three generous bowls of signature chicken polao paired with three bowls of rich spiced egg roast, fried eggplant, and fresh salad.',
            price: 850,
            category: 'Homestyle Meals',
            image_url: 'assets/morogPolawPlatters.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-grand-platter',
            name: 'Grand Festive Biryani & Roast Platter',
            description: 'Celebration-sized feast platter featuring saffron-scented rice, tender roast chicken, braised meat, shami kababs, eggs, and potatoes.',
            price: 1450,
            category: 'Homestyle Meals',
            image_url: 'assets/largePlatter.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-khichuri-platter',
            name: 'Khichuri / Tehari Platter',
            description: 'Comforting golden bhuna khichuri served with slow-cooked dark meat curry, roasted whole garlic, aloo bharta, begun bhaja, and salad.',
            price: 320,
            category: 'Homestyle Meals',
            image_url: 'assets/khichuriPlatter.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-chicken-khichuri',
            name: 'Chicken Bhuna Khichuri Platter',
            description: 'Aromatic yellow chicken khichuri paired with homemade crispy cutlet, seasoned potatoes, fresh cucumber-tomato salad, and green chilies.',
            price: 240,
            category: 'Homestyle Meals',
            image_url: 'assets/chikenKhichuri.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-goose-meat',
            name: 'Traditional Goose Meat Bhuna (Hansher Mangsho)',
            description: 'Rich winter-style Bangladeshi goose meat slow-simmered with whole garlic and hand-ground warming spices until deeply tender.',
            price: 480,
            category: 'Homestyle Meals',
            image_url: 'assets/gooseMeat.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-kala-bhuna',
            name: 'Kala Bhuna (Beef/Mutton)',
            description: 'Authentic dark slow-braised beef or mutton bhuna caramelized in aromatic spices and mustard oil for unmistakable homestyle depth.',
            price: 420,
            category: 'Homestyle Meals',
            image_url: 'assets/gooseMeat.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-chilli-chicken',
            name: 'Sesame Chilli Chicken',
            description: 'Tender boneless chicken tossed in a glossy savory-spicy amber glaze with sautéed onions, colorful chilies, and toasted sesame seeds.',
            price: 280,
            category: 'Homestyle Meals',
            image_url: 'assets/chilliChiken.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-pizza-sausage',
            name: 'Homemade Cheese & Chicken Sausage Pizza',
            description: 'Hand-stretched soft-crust pizza loaded with melty mozzarella, savory chicken sausage, tender chicken bites, bell peppers, and black olives.',
            price: 520,
            category: 'Fast Food & Snacks',
            image_url: 'assets/pizza1.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-pizza-pepperoni',
            name: 'Pepperoni & Chicken Feast Pizza',
            description: 'Freshly baked golden crust topped with creamy cheese, bold pepperoni rounds, spiced chicken, olive rings, and fragrant Italian herbs.',
            price: 580,
            category: 'Fast Food & Snacks',
            image_url: 'assets/pizza2.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-pizza-smoky',
            name: 'Smoky Sausage & Bell Pepper Pizza',
            description: 'Crispy-edged homemade cheese pizza finished with smoky sausage slices, sweet yellow & green bell peppers, minced chicken, and oregano.',
            price: 540,
            category: 'Fast Food & Snacks',
            image_url: 'assets/pizza3.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-pizza-classic',
            name: 'Classic Homemade Cheese Pizza',
            description: 'Customer-favorite oven-hot chicken and bell pepper cheese pizza — perfectly crisp outside, pillowy soft inside, and packed with flavor.',
            price: 480,
            category: 'Fast Food & Snacks',
            image_url: 'assets/pizza4.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-momos-plate',
            name: 'Steamed Momos with Spicy Chutney (6 pcs)',
            description: 'Delicate thin-wrapped pleated chicken momos filled with juicy seasoned stuffing, served with house roasted chili-sesame chutney.',
            price: 180,
            category: 'Fast Food & Snacks',
            image_url: 'assets/momos1.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-momos-platter',
            name: 'Steamed Momos Sharing Platter (14 pcs)',
            description: 'A generous party platter of fourteen freshly steamed juicy momos arranged around our signature fiery sesame-chili dipping bowl.',
            price: 390,
            category: 'Fast Food & Snacks',
            image_url: 'assets/momos2.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-mocha',
            name: 'Rich Mocha Chocolate Chip Drip Cake',
            description: 'Decadent mocha-whipped buttercream cake crowned with a dark chocolate ganache drip, handcrafted chocolate hearts, and rich choco chips.',
            price: 950,
            category: 'Custom Cakes',
            image_url: 'assets/cake3.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-celebration',
            name: 'Custom Birthday & Celebration Cake',
            description: 'Hand-piped buttercream celebration cake in your choice of flavor, color palette, and personalized inscription — baked fresh to order.',
            price: 900,
            category: 'Custom Cakes',
            image_url: 'assets/cake7.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-floral',
            name: 'Floral Ombré Rose Birthday Cake',
            description: 'Soft pink-and-white ombré frosted cake adorned with silk roses, delicate butterflies, sugar pearls, and custom celebratory lettering.',
            price: 1350,
            category: 'Custom Cakes',
            image_url: 'assets/cake4.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-twotier',
            name: "Two-Tier Kids' Theme Birthday Cake",
            description: "Joyful custom two-tier pastel buttercream cake tailored to your child's favorite theme, colors, and milestone birthday topper.",
            price: 1950,
            category: 'Custom Cakes',
            image_url: 'assets/cake1.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-anniversary',
            name: 'Anniversary Red Heart Swirl Cake',
            description: 'Elegant swirled cream cake accented with faceted red chocolate hearts, gold pearls, and a personalized anniversary inscription.',
            price: 950,
            category: 'Custom Cakes',
            image_url: 'assets/cake5.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-butterfly',
            name: 'Sculpted Pastel Butterfly Cake',
            description: 'Whimsical hand-carved butterfly cake frosted in blush pink buttercream rosettes and tiny piped hearts for unforgettable celebrations.',
            price: 1400,
            category: 'Custom Cakes',
            image_url: 'assets/cake6.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-haldi',
            name: 'Edible Photo Haldi & Wedding Cake',
            description: 'Vibrant Gaye Holud or wedding celebration cake customized with an edible photo print and festive floral buttercream piping.',
            price: 1550,
            category: 'Custom Cakes',
            image_url: 'assets/customizedCake1.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-cake-corporate',
            name: 'Corporate & Milestone Custom Cake',
            description: 'Large rectangular celebration cake crafted with custom Bengali/English edible logo or milestone print and refined corner rosettes.',
            price: 1850,
            category: 'Custom Cakes',
            image_url: 'assets/customizedCake2.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-caramel-pudding',
            name: 'Caramel Pudding',
            description: 'Silky, rich homemade baked egg pudding glazed in deep amber burnt-sugar caramel — smooth, lightly sweet, and melt-in-the-mouth.',
            price: 350,
            category: 'Desserts & Pithas',
            image_url: 'assets/caramelEggPudding.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-patishapta',
            name: 'Nakshi & Patishapta Pitha (6 pcs)',
            description: 'Delicate traditional Bengali crepes swirled in festive colors and filled with rich homemade kheer, served with aromatic date jaggery.',
            price: 240,
            category: 'Desserts & Pithas',
            image_url: 'assets/patishaptaPitha.webp',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-fried-rice-skewers',
            name: 'Fried Rice with Chicken Skewers',
            description: 'Fluffy wok-tossed vegetable egg fried rice served alongside smoky marinated homemade chicken skewers and house dipping sauce.',
            price: 290,
            category: 'Homestyle Meals',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-haleem',
            name: 'Haleem with Beresta',
            description: 'Slow-cooked velvety wheat, lentil, and spiced meat haleem finished with crispy fried onions, ginger juliennes, coriander, and lemon.',
            price: 220,
            category: 'Homestyle Meals',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-shami-kabab',
            name: 'Shami Kabab (4 pcs)',
            description: 'Pan-seared spiced minced meat and chana dal patties, crisp on the outside and melt-in-the-mouth tender inside.',
            price: 200,
            category: 'Homestyle Meals',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-tandoori',
            name: 'Chicken Tandoori with Paratha/Naan',
            description: 'Yogurt-and-spice marinated smoky chicken tandoori quarter paired with two freshly made flaky parathas or soft garlic naan.',
            price: 280,
            category: 'Homestyle Meals',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-burgers',
            name: 'Burgers & Cheeseburgers with Fries',
            description: 'Juicy homemade spiced chicken patty with melted cheddar, crisp lettuce, and creamy house sauce on a soft bun with golden fries.',
            price: 240,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-meatbox',
            name: 'Meatbox / Loaded Fries',
            description: 'Crispy golden fries smothered in tender smoky chicken chunks, sliced sausage, creamy garlic mayo, and tangy chili drizzle.',
            price: 260,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-pasta',
            name: 'Red-Sauce Pasta',
            description: 'Al dente penne tossed in a rich homemade roasted tomato, garlic, and herb chicken sauce topped with melted cheese.',
            price: 230,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-fried-chicken',
            name: 'Crispy Fried Chicken (2 pcs)',
            description: 'Double-crunch buttermilk-marinated homemade fried chicken cooked fresh to order with seasoned spice rub and chili dip.',
            price: 220,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-shawarma',
            name: 'Chicken Shawarma',
            description: 'Warm handmade flatbread wrapped around smoky spiced grilled chicken, crisp veggies, pickles, and signature creamy garlic sauce.',
            price: 160,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-chotpoti',
            name: 'Chotpoti & Fuchka',
            description: 'Hygienically prepared street-style spicy chotpoti and crisp fuchka shells with tangy homemade tamarind water and grated egg.',
            price: 140,
            category: 'Fast Food & Snacks',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-falooda-firni',
            name: 'Falooda & Firni',
            description: 'Chilled royal rose falooda layered with silky vermicelli, sabja, jelly, and creamy homemade cardamom firni garnished with pistachios.',
            price: 180,
            category: 'Desserts & Pithas',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-jorda',
            name: 'Jorda',
            description: 'Fragrant festive sweet saffron polao studded with homemade mini sweet balls, raisins, almonds, and candied orange peel.',
            price: 220,
            category: 'Desserts & Pithas',
            image_url: '',
            is_available: true,
            is_featured: false
        },
        {
            id: 'tb-sondesh',
            name: 'Sondesh',
            description: 'Soft, delicately sweetened traditional Bengali chhena sondesh handcrafted in small batches with pure milk and subtle cardamom.',
            price: 260,
            category: 'Desserts & Pithas',
            image_url: '',
            is_available: true,
            is_featured: false
        }
    ];

    // =========================================================================
    // STATE
    // =========================================================================
    const state = {
        menuItems: [],
        activeCategory: 'All',
        searchQuery: '',
        showAllInAllView: false,
        usingLiveSupabase: false,
        cart: loadCart(),
        lastModalContext: null
    };

    // =========================================================================
    // DOM REFERENCES
    // =========================================================================
    const el = {
        navbar: document.getElementById('site-navbar'),
        mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
        mobileMenuDrawer: document.getElementById('mobile-menu-drawer'),
        mobileMenuIconOpen: document.getElementById('mobile-menu-icon-open'),
        mobileMenuIconClose: document.getElementById('mobile-menu-icon-close'),
        featuredContainer: document.getElementById('featured-spotlight-container'),
        menuGrid: document.getElementById('menu-grid'),
        menuResultsCount: document.getElementById('menu-results-count'),
        menuEmptyState: document.getElementById('menu-empty-state'),
        menuResetBtn: document.getElementById('menu-reset-btn'),
        menuExpandWrapper: document.getElementById('menu-expand-wrapper'),
        menuExpandBtn: document.getElementById('menu-expand-btn'),
        menuSourceBadge: document.getElementById('menu-source-badge'),
        categoryPills: document.getElementById('category-pills'),
        searchInput: document.getElementById('menu-search-input'),
        searchClearBtn: document.getElementById('menu-search-clear'),
        // Cart & Drawer
        openCartBtn: document.getElementById('open-cart-btn'),
        closeCartBtn: document.getElementById('close-cart-btn'),
        cartBrowseBtn: document.getElementById('cart-browse-btn'),
        clearCartBtn: document.getElementById('clear-cart-btn'),
        cartBackdrop: document.getElementById('cart-drawer-backdrop'),
        cartPanel: document.getElementById('cart-drawer-panel'),
        cartCountBadge: document.getElementById('cart-count-badge'),
        cartEmptyState: document.getElementById('cart-empty-state'),
        cartFilledContainer: document.getElementById('cart-filled-container'),
        cartItemsList: document.getElementById('cart-items-list'),
        cartSubtotal: document.getElementById('cart-subtotal'),
        cartTotal: document.getElementById('cart-total'),
        checkoutForm: document.getElementById('checkout-form'),
        checkoutSubmitBtn: document.getElementById('checkout-submit-btn'),
        mobileCartBar: document.getElementById('mobile-cart-bar'),
        mobileCartBarBtn: document.getElementById('mobile-cart-bar-btn'),
        mobileCartCount: document.getElementById('mobile-cart-count'),
        mobileCartTotal: document.getElementById('mobile-cart-total'),
        // Custom Cake Form & Gallery
        cakeGalleryGrid: document.getElementById('cake-gallery-grid'),
        cakeForm: document.getElementById('custom-cake-form'),
        cakeThemeInput: document.getElementById('cake-theme'),
        cakeDateInput: document.getElementById('cake-date'),
        cakeSubmitBtn: document.getElementById('cake-submit-btn'),
        // Order Confirmation Modal
        orderModal: document.getElementById('order-modal'),
        orderModalBadge: document.getElementById('order-modal-badge'),
        orderModalTitle: document.getElementById('order-modal-title'),
        orderModalSubtitle: document.getElementById('order-modal-subtitle'),
        modalOrderId: document.getElementById('modal-order-id'),
        modalOrderSummary: document.getElementById('modal-order-summary'),
        modalOrderTotalRow: document.getElementById('modal-order-total-row'),
        modalOrderTotal: document.getElementById('modal-order-total'),
        modalPreviewNote: document.getElementById('modal-preview-note'),
        modalWhatsappBtn: document.getElementById('modal-whatsapp-btn'),
        closeOrderModalBtn: document.getElementById('close-order-modal-btn'),
        toastContainer: document.getElementById('toast-container'),
        footerYear: document.getElementById('footer-year'),
        scrollProgressBar: document.getElementById('scroll-progress-bar'),
        scrollTopBtn: document.getElementById('scroll-top-btn')
    };

    let revealObserver = null;
    let scrollRafPending = false;

    // =========================================================================
    // INITIALIZATION
    // =========================================================================
    document.addEventListener('DOMContentLoaded', () => {
        if (el.cakeDateInput) {
            el.cakeDateInput.min = new Date().toISOString().split('T')[0];
        }

        I18N.applyDomTranslations();
        localizeCategoryPills();
        hydrateWhatsAppLinks();
        bindGlobalEvents();
        initScrollAnimations();
        updateScrollUI();
        renderCartUI();
        loadMenuItems();
    });

    // =========================================================================
    // SCROLL-REVEAL, ACTIVE NAV & READING PROGRESS ANIMATIONS
    // =========================================================================
    function initScrollAnimations() {
        document.documentElement.classList.add('tb-anim-ready');

        if ('IntersectionObserver' in window) {
            revealObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            revealObserver.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
            );
            observeRevealElements(document);

            // Track active section for golden navbar underline
            const sections = ['home', 'menu', 'custom-cakes', 'story', 'reviews']
                .map((id) => document.getElementById(id))
                .filter(Boolean);
            const navLinks = Array.from(document.querySelectorAll('.nav-link-editorial'));

            if (sections.length && navLinks.length) {
                const sectionObserver = new IntersectionObserver(
                    (entries) => {
                        entries.forEach((entry) => {
                            if (entry.isIntersecting) {
                                const activeHref = `#${entry.target.id}`;
                                navLinks.forEach((link) => {
                                    link.classList.toggle('is-active', link.getAttribute('href') === activeHref);
                                });
                            }
                        });
                    },
                    { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
                );
                sections.forEach((sec) => sectionObserver.observe(sec));
            }
        } else {
            document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach((node) => {
                node.classList.add('is-visible');
            });
        }
    }

    function observeRevealElements(root = document) {
        const targets = root.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
        if (!revealObserver) {
            targets.forEach((node) => node.classList.add('is-visible'));
            return;
        }
        targets.forEach((node) => {
            if (!node.classList.contains('is-visible')) {
                revealObserver.observe(node);
            }
        });
    }

    function updateScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

        if (el.navbar) {
            el.navbar.classList.toggle('navbar-scrolled', scrollTop > 16);
        }
        if (el.scrollProgressBar) {
            el.scrollProgressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        if (el.scrollTopBtn) {
            el.scrollTopBtn.classList.toggle('is-shown', scrollTop > 460);
        }
    }

    function pulseCartBadge() {
        [el.cartCountBadge, el.mobileCartCount].forEach((badge) => {
            if (!badge) return;
            badge.classList.remove('badge-pop');
            // Force reflow so rapid clicks re-trigger the spring pop
            void badge.offsetWidth;
            badge.classList.add('badge-pop');
        });
    }

    // =========================================================================
    // TOAST NOTIFICATIONS
    // =========================================================================
    function showToast(message, type = 'info') {
        if (!el.toastContainer) return;
        const toast = document.createElement('div');
        const accentClass =
            type === 'success'
                ? 'border-emerald-200 bg-white text-charcoal'
                : type === 'error'
                ? 'border-red-200 bg-red-50 text-red-900'
                : 'border-warmborder bg-charcoal text-white';

        const dotClass =
            type === 'success'
                ? 'bg-emerald-500'
                : type === 'error'
                ? 'bg-red-500'
                : 'bg-gold';

        toast.className = `toast-item pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-medium ${accentClass}`;
        toast.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${dotClass}"></span><span>${escapeHtml(message)}</span>`;
        el.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(6px)';
            toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3000);
    }

    // =========================================================================
    // WHATSAPP LINK HYDRATION
    // =========================================================================
    function hydrateWhatsAppLinks() {
        document.querySelectorAll('[data-whatsapp-link]').forEach((anchor) => {
            const msg = anchor.getAttribute('data-whatsapp-link') || '';
            const url = buildWhatsAppUrl(msg);
            if (url) {
                anchor.setAttribute('href', url);
                anchor.setAttribute('target', '_blank');
                anchor.setAttribute('rel', 'noopener noreferrer');
                anchor.onclick = null;
            } else {
                anchor.setAttribute('href', '#custom-cakes');
                anchor.removeAttribute('target');
                anchor.onclick = (e) => {
                    e.preventDefault();
                    showToast(t('toast.wa_missing'), 'info');
                };
            }
        });
    }

    function localizeCategoryPills() {
        if (!el.categoryPills) return;
        el.categoryPills.querySelectorAll('.filter-pill').forEach((pill) => {
            const catKey = pill.getAttribute('data-category');
            if (catKey) {
                pill.textContent = getCategoryLabel(catKey);
            }
        });
    }

    // =========================================================================
    // LOAD MENU FROM SUPABASE (WITH GRACEFUL FALLBACK)
    // =========================================================================
    async function loadMenuItems() {
        if (isConfigured && client) {
            try {
                const { data, error } = await client
                    .from('menu_items')
                    .select('*')
                    .eq('is_available', true)
                    .order('is_featured', { ascending: false })
                    .order('created_at', { ascending: true });

                if (error) throw error;

                if (Array.isArray(data) && data.length > 0) {
                    state.menuItems = sortMenuForDisplay(data);
                    state.usingLiveSupabase = true;
                    updateSourceBadge(true);
                    renderFeaturedSpotlight();
                    renderMenuGrid();
                    return;
                }
            } catch (err) {
                console.warn('TasteBuzz: Falling back to built-in menu catalog.', err);
            }
        }

        state.menuItems = sortMenuForDisplay(FALLBACK_MENU.filter((item) => item.is_available));
        state.usingLiveSupabase = false;
        updateSourceBadge(false);
        renderFeaturedSpotlight();
        renderMenuGrid();
    }

    function sortMenuForDisplay(items) {
        return [...items].sort((a, b) => {
            const featDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
            if (featDiff !== 0) return featDiff;
            const photoDiff =
                Number(Boolean(b.image_url && b.image_url.trim())) -
                Number(Boolean(a.image_url && a.image_url.trim()));
            return photoDiff;
        });
    }

    function updateSourceBadge(isLive) {
        if (!el.menuSourceBadge) return;
        el.menuSourceBadge.classList.remove('hidden');
        if (isLive) {
            el.menuSourceBadge.innerHTML = `<span class="inline-block w-2 h-2 rounded-full bg-emerald-500 mr-1.5 align-middle"></span>${escapeHtml(t('menu.live_badge'))}`;
        } else {
            el.menuSourceBadge.innerHTML = `<span class="inline-block w-2 h-2 rounded-full bg-gold mr-1.5 align-middle"></span>${t('menu.preview_badge')}`;
        }
    }

    // =========================================================================
    // IMAGE HELPER WITH GRACEFUL EDITORIAL FALLBACK
    // =========================================================================
    function renderDishMedia(item, extraImgClass = '') {
        const hasUrl = item.image_url && String(item.image_url).trim().length > 0;
        const localized = getDishText(item);
        const safeName = escapeHtml(localized.name);
        const safeCategory = escapeHtml(getCategoryLabel(item.category));
        const fallbackNote = escapeHtml(t('menu.fallback_note'));

        const fallbackMarkup = `
            <div class="dish-fallback-canvas w-full h-full flex flex-col items-center justify-center p-6 text-center">
                <div class="w-12 h-12 rounded-full bg-white/90 border border-warmborder flex items-center justify-center text-amberhover shadow-sm mb-3">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                </div>
                <span class="text-[10px] font-bold uppercase tracking-[0.16em] text-amberhover">${safeCategory}</span>
                <p class="font-serif text-base font-bold text-charcoal mt-1 leading-snug max-w-[200px]">${safeName}</p>
                <span class="text-[11px] text-slatecopy mt-1.5">${fallbackNote}</span>
            </div>
        `;

        if (!hasUrl) {
            return fallbackMarkup;
        }

        const safeUrl = escapeHtml(item.image_url.trim());
        return `
            <img src="${safeUrl}" alt="${safeName}" loading="lazy"
                 class="w-full h-full object-cover ${extraImgClass}"
                 onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');" />
            <div class="hidden w-full h-full">${fallbackMarkup}</div>
        `;
    }

    // =========================================================================
    // HOUSE FAVORITE SPOTLIGHT (DYNAMIC is_featured = true)
    // =========================================================================
    function renderFeaturedSpotlight() {
        if (!el.featuredContainer) return;

        let featured = state.menuItems.filter((item) => item.is_featured);
        if (featured.length === 0) {
            featured = state.menuItems.slice(0, 2);
        }

        const displayFeatured = featured.slice(0, 3);

        el.featuredContainer.innerHTML = displayFeatured
            .map((item, idx) => {
                const isReversed = idx % 2 === 1;
                const qty = getCartQuantity(item.id);
                const spotlightLabel = idx === 0 ? t('spot.label_0') : idx === 1 ? t('spot.label_1') : t('spot.label_2');
                const localized = getDishText(item);

                return `
                    <article class="reveal editorial-card-hover grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white rounded-3xl border border-warmborder p-5 sm:p-8 lg:p-10 shadow-[0_18px_45px_-28px_rgba(24,24,27,0.14)]" style="--reveal-delay: ${idx * 100}ms">
                        <div class="lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}">
                            <div class="aspect-[4/3] rounded-2xl overflow-hidden bg-cream-deep border border-warmborder/60 relative">
                                ${renderDishMedia(item, 'hover:scale-105 transition-transform duration-700')}
                                <span class="absolute top-3.5 left-3.5 bg-charcoal/85 backdrop-blur-sm text-gold text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                                    ${escapeHtml(t('spot.badge'))}
                                </span>
                            </div>
                        </div>

                        <div class="lg:col-span-6 space-y-4 ${isReversed ? 'lg:order-1 lg:pr-4' : 'lg:pl-4'}">
                            <div class="flex items-center gap-2.5">
                                <span class="text-xs font-bold uppercase tracking-[0.15em] text-amberhover">${escapeHtml(spotlightLabel)}</span>
                                <span class="text-zinc-300">&bull;</span>
                                <span class="text-xs font-medium text-slatecopy">${escapeHtml(getCategoryLabel(item.category))}</span>
                            </div>

                            <h3 class="font-serif text-2xl sm:text-3xl font-bold text-charcoal leading-tight">
                                ${escapeHtml(localized.name)}
                            </h3>

                            <p class="text-slatecopy text-sm sm:text-base leading-relaxed">
                                ${escapeHtml(localized.description)}
                            </p>

                            <div class="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-warmborder">
                                <div>
                                    <span class="block text-[11px] uppercase tracking-wider text-slatecopy">${escapeHtml(t('spot.price_label'))}</span>
                                    <span class="font-serif text-2xl sm:text-3xl font-bold text-charcoal">${escapeHtml(formatPrice(item.price))}</span>
                                </div>

                                <div data-card-action="${escapeHtml(item.id)}">
                                    ${renderAddOrStepper(item.id, qty, 'lg')}
                                </div>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');

        observeRevealElements(el.featuredContainer);
    }

    // =========================================================================
    // INTERACTIVE FILTERABLE MENU GRID (SUPPORTS BOTH EN & বাংলা SEARCH)
    // =========================================================================
    function getFilteredMenu() {
        const query = state.searchQuery.trim().toLowerCase();
        return state.menuItems.filter((item) => {
            const matchesCategory = state.activeCategory === 'All' || item.category === state.activeCategory;
            if (!matchesCategory) return false;
            if (!query) return true;

            const localized = getDishText(item);
            const localizedCat = getCategoryLabel(item.category);
            return (
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query) ||
                item.category.toLowerCase().includes(query) ||
                localized.name.toLowerCase().includes(query) ||
                localized.description.toLowerCase().includes(query) ||
                localizedCat.toLowerCase().includes(query)
            );
        });
    }

    function renderMenuGrid() {
        if (!el.menuGrid) return;

        const filtered = getFilteredMenu();
        const totalFiltered = filtered.length;

        const shouldLimit =
            state.activeCategory === 'All' &&
            !state.searchQuery.trim() &&
            !state.showAllInAllView &&
            totalFiltered > INITIAL_ALL_VISIBLE;

        const visibleItems = shouldLimit ? filtered.slice(0, INITIAL_ALL_VISIBLE) : filtered;

        if (el.menuResultsCount) {
            if (totalFiltered === 0) {
                el.menuResultsCount.textContent = t('menu.count_zero');
            } else if (shouldLimit) {
                el.menuResultsCount.textContent = t('menu.count_limited', {
                    visible: localizeDigits(visibleItems.length),
                    total: localizeDigits(totalFiltered)
                });
            } else if (state.activeCategory === 'All') {
                el.menuResultsCount.textContent = t('menu.count_all', {
                    total: localizeDigits(totalFiltered)
                });
            } else {
                el.menuResultsCount.textContent = t('menu.count_cat', {
                    total: localizeDigits(totalFiltered),
                    category: getCategoryLabel(state.activeCategory)
                });
            }
        }

        if (totalFiltered === 0) {
            el.menuGrid.innerHTML = '';
            el.menuEmptyState?.classList.remove('hidden');
            el.menuExpandWrapper?.classList.add('hidden');
            return;
        }

        el.menuEmptyState?.classList.add('hidden');

        el.menuGrid.innerHTML = visibleItems
            .map((item, idx) => {
                const qty = getCartQuantity(item.id);
                const localized = getDishText(item);
                const staggerDelay = Math.min(idx, 11) * 45;
                return `
                    <article class="food-card card-stagger rounded-2xl overflow-hidden flex flex-col justify-between" style="--card-delay: ${staggerDelay}ms">
                        <div>
                            <div class="aspect-[4/3] overflow-hidden bg-cream-deep relative">
                                ${renderDishMedia(item, 'food-card-img')}
                                <span class="absolute top-3 left-3 bg-white/92 backdrop-blur-sm text-charcoal text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm border border-warmborder/60">
                                    ${escapeHtml(getCategoryLabel(item.category))}
                                </span>
                                ${
                                    item.is_featured
                                        ? `<span class="absolute top-3 right-3 bg-charcoal/85 text-gold text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">${escapeHtml(t('menu.favorite_badge'))}</span>`
                                        : ''
                                }
                            </div>

                            <div class="p-5 pb-4">
                                <h3 class="font-serif text-lg sm:text-[1.2rem] font-bold text-charcoal leading-snug">
                                    ${escapeHtml(localized.name)}
                                </h3>
                                <p class="text-slatecopy text-xs sm:text-sm mt-2 leading-relaxed line-clamp-2">
                                    ${escapeHtml(localized.description)}
                                </p>
                            </div>
                        </div>

                        <div class="px-5 pb-5 pt-3 mt-auto border-t border-warmborder/70 flex items-center justify-between gap-3">
                            <div>
                                <span class="font-sans text-lg font-bold text-charcoal">${escapeHtml(formatPrice(item.price))}</span>
                            </div>
                            <div data-card-action="${escapeHtml(item.id)}">
                                ${renderAddOrStepper(item.id, qty, 'sm')}
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');

        if (el.menuExpandWrapper && el.menuExpandBtn) {
            const canToggle =
                state.activeCategory === 'All' &&
                !state.searchQuery.trim() &&
                totalFiltered > INITIAL_ALL_VISIBLE;

            if (canToggle) {
                el.menuExpandWrapper.classList.remove('hidden');
                el.menuExpandBtn.innerHTML = state.showAllInAllView
                    ? `<span>${escapeHtml(t('menu.show_fewer'))}</span><svg class="w-4 h-4 rotate-180" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>`
                    : `<span>${escapeHtml(t('menu.view_all', { total: localizeDigits(totalFiltered) }))}</span><svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" /></svg>`;
            } else {
                el.menuExpandWrapper.classList.add('hidden');
            }
        }
    }

    function renderAddOrStepper(itemId, qty, size = 'sm') {
        const safeId = escapeHtml(itemId);
        const padBtn = size === 'lg' ? 'px-6 py-3 text-sm' : 'px-4 py-2 text-xs sm:text-sm';
        const stepSize = size === 'lg' ? 'h-11 px-2 text-sm' : 'h-9 px-1.5 text-xs sm:text-sm';

        if (qty > 0) {
            return `
                <div class="inline-flex items-center gap-2 bg-charcoal text-white rounded-full ${stepSize} shadow-sm">
                    <button type="button" data-qty-dec="${safeId}" aria-label="Decrease quantity"
                            class="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center font-bold transition-colors">&minus;</button>
                    <span class="min-w-[1.25rem] text-center font-semibold">${escapeHtml(localizeDigits(qty))}</span>
                    <button type="button" data-qty-inc="${safeId}" aria-label="Increase quantity"
                            class="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center font-bold transition-colors">+</button>
                </div>
            `;
        }

        return `
            <button type="button" data-add-to-cart="${safeId}"
                    class="btn-gold ${padBtn} rounded-full inline-flex items-center gap-1.5 shadow-sm">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                <span>${escapeHtml(t('menu.add_to_cart'))}</span>
            </button>
        `;
    }

    function syncCardActionButtons(itemId) {
        const qty = getCartQuantity(itemId);
        document.querySelectorAll(`[data-card-action="${CSS.escape(itemId)}"]`).forEach((slot) => {
            const isSpotlight = Boolean(slot.closest('#featured-spotlight-container'));
            slot.innerHTML = renderAddOrStepper(itemId, qty, isSpotlight ? 'lg' : 'sm');
        });
    }

    // =========================================================================
    // CART STATE & PERSISTENCE
    // =========================================================================
    function loadCart() {
        try {
            const raw = localStorage.getItem(CART_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
        } catch {
            // Ignore storage quota errors
        }
    }

    function getCartQuantity(itemId) {
        const entry = state.cart.find((c) => c.id === itemId);
        return entry ? entry.quantity : 0;
    }

    function addToCart(itemId) {
        const item = state.menuItems.find((m) => m.id === itemId);
        if (!item) return;

        const existing = state.cart.find((c) => c.id === itemId);
        if (existing) {
            existing.quantity += 1;
        } else {
            state.cart.push({
                id: item.id,
                name: item.name,
                price: Number(item.price),
                category: item.category,
                image_url: item.image_url || '',
                quantity: 1
            });
        }

        saveCart();
        syncCardActionButtons(itemId);
        renderCartUI();
        pulseCartBadge();
        showToast(t('toast.added', { name: getDishText(item).name }), 'success');
    }

    function updateCartQuantity(itemId, delta) {
        const idx = state.cart.findIndex((c) => c.id === itemId);
        if (idx === -1) return;

        state.cart[idx].quantity += delta;
        if (state.cart[idx].quantity <= 0) {
            state.cart.splice(idx, 1);
        }

        saveCart();
        syncCardActionButtons(itemId);
        renderCartUI();
        if (delta > 0) pulseCartBadge();
    }

    function removeFromCart(itemId) {
        state.cart = state.cart.filter((c) => c.id !== itemId);
        saveCart();
        syncCardActionButtons(itemId);
        renderCartUI();
    }

    function clearCart() {
        const prevIds = state.cart.map((c) => c.id);
        state.cart = [];
        saveCart();
        prevIds.forEach(syncCardActionButtons);
        renderCartUI();
    }

    function getCartTotals() {
        const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = state.cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
        return { itemCount, subtotal, total: subtotal };
    }

    function renderCartUI() {
        const { itemCount, subtotal, total } = getCartTotals();

        if (el.cartCountBadge) el.cartCountBadge.textContent = localizeDigits(itemCount);
        if (el.cartSubtotal) el.cartSubtotal.textContent = formatPrice(subtotal);
        if (el.cartTotal) el.cartTotal.textContent = formatPrice(total);

        if (el.mobileCartBar) {
            if (itemCount > 0) {
                el.mobileCartBar.classList.remove('hidden');
                if (el.mobileCartCount) el.mobileCartCount.textContent = localizeDigits(itemCount);
                if (el.mobileCartTotal) el.mobileCartTotal.textContent = formatPrice(total);
            } else {
                el.mobileCartBar.classList.add('hidden');
            }
        }

        if (itemCount === 0) {
            el.cartEmptyState?.classList.remove('hidden');
            el.cartFilledContainer?.classList.add('hidden');
            if (el.cartItemsList) el.cartItemsList.innerHTML = '';
            return;
        }

        el.cartEmptyState?.classList.add('hidden');
        el.cartFilledContainer?.classList.remove('hidden');

        if (el.cartItemsList) {
            el.cartItemsList.innerHTML = state.cart
                .map((item) => {
                    const lineTotal = Number(item.price) * item.quantity;
                    const displayName = getDishText(item).name;
                    const thumb =
                        item.image_url && item.image_url.trim()
                            ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(displayName)}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-warmborder bg-cream-deep" onerror="this.src='assets/logo.webp'" />`
                            : `<div class="w-16 h-16 rounded-xl shrink-0 border border-warmborder dish-fallback-canvas flex items-center justify-center text-amberhover font-serif font-bold text-lg">${escapeHtml(displayName.charAt(0))}</div>`;

                    return `
                        <div class="bg-white rounded-2xl border border-warmborder p-3.5 flex items-center gap-3.5">
                            ${thumb}
                            <div class="flex-1 min-w-0">
                                <div class="flex items-start justify-between gap-2">
                                    <h4 class="font-serif font-bold text-sm text-charcoal leading-snug truncate">${escapeHtml(displayName)}</h4>
                                    <button type="button" data-cart-remove="${escapeHtml(item.id)}" aria-label="Remove item"
                                            class="text-zinc-400 hover:text-red-600 transition-colors shrink-0 p-0.5">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                                <p class="text-xs text-slatecopy mt-0.5">${escapeHtml(formatPrice(item.price))} ${escapeHtml(t('cart.each'))}</p>
                                <div class="mt-2.5 flex items-center justify-between">
                                    <div class="inline-flex items-center gap-2 bg-cream border border-warmborder rounded-full px-1.5 py-0.5">
                                        <button type="button" data-qty-dec="${escapeHtml(item.id)}" aria-label="Decrease quantity"
                                                class="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-charcoal font-bold text-xs">&minus;</button>
                                        <span class="text-xs font-bold min-w-[1rem] text-center">${escapeHtml(localizeDigits(item.quantity))}</span>
                                        <button type="button" data-qty-inc="${escapeHtml(item.id)}" aria-label="Increase quantity"
                                                class="w-6 h-6 rounded-full hover:bg-white flex items-center justify-center text-charcoal font-bold text-xs">+</button>
                                    </div>
                                    <span class="text-sm font-bold text-charcoal">${escapeHtml(formatPrice(lineTotal))}</span>
                                </div>
                            </div>
                        </div>
                    `;
                })
                .join('');
        }
    }

    // =========================================================================
    // CART DRAWER OPEN / CLOSE
    // =========================================================================
    function openCartDrawer() {
        if (!el.cartBackdrop || !el.cartPanel) return;
        el.cartBackdrop.classList.add('open');
        el.cartBackdrop.setAttribute('aria-hidden', 'false');
        el.cartPanel.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeCartDrawer() {
        if (!el.cartBackdrop || !el.cartPanel) return;
        el.cartBackdrop.classList.remove('open');
        el.cartBackdrop.setAttribute('aria-hidden', 'true');
        el.cartPanel.classList.remove('open');
        document.body.style.overflow = '';
    }

    // =========================================================================
    // CHECKOUT SUBMISSION -> SUPABASE `orders` TABLE
    // =========================================================================
    async function handleCheckoutSubmit(event) {
        event.preventDefault();
        if (state.cart.length === 0) {
            showToast(t('toast.empty_cart'), 'error');
            return;
        }

        const formData = new FormData(el.checkoutForm);
        const customerName = String(formData.get('customer_name') || '').trim();
        const customerPhone = String(formData.get('customer_phone') || '').trim();
        const deliveryAddress = String(formData.get('delivery_address') || '').trim();
        const notes = String(formData.get('notes') || '').trim();
        const paymentMethod = String(formData.get('payment_method') || 'Cash on Delivery');

        if (!customerName || !customerPhone || !deliveryAddress) {
            showToast(t('toast.fill_checkout'), 'error');
            return;
        }

        const { total } = getCartTotals();
        const orderNumber = generateOrderNumber('TB');
        const itemsPayload = state.cart.map((c) => ({
            id: c.id,
            name: c.name,
            price: Number(c.price),
            quantity: c.quantity,
            subtotal: Number(c.price) * c.quantity
        }));

        const orderPayload = {
            order_number: orderNumber,
            customer_name: customerName,
            customer_phone: customerPhone,
            delivery_address: deliveryAddress,
            payment_method: paymentMethod,
            notes: notes || null,
            order_type: 'regular',
            items: itemsPayload,
            total_amount: total,
            status: 'Pending'
        };

        setButtonLoading(el.checkoutSubmitBtn, true, t('cart.submitting'));

        let savedToSupabase = false;
        if (isConfigured && client) {
            try {
                const { error } = await client.from('orders').insert([orderPayload]);
                if (error) throw error;
                savedToSupabase = true;
            } catch (err) {
                console.error('Order submission error:', err);
                showToast(t('toast.order_error'), 'error');
                setButtonLoading(el.checkoutSubmitBtn, false, t('cart.submit_btn'));
                return;
            }
        }

        setButtonLoading(el.checkoutSubmitBtn, false, t('cart.submit_btn'));
        clearCart();
        el.checkoutForm.reset();
        closeCartDrawer();

        openOrderConfirmationModal({
            orderNumber,
            isCustomCake: false,
            savedToSupabase,
            orderPayload
        });
    }

    // =========================================================================
    // CUSTOM CAKE INQUIRY SUBMISSION -> SUPABASE `orders` (`order_type = 'custom_cake'`)
    // =========================================================================
    async function handleCustomCakeSubmit(event) {
        event.preventDefault();

        const formData = new FormData(el.cakeForm);
        const customerName = String(formData.get('customer_name') || '').trim();
        const customerPhone = String(formData.get('customer_phone') || '').trim();
        const eventDate = String(formData.get('event_date') || '').trim();
        const weight = String(formData.get('weight') || '1 lb').trim();
        const theme = String(formData.get('theme') || '').trim();
        const deliveryAddress = String(formData.get('delivery_address') || '').trim();
        const customMessage = String(formData.get('custom_message') || '').trim();

        if (!customerName || !customerPhone || !eventDate || !theme || !deliveryAddress) {
            showToast(t('toast.fill_cake'), 'error');
            return;
        }

        const orderNumber = generateOrderNumber('TBC');
        const cakeItem = {
            name: `Custom Cake (${weight}) — ${theme}`,
            flavor_theme: theme,
            weight,
            event_date: eventDate,
            custom_message: customMessage || 'None',
            quantity: 1,
            price: 0
        };

        const formattedNotes = [
            `Event Date: ${eventDate}`,
            `Weight: ${weight}`,
            `Flavor/Theme: ${theme}`,
            customMessage ? `Inscription/Notes: ${customMessage}` : null
        ]
            .filter(Boolean)
            .join(' | ');

        const orderPayload = {
            order_number: orderNumber,
            customer_name: customerName,
            customer_phone: customerPhone,
            delivery_address: deliveryAddress,
            payment_method: 'Confirmed upon quote',
            notes: formattedNotes,
            order_type: 'custom_cake',
            items: [cakeItem],
            total_amount: 0,
            status: 'Pending'
        };

        setButtonLoading(el.cakeSubmitBtn, true, t('cake.submitting'));

        let savedToSupabase = false;
        if (isConfigured && client) {
            try {
                const { error } = await client.from('orders').insert([orderPayload]);
                if (error) throw error;
                savedToSupabase = true;
            } catch (err) {
                console.error('Custom cake inquiry error:', err);
                showToast(t('toast.cake_error'), 'error');
                setButtonLoading(el.cakeSubmitBtn, false, t('cake.submit_btn'));
                return;
            }
        }

        setButtonLoading(el.cakeSubmitBtn, false, t('cake.submit_btn'));
        el.cakeForm.reset();
        document.querySelectorAll('#cake-gallery-grid .cake-tile').forEach((tile) => tile.classList.remove('is-selected'));

        openOrderConfirmationModal({
            orderNumber,
            isCustomCake: true,
            savedToSupabase,
            orderPayload
        });
    }

    // =========================================================================
    // ORDER CONFIRMATION MODAL & WHATSAPP MESSAGE BUILDER
    // =========================================================================
    function openOrderConfirmationModal(ctx) {
        if (!el.orderModal) return;
        state.lastModalContext = ctx;
        const { orderNumber, isCustomCake, savedToSupabase, orderPayload } = ctx;

        el.modalOrderId.textContent = orderNumber;

        if (isCustomCake) {
            const cake = orderPayload.items[0];
            el.orderModalBadge.textContent = t('modal.cake_badge');
            el.orderModalTitle.textContent = t('modal.cake_title');
            el.orderModalSubtitle.textContent = t('modal.cake_sub');
            el.modalOrderSummary.innerHTML = `
                <p><strong class="text-charcoal">${escapeHtml(t('modal.cake_theme'))}</strong> ${escapeHtml(cake.flavor_theme)}</p>
                <p><strong class="text-charcoal">${escapeHtml(t('modal.cake_weight'))}</strong> ${escapeHtml(cake.weight)}</p>
                <p><strong class="text-charcoal">${escapeHtml(t('modal.cake_date'))}</strong> ${escapeHtml(cake.event_date)}</p>
                <p><strong class="text-charcoal">${escapeHtml(t('modal.cake_area'))}</strong> ${escapeHtml(orderPayload.delivery_address)}</p>
            `;
            el.modalOrderTotalRow.classList.add('hidden');
        } else {
            el.orderModalBadge.textContent = t('modal.reg_badge');
            el.orderModalTitle.textContent = t('modal.reg_title');
            el.orderModalSubtitle.textContent = t('modal.reg_sub');
            el.modalOrderSummary.innerHTML = orderPayload.items
                .map(
                    (it) => `
                        <div class="flex items-center justify-between gap-2">
                            <span>${escapeHtml(localizeDigits(it.quantity))} &times; ${escapeHtml(getDishText(it).name)}</span>
                            <span class="font-semibold text-charcoal">${escapeHtml(formatPrice(it.subtotal))}</span>
                        </div>
                    `
                )
                .join('');
            el.modalOrderTotalRow.classList.remove('hidden');
            el.modalOrderTotal.textContent = formatPrice(orderPayload.total_amount);
        }

        if (!savedToSupabase) {
            el.modalPreviewNote?.classList.remove('hidden');
        } else {
            el.modalPreviewNote?.classList.add('hidden');
        }

        let waLines = [];
        if (isCustomCake) {
            const cake = orderPayload.items[0];
            waLines = [
                'Hello TasteBuzz! I just submitted a Custom Cake Inquiry:',
                `Inquiry ID: ${orderNumber}`,
                `Name: ${orderPayload.customer_name}`,
                `Phone: ${orderPayload.customer_phone}`,
                `Event Date: ${cake.event_date}`,
                `Flavor/Theme: ${cake.flavor_theme}`,
                `Weight: ${cake.weight}`,
                `Delivery Address: ${orderPayload.delivery_address}`,
                cake.custom_message && cake.custom_message !== 'None' ? `Inscription/Notes: ${cake.custom_message}` : ''
            ].filter(Boolean);
        } else {
            const itemsText = orderPayload.items
                .map((it) => `- ${it.quantity}x ${it.name} (${formatBDT(it.subtotal)})`)
                .join('\n');
            waLines = [
                'Hello TasteBuzz! I placed an online order:',
                `Order ID: ${orderNumber}`,
                `Name: ${orderPayload.customer_name}`,
                `Phone: ${orderPayload.customer_phone}`,
                `Delivery Address: ${orderPayload.delivery_address}`,
                `Payment: ${orderPayload.payment_method}`,
                orderPayload.notes ? `Notes: ${orderPayload.notes}` : '',
                '',
                'Items:',
                itemsText,
                '',
                `Total: ${formatBDT(orderPayload.total_amount)}`
            ].filter((line) => line !== '');
        }

        const waUrl = buildWhatsAppUrl(waLines.join('\n'));
        if (waUrl) {
            el.modalWhatsappBtn.setAttribute('href', waUrl);
            el.modalWhatsappBtn.onclick = null;
        } else {
            el.modalWhatsappBtn.setAttribute('href', '#');
            el.modalWhatsappBtn.onclick = (e) => {
                e.preventDefault();
                showToast(t('toast.wa_missing'), 'info');
            };
        }

        el.orderModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeOrderConfirmationModal() {
        el.orderModal?.classList.add('hidden');
        state.lastModalContext = null;
        document.body.style.overflow = '';
    }

    function setButtonLoading(btn, isLoading, labelText) {
        if (!btn) return;
        btn.disabled = isLoading;
        btn.classList.toggle('opacity-70', isLoading);
        btn.classList.toggle('cursor-not-allowed', isLoading);
        const span = btn.querySelector('span');
        if (span) span.textContent = labelText;
    }

    // =========================================================================
    // CATEGORY SELECTION HELPER
    // =========================================================================
    function selectCategory(category, scrollToMenu = false) {
        state.activeCategory = category;
        state.showAllInAllView = false;

        if (el.categoryPills) {
            el.categoryPills.querySelectorAll('.filter-pill').forEach((pill) => {
                const isActive = pill.getAttribute('data-category') === category;
                pill.classList.toggle('active', isActive);
            });
        }

        renderMenuGrid();

        if (scrollToMenu) {
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    // =========================================================================
    // EVENT BINDINGS
    // =========================================================================
    function bindGlobalEvents() {
        // Bilingual Switcher Buttons (EN | বাংলা)
        document.querySelectorAll('[data-lang-option]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetLang = btn.getAttribute('data-lang-option');
                if (targetLang && targetLang !== I18N.getLang()) {
                    I18N.setLang(targetLang, true);
                }
            });
        });

        // Re-render dynamic storefront regions with a subtle cross-fade on language switch
        window.addEventListener('tastebuzz:langchange', (e) => {
            document.body.classList.add('lang-transition');
            localizeCategoryPills();
            updateSourceBadge(state.usingLiveSupabase);
            renderFeaturedSpotlight();
            renderMenuGrid();
            renderCartUI();
            hydrateWhatsAppLinks();
            if (state.lastModalContext && !el.orderModal?.classList.contains('hidden')) {
                openOrderConfirmationModal(state.lastModalContext);
            }
            requestAnimationFrame(() => {
                setTimeout(() => document.body.classList.remove('lang-transition'), 120);
            });
            if (e.detail && e.detail.announce) {
                showToast(t('toast.lang_switched'), 'info');
            }
        });

        // Navbar scroll shadow, reading progress hairline & Back-to-Top toggle
        window.addEventListener(
            'scroll',
            () => {
                if (scrollRafPending) return;
                scrollRafPending = true;
                requestAnimationFrame(() => {
                    updateScrollUI();
                    scrollRafPending = false;
                });
            },
            { passive: true }
        );

        el.scrollTopBtn?.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        // Mobile Nav Menu Toggle
        el.mobileMenuToggle?.addEventListener('click', () => {
            const isOpen = !el.mobileMenuDrawer.classList.contains('hidden');
            el.mobileMenuDrawer.classList.toggle('hidden', isOpen);
            el.mobileMenuIconOpen?.classList.toggle('hidden', !isOpen);
            el.mobileMenuIconClose?.classList.toggle('hidden', isOpen);
            el.mobileMenuToggle.setAttribute('aria-expanded', String(!isOpen));
        });

        document.querySelectorAll('.mobile-nav-link').forEach((link) => {
            link.addEventListener('click', () => {
                el.mobileMenuDrawer?.classList.add('hidden');
                el.mobileMenuIconOpen?.classList.remove('hidden');
                el.mobileMenuIconClose?.classList.add('hidden');
                el.mobileMenuToggle?.setAttribute('aria-expanded', 'false');
            });
        });

        // Category Cards (Explore Strip & Footer Menu Shortcuts)
        document.querySelectorAll('[data-category-card]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const cat = btn.getAttribute('data-category-card');
                if (cat) selectCategory(cat, true);
            });
        });

        // Category Filter Pills
        el.categoryPills?.addEventListener('click', (e) => {
            const pill = e.target.closest('.filter-pill');
            if (!pill) return;
            const cat = pill.getAttribute('data-category');
            if (cat) selectCategory(cat, false);
        });

        // Live Search Input
        el.searchInput?.addEventListener('input', (e) => {
            state.searchQuery = e.target.value || '';
            el.searchClearBtn?.classList.toggle('hidden', !state.searchQuery.trim());
            renderMenuGrid();
        });

        el.searchClearBtn?.addEventListener('click', () => {
            if (el.searchInput) el.searchInput.value = '';
            state.searchQuery = '';
            el.searchClearBtn.classList.add('hidden');
            renderMenuGrid();
        });

        // Empty State Reset Button
        el.menuResetBtn?.addEventListener('click', () => {
            if (el.searchInput) el.searchInput.value = '';
            state.searchQuery = '';
            el.searchClearBtn?.classList.add('hidden');
            selectCategory('All', false);
        });

        // View Full Menu Expand Button
        el.menuExpandBtn?.addEventListener('click', () => {
            state.showAllInAllView = !state.showAllInAllView;
            renderMenuGrid();
        });

        // Delegated Click Handler for Add-to-Cart, Qty Stepper & Cart Remove
        document.addEventListener('click', (e) => {
            const addBtn = e.target.closest('[data-add-to-cart]');
            if (addBtn) {
                addToCart(addBtn.getAttribute('data-add-to-cart'));
                return;
            }

            const incBtn = e.target.closest('[data-qty-inc]');
            if (incBtn) {
                updateCartQuantity(incBtn.getAttribute('data-qty-inc'), 1);
                return;
            }

            const decBtn = e.target.closest('[data-qty-dec]');
            if (decBtn) {
                updateCartQuantity(decBtn.getAttribute('data-qty-dec'), -1);
                return;
            }

            const removeBtn = e.target.closest('[data-cart-remove]');
            if (removeBtn) {
                removeFromCart(removeBtn.getAttribute('data-cart-remove'));
                return;
            }
        });

        // Cart Drawer Controls
        el.openCartBtn?.addEventListener('click', openCartDrawer);
        el.mobileCartBarBtn?.addEventListener('click', openCartDrawer);
        el.closeCartBtn?.addEventListener('click', closeCartDrawer);
        el.cartBrowseBtn?.addEventListener('click', () => {
            closeCartDrawer();
            document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
        });
        el.clearCartBtn?.addEventListener('click', () => {
            clearCart();
            showToast(t('toast.cleared'), 'info');
        });
        el.cartBackdrop?.addEventListener('click', (e) => {
            if (e.target === el.cartBackdrop) closeCartDrawer();
        });

        // Checkout Form Submit
        el.checkoutForm?.addEventListener('submit', handleCheckoutSubmit);

        // Custom Cake Portfolio Tile Click -> Pre-fill Flavor/Theme Input
        el.cakeGalleryGrid?.addEventListener('click', (e) => {
            const tile = e.target.closest('.cake-tile');
            if (!tile) return;
            const rawTheme = tile.getAttribute('data-cake-theme') || '';
            const themeLabel = getCakeThemeLabel(rawTheme);
            el.cakeGalleryGrid.querySelectorAll('.cake-tile').forEach((tEl) => tEl.classList.remove('is-selected'));
            tile.classList.add('is-selected');
            if (el.cakeThemeInput && themeLabel) {
                el.cakeThemeInput.value = themeLabel;
                el.cakeThemeInput.focus();
                showToast(t('toast.cake_selected', { theme: themeLabel }), 'success');
            }
        });

        // Custom Cake Form Submit
        el.cakeForm?.addEventListener('submit', handleCustomCakeSubmit);

        // Confirmation Modal Close
        el.closeOrderModalBtn?.addEventListener('click', closeOrderConfirmationModal);
        el.orderModal?.addEventListener('click', (e) => {
            if (e.target === el.orderModal) closeOrderConfirmationModal();
        });

        // ESC key closes drawer or modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeCartDrawer();
                closeOrderConfirmationModal();
            }
        });
    }
})();
