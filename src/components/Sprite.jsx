// SVG-спрайт из КР №3–4: иконки описаны один раз и подключаются через <use href="#id">.
export default function Sprite() {
  return (
    <svg className="svg-sprite" aria-hidden="true" focusable="false">
      <symbol id="logo-mark" viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="16" fill="#10161e" stroke="#33445a" strokeWidth="2"/><g fill="#ffb547"><rect x="10" y="20" width="8" height="4" rx="1"/><rect x="10" y="30" width="8" height="4" rx="1"/><rect x="10" y="40" width="8" height="4" rx="1"/><rect x="46" y="20" width="8" height="4" rx="1"/><rect x="46" y="30" width="8" height="4" rx="1"/><rect x="46" y="40" width="8" height="4" rx="1"/></g><rect x="18" y="14" width="28" height="36" rx="5" fill="#3cf2c8"/><circle cx="25" cy="21" r="2.6" fill="#03140f"/><path d="M27 42V28h6a4.5 4.5 0 0 1 0 9h-6" fill="none" stroke="#03140f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      <symbol id="icon-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></symbol>
      <symbol id="icon-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></symbol>
      <symbol id="icon-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></symbol>
      <symbol id="icon-bolt" viewBox="0 0 24 24"><path d="M13 3L5 13h6l-1 8 8-10h-6z"/></symbol>
      <symbol id="icon-support" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></symbol>
      <symbol id="icon-return" viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/></symbol>
      <symbol id="icon-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></symbol>
      <symbol id="icon-phone" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></symbol>
      <symbol id="icon-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
      <symbol id="icon-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></symbol>
      <symbol id="icon-telegram" viewBox="0 0 24 24"><path d="M21 4L3 11l6 2.5M21 4l-3 16-9-6.5M21 4L9 13.5V19l3-3.5"/></symbol>
      <symbol id="icon-vk" viewBox="0 0 24 24"><path d="M3 7c.5 6 4 10 9.5 10h.5v-3.5c2 .2 3.4 1.6 4 3.5H20c-.8-2.6-2.7-4.3-4-5 1.3-.8 3-2.6 3.5-5h-2.8c-.6 2-2.2 3.8-3.7 4V7h-3v7c-1.8-.4-3.6-2.6-3.7-7z"/></symbol>
      <symbol id="icon-youtube" viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/></symbol>
      <symbol id="icon-github" viewBox="0 0 24 24"><path d="M9 19c-4 1.3-4-2-6-2.5m12 4.5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></symbol>
      <symbol id="icon-send" viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2-7z"/></symbol>
      <symbol id="icon-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></symbol>
      <symbol id="icon-heart" viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.4 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/></symbol>
      <symbol id="icon-chip" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/><circle cx="10" cy="10" r=".8" fill="currentColor"/></symbol>
      <symbol id="icon-board" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M5 8h10M5 10h10"/><rect x="7" y="12" width="5" height="4" rx=".5"/><path d="M21.5 10h-3v5h3"/><circle cx="4.5" cy="17" r=".7" fill="currentColor"/></symbol>
      <symbol id="icon-sensor" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 12h1.5l1.5-3 2 6 1.5-3H16"/><path d="M9 18h6"/></symbol>
      <symbol id="icon-breadboard" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 12h18"/><path d="M7 8.5h.01M10 8.5h.01M13 8.5h.01M16 8.5h.01M7 15.5h.01M10 15.5h.01M13 15.5h.01M16 15.5h.01"/><path d="M7 8.5c0 4 9 3 9 7"/></symbol>
      <symbol id="icon-pay-card" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.5h19M6.5 15h4"/></symbol>
      <symbol id="icon-pay-cash" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></symbol>
      <symbol id="icon-pay-invoice" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2.5h9l4 4v15H6z"/><path d="M15 2.5v4h4M10 11h3.5a2 2 0 0 1 0 4H10v-5.5M9 17h5M9 15h4"/></symbol>
      <symbol id="icon-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></symbol>
      <symbol id="icon-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></symbol>
    </svg>
  );
}
