/* Ícones SVG. */
/* -- SVG -- */
function svgScissors(sz){ return '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:'+sz+'px;height:'+sz+'px;"><circle cx="14" cy="14" r="6" stroke="currentColor" stroke-width="2.5"/><circle cx="14" cy="34" r="6" stroke="currentColor" stroke-width="2.5"/><path d="M18 18L40 40M40 8L18 30" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>'; }
function svgLock(sz){ return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'; }


/* ── ÍCONES (traço fino, sem emoji) ── */
const ICONS={
lock:'<rect x="3.5" y="10.5" width="17" height="10.5" rx="2.2"/><path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5"/>',
bell:'<path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.2 7.5-2.2 7.5h16.4S18 14.5 18 8.5"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
userok:'<path d="M15.5 20.5v-1.8a3.6 3.6 0 0 0-3.6-3.6H6.1a3.6 3.6 0 0 0-3.6 3.6v1.8"/><circle cx="9" cy="7.5" r="3.6"/><path d="M16.2 11.6l1.9 1.9 3.6-3.8"/>',
userx:'<path d="M15.5 20.5v-1.8a3.6 3.6 0 0 0-3.6-3.6H6.1a3.6 3.6 0 0 0-3.6 3.6v1.8"/><circle cx="9" cy="7.5" r="3.6"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
calendar:'<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/>',
money:'<path d="M12 2.5v19"/><path d="M17 6.5H9.6a3.4 3.4 0 0 0 0 6.8h4.8a3.4 3.4 0 0 1 0 6.8H6"/>',
user:'<path d="M20 21v-1.8a4.2 4.2 0 0 0-4.2-4.2H8.2A4.2 4.2 0 0 0 4 19.2V21"/><circle cx="12" cy="7" r="4"/>',
users:'<path d="M17 21v-1.8a4.2 4.2 0 0 0-4.2-4.2H6.2A4.2 4.2 0 0 0 2 19.2V21"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-1.8a4.2 4.2 0 0 0-3.2-4.06M16 3.3a4.2 4.2 0 0 1 0 7.4"/>',
scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.6 8.6L11 11"/>',
link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12.2 19"/>',
home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
alert:'<path d="M12 9v5M12 17.4v.01"/><path d="M10.3 3.9 2.4 17.4A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3.1L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
check:'<path d="M4 12.5 9.5 18 20 6.5"/>',
chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16.2 16.2"/>',
ticket:'<path d="M3 9.5V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v3a2.5 2.5 0 0 0 0 5v3a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-3a2.5 2.5 0 0 0 0-5z"/><path d="M13 8.5v1.8M13 13.7v1.8"/>',
phone:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.8 18.4h2.4"/>',
mail:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7.5l9 6 9-6"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 4v5h-5"/>',
up:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
down:'<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
flat:'<path d="M4 12h16"/><path d="M16 8l4 4-4 4"/>',
pin:'<path d="M12 21s7-5.8 7-11a7 7 0 1 0-14 0c0 5.2 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
message:'<path d="M20.5 11.6a8.3 8.3 0 0 1-8.9 8.3 9 9 0 0 1-3.9-.9L3.5 20.5l1.5-4.2a8.3 8.3 0 0 1-.9-3.8 8.3 8.3 0 0 1 8.3-8.3h.5a8.3 8.3 0 0 1 7.6 7.4z"/>',
star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>',
coffee:'<path d="M4 9h13v6.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M7.5 3v2.5M11.5 3v2.5"/>',
ban:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
chevron:'<path d="M9 5l7 7-7 7"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
box:'<path d="M21 8.4 12 3.3 3 8.4v7.2l9 5.1 9-5.1z"/><path d="M3 8.4l9 5.1 9-5.1M12 13.5V20.7"/>',
cart:'<circle cx="9.5" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2.5 3.5h2.7l2.4 12.1h11.1l2.2-8.7H6.1"/>',
heart:'<path d="M20.4 5.6a5.2 5.2 0 0 0-7.4 0L12 6.6l-1-1a5.2 5.2 0 0 0-7.4 7.4l1 1L12 21l7.4-7.4 1-1a5.2 5.2 0 0 0 0-7.4z"/>',
share:'<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 13.3l7.4 4.4M15.7 6.3 8.3 10.7"/>',
qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
nav:'<path d="M3 11 21 3l-8 18-2-8z"/>',
inbox:'<path d="M3 12h5l1.5 3h5L16 12h5"/><path d="M4.6 5.4 3 12v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6l-1.6-6.6A2 2 0 0 0 17.5 4h-11a2 2 0 0 0-1.9 1.4z"/>'
};
function ic(n,sz,cls){return '<svg class="ic'+(cls?' '+cls:'')+'" width="'+(sz||16)+'" height="'+(sz||16)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[n]||'')+'</svg>';}
function skel(n,cls){var o='';for(var i=0;i<(n||3);i++)o+='<div class="sk '+(cls||'sk-row')+'"></div>';return o;}

