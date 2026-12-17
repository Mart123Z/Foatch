const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const IconJournal = () => (<svg {...base}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>);
export const IconPlus = (p) => (<svg {...base} strokeWidth={2.4} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconSettings = () => (<svg {...base}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></svg>);
export const IconBack = () => (<svg {...base}><path d="M15 18l-6-6 6-6" /></svg>);
export const IconNext = () => (<svg {...base}><path d="M9 18l6-6-6-6" /></svg>);
export const IconCamera = () => (<svg {...base} width={18} height={18}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>);
export const IconImage = () => (<svg {...base} width={18} height={18}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>);
export const IconMic = () => (<svg {...base} width={20} height={20}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" /></svg>);
export const IconSpark = () => (<svg {...base} width={20} height={20}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></svg>);
export const IconHeart = () => (<svg {...base} width={20} height={20} stroke="#C0392B"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></svg>);
export const IconX = () => (<svg {...base} width={16} height={16}><path d="M18 6L6 18M6 6l12 12" /></svg>);
export const IconLogo = () => (
  <svg width={40} height={40} viewBox="195 195 634 634" fill="none" stroke="currentColor" strokeWidth={70} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M418.05 708.28A242 242 0 1 1 643.61 643.61L793.51 793.51" />
    <path d="M230.49 472.49H490.49" />
  </svg>
);
export const IconChevronDown = () => (<svg {...base} width={22} height={22} strokeWidth={2.4}><path d="M6 9l6 6 6-6" /></svg>);
export const IconRecipes = () => (<svg {...base}><path d="M5 11h14a7 7 0 0 1-14 0z" /><path d="M3 11h18M9 7c0-1.5 1-2 1-3.5M13 7c0-1.5 1-2 1-3.5" /></svg>);
export const IconClock = () => (<svg {...base} width={14} height={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const IconBookmark = ({ filled }) => (<svg {...base} width={20} height={20} fill={filled ? 'currentColor' : 'none'}><path d="M6 3h12v18l-6-4-6 4z" /></svg>);
export const IconSearch = () => (<svg {...base} width={18} height={18}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>);
export const IconCalendar = () => (<svg {...base}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2" /></svg>);
export const IconCart = () => (<svg {...base}><path d="M3 4h2.2l2.4 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.4L21 8H6.2" /><circle cx="10" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" /></svg>);
export const IconShare = () => (<svg {...base} width={18} height={18}><path d="M12 3v12M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>);
export const IconCheck = () => (<svg {...base} width={16} height={16} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
