/**
 * TasteBuzz — Shared Supabase Client Initialization & Helpers
 * ===========================================================
 * Loads after `@supabase/supabase-js` CDN and `js/config.js`.
 */

(function () {
    const cfg = window.TASTEBUZZ_CONFIG || {};

    function isValidUrl(value) {
        if (!value || typeof value !== 'string') return false;
        if (value.includes('YOUR_SUPABASE_URL')) return false;
        try {
            const parsed = new URL(value);
            return parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
            return false;
        }
    }

    function isValidKey(value) {
        return Boolean(
            value &&
            typeof value === 'string' &&
            !value.includes('YOUR_SUPABASE_ANON_KEY') &&
            value.trim().length > 20
        );
    }

    const isConfigured = isValidUrl(cfg.SUPABASE_URL) && isValidKey(cfg.SUPABASE_ANON_KEY);

    let supabaseClient = null;
    if (isConfigured && window.supabase && typeof window.supabase.createClient === 'function') {
        supabaseClient = window.supabase.createClient(
            cfg.SUPABASE_URL.trim(),
            cfg.SUPABASE_ANON_KEY.trim()
        );
    }

    /**
     * Format a number as Bangladeshi Taka (e.g. ৳ 1,250)
     */
    function formatBDT(amount) {
        const num = Number(amount) || 0;
        const formatted = Number.isInteger(num)
            ? num.toLocaleString('en-BD')
            : num.toLocaleString('en-BD', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
        return `${cfg.CURRENCY_SYMBOL || '৳'} ${formatted}`;
    }

    /**
     * Generate a clean human-readable unique Order ID (e.g. TB-20261204-4821)
     */
    function generateOrderNumber(prefix = 'TB') {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const rand = String(Math.floor(1000 + Math.random() * 9000));
        return `${prefix}-${yyyy}${mm}${dd}-${rand}`;
    }

    /**
     * Build a WhatsApp chat URL with optional pre-filled message.
     * Returns null if the placeholder WhatsApp number has not been replaced yet.
     */
    function buildWhatsAppUrl(message = '') {
        const raw = String(cfg.WHATSAPP_NUMBER || '').trim();
        const digits = raw.replace(/\D/g, '');
        if (!digits || raw.includes('INSERT_WHATSAPP_NUMBER')) {
            return null;
        }
        const base = `https://wa.me/${digits}`;
        return message ? `${base}?text=${encodeURIComponent(message)}` : base;
    }

    /**
     * Safe HTML escaping for rendering user-supplied or DB strings into templates
     */
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Format ISO timestamp cleanly for display
     */
    function formatDateTime(isoString) {
        if (!isoString) return '—';
        try {
            const date = new Date(isoString);
            return new Intl.DateTimeFormat('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(date);
        } catch {
            return isoString;
        }
    }

    window.TasteBuzzSupabase = {
        client: supabaseClient,
        isConfigured,
        config: cfg,
        formatBDT,
        generateOrderNumber,
        buildWhatsAppUrl,
        escapeHtml,
        formatDateTime
    };
})();
