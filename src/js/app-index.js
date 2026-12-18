/* ---------- فهرس البحث (قبل إضافة الأزرار) ---------- */
var items=$$("#main .ch:not(.util) .card, #main .ch:not(.util) .panel");
items.forEach(function(el){el._t=norm(el.textContent);});
