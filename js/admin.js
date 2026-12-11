/**
 * TasteBuzz — Protected Admin Dashboard Logic (Vanilla JS + Supabase)
 * ===================================================================
 * Features:
 *  - Supabase Auth guard (`signInWithPassword`, `getSession`, `onAuthStateChange`, `signOut`)
 *  - Live KPI summary cards (Total Orders, Pending, Revenue ৳, Active Menu Items)
 *  - Tab 1: Orders Management (Regular + Custom Cake orders, search, status filter,
 *           inline Supabase status dropdown, inline custom cake price quote updater)
 *  - Tab 2: Menu / Food Card Manager (Full CRUD: Add, Edit, Delete, live Available &
 *           Featured toggles, direct image upload to Supabase Storage `food-images` bucket)
 */

(function () {
    'use strict';

    const TB = window.TasteBuzzSupabase;
    const { client, isConfigured, config, formatBDT, escapeHtml, formatDateTime } = TB;

    const ORDER_STATUSES = [
        'Pending',
        'Confirmed',
        'Cooking',
        'Out for Delivery',
        'Delivered',
        'Cancelled'
    ];

    const state = {
        session: null,
        orders: [],
        menuItems: [],
        activeTab: 'orders',
        orderStatusFilter: 'All',
        orderTypeFilter: 'all',
        orderSearch: '',
        menuCatFilter: 'All',
        menuSearch: '',
        pendingDeleteId: null
    };

    const el = {
        authLoadingView: document.getElementById('auth-loading-view'),
        loginView: document.getElementById('admin-login-view'),
        dashboardView: document.getElementById('admin-dashboard-view'),
        configWarningBanner: document.getElementById('config-warning-banner'),
        loginForm: document.getElementById('admin-login-form'),
        loginEmail: document.getElementById('login-email'),
        loginPassword: document.getElementById('login-password'),
        togglePasswordBtn: document.getElementById('toggle-password-btn'),
        loginErrorBox: document.getElementById('login-error-box'),
        loginSubmitBtn: document.getElementById('login-submit-btn'),
        // Header & Stats
        adminUserEmail: document.getElementById('admin-user-email'),
        refreshDataBtn: document.getElementById('refresh-data-btn'),
        refreshDataIcon: document.getElementById('refresh-data-icon'),
        logoutBtn: document.getElementById('admin-logout-btn'),
        statTotalOrders: document.getElementById('stat-total-orders'),
        statOrdersSub: document.getElementById('stat-orders-sub'),
        statPendingOrders: document.getElementById('stat-pending-orders'),
        statTotalRevenue: document.getElementById('stat-total-revenue'),
        statActiveMenu: document.getElementById('stat-active-menu'),
        statMenuSub: document.getElementById('stat-menu-sub'),
        // Tabs
        tabBtnOrders: document.getElementById('tab-btn-orders'),
        tabBtnMenu: document.getElementById('tab-btn-menu'),
        tabPanelOrders: document.getElementById('tab-panel-orders'),
        tabPanelMenu: document.getElementById('tab-panel-menu'),
        openAddDishBtn: document.getElementById('open-add-dish-btn'),
        // Orders Controls
        orderStatusPills: document.getElementById('order-status-pills'),
        orderTypeFilter: document.getElementById('order-type-filter'),
        orderSearchInput: document.getElementById('order-search-input'),
        ordersContainer: document.getElementById('orders-list-container'),
        // Menu Controls
        adminMenuCatPills: document.getElementById('admin-menu-category-pills'),
        adminMenuSearch: document.getElementById('admin-menu-search'),
        adminMenuGrid: document.getElementById('admin-menu-grid'),
        // Dish Add/Edit Modal
        dishModal: document.getElementById('dish-modal'),
        dishModalTitle: document.getElementById('dish-modal-title'),
        closeDishModalBtn: document.getElementById('close-dish-modal-btn'),
        cancelDishModalBtn: document.getElementById('cancel-dish-modal-btn'),
        dishForm: document.getElementById('dish-form'),
        dishId: document.getElementById('dish-id'),
        dishName: document.getElementById('dish-name'),
        dishCategory: document.getElementById('dish-category'),
        dishPrice: document.getElementById('dish-price'),
        dishDescription: document.getElementById('dish-description'),
        dishImageFile: document.getElementById('dish-image-file'),
        dishImageUrl: document.getElementById('dish-image-url'),
        dishImagePreviewBox: document.getElementById('dish-image-preview-box'),
        dishAvailable: document.getElementById('dish-available'),
        dishFeatured: document.getElementById('dish-featured'),
        saveDishBtn: document.getElementById('save-dish-btn'),
        // Delete Modal
        deleteModal: document.getElementById('delete-modal'),
        deleteDishName: document.getElementById('delete-dish-name'),
        cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
        confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
        // Toast
        toastContainer: document.getElementById('admin-toast-container')
    };

    // =========================================================================
    // INIT & SUPABASE AUTH GUARD
    // =========================================================================
    document.addEventListener('DOMContentLoaded', async () => {
        bindEvents();

        if (!isConfigured || !client) {
            el.authLoadingView?.classList.add('hidden');
            el.loginView?.classList.remove('hidden');
            el.configWarningBanner?.classList.remove('hidden');
            return;
        }

        try {
            const { data, error } = await client.auth.getSession();
            if (error) throw error;
            handleAuthState(data.session);
        } catch (err) {
            console.error('Auth session error:', err);
            handleAuthState(null);
        }

        client.auth.onAuthStateChange((_event, session) => {
            handleAuthState(session);
        });
    });

    function handleAuthState(session) {
        state.session = session;
        el.authLoadingView?.classList.add('hidden');

        if (session && session.user) {
            const isAdmin = session.user.app_metadata && session.user.app_metadata.role === 'admin';
            if (!isAdmin) {
                client.auth.signOut();
                el.dashboardView?.classList.add('hidden');
                el.loginView?.classList.remove('hidden');
                showLoginError('Access denied: This account does not have TasteBuzz Admin privileges.');
                return;
            }
            el.loginView?.classList.add('hidden');
            el.dashboardView?.classList.remove('hidden');
            if (el.adminUserEmail) {
                el.adminUserEmail.textContent = session.user.email || 'Admin User';
            }
            loadAllDashboardData();
        } else {
            el.dashboardView?.classList.add('hidden');
            el.loginView?.classList.remove('hidden');
        }
    }

    // =========================================================================
    // LOGIN & LOGOUT
    // =========================================================================
    async function handleLoginSubmit(event) {
        event.preventDefault();
        hideLoginError();

        if (!isConfigured || !client) {
            showLoginError('Please configure SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js first.');
            return;
        }

        const email = el.loginEmail.value.trim();
        const password = el.loginPassword.value;

        if (!email || !password) {
            showLoginError('Please enter both your admin email and password.');
            return;
        }

        setButtonLoading(el.loginSubmitBtn, true, 'Signing in...');

        try {
            const { data, error } = await client.auth.signInWithPassword({ email, password });
            if (error) throw error;
            el.loginForm.reset();
            handleAuthState(data.session);
            showToast('Welcome back to TasteBuzz Admin!', 'success');
        } catch (err) {
            console.error('Login error:', err);
            const rawMsg = String(err && err.message ? err.message : '');
            if (rawMsg.toLowerCase().includes('failed to fetch') || rawMsg.toLowerCase().includes('networkerror')) {
                showLoginError(
                    'Cannot connect to Supabase ("Failed to fetch"). Please check your internet connection, or open your Supabase Dashboard to make sure the free-tier "tastebuzz" project is not paused (Supabase pauses free projects after 7 days of inactivity).'
                );
            } else {
                showLoginError(rawMsg || 'Invalid email or password. Please try again.');
            }
        } finally {
            setButtonLoading(el.loginSubmitBtn, false, 'Sign In to Kitchen Dashboard');
        }
    }

    async function handleLogout() {
        if (!client) return;
        await client.auth.signOut();
        state.orders = [];
        state.menuItems = [];
        showToast('Signed out securely.', 'info');
    }

    function showLoginError(msg) {
        if (!el.loginErrorBox) return;
        el.loginErrorBox.textContent = msg;
        el.loginErrorBox.classList.remove('hidden');
    }

    function hideLoginError() {
        el.loginErrorBox?.classList.add('hidden');
    }

    // =========================================================================
    // LOAD DATA FROM SUPABASE
    // =========================================================================
    async function loadAllDashboardData(showFeedback = false) {
        if (!client || !state.session) return;

        el.refreshDataIcon?.classList.add('is-spinning');
        try {
            const [ordersRes, menuRes] = await Promise.all([
                client.from('orders').select('*').order('created_at', { ascending: false }),
                client.from('menu_items').select('*').order('created_at', { ascending: false })
            ]);

            if (ordersRes.error) throw ordersRes.error;
            if (menuRes.error) throw menuRes.error;

            state.orders = ordersRes.data || [];
            state.menuItems = menuRes.data || [];

            renderSummaryStats();
            renderOrdersList();
            renderAdminMenuGrid();

            if (showFeedback) {
                showToast('Dashboard data refreshed', 'success');
            }
        } catch (err) {
            console.error('Dashboard fetch error:', err);
            showToast(`Could not load data: ${err.message || 'Check RLS policies'}`, 'error');
        } finally {
            el.refreshDataIcon?.classList.remove('is-spinning');
        }
    }

    // =========================================================================
    // SUMMARY METRICS
    // =========================================================================
    function renderSummaryStats() {
        const totalOrders = state.orders.length;
        const customCakeCount = state.orders.filter((o) => o.order_type === 'custom_cake').length;
        const pendingOrders = state.orders.filter((o) => o.status === 'Pending').length;
        const totalRevenue = state.orders
            .filter((o) => o.status !== 'Cancelled')
            .reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
        const totalMenu = state.menuItems.length;
        const activeMenu = state.menuItems.filter((m) => m.is_available).length;

        if (el.statTotalOrders) el.statTotalOrders.textContent = String(totalOrders);
        if (el.statOrdersSub) {
            el.statOrdersSub.textContent = `${totalOrders - customCakeCount} regular • ${customCakeCount} custom cake${customCakeCount === 1 ? '' : 's'}`;
        }
        if (el.statPendingOrders) el.statPendingOrders.textContent = String(pendingOrders);
        if (el.statTotalRevenue) el.statTotalRevenue.textContent = formatBDT(totalRevenue);
        if (el.statActiveMenu) el.statActiveMenu.textContent = `${activeMenu} / ${totalMenu}`;
        if (el.statMenuSub) {
            el.statMenuSub.textContent = `${activeMenu} available on live storefront`;
        }
    }

    // =========================================================================
    // TAB 1: ORDERS MANAGEMENT
    // =========================================================================
    function getStatusCssClass(status) {
        if (status === 'Out for Delivery') return 'status-Out';
        return `status-${status}`;
    }

    function renderOrdersList() {
        if (!el.ordersContainer) return;

        const q = state.orderSearch.trim().toLowerCase();
        const filtered = state.orders.filter((order) => {
            const matchStatus = state.orderStatusFilter === 'All' || order.status === state.orderStatusFilter;
            const matchType = state.orderTypeFilter === 'all' || order.order_type === state.orderTypeFilter;
            const matchSearch =
                !q ||
                String(order.order_number || '').toLowerCase().includes(q) ||
                String(order.customer_name || '').toLowerCase().includes(q) ||
                String(order.customer_phone || '').toLowerCase().includes(q) ||
                String(order.delivery_address || '').toLowerCase().includes(q);
            return matchStatus && matchType && matchSearch;
        });

        if (filtered.length === 0) {
            el.ordersContainer.innerHTML = `
                <div class="bg-white rounded-2xl border border-warmborder p-12 text-center">
                    <p class="font-serif text-xl font-bold text-charcoal">No matching orders yet</p>
                    <p class="text-sm text-slatecopy mt-1">New online orders and custom cake inquiries placed on <code>index.html</code> will appear here automatically.</p>
                </div>
            `;
            return;
        }

        el.ordersContainer.innerHTML = filtered
            .map((order, idx) => {
                const isCustomCake = order.order_type === 'custom_cake';
                const staggerDelay = Math.min(idx, 8) * 45;
                const items = Array.isArray(order.items) ? order.items : [];
                const statusOptions = ORDER_STATUSES.map(
                    (st) => `<option value="${escapeHtml(st)}" ${order.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`
                ).join('');

                const itemsHtml = isCustomCake
                    ? items
                          .map(
                              (cake) => `
                                <div class="bg-cream rounded-xl border border-warmborder p-3 text-xs space-y-1">
                                    <p class="font-bold text-charcoal">${escapeHtml(cake.flavor_theme || cake.name || 'Custom Cake')}</p>
                                    <p class="text-slatecopy">
                                        <strong>Weight:</strong> ${escapeHtml(cake.weight || 'TBD')} &nbsp;&bull;&nbsp;
                                        <strong>Event Date:</strong> ${escapeHtml(cake.event_date || 'TBD')}
                                    </p>
                                    ${
                                        cake.custom_message && cake.custom_message !== 'None'
                                            ? `<p class="text-slatecopy"><strong>Message/Inscription:</strong> ${escapeHtml(cake.custom_message)}</p>`
                                            : ''
                                    }
                                </div>
                            `
                          )
                          .join('')
                    : `
                        <ul class="divide-y divide-warmborder/70 text-xs sm:text-sm">
                            ${items
                                .map(
                                    (it) => `
                                    <li class="py-1.5 flex items-center justify-between gap-3">
                                        <span class="text-charcoal">
                                            <span class="font-bold text-amberhover">${Number(it.quantity) || 1}&times;</span>
                                            ${escapeHtml(it.name)}
                                        </span>
                                        <span class="font-semibold text-charcoal shrink-0">${formatBDT((Number(it.price) || 0) * (Number(it.quantity) || 1))}</span>
                                    </li>
                                `
                                )
                                .join('')}
                        </ul>
                    `;

                return `
                    <article class="card-stagger editorial-card-hover bg-white rounded-2xl border border-warmborder p-5 sm:p-6 shadow-sm space-y-4" style="--card-delay: ${staggerDelay}ms">
                        <!-- Top Row: Order Number, Badges, Timestamp & Inline Status Dropdown -->
                        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-warmborder">
                            <div class="flex flex-wrap items-center gap-2.5">
                                <span class="font-mono text-sm font-bold text-charcoal bg-cream border border-warmborder px-2.5 py-1 rounded-lg">
                                    ${escapeHtml(order.order_number)}
                                </span>
                                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                    isCustomCake ? 'bg-purple-100 text-purple-800' : 'bg-zinc-100 text-zinc-700'
                                }">
                                    ${isCustomCake ? 'Custom Cake' : 'Regular Order'}
                                </span>
                                <span class="status-badge ${getStatusCssClass(order.status)}">
                                    ${escapeHtml(order.status)}
                                </span>
                                <span class="text-xs text-slatecopy">${escapeHtml(formatDateTime(order.created_at))}</span>
                            </div>

                            <div class="flex items-center gap-2">
                                <label for="status-${escapeHtml(order.id)}" class="text-xs font-semibold text-slatecopy shrink-0">Status:</label>
                                <select id="status-${escapeHtml(order.id)}" data-order-status-select="${escapeHtml(order.id)}"
                                        class="tb-input !py-1.5 !px-3 !text-xs !w-auto font-semibold bg-cream">
                                    ${statusOptions}
                                </select>
                            </div>
                        </div>

                        <!-- Middle Grid: Customer Info & Items -->
                        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
                            <!-- Customer & Delivery Details -->
                            <div class="lg:col-span-5 space-y-2 text-xs sm:text-sm">
                                <p class="font-bold text-charcoal text-base">${escapeHtml(order.customer_name)}</p>
                                <p class="text-slatecopy">
                                    <span class="font-semibold text-charcoal">Phone:</span>
                                    <a href="tel:${escapeHtml(order.customer_phone)}" class="text-amberhover hover:underline font-medium">
                                        ${escapeHtml(order.customer_phone)}
                                    </a>
                                </p>
                                <p class="text-slatecopy">
                                    <span class="font-semibold text-charcoal">Delivery Area:</span>
                                    ${escapeHtml(order.delivery_address)}
                                </p>
                                <p class="text-slatecopy">
                                    <span class="font-semibold text-charcoal">Payment:</span>
                                    ${escapeHtml(order.payment_method || 'Cash on Delivery')}
                                </p>
                                ${
                                    order.notes
                                        ? `<p class="text-slatecopy bg-cream rounded-lg px-3 py-2 border border-warmborder text-xs"><strong class="text-charcoal">Notes:</strong> ${escapeHtml(order.notes)}</p>`
                                        : ''
                                }
                            </div>

                            <!-- Itemized Order & Total -->
                            <div class="lg:col-span-7 flex flex-col justify-between gap-3">
                                <div>
                                    <p class="text-[11px] font-bold uppercase tracking-wider text-slatecopy mb-2">
                                        ${isCustomCake ? 'Custom Cake Request Details' : 'Ordered Dishes'}
                                    </p>
                                    ${itemsHtml}
                                </div>

                                <div class="pt-3 border-t border-warmborder flex flex-wrap items-center justify-between gap-3">
                                    ${
                                        isCustomCake
                                            ? `
                                            <div class="flex items-center gap-2">
                                                <input type="number" min="0" step="10" value="${Number(order.total_amount) || ''}"
                                                       placeholder="Set cake quote (৳)"
                                                       data-quote-input="${escapeHtml(order.id)}"
                                                       class="tb-input !py-1.5 !px-3 !text-xs w-40" />
                                                <button type="button" data-save-quote="${escapeHtml(order.id)}"
                                                        class="px-3.5 py-1.5 rounded-full bg-charcoal text-white text-xs font-semibold hover:bg-amberhover transition-colors">
                                                    Save Quote
                                                </button>
                                            </div>
                                        `
                                            : `<span class="text-xs text-slatecopy">Online Home Kitchen Delivery</span>`
                                    }

                                    <div class="text-right ml-auto">
                                        <span class="block text-[11px] uppercase tracking-wider text-slatecopy">Total Amount</span>
                                        <span class="font-serif text-xl font-bold text-charcoal">
                                            ${isCustomCake && Number(order.total_amount) === 0 ? 'Quote Pending' : formatBDT(order.total_amount)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    async function updateOrderStatus(orderId, newStatus) {
        if (!client) return;
        try {
            const { error } = await client.from('orders').update({ status: newStatus }).eq('id', orderId);
            if (error) throw error;

            const target = state.orders.find((o) => o.id === orderId);
            if (target) target.status = newStatus;
            renderSummaryStats();
            renderOrdersList();
            showToast(`Order status updated to "${newStatus}"`, 'success');
        } catch (err) {
            console.error('Status update failed:', err);
            showToast('Failed to update order status.', 'error');
            renderOrdersList();
        }
    }

    async function updateCustomCakeQuote(orderId, amount) {
        if (!client) return;
        const parsed = Number(amount);
        if (Number.isNaN(parsed) || parsed < 0) {
            showToast('Please enter a valid non-negative amount in BDT.', 'error');
            return;
        }
        try {
            const { error } = await client.from('orders').update({ total_amount: parsed }).eq('id', orderId);
            if (error) throw error;

            const target = state.orders.find((o) => o.id === orderId);
            if (target) target.total_amount = parsed;
            renderSummaryStats();
            renderOrdersList();
            showToast(`Custom cake quote saved (${formatBDT(parsed)})`, 'success');
        } catch (err) {
            console.error('Quote update error:', err);
            showToast('Could not save quote amount.', 'error');
        }
    }

    // =========================================================================
    // TAB 2: MENU / FOOD CARD MANAGER (FULL CRUD)
    // =========================================================================
    function renderAdminMenuGrid() {
        if (!el.adminMenuGrid) return;

        const q = state.menuSearch.trim().toLowerCase();
        const filtered = state.menuItems.filter((item) => {
            const matchCat = state.menuCatFilter === 'All' || item.category === state.menuCatFilter;
            const matchSearch =
                !q ||
                item.name.toLowerCase().includes(q) ||
                item.description.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q);
            return matchCat && matchSearch;
        });

        if (filtered.length === 0) {
            el.adminMenuGrid.innerHTML = `
                <div class="col-span-full bg-white rounded-2xl border border-warmborder p-12 text-center">
                    <p class="font-serif text-xl font-bold text-charcoal">No food cards found</p>
                    <p class="text-sm text-slatecopy mt-1">Click "Add New Food Card" above to add a homemade dish or run <code>supabase/seed.sql</code>.</p>
                </div>
            `;
            return;
        }

        el.adminMenuGrid.innerHTML = filtered
            .map((item, idx) => {
                const hasImg = item.image_url && item.image_url.trim().length > 0;
                const staggerDelay = Math.min(idx, 11) * 40;
                const imgBlock = hasImg
                    ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" class="w-full h-full object-cover" onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');" />
                       <div class="hidden w-full h-full dish-fallback-canvas flex items-center justify-center text-xs font-medium text-slatecopy">Image failed to load</div>`
                    : `<div class="w-full h-full dish-fallback-canvas flex flex-col items-center justify-center p-4 text-center">
                           <span class="text-xs font-bold uppercase tracking-wider text-amberhover">${escapeHtml(item.category)}</span>
                           <span class="text-xs text-slatecopy mt-1">No photo uploaded yet</span>
                       </div>`;

                return `
                    <article class="card-stagger food-card bg-white rounded-2xl border border-warmborder overflow-hidden flex flex-col justify-between shadow-sm ${
                        item.is_available ? '' : 'opacity-75'
                    }" style="--card-delay: ${staggerDelay}ms">
                        <div>
                            <div class="aspect-[4/3] bg-cream-deep relative overflow-hidden">
                                ${imgBlock}
                                <span class="absolute top-3 left-3 bg-white/95 text-charcoal text-[11px] font-semibold px-2.5 py-1 rounded-full border border-warmborder">
                                    ${escapeHtml(item.category)}
                                </span>
                                ${
                                    !item.is_available
                                        ? `<span class="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">Hidden / Out of Stock</span>`
                                        : item.is_featured
                                        ? `<span class="absolute top-3 right-3 bg-charcoal text-gold text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">&#9733; Featured</span>`
                                        : ''
                                }
                            </div>

                            <div class="p-4 space-y-2">
                                <div class="flex items-start justify-between gap-2">
                                    <h3 class="font-serif text-lg font-bold text-charcoal leading-snug">${escapeHtml(item.name)}</h3>
                                    <span class="font-sans text-base font-bold text-charcoal shrink-0">${formatBDT(item.price)}</span>
                                </div>
                                <p class="text-xs text-slatecopy leading-relaxed line-clamp-2">${escapeHtml(item.description)}</p>
                            </div>
                        </div>

                        <div class="px-4 pb-4 pt-3 border-t border-warmborder space-y-3">
                            <!-- Live Quick Toggles -->
                            <div class="flex items-center justify-between gap-2 text-xs">
                                <label class="inline-flex items-center gap-2 cursor-pointer">
                                    <span class="tb-switch">
                                        <input type="checkbox" data-toggle-available="${escapeHtml(item.id)}" ${item.is_available ? 'checked' : ''} />
                                        <span class="tb-switch-track"></span>
                                    </span>
                                    <span class="font-medium text-slatecopy">Available</span>
                                </label>

                                <label class="inline-flex items-center gap-2 cursor-pointer">
                                    <span class="tb-switch">
                                        <input type="checkbox" data-toggle-featured="${escapeHtml(item.id)}" ${item.is_featured ? 'checked' : ''} />
                                        <span class="tb-switch-track"></span>
                                    </span>
                                    <span class="font-medium text-slatecopy">Featured</span>
                                </label>
                            </div>

                            <!-- Edit / Delete Actions -->
                            <div class="flex items-center gap-2 pt-1">
                                <button type="button" data-edit-dish="${escapeHtml(item.id)}"
                                        class="flex-1 py-2 px-3 rounded-full border border-warmborder text-xs font-semibold text-charcoal hover:border-charcoal hover:bg-cream transition-colors">
                                    Edit Card
                                </button>
                                <button type="button" data-delete-dish="${escapeHtml(item.id)}"
                                        class="py-2 px-3.5 rounded-full border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-600 hover:text-white transition-colors">
                                    Delete
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    async function toggleMenuField(dishId, field, value) {
        if (!client) return;
        try {
            const { error } = await client.from('menu_items').update({ [field]: value }).eq('id', dishId);
            if (error) throw error;

            const item = state.menuItems.find((m) => m.id === dishId);
            if (item) item[field] = value;
            renderSummaryStats();
            renderAdminMenuGrid();
            showToast(
                field === 'is_available'
                    ? value
                        ? 'Dish is now visible on public menu'
                        : 'Dish hidden from public menu'
                    : value
                    ? 'Dish added to House Favorite Spotlight'
                    : 'Dish removed from Spotlight',
                'success'
            );
        } catch (err) {
            console.error('Toggle update error:', err);
            showToast('Could not update dish status.', 'error');
            renderAdminMenuGrid();
        }
    }

    // =========================================================================
    // ADD / EDIT DISH MODAL & SUPABASE STORAGE IMAGE UPLOAD
    // =========================================================================
    function openDishModal(dish = null) {
        el.dishForm.reset();
        el.dishId.value = dish ? dish.id : '';
        el.dishName.value = dish ? dish.name : '';
        el.dishCategory.value = dish ? dish.category : 'Homestyle Meals';
        el.dishPrice.value = dish ? Number(dish.price) : '';
        el.dishDescription.value = dish ? dish.description : '';
        el.dishImageUrl.value = dish ? dish.image_url || '' : '';
        el.dishAvailable.checked = dish ? Boolean(dish.is_available) : true;
        el.dishFeatured.checked = dish ? Boolean(dish.is_featured) : false;

        el.dishModalTitle.textContent = dish ? 'Edit Food Card' : 'Add New Food Card';
        setButtonLoading(el.saveDishBtn, false, dish ? 'Save Changes' : 'Create Food Card');
        updateImagePreview(dish ? dish.image_url : '');

        el.dishModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeDishModal() {
        el.dishModal?.classList.add('hidden');
        document.body.style.overflow = '';
    }

    function updateImagePreview(src) {
        if (!el.dishImagePreviewBox) return;
        if (src && String(src).trim()) {
            el.dishImagePreviewBox.innerHTML = `<img src="${escapeHtml(src)}" alt="Preview" class="w-full h-full object-cover" onerror="this.parentElement.textContent='Invalid Image'" />`;
        } else {
            el.dishImagePreviewBox.textContent = 'No Photo';
        }
    }

    async function uploadImageToSupabase(file) {
        const bucket = config.STORAGE_BUCKET || 'food-images';
        const maxSize = 5 * 1024 * 1024; // 5 MB
        if (file.size > maxSize) {
            throw new Error('Image must be 5 MB or smaller.');
        }

        const ext = (file.name.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanBase = file.name
            .replace(/\.[^/.]+$/, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .slice(0, 32);
        const filePath = `dishes/${Date.now()}-${cleanBase || 'dish'}.${ext}`;

        const { error: uploadError } = await client.storage.from(bucket).upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
        });

        if (uploadError) throw uploadError;

        const { data: urlData } = client.storage.from(bucket).getPublicUrl(filePath);
        if (!urlData || !urlData.publicUrl) {
            throw new Error('Image uploaded, but public URL could not be generated.');
        }
        return urlData.publicUrl;
    }

    async function handleDishFormSubmit(event) {
        event.preventDefault();
        if (!client) return;

        const editId = el.dishId.value.trim();
        const name = el.dishName.value.trim();
        const category = el.dishCategory.value;
        const price = Number(el.dishPrice.value);
        const description = el.dishDescription.value.trim();
        const is_available = el.dishAvailable.checked;
        const is_featured = el.dishFeatured.checked;
        let image_url = el.dishImageUrl.value.trim();

        if (!name || !description || Number.isNaN(price) || price < 0) {
            showToast('Please enter a valid dish name, description, and price.', 'error');
            return;
        }

        setButtonLoading(el.saveDishBtn, true, 'Saving...');

        try {
            // Upload new file to Supabase Storage if selected
            const file = el.dishImageFile.files && el.dishImageFile.files[0];
            if (file) {
                setButtonLoading(el.saveDishBtn, true, 'Uploading Photo...');
                image_url = await uploadImageToSupabase(file);
            }

            const payload = {
                name,
                category,
                price,
                description,
                image_url: image_url || null,
                is_available,
                is_featured
            };

            if (editId) {
                const { error } = await client.from('menu_items').update(payload).eq('id', editId);
                if (error) throw error;
                showToast(`Updated "${name}" successfully!`, 'success');
            } else {
                const { error } = await client.from('menu_items').insert([payload]);
                if (error) throw error;
                showToast(`Added "${name}" to your TasteBuzz menu!`, 'success');
            }

            closeDishModal();
            await loadAllDashboardData(false);
        } catch (err) {
            console.error('Dish save error:', err);
            showToast(`Save failed: ${err.message || 'Check Storage/RLS setup'}`, 'error');
        } finally {
            setButtonLoading(el.saveDishBtn, false, editId ? 'Save Changes' : 'Create Food Card');
        }
    }

    // =========================================================================
    // DELETE DISH MODAL
    // =========================================================================
    function openDeleteModal(dishId) {
        const item = state.menuItems.find((m) => m.id === dishId);
        if (!item) return;
        state.pendingDeleteId = dishId;
        if (el.deleteDishName) el.deleteDishName.textContent = item.name;
        el.deleteModal?.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeDeleteModal() {
        state.pendingDeleteId = null;
        el.deleteModal?.classList.add('hidden');
        document.body.style.overflow = '';
    }

    async function confirmDeleteDish() {
        if (!client || !state.pendingDeleteId) return;
        const dishId = state.pendingDeleteId;
        el.confirmDeleteBtn.disabled = true;
        el.confirmDeleteBtn.textContent = 'Deleting...';

        try {
            const { error } = await client.from('menu_items').delete().eq('id', dishId);
            if (error) throw error;
            state.menuItems = state.menuItems.filter((m) => m.id !== dishId);
            renderSummaryStats();
            renderAdminMenuGrid();
            closeDeleteModal();
            showToast('Food card deleted from menu.', 'info');
        } catch (err) {
            console.error('Delete dish error:', err);
            showToast('Could not delete food card.', 'error');
        } finally {
            el.confirmDeleteBtn.disabled = false;
            el.confirmDeleteBtn.textContent = 'Delete Dish';
        }
    }

    // =========================================================================
    // TAB SWITCHING & HELPERS
    // =========================================================================
    function switchTab(tabName) {
        state.activeTab = tabName;
        const isOrders = tabName === 'orders';

        el.tabPanelOrders?.classList.toggle('hidden', !isOrders);
        el.tabPanelMenu?.classList.toggle('hidden', isOrders);

        const activePanel = isOrders ? el.tabPanelOrders : el.tabPanelMenu;
        if (activePanel) {
            activePanel.classList.remove('tab-fade-in');
            void activePanel.offsetWidth;
            activePanel.classList.add('tab-fade-in');
        }

        el.tabBtnOrders?.classList.toggle('bg-charcoal', isOrders);
        el.tabBtnOrders?.classList.toggle('text-white', isOrders);
        el.tabBtnOrders?.classList.toggle('text-slatecopy', !isOrders);
        el.tabBtnOrders?.classList.toggle('hover:text-charcoal', !isOrders);

        el.tabBtnMenu?.classList.toggle('bg-charcoal', !isOrders);
        el.tabBtnMenu?.classList.toggle('text-white', !isOrders);
        el.tabBtnMenu?.classList.toggle('text-slatecopy', isOrders);
        el.tabBtnMenu?.classList.toggle('hover:text-charcoal', isOrders);
    }

    function setButtonLoading(btn, isLoading, labelText) {
        if (!btn) return;
        btn.disabled = isLoading;
        btn.classList.toggle('opacity-70', isLoading);
        const span = btn.querySelector('span');
        if (span) span.textContent = labelText;
    }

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
            type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-red-500' : 'bg-gold';

        toast.className = `toast-item pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-xl text-xs sm:text-sm font-medium ${accentClass}`;
        toast.innerHTML = `<span class="w-2 h-2 rounded-full shrink-0 ${dotClass}"></span><span>${escapeHtml(message)}</span>`;
        el.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            setTimeout(() => toast.remove(), 260);
        }, 3200);
    }

    // =========================================================================
    // EVENT BINDINGS
    // =========================================================================
    function bindEvents() {
        // Login Form
        el.loginForm?.addEventListener('submit', handleLoginSubmit);
        el.togglePasswordBtn?.addEventListener('click', () => {
            const isHidden = el.loginPassword.type === 'password';
            el.loginPassword.type = isHidden ? 'text' : 'password';
            el.togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
        });

        // Header Buttons
        el.logoutBtn?.addEventListener('click', handleLogout);
        el.refreshDataBtn?.addEventListener('click', () => loadAllDashboardData(true));

        // Tab Switching
        el.tabBtnOrders?.addEventListener('click', () => switchTab('orders'));
        el.tabBtnMenu?.addEventListener('click', () => switchTab('menu'));

        // Orders Filters
        el.orderStatusPills?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-order-status]');
            if (!btn) return;
            state.orderStatusFilter = btn.getAttribute('data-order-status');
            el.orderStatusPills.querySelectorAll('.filter-pill').forEach((p) => {
                p.classList.toggle('active', p === btn);
            });
            renderOrdersList();
        });

        el.orderTypeFilter?.addEventListener('change', (e) => {
            state.orderTypeFilter = e.target.value;
            renderOrdersList();
        });

        el.orderSearchInput?.addEventListener('input', (e) => {
            state.orderSearch = e.target.value || '';
            renderOrdersList();
        });

        // Orders Delegated Inline Status Change & Custom Cake Quote Save
        el.ordersContainer?.addEventListener('change', (e) => {
            const select = e.target.closest('[data-order-status-select]');
            if (select) {
                updateOrderStatus(select.getAttribute('data-order-status-select'), select.value);
            }
        });

        el.ordersContainer?.addEventListener('click', (e) => {
            const saveQuoteBtn = e.target.closest('[data-save-quote]');
            if (!saveQuoteBtn) return;
            const orderId = saveQuoteBtn.getAttribute('data-save-quote');
            const input = el.ordersContainer.querySelector(`[data-quote-input="${CSS.escape(orderId)}"]`);
            if (input) {
                updateCustomCakeQuote(orderId, input.value);
            }
        });

        // Menu Filters
        el.adminMenuCatPills?.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-admin-cat]');
            if (!btn) return;
            state.menuCatFilter = btn.getAttribute('data-admin-cat');
            el.adminMenuCatPills.querySelectorAll('.filter-pill').forEach((p) => {
                p.classList.toggle('active', p === btn);
            });
            renderAdminMenuGrid();
        });

        el.adminMenuSearch?.addEventListener('input', (e) => {
            state.menuSearch = e.target.value || '';
            renderAdminMenuGrid();
        });

        // Menu Grid Delegated Actions (Toggles, Edit, Delete)
        el.adminMenuGrid?.addEventListener('change', (e) => {
            const avail = e.target.closest('[data-toggle-available]');
            if (avail) {
                toggleMenuField(avail.getAttribute('data-toggle-available'), 'is_available', avail.checked);
                return;
            }
            const feat = e.target.closest('[data-toggle-featured]');
            if (feat) {
                toggleMenuField(feat.getAttribute('data-toggle-featured'), 'is_featured', feat.checked);
            }
        });

        el.adminMenuGrid?.addEventListener('click', (e) => {
            const editBtn = e.target.closest('[data-edit-dish]');
            if (editBtn) {
                const dish = state.menuItems.find((m) => m.id === editBtn.getAttribute('data-edit-dish'));
                if (dish) openDishModal(dish);
                return;
            }

            const deleteBtn = e.target.closest('[data-delete-dish]');
            if (deleteBtn) {
                openDeleteModal(deleteBtn.getAttribute('data-delete-dish'));
            }
        });

        // Add/Edit Modal Events
        el.openAddDishBtn?.addEventListener('click', () => {
            switchTab('menu');
            openDishModal(null);
        });
        el.closeDishModalBtn?.addEventListener('click', closeDishModal);
        el.cancelDishModalBtn?.addEventListener('click', closeDishModal);
        el.dishModal?.addEventListener('click', (e) => {
            if (e.target === el.dishModal) closeDishModal();
        });
        el.dishForm?.addEventListener('submit', handleDishFormSubmit);

        el.dishImageFile?.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                const objectUrl = URL.createObjectURL(file);
                updateImagePreview(objectUrl);
            }
        });

        el.dishImageUrl?.addEventListener('input', (e) => {
            if (!el.dishImageFile.files || !el.dishImageFile.files.length) {
                updateImagePreview(e.target.value.trim());
            }
        });

        // Delete Modal Events
        el.cancelDeleteBtn?.addEventListener('click', closeDeleteModal);
        el.confirmDeleteBtn?.addEventListener('click', confirmDeleteDish);
        el.deleteModal?.addEventListener('click', (e) => {
            if (e.target === el.deleteModal) closeDeleteModal();
        });

        // ESC closes modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeDishModal();
                closeDeleteModal();
            }
        });
    }
})();
