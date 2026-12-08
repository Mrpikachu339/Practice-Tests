/* Shared authentication, user management, progress sync and score statistics.
   Include this file (as a normal script) before a page's own inline script.
   Pages can use:
     PTAuth.init({ onUnlock(session), onLock() })
     PTAuth.openSettings() / PTAuth.setTheme(id)
     PTProgress.create({ testId, total, catalog, get(), set(state) })
     PTProgress.rows()    -> { [test_id]: answers object (includes __stats) }
     PTProgress.counts()  -> { [test_id]: answeredCount }
     PTProgress.setLaunchFilter(testId, filter) / takeLaunchFilter(testId)
   All styling is injected here as #pt-auth-styles; no external CSS is required.
   Sessions live only in localStorage. Retry filters live in sessionStorage.
   Usernames never go into the URL. */
(function(){
'use strict';

var SUPABASE_URL='https://klwqlynfphckzelrvwbn.supabase.co';
var ANON_KEY='sb_publishable_IQfBO2HpBPnWFx9NTb_-tA_-JGg0uKu';
var K_USER='pt_session_user', K_ROLE='pt_session_role';
var SAVED='Saved to cloud \u2713', SYNCING='Syncing...';
var HELP='Need to sign up or forgot your password? Contact Big P.';
var NOT_FOUND='Username not found. To sign up, contact Big P.';

/* Hand-maintained changelog. Only edit this list when explicitly asked. */
var PT_UPDATES=[
  {version:'v1.8',date:'Dec 8, 2026',title:'Pre-Calculus 12 Launch, Momentum & Collisions 2, Exam Diagrams & UI Polish',
   items:[
    '📐 Pre-Calculus 12 — Trig Equations (31 Qs) + Formula Sheet: Launched Pre-Calculus 12 with the full Trig Equations exam set (`26` multiple-choice + `5` written-response questions) and embedded the Trig Identities Formula Sheet in `Tools → Formulas` (auto-opening first on Pre-Calc tests).',
    '🚀 Physics 12 — Momentum & Collisions 2 (23 Qs): Added the full Momentum, Impulse & Collisions practice set (`14` Momentum & Impulse + `9` Collisions problems) with step-by-step worked solutions.',
    '🖼️ Authentic Exam Diagrams: Upgraded Physics 12 Energy & Momentum figures with crisp, zoomable original exam diagrams.',
    '🎯 Smarter Floating Controls & Theme Readability: Moved `🎲 Random Q` and `Next Unanswered` to the bottom-left, set `Next Unanswered` to appear only after you answer a question, and boosted button font contrast across all themes.'
   ]},
  {version:'v1.7',date:'Dec 6, 2026',title:'New Biology 12 & Physics 12 Tests, Enhanced Haptics & Top Bar Polish',
   items:[
    '🧬 Biology 12 — Excretory System (75 Qs): Added the full Provincial Exam practice test (`70` multiple-choice + `5` written-response questions) with worked solutions, data tables, and custom anatomical & graph diagrams.',
    '⚡ Physics 12 — Energy & Momentum (42 Qs): Added the full Provincial Examination Assignment (`30` multiple-choice + `12` multi-part written-response questions) with vector diagrams, graphs, and complete worked solutions.',
    '📳 Enhanced Tactile Haptics: Expanded tactile haptic feedback across interactive buttons, choices, confetti bursts, and sound cues.',
    '✨ Cleaner Top Bar: Removed the `Difficulty` and `Navigator` buttons from the top navigation bar for a cleaner, streamlined layout.'
   ]},
  {version:'v1.6.1-HotFix',date:'Nov 29, 2026',title:'HotFix: Official Pikachu Intro, Phone Layout, 27 Themes & Cleaner Workspace',
   items:[
    '⚡ Theme-Matched Intro & Official Pikachu: Added the theme-styled "⚡ Click to Bestow the Greatness" launch button with reliable intro audio, official Pikachu vector art, a "Mute Intro Audio" toggle in Settings, and authenticated-only session playback (never interrupting returns from tests).',
    '📱 Phone Layout, Single-Tap Haptics & Sound Sync: Added full safe-area clearance, a single-row lineless top bar (`Saved to cloud` → `Pattern Requests` → `Updates` → `User` → `Settings`) with `‹` / `›` auto-scroll arrows, single-tap forwarding on mobile controls, and iOS Taptic Engine haptics synced with sound effects.',
    '🎨 27 Overhauled Themes, Custom Pattern Requests & Avatars: Redesigned all 27 themes with bold, unique game & anime-inspired SVG artwork, added a "Pattern Idea / Suggestion" box in Custom Themes with an Admin "Pattern Requests" delivery & notification system, merged "Avatar Emoji" to support any emoji with one-time per-account onboarding, and made the sticky Settings header 80% opaque.',
    '🧹 Cleaner Workspace & Formulas: Simplified Main Menu test cards to show "Overall" progress cleanly, removed redundant tip banners and top progress lines, fixed Updates modal scrolling on small screens, and made "Tools → Formulas" auto-open the active test\'s subject one accordion at a time.'
   ]},
  {version:'v1.6',date:'Nov 28, 2026',title:'10 Practice Tests, 27 Patterned Themes, Study Mix & Smart Review Tools',
   items:[
    'Added 8 new practice tests across Chemistry 12 (all 5 Hebden units + Periodic Table & Data Tables in Tools), AP Calculus, and Computer Programming 12 (Java Units 1 & 2).',
    'Redesigned home into a Subject Hub with global search, Pinned Favorites, Compact view, Daily Goal tracker, Study Mix Builder, My Notes notebook, and unlockable Badges.',
    'Upgraded mastery gauges with an outer Completion % ring, split green/red accuracy inner ring, and one-click Drill Weakest Topic buttons.',
    'Added 27 categorized themes with unique background textures, a 3-color Custom Theme Builder with share codes, Surprise Me dice, and custom nickname & avatar emojis.',
    'Added interactive Question Difficulty tagging (Easy / Shaky / Tough pop-up with Stop Asking toggle), Question Navigator Grid, Shuffle Questions/Choices, and Unanswered Only filter.',
    'Added Focus/Zen Mode (Z), keyboard shortcut guide (?), floating Random Q / Top / Next Unanswered pills, Clear Wrong Answers Only, and End-of-Test celebration banners.',
    'Added Reading Text Size (90%–115%), Instant Feedback toggle, Auto-Advance, Celebrations Level, louder Web Audio with Volume Slider, and Duolingo-style phone haptics.',
    'Added a Smash Bros-style Pikachu Thunderbolt startup intro animation with theme-adaptive lighting, frame-synced phone vibrations, synthesized thunder audio, and an Intro On/Off toggle in Settings.'
   ]},
  {version:'v1.5',date:'Nov 26, 2026',title:'Themes, Cloud Sync, Review Tools & Visual Overhaul',
   note:'Note: Earlier updates (v1.0–v1.4) were not recorded.',
   items:[
    'Full-screen account login gate with first-time password creation, theme-matched styling, and admin password resets.',
    'Automatic cross-device cloud sync for answers, written self-grades, flagged questions, and personal notes.',
    'New Settings modal (⚙️) with 8 color themes (Ember Dark default, Midnight Ocean, Daylight Light, Mono Minimal, Synthwave, Matcha Forest, Big Poop, and Golden Hour), confetti toggle, and test resets.',
    'Streamlined top bar with capitalized display names and clean distraction-free home layout.',
    'Detailed Correct / Incorrect / % breakdowns overall, by Question Format (MCQ & Written), and by System / Topic.',
    'Targeted Retry Incorrect mode, Review Flagged filter, and Continue Where You Left Off auto-scroll.',
    'Per-question personal study notes, laptop keyboard shortcuts (A–D, F, N/P), and upgraded Formula Sheet zoom controls.',
    'Glassmorphic visual overhaul with animated mastery rings, drifting ambient glows, evolving streak badges, and confetti celebrations.',
    'Subtle synthesized Web Audio sound effects for right/wrong answers, streak milestones, flags, and theme switches (with a Sounds toggle in Settings).'
  ]}
];
var WRONG_PASSWORD='Incorrect password. Need a reset? Contact Big P.';

/* Twenty-seven hand-picked themes. The same presets are installed in <head> on each
   page so data-pt-theme is set before first paint; auth.js reuses them here. */
var THEME_ORDER=['ember','midnight','light','minimal','synthwave','forest','bigpoop','goldenhour','amongus','persona5','gta6','vicecity','minecraft','zelda','spiderverse','edgerunner','demonslayer','naruto','sith','sakura','nordic','shades-red','shades-blue','shades-green','shades-purple','shades-orange','shades-pink'];
var THEME_LABELS={ember:'Ember Dark',midnight:'Midnight Ocean',light:'Daylight Clean',minimal:'Mono Minimal',synthwave:'Synthwave Arcade',forest:'Matcha Forest',bigpoop:'Big Poop',goldenhour:'Golden Hour',amongus:'🚀 Among Us',persona5:'🎭 Persona 5 Royal',gta6:'🌴 GTA VI',vicecity:'🕶️ Vice City 80s',minecraft:'⛏️ Minecraft',zelda:'🗡️ Hyrule Zonai',spiderverse:'🕷️ Spider-Verse',edgerunner:'⚡ Night City',demonslayer:'⚔️ Demon Slayer',naruto:'🍥 Hidden Leaf',sith:'🔴 Dark Side',sakura:'🌸 Sakura Light',nordic:'❄️ Arctic Frost','shades-red':'🟥 Red Shades','shades-blue':'🟦 Blue Shades','shades-green':'🟩 Green Shades','shades-purple':'🟪 Purple Shades','shades-orange':'🟧 Orange Shades','shades-pink':'🩷 Pink Shades'};
var THEME_FALLBACK={
  ember:{label:'Ember Dark',bg:'#09090b',surface:'rgba(20,20,23,.82)',surface2:'rgba(28,28,33,.78)',border:'rgba(39,39,42,.95)',text:'#fafafa',muted:'#a1a1aa',primary:'#ef4444',secondary:'#f97316',highlight:'#eab308',glow1:'rgba(239,68,68,.20)',glow2:'rgba(249,115,22,.14)',overlay:'rgba(9,9,11,.82)',shadow:'rgba(0,0,0,.45)',onAccent:'#ffffff',soft:'rgba(239,68,68,.13)',accentBorder:'rgba(239,68,68,.38)',input:'rgba(9,9,11,.62)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52,211,153,.12)',badSoft:'rgba(251,113,133,.12)',scheme:'dark'},
  midnight:{label:'Midnight Ocean',bg:'#070b14',surface:'rgba(19,26,42,.78)',surface2:'rgba(15,23,42,.84)',border:'rgba(99,102,241,.24)',text:'#f8fafc',muted:'#94a3b8',primary:'#6366f1',secondary:'#38bdf8',highlight:'#34d399',glow1:'rgba(99,102,241,.22)',glow2:'rgba(16,185,129,.12)',overlay:'rgba(7,11,20,.82)',shadow:'rgba(2,6,23,.48)',onAccent:'#ffffff',soft:'rgba(99,102,241,.14)',accentBorder:'rgba(129,140,248,.4)',input:'rgba(2,6,23,.55)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(16,185,129,.12)',badSoft:'rgba(244,63,94,.12)',scheme:'dark'},
  light:{label:'Daylight Clean',bg:'#f8fafc',surface:'rgba(255,255,255,.94)',surface2:'rgba(241,245,249,.96)',border:'#cbd5e1',text:'#0f172a',muted:'#475569',primary:'#2563eb',secondary:'#059669',highlight:'#0f766e',glow1:'rgba(37,99,235,.14)',glow2:'rgba(5,150,105,.12)',overlay:'rgba(15,23,42,.30)',shadow:'rgba(15,23,42,.16)',onAccent:'#ffffff',soft:'rgba(37,99,235,.10)',accentBorder:'rgba(37,99,235,.32)',input:'#ffffff',ok:'#065f46',bad:'#be123c',okSoft:'rgba(5,150,105,.11)',badSoft:'rgba(225,29,72,.10)',scheme:'light'},
  minimal:{label:'Mono Minimal',bg:'#0a0a0a',surface:'#121212',surface2:'#171717',border:'#262626',text:'#fafafa',muted:'#a3a3a3',primary:'#fafafa',secondary:'#a3a3a3',highlight:'#d4d4d4',glow1:'rgba(0,0,0,0)',glow2:'rgba(0,0,0,0)',overlay:'rgba(0,0,0,.86)',shadow:'rgba(0,0,0,.50)',onAccent:'#0a0a0a',soft:'rgba(250,250,250,.10)',accentBorder:'rgba(250,250,250,.26)',input:'#0a0a0a',ok:'#d4d4d4',bad:'#a3a3a3',okSoft:'rgba(212,212,212,.10)',badSoft:'rgba(163,163,163,.10)',scheme:'dark'},
  synthwave:{label:'Synthwave Arcade',bg:'#0d0618',surface:'rgba(23,13,41,.86)',surface2:'rgba(35,18,58,.84)',border:'rgba(236,72,153,.28)',text:'#faf5ff',muted:'#c4b5fd',primary:'#ec4899',secondary:'#06b6d4',highlight:'#a855f7',glow1:'rgba(236,72,153,.20)',glow2:'rgba(6,182,212,.16)',overlay:'rgba(13,6,24,.84)',shadow:'rgba(0,0,0,.52)',onAccent:'#0d0618',soft:'rgba(236,72,153,.14)',accentBorder:'rgba(236,72,153,.44)',input:'rgba(13,6,24,.64)',ok:'#2dd4bf',bad:'#fb7185',okSoft:'rgba(45,212,191,.12)',badSoft:'rgba(251,113,133,.12)',scheme:'dark'},
  forest:{label:'Matcha Forest',bg:'#06110d',surface:'rgba(15,31,25,.86)',surface2:'rgba(20,42,34,.84)',border:'rgba(16,185,129,.26)',text:'#ecfdf5',muted:'#a7f3d0',primary:'#10b981',secondary:'#f59e0b',highlight:'#34d399',glow1:'rgba(16,185,129,.18)',glow2:'rgba(245,158,11,.12)',overlay:'rgba(6,17,13,.82)',shadow:'rgba(0,0,0,.46)',onAccent:'#06110d',soft:'rgba(16,185,129,.13)',accentBorder:'rgba(16,185,129,.42)',input:'rgba(6,17,13,.62)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52,211,153,.12)',badSoft:'rgba(251,113,133,.12)',scheme:'dark'},
  bigpoop:{label:'Big Poop',bg:'#120b07',surface:'#1d120c',surface2:'#281911',border:'#3f281c',text:'#fdf8f4',muted:'#c8b2a2',primary:'#b45309',secondary:'#d97706',highlight:'#f59e0b',glow1:'rgba(180, 83, 9, 0.34)',glow2:'rgba(217, 119, 6, 0.24)',overlay:'rgba(18,11,7,.88)',shadow:'rgba(0,0,0,.5)',onAccent:'#fff8ef',soft:'rgba(180,83,9,.16)',accentBorder:'rgba(245,158,11,.46)',input:'rgba(18,11,7,.72)',ok:'#f5b74f',bad:'#ff8a80',okSoft:'rgba(245,183,79,.13)',badSoft:'rgba(255,138,128,.13)',scheme:'dark'},
  goldenhour:{label:'Golden Hour',bg:'#140c18',surface:'#1f1324',surface2:'#2b1a30',border:'#462b47',text:'#fffbeb',muted:'#e2c7c9',primary:'#f59e0b',secondary:'#fb7185',highlight:'#fde047',glow1:'rgba(245, 158, 11, 0.34)',glow2:'rgba(251, 113, 133, 0.26)',overlay:'rgba(20,12,24,.88)',shadow:'rgba(0,0,0,.5)',onAccent:'#1a0f18',soft:'rgba(245,158,11,.15)',accentBorder:'rgba(253,224,71,.48)',input:'rgba(20,12,24,.72)',ok:'#fde047',bad:'#fb7185',okSoft:'rgba(253,224,71,.12)',badSoft:'rgba(251,113,133,.14)',scheme:'dark'},
  amongus:{label:'🚀 Among Us',bg:'#070913',surface:'#111629',surface2:'#19213c',border:'#2c385e',text:'#f8fafc',muted:'#94a3b8',primary:'#ef4444',secondary:'#38bdf8',highlight:'#facc15',glow1:'rgba(239, 68, 68, 0.32)',glow2:'rgba(56, 189, 248, 0.24)',overlay:'rgba(7, 9, 19, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(239, 68, 68, .15)',accentBorder:'rgba(239, 68, 68, .44)',input:'rgba(7, 9, 19, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  persona5:{label:'🎭 Persona 5 Royal',bg:'#080507',surface:'#160a0e',surface2:'#220e14',border:'#5c1624',text:'#ffffff',muted:'#e2b8c0',primary:'#e11d48',secondary:'#ff2a55',highlight:'#fbbf24',glow1:'rgba(225, 29, 72, 0.38)',glow2:'rgba(251, 191, 36, 0.22)',overlay:'rgba(8, 5, 7, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(225, 29, 72, .15)',accentBorder:'rgba(225, 29, 72, .44)',input:'rgba(8, 5, 7, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  gta6:{label:'🌴 GTA VI',bg:'#110817',surface:'#1d0f26',surface2:'#291636',border:'#4d2663',text:'#fff7ed',muted:'#f5c2d1',primary:'#f43f5e',secondary:'#fb923c',highlight:'#22d3ee',glow1:'rgba(244, 63, 94, 0.36)',glow2:'rgba(251, 146, 60, 0.28)',overlay:'rgba(17, 8, 23, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(244, 63, 94, .15)',accentBorder:'rgba(244, 63, 94, .44)',input:'rgba(17, 8, 23, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  vicecity:{label:'🕶️ Vice City 80s',bg:'#0b0716',surface:'#150e29',surface2:'#20153d',border:'#3e276e',text:'#fdf4ff',muted:'#d8b4fe',primary:'#ec4899',secondary:'#06b6d4',highlight:'#fde047',glow1:'rgba(236, 72, 153, 0.34)',glow2:'rgba(6, 182, 212, 0.26)',overlay:'rgba(11, 7, 22, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(236, 72, 153, .15)',accentBorder:'rgba(236, 72, 153, .44)',input:'rgba(11, 7, 22, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  minecraft:{label:'⛏️ Minecraft',bg:'#0b0e0b',surface:'#151b15',surface2:'#1f281f',border:'#324232',text:'#f8fafc',muted:'#a3b8a3',primary:'#22c55e',secondary:'#38bdf8',highlight:'#facc15',glow1:'rgba(34, 197, 94, 0.30)',glow2:'rgba(56, 189, 248, 0.22)',overlay:'rgba(11, 14, 11, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(34, 197, 94, .15)',accentBorder:'rgba(34, 197, 94, .44)',input:'rgba(11, 14, 11, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  zelda:{label:'🗡️ Hyrule Zonai',bg:'#070f0d',surface:'#0f1d19',surface2:'#162924',border:'#2d4a40',text:'#fefce8',muted:'#b8ccc2',primary:'#2dd4bf',secondary:'#eab308',highlight:'#fde047',glow1:'rgba(45, 212, 191, 0.30)',glow2:'rgba(234, 179, 8, 0.24)',overlay:'rgba(7, 15, 13, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(45, 212, 191, .15)',accentBorder:'rgba(45, 212, 191, .44)',input:'rgba(7, 15, 13, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  spiderverse:{label:'🕷️ Spider-Verse',bg:'#080714',surface:'#121026',surface2:'#1b1838',border:'#37306b',text:'#f8fafc',muted:'#b4b2d8',primary:'#f43f5e',secondary:'#06b6d4',highlight:'#a855f7',glow1:'rgba(244, 63, 94, 0.34)',glow2:'rgba(6, 182, 212, 0.26)',overlay:'rgba(8, 7, 20, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(244, 63, 94, .15)',accentBorder:'rgba(244, 63, 94, .44)',input:'rgba(8, 7, 20, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  edgerunner:{label:'⚡ Night City',bg:'#0b0d10',surface:'#141820',surface2:'#1d232e',border:'#3a3f28',text:'#fefce8',muted:'#cbd5e1',primary:'#eab308',secondary:'#14b8a6',highlight:'#fb7185',glow1:'rgba(234, 179, 8, 0.32)',glow2:'rgba(20, 184, 166, 0.24)',overlay:'rgba(11, 13, 16, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(234, 179, 8, .15)',accentBorder:'rgba(234, 179, 8, .44)',input:'rgba(11, 13, 16, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  demonslayer:{label:'⚔️ Demon Slayer',bg:'#080b0d',surface:'#11181c',surface2:'#182329',border:'#263b42',text:'#f8fafc',muted:'#9eb5bd',primary:'#10b981',secondary:'#0ea5e9',highlight:'#f97316',glow1:'rgba(16, 185, 129, 0.32)',glow2:'rgba(14, 165, 233, 0.24)',overlay:'rgba(8, 11, 13, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(16, 185, 129, .15)',accentBorder:'rgba(16, 185, 129, .44)',input:'rgba(8, 11, 13, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  naruto:{label:'🍥 Hidden Leaf',bg:'#0c0a09',surface:'#181512',surface2:'#241f1a',border:'#3f362c',text:'#fafaf9',muted:'#c7bdb2',primary:'#f97316',secondary:'#38bdf8',highlight:'#facc15',glow1:'rgba(249, 115, 22, 0.34)',glow2:'rgba(56, 189, 248, 0.22)',overlay:'rgba(12, 10, 9, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(249, 115, 22, .15)',accentBorder:'rgba(249, 115, 22, .44)',input:'rgba(12, 10, 9, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  sith:{label:'🔴 Dark Side',bg:'#050506',surface:'#101013',surface2:'#18181d',border:'#2e2e36',text:'#ffffff',muted:'#a1a1aa',primary:'#dc2626',secondary:'#9333ea',highlight:'#f87171',glow1:'rgba(220, 38, 38, 0.38)',glow2:'rgba(147, 51, 234, 0.22)',overlay:'rgba(5, 5, 6, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(220, 38, 38, .15)',accentBorder:'rgba(220, 38, 38, .44)',input:'rgba(5, 5, 6, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  sakura:{label:'🌸 Sakura Light',bg:'#fff5f7',surface:'#ffffff',surface2:'#ffe4e9',border:'#fbcfe8',text:'#1f1118',muted:'#6b4254',primary:'#db2777',secondary:'#059669',highlight:'#f43f5e',glow1:'rgba(219, 39, 119, 0.14)',glow2:'rgba(5, 150, 105, 0.10)',overlay:'rgba(255, 245, 247, .82)',shadow:'rgba(15, 23, 42, .16)',onAccent:'#1f1118',soft:'rgba(219, 39, 119, .15)',accentBorder:'rgba(219, 39, 119, .44)',input:'#ffffff',ok:'#059669',bad:'#e11d48',okSoft:'rgba(5, 150, 105, .12)',badSoft:'rgba(225, 29, 72, .12)',scheme:'light'},
  nordic:{label:'❄️ Arctic Frost',bg:'#0b1017',surface:'#131b26',surface2:'#1b2636',border:'#2b3c54',text:'#f8fafc',muted:'#94a3b8',primary:'#38bdf8',secondary:'#2dd4bf',highlight:'#a5f3fc',glow1:'rgba(56, 189, 248, 0.30)',glow2:'rgba(45, 212, 191, 0.22)',overlay:'rgba(11, 16, 23, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(56, 189, 248, .15)',accentBorder:'rgba(56, 189, 248, .44)',input:'rgba(11, 16, 23, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-red':{label:'🟥 Red Shades',bg:'#140507',surface:'#22090d',surface2:'#300d13',border:'#591620',text:'#fff1f2',muted:'#fda4af',primary:'#ef4444',secondary:'#f87171',highlight:'#fecdd3',glow1:'rgba(239, 68, 68, 0.36)',glow2:'rgba(220, 38, 38, 0.26)',overlay:'rgba(20, 5, 7, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(239, 68, 68, .15)',accentBorder:'rgba(239, 68, 68, .44)',input:'rgba(20, 5, 7, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-blue':{label:'🟦 Blue Shades',bg:'#050b18',surface:'#0a162e',surface2:'#102247',border:'#1e3a8a',text:'#eff6ff',muted:'#93c5fd',primary:'#3b82f6',secondary:'#60a5fa',highlight:'#bfdbfe',glow1:'rgba(59, 130, 246, 0.36)',glow2:'rgba(37, 99, 235, 0.26)',overlay:'rgba(5, 11, 24, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(59, 130, 246, .15)',accentBorder:'rgba(59, 130, 246, .44)',input:'rgba(5, 11, 24, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-green':{label:'🟩 Green Shades',bg:'#04120a',surface:'#082113',surface2:'#0d331e',border:'#166534',text:'#f0fdf4',muted:'#86efac',primary:'#22c55e',secondary:'#4ade80',highlight:'#bbf7d0',glow1:'rgba(34, 197, 94, 0.36)',glow2:'rgba(22, 163, 74, 0.26)',overlay:'rgba(4, 18, 10, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(34, 197, 94, .15)',accentBorder:'rgba(34, 197, 94, .44)',input:'rgba(4, 18, 10, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-purple':{label:'🟪 Purple Shades',bg:'#0e0518',surface:'#190a2b',surface2:'#261042',border:'#4c1d95',text:'#faf5ff',muted:'#d8b4fe',primary:'#a855f7',secondary:'#c084fc',highlight:'#e9d5ff',glow1:'rgba(168, 85, 247, 0.36)',glow2:'rgba(147, 51, 234, 0.26)',overlay:'rgba(14, 5, 24, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(168, 85, 247, .15)',accentBorder:'rgba(168, 85, 247, .44)',input:'rgba(14, 5, 24, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-orange':{label:'🟧 Orange Shades',bg:'#140903',surface:'#241006',surface2:'#361809',border:'#7c2d12',text:'#fff7ed',muted:'#fdba74',primary:'#f97316',secondary:'#fb923c',highlight:'#fed7aa',glow1:'rgba(249, 115, 22, 0.36)',glow2:'rgba(234, 88, 12, 0.26)',overlay:'rgba(20, 9, 3, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(249, 115, 22, .15)',accentBorder:'rgba(249, 115, 22, .44)',input:'rgba(20, 9, 3, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'},
  'shades-pink':{label:'🩷 Pink Shades',bg:'#16050f',surface:'#26091a',surface2:'#380e27',border:'#831843',text:'#fdf2f8',muted:'#f9a8d4',primary:'#ec4899',secondary:'#f472b6',highlight:'#fbcfe8',glow1:'rgba(236, 72, 153, 0.36)',glow2:'rgba(219, 39, 119, 0.26)',overlay:'rgba(22, 5, 15, .88)',shadow:'rgba(0, 0, 0, .5)',onAccent:'#ffffff',soft:'rgba(236, 72, 153, .15)',accentBorder:'rgba(236, 72, 153, .44)',input:'rgba(22, 5, 15, .72)',ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52, 211, 153, .12)',badSoft:'rgba(251, 113, 133, .12)',scheme:'dark'}
};
/* The 27 themes are grouped for scanning in Settings; every id appears once. */
var THEME_CATEGORIES=[
  {label:'Core & Minimal',ids:['ember','midnight','light','minimal','nordic']},
  {label:'Plain Color Shades',ids:['shades-red','shades-blue','shades-green','shades-purple','shades-orange','shades-pink']},
  {label:'Game Inspired',ids:['amongus','persona5','gta6','vicecity','minecraft','zelda']},
  {label:'Anime & Fun',ids:['spiderverse','edgerunner','demonslayer','naruto','sith','sakura','synthwave','forest','bigpoop','goldenhour']}
];
var CUSTOM_THEME_CAT='MY CUSTOM THEMES';
/* Rich, unmistakable, multi-element SVG artwork for all 27 themes. Each tile
   carries its own theme id, so no two background-image values can collide.
   Opacity stays in the 0.10–0.16 band behind high-contrast surface cards. */
function ptThemePattern(id,size,body,opacity){
  var o=opacity||'.14';
  var svg='<svg xmlns=\'http://www.w3.org/2000/svg\' width=\''+size+'\' height=\''+size+'\' viewBox=\'0 0 '+size+' '+size+'\' data-pt-theme="'+id+'"><g fill=\'none\' stroke-linejoin=\'round\' stroke-linecap=\'round\' opacity=\''+o+'\'>'+body+'</g></svg>';
  return 'url(\"data:image/svg+xml,'+svg.replace(/#/g,'%23').replace(/"/g,'%22').replace(/</g,'%3C').replace(/>/g,'%3E')+'\")';
}
var THEME_PATTERNS={
  ember:ptThemePattern('ember',48,'<path d="M10 38c-8-8-3-15-1-22 2 6 6 8 5 13 4-3 6-8 5-14 8 9 11 17 5 24-3 4-10 5-14-1z" fill="#ff5a3c" stroke="none"/><path d="M31 40c-5-6-2-11 0-16 1 4 4 6 3 10 3-2 4-6 3-10 5 7 6 13 2 17-2 2-6 3-8-1z" fill="#ffb347" stroke="none"/><circle cx="6" cy="8" r="1.4" fill="#ffcc66" stroke="none"/><circle cx="40" cy="12" r="1" fill="#ff7744" stroke="none"/><path d="M0 44q12-5 24 0t24 0" stroke="#ff8a3d" stroke-width="1.2"/>','.15'),
  midnight:ptThemePattern('midnight',64,'<path d="M44 6a16 16 0 1 0 12 26A18 18 0 0 1 44 6z" fill="#8fb6ff" stroke="none"/><path d="M12 10l1.6 4.4L18 16l-4.4 1.6L12 22l-1.6-4.4L6 16l4.4-1.6z" fill="#cfe4ff" stroke="none"/><circle cx="30" cy="8" r="1.2" fill="#ffffff" stroke="none"/><circle cx="52" cy="44" r="1.4" fill="#7dd3fc" stroke="none"/><path d="M0 50q8-5 16 0t16 0 16 0 16 0M0 58q8-5 16 0t16 0 16 0 16 0" stroke="#5b8cff" stroke-width="1"/>','.14'),
  light:ptThemePattern('light',40,'<circle cx="30" cy="10" r="5" fill="#fbbf24" stroke="none"/><path d="M30 1v4M30 15v4M21 10h4M35 10h4M24 4l3 3M33 13l3 3M36 4l-3 3M27 13l-3 3" stroke="#f59e0b" stroke-width="1"/><circle cx="7" cy="7" r="1.2" fill="#3b82f6" stroke="none"/><circle cx="20" cy="7" r="1.2" fill="#3b82f6" stroke="none"/><circle cx="7" cy="20" r="1.2" fill="#3b82f6" stroke="none"/><path d="M0 33h40M33 0v40" stroke="#94a3b8" stroke-width=".8"/>','.10'),
  minimal:ptThemePattern('minimal',32,'<path d="M0 0h32v32H0zM0 16h32M16 0v32" stroke="#ffffff" stroke-width=".7"/><rect x="10" y="10" width="12" height="12" fill="none" stroke="#ffffff" stroke-width="1"/>','.12'),
  synthwave:ptThemePattern('synthwave',64,'<circle cx="32" cy="26" r="14" fill="#ec4899" stroke="none"/><path d="M18 26h28M18 31h28M18 36h28" stroke="#0d0618" stroke-width="2"/><path d="M0 44h64M0 52h64M0 60h64M32 40L8 64M32 40l24 24M32 40L20 64M32 40l12 24" stroke="#22d3ee" stroke-width="1"/>','.15'),
  forest:ptThemePattern('forest',56,'<path d="M8 48C6 32 14 20 28 14C26 30 20 42 8 48z" fill="#34d399" stroke="none"/><path d="M48 48C50 32 42 20 28 14C30 30 36 42 48 48z" fill="#10b981" stroke="none"/><path d="M28 14v34M24 30h8M24 40h8" stroke="#6ee7b7" stroke-width="1"/><circle cx="10" cy="10" r="1.4" fill="#fbbf24" stroke="none"/>','.14'),
  bigpoop:ptThemePattern('bigpoop',56,'<rect x="5" y="6" width="18" height="18" rx="2" fill="#f59e0b" stroke="none"/><path d="M14 10a4 4 0 1 0 3 7l-3 4" stroke="#3f281c" stroke-width="2"/><circle cx="17" cy="13" r="1.4" fill="#3f281c" stroke="none"/><circle cx="42" cy="14" r="8" fill="#facc15" stroke="none"/><path d="M42 10v8M38 14h8" stroke="#b45309" stroke-width="1.5"/><path d="M0 34h56v8H0zM0 46h18v8H0zM26 46h18v8H26zM50 46h6v8h-6z" fill="#8b5a2b" stroke="none"/><path d="M28 34v8M42 34v8M0 38h56M18 46v8M44 46v8" stroke="#f8b26a" stroke-width="1"/>','.15'),
  goldenhour:ptThemePattern('goldenhour',56,'<circle cx="28" cy="24" r="10" fill="#fbbf24" stroke="none"/><path d="M28 2v8M28 38v8M6 24h8M42 24h8M12 8l6 6M38 34l6 6M44 8l-6 6M18 34l-6 6" stroke="#f97316" stroke-width="1.4"/><path d="M0 48q14-6 28 0t28 0M0 54q14-6 28 0t28 0" stroke="#fb7185" stroke-width="1"/>','.15'),
  amongus:ptThemePattern('amongus',52,'<path d="M12 4c7 0 11 5 11 13v18c0 5-4 9-11 9S1 40 1 35V17C1 9 5 4 12 4z" fill="#ef4444" stroke="none"/><rect x="12" y="12" width="13" height="8" rx="3" fill="#67e8f9" stroke="none"/><path d="M3 31h18" stroke="#7f1d1d" stroke-width="2"/><path d="M39 8c5 0 8 4 8 10v14c0 4-3 7-8 7s-8-3-8-7V18c0-6 3-10 8-10z" fill="#a855f7" stroke="none"/><rect x="36" y="15" width="9" height="6" rx="2" fill="#67e8f9" stroke="none"/><path d="M30 44l6-6 6 6" stroke="#facc15" stroke-width="1.5"/>','.15'),
  persona5:ptThemePattern('persona5',56,'<path d="M-4 14L28 2M-4 26L28 8M-4 38L28 14M60 14L28 2M60 26L28 8M60 38L28 14" stroke="#ff2a55" stroke-width="1"/><circle cx="28" cy="38" r="13" fill="none" stroke="#fbbf24" stroke-width="1.5"/><path d="M18 34q10-8 20 0l-3 12q-7 5-14 0z" fill="#ffffff" stroke="none"/><path d="M19 36q9 5 18 0M22 42q6 3 12 0" stroke="#e11d48" stroke-width="1.4"/><circle cx="10" cy="48" r="1.2" fill="#ff2a55" stroke="none"/><circle cx="46" cy="48" r="1.2" fill="#ff2a55" stroke="none"/>','.15'),
  gta6:ptThemePattern('gta6',64,'<path d="M12 52V30M12 30q-10-10-8-18 8 4 8 12 0-10 10-14 0 10-10 20M12 30q12-8 18 0-10 0-18 4" stroke="#22d3ee" stroke-width="1.6" fill="none"/><circle cx="48" cy="18" r="10" fill="#fb923c" stroke="none"/><path d="M0 30h64M0 36h64M0 42h64" stroke="#f43f5e" stroke-width="1.4"/><path d="M20 64L32 46l12 18" stroke="#fde047" stroke-width="1.2"/>','.15'),
  vicecity:ptThemePattern('vicecity',60,'<path d="M6 54V28Q6 10 30 10t24 18v26M14 54V30q0-10 16-10t16 10v24" fill="none" stroke="#ec4899" stroke-width="1.5"/><path d="M0 48h60M0 56h60M30 10v44" stroke="#22d3ee" stroke-width="1"/><path d="M48 44V26M48 26q-8-6-6-12 5 3 6 8 1-7 8-9-1 8-8 13" stroke="#fde047" stroke-width="1.2" fill="none"/>','.15'),
  minecraft:ptThemePattern('minecraft',56,'<path d="M2 2h24v24H2zM30 2h24v16H30zM2 30h16v24H2zM22 30h32v24H22z" fill="#22c55e" stroke="none" opacity=".45"/><path d="M2 2h24v24H2zM30 2h24v16H30zM2 30h16v24H2zM22 30h32v24H22z" stroke="#86efac" stroke-width="1.2" fill="none"/><path d="M28 36v8M22 42h6M40 36v8M46 42h-6" stroke="#14532d" stroke-width="2"/><path d="M30 50h12v6H30z" stroke="#14532d" stroke-width="2" fill="none"/>','.15'),
  zelda:ptThemePattern('zelda',60,'<path d="M30 6l9 16H21zM21 26l9 16-9-16zM39 26l9 16h-18z" fill="#fde047" stroke="none"/><path d="M30 6l9 16-9 16-9-16z" fill="none" stroke="#2dd4bf" stroke-width="1.5"/><path d="M8 54l8-24M52 54l-8-24M14 36l4 4M46 36l-4 4" stroke="#e2e8f0" stroke-width="1.5"/><circle cx="30" cy="50" r="4" fill="none" stroke="#facc15" stroke-width="1.5"/>','.15'),
  spiderverse:ptThemePattern('spiderverse',60,'<circle cx="30" cy="30" r="24" stroke="#f43f5e" stroke-width="1.5" fill="none"/><path d="M30 6v48M6 30h48M13 13l34 34M47 13L13 47M30 30L6 18M30 30l24-12M30 30L18 54M30 30l12 24" stroke="#22d3ee" stroke-width=".9"/><circle cx="30" cy="30" r="14" stroke="#a855f7" stroke-width="1" fill="none"/><circle cx="44" cy="16" r="4" fill="#facc15" stroke="none"/><path d="M44 12v8M40 16h8" stroke="#ffffff" stroke-width="1"/><circle cx="14" cy="46" r="2" fill="#f43f5e" stroke="none"/>','.15'),
  edgerunner:ptThemePattern('edgerunner',56,'<path d="M2 12h12v8h8v10h10M54 8H42v10h-8v12H24M2 46h10v-8h8V28" stroke="#eab308" stroke-width="1.4" fill="none"/><circle cx="22" cy="20" r="2.5" stroke="#14b8a6" stroke-width="1.2"/><circle cx="34" cy="38" r="2.5" stroke="#14b8a6" stroke-width="1.2"/><path d="M0 30h56M0 34h56M0 38h56" stroke="#fb7185" stroke-width=".7"/><path d="M44 40l8-8v8l-8 8z" fill="none" stroke="#eab308" stroke-width="1.2"/>','.15'),
  demonslayer:ptThemePattern('demonslayer',56,'<path d="M-4 20L40 4M-4 32L46 10M-4 44L52 16M60 20L16 4M60 32L14 10M60 44L8 16" stroke="#0ea5e9" stroke-width="1"/><path d="M6 52q22-30 44-44" stroke="#f97316" stroke-width="2.5"/><path d="M10 48q20-24 38-36" stroke="#ecfdf5" stroke-width="1"/><circle cx="14" cy="14" r="1.2" fill="#10b981" stroke="none"/><circle cx="42" cy="44" r="1.2" fill="#10b981" stroke="none"/>','.15'),
  naruto:ptThemePattern('naruto',56,'<path d="M28 28m0-4a4 4 0 1 1-.1 0m4 8a8 8 0 1 0-.1 0m8 12a12 12 0 1 1-.1 0" stroke="#f97316" stroke-width="1.5" fill="none"/><path d="M0 28h12M44 28h12" stroke="#38bdf8" stroke-width="1.2"/><path d="M6 48q10 8 20 0" stroke="#facc15" stroke-width="1.5" fill="none"/><path d="M10 44h16v6H10z" stroke="#f97316" stroke-width="1" fill="none"/>','.15'),
  sith:ptThemePattern('sith',56,'<path d="M10 4l8 5v10l-8 5-8-5V9zM46 4l8 5v10l-8 5-8-5V9zM28 32l8 5v10l-8 5-8-5v-10z" stroke="#9333ea" stroke-width="1.2" fill="none"/><path d="M28 0v24" stroke="#dc2626" stroke-width="3"/><path d="M28 24v6" stroke="#f87171" stroke-width="1.5"/><circle cx="28" cy="34" r="5" fill="none" stroke="#ef4444" stroke-width="1.2"/>','.16'),
  sakura:ptThemePattern('sakura',56,'<path d="M16 16q-8-10-2-12 5-1 2 9 3-10 9-6 3 5-9 9 10-2 11 3 0 5-11 0 8 7 2 10-5 2-2-8-3 10-9 6-3-5 9-9-10 2-11-3 0-5 11 0z" fill="#f9a8d4" stroke="none"/><path d="M42 34q-6-8-1-9 4 0 1 7 2-8 7-5 2 4-7 7 8-1 8 3 0 4-8 0 6 5 1 8-4 1-1-6-2 8-7 5-2-4 7-7-8 1-8-3 0-4 8 0z" fill="#fb7185" stroke="none"/><path d="M0 28h56M28 0v56M0 0l56 56M56 0L0 56M14 0l14 14L42 0M0 14l14 14L0 42M56 14L42 28l14 14M14 56l14-14 14 14" stroke="#db2777" stroke-width=".6"/>','.11'),
  nordic:ptThemePattern('nordic',56,'<path d="M14 4v20M4 14h20M7 7l14 14M21 7L7 21M42 30v20M32 40h20M35 33l14 14M49 33L35 47" stroke="#7dd3fc" stroke-width="1.2"/><path d="M14 4l-3 3M14 4l3 3M34 14h20M24 4l20 20M44 4L24 24" stroke="#a5f3fc" stroke-width=".8"/><circle cx="14" cy="14" r="2" fill="#e0f2fe" stroke="none"/><circle cx="42" cy="40" r="2" fill="#e0f2fe" stroke="none"/>','.14'),
  'shades-red':ptThemePattern('shades-red',52,'<path d="M-6 10L10-6M-6 26L26-6M10 52L52 10M26 52L52 26" stroke="#ef4444" stroke-width="2"/><path d="M0 38l13 13M26 0l26 26" stroke="#f87171" stroke-width="1.2"/><path d="M0 48l4 4M4 48l4 4M44 0l4 4M48 0l4 4" stroke="#fca5a5" stroke-width="1"/>','.15'),
  'shades-blue':ptThemePattern('shades-blue',56,'<path d="M0 14q7-6 14 0t14 0 14 0 14 0M0 28q7-6 14 0t14 0 14 0 14 0M0 42q7-6 14 0t14 0 14 0 14 0" stroke="#3b82f6" stroke-width="1.4"/><path d="M0 0h56v56H0zM0 7h56M0 21h56M0 35h56M0 49h56M14 0v56M28 0v56M42 0v56" stroke="#60a5fa" stroke-width=".6"/><circle cx="14" cy="14" r="2" fill="#93c5fd" stroke="none"/>','.15'),
  'shades-green':ptThemePattern('shades-green',56,'<path d="M-4 16q14-12 28 0t28 0M-4 28q14-12 28 0t28 0M-4 40q14-12 28 0t28 0M-4 52q14-12 28 0t28 0" stroke="#22c55e" stroke-width="1"/><path d="M12 8l8 5v10l-8 5-8-5V13zM12 8v10m0 10v-10m8-5l-8 5 8 5m-16-10l8 5-8 5" stroke="#4ade80" stroke-width=".9" fill="none"/><circle cx="44" cy="44" r="3" stroke="#86efac" stroke-width="1" fill="none"/>','.15'),
  'shades-purple':ptThemePattern('shades-purple',56,'<path d="M28 0l14 14-14 14L14 14zM28 28l14 14-14 14L14 42zM0 14l14 14L0 42M56 14L42 28l14 14" stroke="#a855f7" stroke-width="1"/><path d="M14 4l1.5 4.5L20 10l-4.5 1.5L14 16l-1.5-4.5L8 10l4.5-1.5zM44 34l1.5 4.5L50 40l-4.5 1.5L44 46l-1.5-4.5L38 40l4.5-1.5z" fill="#c084fc" stroke="none"/>','.15'),
  'shades-orange':ptThemePattern('shades-orange',56,'<circle cx="8" cy="48" r="2" fill="#fb923c" stroke="none"/><circle cx="18" cy="36" r="1.6" fill="#f97316" stroke="none"/><circle cx="30" cy="24" r="1.3" fill="#fdba74" stroke="none"/><circle cx="42" cy="12" r="1" fill="#fed7aa" stroke="none"/><circle cx="50" cy="6" r="1.4" fill="#fb923c" stroke="none"/><circle cx="48" cy="44" r="5" fill="none" stroke="#f97316" stroke-width="1.5"/><rect x="4" y="6" width="10" height="10" fill="none" stroke="#fdba74" stroke-width="1.2"/><path d="M28 52h24" stroke="#fb923c" stroke-width="1.2"/>','.15'),
  'shades-pink':ptThemePattern('shades-pink',56,'<path d="M4 56V26a24 24 0 0 1 48 0v30M14 56V28a14 14 0 0 1 28 0v28M24 56V32a4 4 0 0 1 8 0v24" fill="none" stroke="#ec4899" stroke-width="1.3"/><path d="M0 8l8 8 8-8M40 8l8 8 8-8M0 20l8 8 8-8M40 20l8 8 8-8" stroke="#f472b6" stroke-width="1"/><circle cx="28" cy="18" r="2" fill="#f9a8d4" stroke="none"/>','.14')
};
window.__ptThemePatterns=THEME_PATTERNS;
function validHex(v){return /^#[0-9a-f]{6}$/i.test(String(v==null?'':v).trim())}
function hexRGB(h){
  h=String(h||'#000000').trim().replace('#','');
  if(h.length===3)h=h.charAt(0)+h.charAt(0)+h.charAt(1)+h.charAt(1)+h.charAt(2)+h.charAt(2);
  return {r:parseInt(h.slice(0,2),16)||0,g:parseInt(h.slice(2,4),16)||0,b:parseInt(h.slice(4,6),16)||0};
}
function rgbaHex(h,a){var c=hexRGB(h);return 'rgba('+c.r+','+c.g+','+c.b+','+a+')'}
function mixHex(a,b,p){
  var x=hexRGB(a),y=hexRGB(b),q=Math.max(0,Math.min(1,p));
  function ch(v){var n=Math.round(v).toString(16);return n.length<2?'0'+n:n}
  return '#'+ch(x.r+(y.r-x.r)*q)+ch(x.g+(y.g-x.g)*q)+ch(x.b+(y.b-x.b)*q);
}
function yiqLight(h){var c=hexRGB(h);return (c.r*299+c.g*587+c.b*114)/1000>=150}
function srgbToLin(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}
function relLum(hex){var c=hexRGB(hex);return 0.2126*srgbToLin(c.r)+0.7152*srgbToLin(c.g)+0.0722*srgbToLin(c.b)}
function contrastRatio(a,b){var L1=relLum(a),L2=relLum(b);if(L1<L2){var t=L1;L1=L2;L2=t}return (L1+0.05)/(L2+0.05)}
function pickAccentFg(bg1,bg2){
  /* Buttons paint a 135° gradient between the two accent stops, so judge the
     readable ink against the centre of that gradient. Both candidates are
     measured with WCAG relative luminance; dark ink wins on warm/bright
     accents, white wins on deep accents. */
  var dark='#0b0f17',light='#ffffff';
  var mid=mixHex(bg1||'#000000',bg2||bg1||'#000000',0.5);
  var cd=contrastRatio(dark,mid),cl=contrastRatio(light,mid);
  if(cd>=4.5&&cd>=cl)return dark;
  if(cl>=4.5)return light;
  return cd>=cl?dark:light;
}
function customThemeDefaults(){return {name:'My Custom Theme',bg:'#0f172a',surface:'#1e293b',accent:'#38bdf8',idea:''}}
var CUSTOM_THEME_LIST_KEY='pt_custom_themes';
var DEFAULT_CUSTOM_PATTERN='radial-gradient(circle,rgba(148,163,184,.05) 1px,transparent 1.6px)';
var PATTERN_PRESETS={
  stars:{label:'✦ Starfield',svg:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="#ffffff" fill-opacity=".16"><circle cx="12" cy="18" r="1.6"/><circle cx="44" cy="9" r="1.1"/><circle cx="76" cy="24" r="1.8"/><circle cx="105" cy="12" r="1.2"/><circle cx="27" cy="51" r="1.1"/><circle cx="61" cy="44" r="1.7"/><circle cx="93" cy="58" r="1.4"/><circle cx="14" cy="86" r="1.5"/><circle cx="49" cy="78" r="1.2"/><circle cx="82" cy="94" r="1.8"/><circle cx="111" cy="81" r="1.1"/></g></svg>'},
  circuit:{label:'⌁ Circuit',svg:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="none" stroke="#ffffff" stroke-opacity=".13" stroke-width="1.4"><path d="M0 20h28l12 12h32l12-12h36M0 62h36l14 14h26l14-14h30M0 104h22l18-18h40l18 18h22"/><circle cx="40" cy="32" r="3"/><circle cx="50" cy="76" r="3"/><circle cx="76" cy="102" r="3"/></g></svg>'},
  waves:{label:'≈ Aurora',svg:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="2"><path d="M-10 24 Q20 4 50 24 T110 24 T170 24"/><path d="M-10 60 Q20 40 50 60 T110 60 T170 60"/><path d="M-10 96 Q20 76 50 96 T110 96 T170 96"/></g></svg>'},
  bolts:{label:'⚡ Volts',svg:'<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g fill="#ffffff" fill-opacity=".11"><path d="M18 0h8l-12 34h10L14 64l4-30H8zM72 18h8L64 58h10L62 92l6-32H58zM104 62h6l-9 24h7l-10 28 3-26h-7z"/></g></svg>'}
};
function customPatternCSS(t){
  var raw=String((t&&(t.svg||t.pattern))||'').trim();
  if(!raw)return DEFAULT_CUSTOM_PATTERN;
  if(raw.charAt(0)==='<')return 'url("data:image/svg+xml;utf8,'+encodeURIComponent(raw)+'")';
  if(/^data:image\/svg\+xml/i.test(raw))return 'url("'+raw.replace(/["\\]/g,'\\$&')+'")';
  return DEFAULT_CUSTOM_PATTERN;
}
function hashPattern(s){
  var h=0,v=String(s||'');
  for(var i=0;i<v.length;i++)h=(h*31+v.charCodeAt(i))|0;
  return (h>>>0).toString(36);
}
/* Pattern requests live inside the user's existing JSONB record detected from
   select=*, so Admin can read them from app_users without any new column. */
function parseThemeStorage(raw){
  try{
    var t=typeof raw==='string'?JSON.parse(raw||'null'):raw;
    if(!t||!validHex(t.bg)||!validHex(t.surface)||!validHex(t.accent))return null;
    var clean={name:String(t.name||'My Custom Theme').trim()||'My Custom Theme',bg:t.bg.trim(),surface:t.surface.trim(),accent:t.accent.trim(),
      idea:String(t.idea||'').trim().slice(0,240),svg:String(t.svg||'').trim().slice(0,20000),pattern:String(t.pattern||'').trim().slice(0,20000)};
    if(t.patternRequest&&typeof t.patternRequest==='object')clean.patternRequest=t.patternRequest;
    if(t.deliveredAt)clean.deliveredAt=String(t.deliveredAt);
    return clean;
  }catch(e){return null}
}
function readThemeStorage(){return parseThemeStorage(lsGet('pt_custom_theme'))}
function readCustomTheme(){
  var t=readThemeStorage();
  if(!t)return null;
  return {name:t.name,bg:t.bg,surface:t.surface,accent:t.accent,idea:t.idea,svg:t.svg||'',pattern:t.pattern||''};
}
function readCustomThemeList(){
  var raw=lsGet(CUSTOM_THEME_LIST_KEY),arr=[];
  try{var parsed=typeof raw==='string'?JSON.parse(raw||'[]'):raw;if(Array.isArray(parsed))arr=parsed}catch(e){}
  var out=[];
  arr.forEach(function(x){var t=parseThemeStorage(x);if(t)out.push(t)});
  /* Older builds saved only the single applied theme (pt_custom_theme) before
     the saved-theme list existed. Keep that theme in the list too. */
  var singular=parseThemeStorage(lsGet('pt_custom_theme'));
  if(singular)out.push(singular);
  /* Merge the account's cloud list (and any legacy row.settings copy) so a
     fresh browser never hides themes created on another device. */
  var cloud=profileCache?customThemeListFromProfile(profileCache):[];
  return mergeThemeLists(out,cloud);
}
/* Push the merged local + cloud list back into localStorage once per page, so
   the saved-theme list survives even when the cloud row is briefly unavailable
   and older single-theme saves are promoted into MY CUSTOM THEMES. */
function syncCustomThemeList(){
  var list=readCustomThemeList();
  if(list.length)writeCustomThemeList(list);
  return list;
}
function mergeThemeLists(){
  var out=[],seen={};
  for(var a=0;a<arguments.length;a++){
    var list=Array.isArray(arguments[a])?arguments[a]:[];
    for(var i=0;i<list.length;i++){
      var t=parseThemeStorage(list[i]);if(!t)continue;
      var key=norm(t.name);
      if(seen[key]){out[seen[key]-1]=t;continue}
      seen[key]=out.length+1;out.push(t);
    }
  }
  return out;
}
function legacyRowSettings(row){
  if(!row||typeof row!=='object')return null;
  if(!Object.prototype.hasOwnProperty.call(row,'settings'))return null;
  return parsedJsonObject(row.settings);
}
function writeCustomThemeList(list){lsSet(CUSTOM_THEME_LIST_KEY,JSON.stringify(list||[]))}
function upsertCustomTheme(t){
  var clean=parseThemeStorage(t);if(!clean)return readCustomThemeList();
  var list=readCustomThemeList(),key=norm(clean.name),found=-1;
  list.forEach(function(x,i){if(norm(x.name)===key)found=i});
  if(found>=0)list[found]=clean;else list.push(clean);
  if(list.length>24)list=list.slice(-24);
  writeCustomThemeList(list);
  return list;
}
function customThemeListFromProfile(row){
  if(!row)return [];
  /* The saved list lives under customThemes/custom_themes. Older builds saved
     only the applied custom_theme, so include it as a list source as well. */
  var sources=[profileValue(row,'customThemes'),profileValue(row,'custom_themes'),profileValue(row,'custom_theme')];
  var legacy=legacyRowSettings(row);
  if(legacy){sources.push(legacy.customThemes,legacy.custom_themes,legacy.custom_theme)}
  var out=[];
  sources.forEach(function(raw){
    var arr=[];
    try{var parsed=typeof raw==='string'?JSON.parse(raw||'[]'):raw;if(Array.isArray(parsed))arr=parsed}catch(e){}
    arr.forEach(function(x){var t=parseThemeStorage(x);if(t)out.push(t)});
  });
  return mergeThemeLists(out);
}
function makePatternRequest(t,u){
  var idea=String(t&&t.idea||'').trim().slice(0,240);
  if(!idea)return null;
  var uid=norm(u||currentUserId());
  return {id:'ptpr_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),
    userName:displayNickname(uid),userEmail:'',uid:uid,
    themeName:String(t.name||'My Custom Theme').trim()||'My Custom Theme',
    accentColor:t.accent,bgColor:t.bg,patternIdea:idea,
    createdAt:new Date().toISOString(),status:'new'};
}
function deriveCustomTheme(t){
  var light=yiqLight(t.bg),accentLight=yiqLight(t.accent);
  return {
    label:'✨ '+t.name,bg:t.bg,surface:t.surface,
    surface2:mixHex(t.surface,'#ffffff',light?0.65:0.08),
    border:mixHex(t.surface,t.accent,0.34),
    text:light?'#0f172a':'#f8fafc',muted:light?'#475569':'#94a3b8',
    primary:t.accent,secondary:mixHex(t.accent,'#ffffff',0.18),
    highlight:mixHex(t.accent,'#facc15',0.38),
    glow1:rgbaHex(t.accent,0.20),glow2:rgbaHex(t.accent,0.14),
    overlay:rgbaHex(t.bg,0.84),shadow:'rgba(0,0,0,.46)',
    onAccent:pickAccentFg(t.accent,mixHex(t.accent,'#ffffff',0.18)),
    soft:rgbaHex(t.accent,0.13),accentBorder:rgbaHex(t.accent,0.40),
    input:light?'#ffffff':mixHex(t.bg,'#ffffff',0.05),
    ok:'#34d399',bad:'#fb7185',okSoft:'rgba(52,211,153,.12)',badSoft:'rgba(251,113,133,.12)',
    scheme:light?'light':'dark',
    pattern:customPatternCSS(t)
  };
}
function customTheme(){var t=readCustomTheme();return deriveCustomTheme(t||customThemeDefaults())}
function themeCode(t){
  var base=t.name+'|'+t.bg+'|'+t.surface+'|'+t.accent;
  return t.idea?base+'|'+encodeURIComponent(t.idea):base;
}
function parseThemeCode(code){
  var p=String(code==null?'':code).split('|').map(function(x){return String(x).trim()});
  if((p.length!==4&&p.length!==5)||!validHex(p[1])||!validHex(p[2])||!validHex(p[3]))return null;
  var idea='';
  if(p.length===5){try{idea=decodeURIComponent(p[4]).trim().slice(0,240)}catch(e){idea=p[4].trim().slice(0,240)}}
  return {name:p[0]||'My Custom Theme',bg:p[1],surface:p[2],accent:p[3],idea:idea};
}
function themeLabel(id){return id==='custom'?customTheme().label:(THEME_LABELS[id]||id)}
var FONT_SCALES={compact:'0.9',normal:'1',large:'1.15'};
var FONT_SCALE_LABELS={compact:'Compact 90%',normal:'Normal 100%',large:'Large 115%'};
var FX_LEVELS={full:'Full: Confetti + Glows',subtle:'Subtle: Glows Only',off:'Off'};
function prefFontScale(){var v=norm(lsGet('pt_font_scale')||'normal');return FONT_SCALES[v]?v:'normal'}
function prefInstantFeedback(){var v=lsGet('pt_instant_feedback');return v===null||v===''||v==='on'}
function prefAutoAdvance(){return lsGet('pt_auto_advance')==='on'}
function prefFxLevel(){var v=norm(lsGet('pt_fx_level')||'full');return FX_LEVELS[v]?v:'full'}
function studyPrefs(){
  return {fontScale:prefFontScale(),instantFeedback:prefInstantFeedback()?'on':'off',
    autoAdvance:prefAutoAdvance()?'on':'off',fxLevel:prefFxLevel(),
    shuffleQuestions:prefShuffleQuestions()?'on':'off',shuffleChoices:prefShuffleChoices()?'on':'off',
    dailyGoal:prefDailyGoal(),autoDifficulty:prefAskDifficulty()||'unset'};
}
function applyStudyPrefs(){
  var root=document.documentElement,p=studyPrefs();
  root.style.setProperty('--pt-font-scale',FONT_SCALES[p.fontScale]);
  root.setAttribute('data-pt-font-scale',p.fontScale);
  root.classList.toggle('pt-instant-off',p.instantFeedback==='off');
  root.classList.toggle('pt-smooth-scroll',p.autoAdvance==='on'&&p.instantFeedback==='on');
  root.setAttribute('data-pt-fx-level',p.fxLevel);
  root.classList.toggle('pt-fx-level-subtle',p.fxLevel==='subtle');
  root.classList.toggle('pt-fx-level-off',p.fxLevel==='off');
  studyLabels();
  if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-study-prefs-change',{detail:p}));
}
function setFontScale(v){
  if(!FONT_SCALES[v])v='normal';
  lsSet('pt_font_scale',v);applyStudyPrefs();
  if(settingsModal)settingsMsg('Reading text size set to '+FONT_SCALE_LABELS[v]+'.');
}
function setInstantFeedback(on){
  lsSet('pt_instant_feedback',on?'on':'off');applyStudyPrefs();
  if(settingsModal)settingsMsg(on?'Instant feedback is on.':'Answers stay hidden until Score Summary.');
}
function setAutoAdvance(on){
  lsSet('pt_auto_advance',on?'on':'off');applyStudyPrefs();
  if(settingsModal)settingsMsg(on?'Auto-advance is on for correct answers.':'Auto-advance is off.');
}
function setFxLevel(v){
  if(!FX_LEVELS[v])v='full';
  lsSet('pt_fx_level',v);applyStudyPrefs();
  if(v==='off'){fxParts=[];if(fxCtx)fxCtx.clearRect(0,0,window.innerWidth,window.innerHeight)}
  if(settingsModal)settingsMsg('Celebrations: '+FX_LEVELS[v]+'.');
}
function prefBgPatterns(){var v=lsGet('pt_bg_patterns');return v==null||v===''||v==='on'}
/* Difficulty prompting is a local UI preference: '' means the one-time choice
   has not been made yet, 'auto' pops the tagger up, 'manual' uses the button. */
function prefAskDifficulty(){var v=norm(lsGet('pt_ask_difficulty'));return v==='auto'||v==='manual'?v:''}
function setAskDifficulty(v){
  v=norm(v)==='auto'?'auto':'manual';
  lsSet('pt_ask_difficulty',v);
  difficultyLabel();
  if(settingsModal)settingsMsg(v==='auto'?'Difficulty pop-ups will appear after every answer.':'Manual button mode — use 🏷️ Difficulty on each question.');
  return v;
}
function applyBgPatterns(){
  document.documentElement.classList.toggle('pt-bg-patterns-off',!prefBgPatterns());
  document.documentElement.classList.toggle('pt-bg-patterns-on',prefBgPatterns());
}
function setBgPatterns(on){
  on=!!on;
  lsSet('pt_bg_patterns',on?'on':'off');
  applyBgPatterns();bgPatternLabel();
  if(settingsModal)settingsMsg(on?'Background patterns on — subtle theme textures are back.':'Background patterns off — clean solid backgrounds.');
}
var THEMES=window.PT_THEME_PRESETS||THEME_FALLBACK;
var progressRegistry={};

var mem={}, session=null, pendingUser=null, booted=false, gate=null, bar=null, adminModal=null, patternModal=null, adminKeyHandler=null;
var settingsModal=null, settingsKeyHandler=null;
var profileCache=null, ptHadThemeAtBoot=false, adminRows=[];
/* app_users has only its original SQL columns. Everything introduced after
   v1.6.1 (emoji, nickname, theme, custom_theme, intro_sound, onboarded,
   patternIdea, adminViewPassword, …) lives inside the JSONB column detected
   from select=* rows (progress/data). There is no settings column, so it is
   never selected or written as a SQL column. Older rows are still readable
   via the legacy top-level fallbacks below. */
function jsonObj(v){
  if(v&&typeof v==='object')return v;
  try{var o=typeof v==='string'?JSON.parse(v||'null'):null;return o&&typeof o==='object'?o:{}}catch(e){return {}}
}
/* Rows are always fetched with select=*. Detect the JSONB column from those
   rows instead of assuming a top-level SQL column name. */
function parsedJsonObject(v){
  if(v&&typeof v==='object')return v;
  try{var o=typeof v==='string'?JSON.parse(v||'null'):null;return o&&typeof o==='object'?o:null}catch(e){return null}
}
function appUsersJsonColumn(row){
  if(!row||typeof row!=='object')return '';
  var preferred=['progress','data','preferences','profile'],i,k;
  /* Prefer a column that actually HOLDS JSON. A table can have both a numeric
     progress column and a separate JSONB column (data); choosing by name alone
     sends adminViewPassword to the wrong place and Show falls back to "Hashed". */
  for(i=0;i<preferred.length;i++){
    k=preferred[i];
    if(Object.prototype.hasOwnProperty.call(row,k)&&parsedJsonObject(row[k]))return k;
  }
  /* settings does not exist on app_users; never fall back to it. */
  var skip={settings:1,id:1,created_at:1,updated_at:1,username:1,role:1,email:1,
            password:1,pass:1,password_hash:1},keys=Object.keys(row);
  for(i=0;i<keys.length;i++){
    k=keys[i];
    if(!skip[k]&&parsedJsonObject(row[k]))return k;
  }
  /* Last resort: a freshly reset row can have a null/empty JSONB value, so
     accept a known JSON column by name only when no column holds JSON at all. */
  for(i=0;i<preferred.length;i++){
    if(Object.prototype.hasOwnProperty.call(row,preferred[i]))return preferred[i];
  }
  return '';
}
function profileSettings(row){
  var col=appUsersJsonColumn(row);
  return col?parsedJsonObject(row[col])||{}:{};
}
function legacyProfileValue(row,key){return row&&Object.prototype.hasOwnProperty.call(row,key)?row[key]:undefined}
function profileValue(row,key){
  if(!row)return undefined;
  var s=profileSettings(row);
  return Object.prototype.hasOwnProperty.call(s,key)?s[key]:legacyProfileValue(row,key);
}
/* app_users in production only has username/password/role/created_at (no JSON
   column), so profile settings would otherwise be lost on every login. Store the
   same JSON shape in the existing user_progress table under a reserved test_id:
   additive, per-account, cross-device, and invisible to the test cards. */
var PROFILE_SIDECAR_TEST_ID='__pt_profile__',profileSidecarCache=null,profileSidecarUser='';
var PROFILE_NON_SETTING_KEYS={id:1,created_at:1,updated_at:1,username:1,role:1,
  email:1,password:1,pass:1,password_hash:1,settings:1,progress:1,data:1,
  preferences:1,profile:1};
async function loadProfileSidecar(user){
  var u=norm(user||'');
  if(!u)return null;
  try{
    var list=await sb('user_progress?username=eq.'+enc(u)+'&test_id=eq.'+enc(PROFILE_SIDECAR_TEST_ID)+'&select=answers');
    if(list&&list.length){
      var s=parsedJsonObject(list[0].answers);
      if(s&&typeof s==='object'&&!Array.isArray(s))return s;
    }
  }catch(e){}
  return null;
}
async function persistProfileSidecar(user,settings){
  var u=norm(user||'');
  if(!u||!settings)return;
  await sb('user_progress',{method:'POST',headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
    body:JSON.stringify({username:u,test_id:PROFILE_SIDECAR_TEST_ID,answers:settings,
      flags:{},updated_at:new Date().toISOString()})});
}
async function hydrateProfileSidecar(row){
  if(!row||appUsersJsonColumn(row)){profileSidecarCache=null;profileSidecarUser='';return row}
  var u=norm(row.username||currentUserId());
  var side=await loadProfileSidecar(u);
  profileSidecarCache=side||{};
  profileSidecarUser=u;
  Object.keys(profileSidecarCache).forEach(function(k){
    if(PROFILE_NON_SETTING_KEYS[k]||k.indexOf('__pt')===0)return;
    row[k]=profileSidecarCache[k];
  });
  return row;
}
function mergeProfileCache(patch,baseRow){
  var u=currentUserId();if(!u||!patch)return null;
  profileCache=baseRow||profileCache||{username:u};
  var s=profileSettings(profileCache);
  Object.keys(patch).forEach(function(k){s[k]=patch[k];profileCache[k]=patch[k]});
  var col=appUsersJsonColumn(profileCache);
  if(col)profileCache[col]=JSON.stringify(s);
  return profileCache;
}
function settingsPatchFor(row,patch){
  var col=appUsersJsonColumn(row);
  if(!col)return {}; /* no JSON column: caller patches only the real columns */
  var s=profileSettings(row);
  Object.keys(patch||{}).forEach(function(k){s[k]=patch[k]});
  var out={};out[col]=JSON.stringify(s);
  return out;
}
var ptTopbarShell=null,ptTopbarScroll=null,ptTopbarLeft=null,ptTopbarRight=null,ptTopbarRO=null,ptTopbarRoScheduled=0,ptTestPillsReady=false;
var callbacks={unlock:[],lock:[]};

function enc(s){return encodeURIComponent(String(s))}
function norm(s){return String(s==null?'':s).trim().toLowerCase()}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lsGet(k){try{var v=localStorage.getItem(k);return v==null?(mem[k]||null):v}catch(e){return mem[k]||null}}
function lsSet(k,v){mem[k]=String(v);try{localStorage.setItem(k,String(v))}catch(e){}}
function lsDel(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}
function displayName(s){var u=norm(s);return u?u.charAt(0).toUpperCase()+u.slice(1):''}
var AVATAR_CHOICES=['🦊','⚡','🧬','⚛️','💻','🔥','👑','🦉','🚀','🎯','None'];
/* Suggestions are only shortcuts: any single valid pictographic emoji is accepted,
   including pasted compound emoji trimmed to its first grapheme. */
function firstEmojiGrapheme(v){
  var s=String(v==null?'':v).trim();
  if(!s)return '';
  try{
    if(window.Intl&&Intl.Segmenter){
      var seg=new Intl.Segmenter(undefined,{granularity:'grapheme'});
      var it=seg.segment(s)[Symbol.iterator](),first=it.next();
      s=first&&!first.done?first.value.segment:s.charAt(0);
    }else s=Array.from(s)[0]||s.charAt(0);
  }catch(e){s=Array.from(s)[0]||s.charAt(0)}
  try{if(!/\p{Extended_Pictographic}/u.test(s))return ''}catch(e){return ''}
  return s;
}
function profileScopeKey(base,user){
  var u=norm(user||currentUserId());
  return u?base+'__'+u:'';
}
/* Nickname and avatar are per-account values. Scoping their local cache by
   username prevents one account's display name from leaking into another
   account on the same browser. Cloud values are applied on every login. */
function profileStoredValue(base,user){
  var key=profileScopeKey(base,user);
  return key?String(lsGet(key)||'').trim():'';
}
function profileStoreValue(base,value,user){
  var u=norm(user||currentUserId());
  var key=u?base+'__'+u:base;
  lsSet(key,value==null?'':String(value));
  if(u)lsSet(base,value==null?'':String(value)); /* legacy mirror, never read */
}
function displayNickname(user){
  var custom=profileStoredValue('pt_nickname',user);
  return custom||displayName(user);
}
function profileAvatar(user){
  var v=profileStoredValue('pt_avatar',user)||profileStoredValue('pt_emoji',user);
  if(v==='None')return '';
  if(AVATAR_CHOICES.indexOf(v)>=0&&v!=='None')return v;
  return firstEmojiGrapheme(v);
}
function profileBadgeText(user){
  var a=profileAvatar();
  return (a?a+' ':'')+displayNickname(user);
}
async function persistProfilePatch(patch){
  var u=currentUserId();if(!u||!patch)return;
  mergeProfileCache(patch);
  /* Only columns present on the fetched row are sent. All display/profile
     preferences are nested in its JSONB column (progress/data). When the table
     has no JSON column, the sidecar row below keeps them per account instead. */
  var body=settingsPatchFor(profileCache,{});
  if(!Object.keys(body).length){
    /* No JSON column exists on app_users: persist the merged profile in the
       per-account sidecar row instead of silently dropping the patch. */
    try{
      var su=norm(u);
      if(profileSidecarUser!==su||!profileSidecarCache){
        var existing=await loadProfileSidecar(su);
        profileSidecarCache=existing||{};
        profileSidecarUser=su;
      }
      Object.keys(patch).forEach(function(k){profileSidecarCache[k]=patch[k]});
      await persistProfileSidecar(su,profileSidecarCache);
    }catch(err){console.warn('[PTAuth] Profile settings sync failed:',(err&&err.message)||err)}
    return;
  }
  try{
    await sb('app_users?username=eq.'+enc(u),{
      method:'PATCH',headers:{'Prefer':'return=minimal'},body:JSON.stringify(body)
    });
  }catch(err){console.warn('[PTAuth] Profile settings sync failed:',(err&&err.message)||err)}
}
function setProfileEmoji(v,quiet){
  var emoji=firstEmojiGrapheme(v);
  profileStoreValue('pt_avatar',emoji);profileStoreValue('pt_emoji',emoji);
  profileLabels();updateProfileUI();
  if(!quiet)settingsMsg(emoji?'Avatar set to '+emoji+'.':'Avatar removed.');
  persistProfilePatch({emoji:emoji||null});
  if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-profile-change',{detail:{emoji:emoji}}));
  return emoji;
}
function saveNickname(v){
  v=String(v==null?'':v).trim();
  v=v?v.charAt(0).toUpperCase()+v.slice(1):displayName(currentUser());
  profileStoreValue('pt_nickname',v);
  if(settingsModal){
    var input=settingsModal.querySelector('#pt-profile-nickname');
    if(input)input.value=v;
  }
  updateProfileUI();
  persistProfilePatch({nickname:v});
  settingsMsg('Display nickname saved as '+v+'. Your sign-in username is unchanged.');
}
function saveAvatar(v){
  v=String(v==null?'':v).trim();
  if(v==='None'||!v)return setProfileEmoji('');
  var emoji=firstEmojiGrapheme(v);
  if(!emoji){settingsMsg('Enter a valid emoji for your avatar.',true);return ''}
  return setProfileEmoji(emoji);
}
function profileLabels(){
  if(!settingsModal)return;
  var current=profileAvatar();
  var input=settingsModal.querySelector('#pt-profile-emoji');
  if(input)input.value=current;
  settingsModal.querySelectorAll('[data-emoji]').forEach(function(b){
    var val=b.dataset.emoji;
    b.setAttribute('aria-pressed',(val==='None'?!current:firstEmojiGrapheme(val)===current)?'true':'false');
  });
  var summary=settingsModal.querySelector('[data-profile-summary]');
  if(summary)summary.textContent=profileBadgeText(currentUser());
}
function updateProfileUI(){
  var user=currentUser(),badge=document.getElementById('pt-auth-user-badge');
  if(badge){
    var a=profileAvatar();
    badge.innerHTML=(a?'<span class="pt-auth-avatar">'+esc(a)+'</span>':'')+'<span>'+esc(displayNickname(user))+'</span>';
  }
  profileLabels();
  renderGreeting(document.getElementById('pt-greeting'),user);
}
function getSession(){var u=norm(lsGet(K_USER)),r=lsGet(K_ROLE);return u&&r?{username:u,role:r}:null}
function saveSession(u,r){var nu=norm(u);lsSet(K_USER,nu);lsSet(K_ROLE,r||'student');session={username:nu,role:r||'student'}}
function clearSession(){
  lsDel(K_USER);lsDel(K_ROLE);session=null;
  /* Identity caches are now per-account. Remove the legacy unscoped mirrors so
     an older cached build can never show the previous account's nickname. */
  lsDel('pt_nickname');lsDel('pt_avatar');lsDel('pt_emoji');
}

/* ---------- theme bootstrap (falls back if a page lacks the head installer) ---------- */

function validTheme(t){
  t=norm(t);
  if(t==='custom'&&readCustomTheme())return 'custom';
  return THEME_ORDER.indexOf(t)>=0?t:'ember';
}
function currentTheme(){
  var t=norm(lsGet('pt_theme')||'ember');
  if(t==='custom'&&readCustomTheme())return 'custom';
  return validTheme(t);
}
function themeVarsCSS(){
  var css=':root{--pt-ease:cubic-bezier(.16,1,.3,1);--pt-bg-pattern:none}';
  THEME_ORDER.forEach(function(id){
    var p=THEMES[id]||THEME_FALLBACK[id];
    /* WCAG-checked ink for text sitting on the accent gradient. Warm/bright
       accents (orange, gold, lime, pink, cyan) get dark ink; deep accents get
       white. Both --pt-on-accent and --pt-accent-fg are set so older page CSS
       and the new button overrides resolve to the same readable colour. */
    var accentFg=pickAccentFg(p.primary,p.secondary);
    css+='html[data-pt-theme="'+id+'"]{'+
      '--pt-bg:'+p.bg+';--pt-surface:'+p.surface+';--pt-surface-2:'+p.surface2+';--pt-border:'+p.border+';'+
      '--pt-text:'+p.text+';--pt-text-muted:'+p.muted+';--pt-accent-primary:'+p.primary+';'+
      '--pt-accent-secondary:'+p.secondary+';--pt-accent-highlight:'+p.highlight+';'+
      '--pt-glow-1:'+p.glow1+';--pt-glow-2:'+p.glow2+';--pt-overlay:'+p.overlay+';'+
      '--pt-shadow:'+p.shadow+';--pt-on-accent:'+accentFg+';--pt-accent-fg:'+accentFg+';--pt-accent-soft:'+p.soft+';'+
      '--pt-accent-border:'+p.accentBorder+';--pt-input:'+p.input+';--pt-ok:'+p.ok+';--pt-bad:'+p.bad+';'+
      '--pt-ok-soft:'+p.okSoft+';--pt-bad-soft:'+p.badSoft+';--pt-bg-pattern:'+(THEME_PATTERNS[id]||'none')+';color-scheme:'+p.scheme+'}';
  });
  var c=customTheme();
  var customFg=pickAccentFg(c.primary,c.secondary);
  css+='html[data-pt-theme="custom"]{'+
    '--pt-bg:'+c.bg+';--pt-surface:'+c.surface+';--pt-surface-2:'+c.surface2+';--pt-border:'+c.border+';'+
    '--pt-text:'+c.text+';--pt-text-muted:'+c.muted+';--pt-accent-primary:'+c.primary+';'+
    '--pt-accent-secondary:'+c.secondary+';--pt-accent-highlight:'+c.highlight+';'+
    '--pt-glow-1:'+c.glow1+';--pt-glow-2:'+c.glow2+';--pt-overlay:'+c.overlay+';'+
    '--pt-shadow:'+c.shadow+';--pt-on-accent:'+customFg+';--pt-accent-fg:'+customFg+';--pt-accent-soft:'+c.soft+';'+
    '--pt-accent-border:'+c.accentBorder+';--pt-input:'+c.input+';--pt-ok:'+c.ok+';--pt-bad:'+c.bad+';'+
    '--pt-ok-soft:'+c.okSoft+';--pt-bad-soft:'+c.badSoft+';--pt-bg-pattern:'+c.pattern+';color-scheme:'+c.scheme+'}';
  return css;
}
function injectThemeCSS(){
  var el=document.getElementById('pt-theme-vars');
  if(!el){el=document.createElement('style');el.id='pt-theme-vars';document.head.appendChild(el)}
  el.textContent=themeVarsCSS();
}
function setTheme(id,silent){
  id=validTheme(id);
  if(id==='custom'&&themeCatOpen)themeCatOpen[CUSTOM_THEME_CAT]=true;
  document.documentElement.setAttribute('data-pt-theme',id);
  lsSet('pt_theme',id);
  try{
    var hist=readJSONKey('pt_theme_history',[]);
    if(hist.indexOf(id)<0){hist.push(id);lsSet('pt_theme_history',JSON.stringify(hist))}
  }catch(e){}
  renderThemeGrid();
  if(!silent&&settingsModal)settingsMsg('Theme set to '+themeLabel(id)+'.');
  if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-theme-change',{detail:{theme:id}}));
}

/* ---------- self-contained styling ---------- */

function injectCSS(){
  if(document.getElementById('pt-auth-styles'))return;
  var css=[
    'html{--pt-ease:cubic-bezier(.16,1,.3,1)}',
    '@keyframes fadeSlideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}',
    '@keyframes ptCorrectPop{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(52,211,153,.55)}35%{transform:scale(1.07);box-shadow:0 0 0 6px rgba(52,211,153,.18),0 0 30px rgba(16,185,129,.5)}100%{transform:scale(1);box-shadow:0 0 0 13px rgba(52,211,153,0),0 0 0 rgba(16,185,129,0)}}',
    '@keyframes ptSparkleRing{0%{transform:scale(.65);opacity:.9;box-shadow:0 0 0 0 rgba(16,185,129,.6),0 0 18px rgba(16,185,129,.65)}100%{transform:scale(1.25);opacity:0;box-shadow:0 0 0 18px rgba(16,185,129,0),0 0 0 rgba(16,185,129,0)}}',
    '@keyframes ptWrongShake{0%,100%{transform:translateX(0)}18%{transform:translateX(-6px)}38%{transform:translateX(5px)}58%{transform:translateX(-4px)}78%{transform:translateX(2px)}}',
    '@keyframes ptStreakPop{0%{transform:scale(.85)}45%{transform:scale(1.22)}100%{transform:scale(1)}}',
    '@keyframes ptModalIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}',
    '@keyframes ptNewPulse{0%,100%{box-shadow:0 0 0 2px rgba(7,11,20,.9),0 0 8px rgba(251,113,133,.5)}50%{box-shadow:0 0 0 2px rgba(7,11,20,.9),0 0 16px rgba(251,113,133,.9)}}',
    '@keyframes ptToastIn{from{opacity:0;transform:translate(-50%,-14px) scale(.96)}to{opacity:1;transform:translate(-50%,0) scale(1)}}',
    '@keyframes ptToastOut{to{opacity:0;transform:translate(-50%,-10px) scale(.97)}}',

    '/* page lock: nothing behind the gate can be seen or clicked */',
    'html body.pt-auth-locked{overflow:hidden!important;height:100vh}',
    'html body.pt-auth-locked main,html body.pt-auth-locked #app,html body.pt-auth-locked [data-pt-auth-page]{visibility:hidden!important;pointer-events:none!important}',
    'html body.pt-auth-locked #tb,html body.pt-auth-locked #tp,html body.pt-auth-locked #zm,html body.pt-auth-locked #zo{display:none!important;visibility:hidden!important}',

    '/* full-screen login gate */',
    'html body #pt-auth-gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:radial-gradient(820px 620px at 12% -8%,var(--pt-glow-1),transparent 62%),radial-gradient(700px 540px at 92% 18%,var(--pt-glow-2),transparent 62%),var(--pt-bg);padding:16px;overflow:auto;color:var(--pt-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.5}',
    'html body #pt-auth-gate *,html body #pt-auth-bar *,html body .pt-auth-admin-modal *{box-sizing:border-box}',
    'html body #pt-auth-gate .pt-auth-card{max-width:420px;width:100%;background:var(--pt-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--pt-border);border-radius:20px;padding:30px;box-shadow:0 0 28px var(--pt-glow-1),0 12px 32px rgba(0,0,0,0.45);animation:fadeSlideUp .55s var(--pt-ease) backwards;transition:transform .35s var(--pt-ease),box-shadow .35s var(--pt-ease)}',
    'html body #pt-auth-gate .pt-auth-card:hover{transform:translateY(-3px);box-shadow:0 0 36px var(--pt-glow-2),0 16px 38px var(--pt-shadow)}',
    'html body #pt-auth-gate .pt-auth-mark{width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);display:flex;align-items:center;justify-content:center;font-weight:800;letter-spacing:.5px;margin-bottom:18px;box-shadow:0 8px 24px var(--pt-glow-1)}',
    'html body #pt-auth-gate h2{margin:0 0 6px;font-size:1.45rem;letter-spacing:-.02em;color:var(--pt-text)}',
    'html body #pt-auth-gate .pt-auth-lead{color:var(--pt-text-muted);margin:0 0 18px;font-size:.92rem}',
    'html body #pt-auth-gate .pt-auth-chip{display:inline-block;background:var(--pt-accent-soft);border:1px solid var(--pt-accent-border);border-radius:999px;padding:4px 11px;color:var(--pt-text);font-size:.8rem;font-weight:700;margin-bottom:16px}',
    'html body #pt-auth-gate label.pt-auth-label{display:block;margin:0 0 6px;color:var(--pt-text);font-size:.85rem;font-weight:600}',
    'html body #pt-auth-gate input.pt-auth-input{width:100%;padding:11px 14px;border-radius:10px;background:var(--pt-input);border:1px solid var(--pt-border);color:var(--pt-text);font:inherit;margin:0 0 14px;display:block;transition:border-color .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body #pt-auth-gate input.pt-auth-input::placeholder{color:var(--pt-text-muted)}',
    'html body #pt-auth-gate input.pt-auth-input:focus{outline:none;border-color:var(--pt-accent-primary);box-shadow:0 0 0 3px var(--pt-accent-soft),0 0 24px var(--pt-glow-2)}',
    'html body #pt-auth-gate button.pt-auth-primary{width:100%;padding:12px 16px;border-radius:10px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);font-weight:700;cursor:pointer;border:1px solid transparent;text-align:center;font-family:inherit;font-size:1rem;box-shadow:0 0 28px var(--pt-glow-1),0 12px 32px rgba(0,0,0,0.45);transition:transform .3s var(--pt-ease),filter .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body #pt-auth-gate button.pt-auth-primary:hover{filter:brightness(1.1);transform:translateY(-2px);box-shadow:0 0 36px var(--pt-glow-2),0 16px 34px var(--pt-shadow)}',
    'html body #pt-auth-gate button.pt-auth-primary:active{transform:scale(.98)}',
    'html body #pt-auth-gate button.pt-auth-primary:disabled{opacity:.6;cursor:wait}',
    'html body #pt-auth-gate button.pt-auth-back{display:block;margin:12px auto 0;background:none;border:0;padding:4px;color:var(--pt-accent-secondary);font-size:.85rem;cursor:pointer;text-align:center;font-family:inherit}',
    'html body #pt-auth-gate button.pt-auth-back:hover{color:var(--pt-accent-highlight);text-decoration:underline}',
    'html body #pt-auth-gate .pt-auth-error:empty{display:none}',
    'html body #pt-auth-gate .pt-auth-error:not(:empty){background:var(--pt-bad-soft);border:1px solid var(--pt-bad);color:var(--pt-bad);border-radius:10px;padding:10px 12px;margin:0 0 14px;font-size:.88rem}',
    'html body #pt-auth-gate .pt-auth-help{border-top:1px solid var(--pt-border);margin:20px 0 0;padding-top:14px;color:var(--pt-text-muted);font-size:.82rem;text-align:center;line-height:1.45}',
    'html body #pt-auth-gate .pt-auth-loading{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--pt-text-muted);min-height:60px}',
    'html body #pt-auth-gate .pt-auth-spinner{width:20px;height:20px;border:2px solid var(--pt-border);border-top-color:var(--pt-accent-primary);border-radius:50%;animation:pt-auth-spin .8s linear infinite}',
    '@keyframes pt-auth-spin{to{transform:rotate(360deg)}}',

    '/* logged-in top bar: one horizontally scrollable row with edge arrows */',
    'html body .pt-topbar-shell{display:none;position:sticky;top:0;z-index:9000;align-items:center;gap:2px;padding:calc(var(--pt-safe-top, env(safe-area-inset-top, 0px)) + 6px) 6px 6px;background:var(--pt-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-bottom:none!important;box-shadow:none!important;overflow:hidden;scrollbar-width:none!important;-ms-overflow-style:none!important;color:var(--pt-text)}',
    'html body .pt-topbar-shell.pt-topbar-on{display:flex}',
    'html body .pt-topbar-scroll{flex:1 1 auto;width:100%;min-width:0;display:flex;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:8px;overflow-x:auto;overflow-y:hidden;scroll-behavior:smooth;scrollbar-width:none!important;-ms-overflow-style:none!important;overscroll-behavior-x:contain}',
    'html body .pt-topbar-shell::-webkit-scrollbar,html body .pt-topbar-scroll::-webkit-scrollbar,html body #pt-auth-bar::-webkit-scrollbar,html body #pt-auth-bar *::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;background:transparent!important;-webkit-appearance:none!important;appearance:none!important}',
    'html body .pt-topbar-scroll > *{flex:0 0 auto;white-space:nowrap}',
    'html body .pt-topbar-shell button.pt-scroll-arrow{flex:0 0 auto;display:none;width:28px;height:34px;padding:0;border:1px solid var(--pt-border);border-radius:999px;background:var(--pt-surface-2);color:var(--pt-accent-primary);font:800 1.15rem/1 Inter,ui-sans-serif,system-ui,sans-serif;cursor:pointer;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;touch-action:manipulation}',
    'html body .pt-topbar-shell button.pt-scroll-arrow.pt-scroll-visible{display:inline-flex}',
    'html body .pt-topbar-shell button.pt-scroll-arrow:active{transform:scale(.94)}',
    'html body #pt-auth-bar{position:relative;top:auto;z-index:9000;display:none;align-items:center;justify-content:flex-start;gap:8px;flex:1 0 auto;width:max-content;min-width:100%;flex-wrap:nowrap;padding:0;background:transparent;border-bottom:none!important;color:var(--pt-text);font-size:.8rem;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body #pt-auth-bar.pt-auth-on{display:flex}',
    'html body #pt-auth-bar > *{flex:0 0 auto;white-space:nowrap}',
    'html body #pt-auth-bar .pt-topbar-left-group,html body #pt-auth-bar .pt-topbar-right-group{display:flex;flex:0 0 auto;align-items:center;gap:8px;min-width:0;white-space:nowrap}',
    'html body #pt-auth-bar .pt-topbar-left-group > *,html body #pt-auth-bar .pt-topbar-right-group > *{flex:0 0 auto;white-space:nowrap}',
    'html body #pt-auth-bar .pt-topbar-spacer{flex:1 1 auto;min-width:16px;height:1px;pointer-events:none}',
    'html body #pt-auth-bar [hidden]{display:none!important}',
    'html body #pt-auth-bar .pt-auth-sync{padding:5px 10px;border-radius:999px;background:var(--pt-ok-soft);border:1px solid var(--pt-border);color:var(--pt-ok);white-space:nowrap;font-weight:700;transition:background .3s var(--pt-ease),border-color .3s var(--pt-ease)}',
    'html body #pt-auth-bar .pt-auth-sync.pt-auth-warn{background:var(--pt-bad-soft);border-color:var(--pt-bad);color:var(--pt-bad)}',
    'html body #pt-auth-bar .pt-auth-user-badge{max-width:min(34vw,190px);overflow:hidden;text-overflow:ellipsis;padding:5px 11px;border-radius:999px;background:var(--pt-surface-2);border:1px solid var(--pt-border);color:var(--pt-text);font-weight:800;white-space:nowrap;cursor:pointer}',
    'html body #pt-auth-bar button.pt-auth-btn{padding:6px 12px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.8rem;font-weight:700;cursor:pointer;white-space:nowrap;text-align:center;font-family:inherit;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease),box-shadow .25s var(--pt-ease),background .25s var(--pt-ease)}',
    'html body #pt-auth-bar button.pt-auth-btn:hover{border-color:var(--pt-accent-primary);box-shadow:0 0 0 1px var(--pt-accent-soft),0 6px 18px var(--pt-shadow)}',
    'html body #pt-auth-bar button.pt-auth-btn:active{transform:scale(.98)}',
    'html body #pt-auth-bar button.pt-updates-btn{position:relative;display:inline-flex;align-items:center;gap:6px;color:var(--pt-text)}',
    'html body #pt-auth-bar button.pt-settings-btn{min-width:34px;display:inline-flex;align-items:center;justify-content:center;font-size:1rem;padding:5px 10px}',
    'html body #pt-auth-bar .pt-update-new{position:absolute;top:-7px;right:-8px;padding:2px 6px;border-radius:999px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);font-size:.6rem;font-weight:800;letter-spacing:.04em;animation:ptNewPulse 1.8s ease-in-out infinite}',
    'html body #pt-auth-bar button.pt-pattern-requests-btn{position:relative;display:inline-flex;align-items:center;gap:6px;color:var(--pt-text)}',
    'html body #pt-auth-bar button.pt-pattern-requests-btn[hidden]{display:none!important}',
    'html body #pt-auth-bar .pt-pattern-top-badge{position:absolute;top:-7px;right:-8px;min-width:17px;padding:1px 5px;border-radius:999px;background:linear-gradient(135deg,#f472b6,#a855f7);color:#fff;font-size:.6rem;font-weight:900;line-height:1.3;text-align:center;box-shadow:0 0 10px rgba(244,114,182,.5)}',

    '/* in-test auth controls */',
    'html body .pt-auth-act{flex-wrap:wrap}',
    'html body .act button.pt-auth-flag{flex:0 0 auto;font-size:.85rem;padding:10px 12px;border-radius:10px;background:var(--pt-surface-2);color:var(--pt-text);border:1px solid var(--pt-border)}',
    'html body .act button.pt-auth-flag.pt-auth-on{border-color:var(--pt-accent-border);color:var(--pt-accent-secondary);font-weight:700;background:var(--pt-accent-soft)}',
    'html body #app .pt-intro-row{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}',
    'html body #app .pt-intro-row > button{margin:0;flex:0 0 auto}',
    'html body button.pt-score-link{margin:0 0 12px;padding:8px 13px;border-radius:999px;border:1px solid var(--pt-accent-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.8rem;font-weight:800;cursor:pointer;white-space:nowrap;font-family:inherit}',
    'html body button.pt-score-link:hover{border-color:var(--pt-accent-primary);background:var(--pt-accent-soft)}',

    '/* answer feedback micro-animations */',
    'html body .pt-correct-pop{animation:ptCorrectPop .6s var(--pt-ease)}',
    'html body .pt-wrong-shake{animation:ptWrongShake .3s ease-in-out;border-color:rgba(251,113,133,.7)!important;box-shadow:0 0 20px rgba(244,63,94,.22)}',
    'html body .pt-sparkle-ring{position:relative;isolation:isolate}',
    'html body .pt-sparkle-ring::after{content:"";position:absolute;inset:-3px;border-radius:inherit;border:2px solid #10b981;pointer-events:none;animation:ptSparkleRing .62s var(--pt-ease) forwards}',
    'html.pt-fx-off .pt-sparkle-ring::after{display:none!important}',
    'html body .streak-badge{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:999px;font-size:.8rem;font-weight:800;white-space:nowrap;color:#fde68a;background:rgba(251,146,60,.12);border:1px solid rgba(251,146,60,.32);box-shadow:0 0 20px rgba(251,146,60,.12)}',
    'html body .streak-badge:empty{display:none}',
    'html body .streak-badge.pt-streak-pop{animation:ptStreakPop .42s var(--pt-ease)}',
    'html body .streak-badge[data-tier="fire"]{color:#fdba74;background:rgba(251,146,60,.16);border-color:rgba(251,146,60,.5);box-shadow:0 0 24px rgba(251,146,60,.2)}',
    'html body .streak-badge[data-tier="crown"]{color:#fde68a;background:linear-gradient(135deg,rgba(245,158,11,.18),rgba(139,92,246,.16));border-color:rgba(251,191,36,.55);box-shadow:0 0 26px rgba(251,191,36,.2)}',
    'html body #pt-confetti{position:fixed;inset:0;pointer-events:none;z-index:100005}',
    'html body .pt-toast{position:fixed;left:50%;top:72px;z-index:100006;transform:translateX(-50%);padding:9px 16px;border-radius:999px;background:rgba(15,23,42,.86);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(251,191,36,.36);color:#fde68a;font-size:.85rem;font-weight:800;white-space:nowrap;box-shadow:0 12px 34px rgba(2,6,23,.5),0 0 24px rgba(251,191,36,.16);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:ptToastIn .35s var(--pt-ease) backwards}',
    'html body .pt-toast.pt-toast-out{animation:ptToastOut .4s var(--pt-ease) forwards}',
    'html body #pt-theme-delivery-notice{position:fixed;left:50%;top:76px;z-index:100010;width:min(560px,calc(100vw - 24px));box-sizing:border-box;transform:translateX(-50%);display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:rgba(15,23,42,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(168,85,247,.5);color:#f8fafc;box-shadow:0 18px 50px rgba(2,6,23,.6),0 0 28px rgba(168,85,247,.24);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:ptToastIn .35s var(--pt-ease) backwards}',
    'html body #pt-theme-delivery-notice .pt-delivery-text{flex:1 1 240px;font-size:.82rem;font-weight:750;line-height:1.45;word-break:break-word}',
    'html body #pt-theme-delivery-notice .pt-delivery-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}',
    'html body #pt-theme-delivery-notice button{border-radius:9px;padding:7px 11px;font:inherit;font-size:.74rem;font-weight:800;cursor:pointer;white-space:nowrap}',
    'html body #pt-theme-delivery-notice button.pt-delivery-apply{border:1px solid transparent;background:linear-gradient(135deg,#a855f7,#ec4899);color:#fff;box-shadow:0 6px 18px rgba(168,85,247,.35)}',
    'html body #pt-theme-delivery-notice button.pt-delivery-close{border:1px solid rgba(148,163,184,.24);background:rgba(30,41,59,.7);color:#cbd5e1}',

    '/* score breakdown / retry UI (shared by menu and tests) */',
    'html body .pt-stats-card{background:rgba(15,23,42,.5);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(148,163,184,.14);border-radius:16px;padding:14px;margin-top:14px;color:#f1f5f9}',
    'html body .pt-stats-title{font-weight:800;font-size:.95rem;margin:0 0 8px;color:#f8fafc}',
    'html body .pt-stats-section{font-size:.72rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#7dd3fc;margin:12px 0 2px}',
    'html body .pt-stats-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px solid rgba(148,163,184,.12);font-size:.82rem;line-height:1.4}',
    'html body .pt-stats-row:first-of-type{border-top:0}',
    'html body .pt-stats-row.pt-stats-overall{background:rgba(99,102,241,.09);border-radius:10px;padding:9px 8px;border-top:0}',
    'html body .pt-stats-name{font-weight:700;flex:0 0 auto;min-width:112px;color:#f1f5f9}',
    'html body .pt-stats-bar{flex:1 1 90px;min-width:70px;height:8px;background:rgba(148,163,184,.14);border-radius:99px;overflow:hidden;display:flex;box-shadow:inset 0 1px 3px rgba(0,0,0,.28)}',
    'html body .pt-stats-bar i{display:block;flex:0 0 auto;height:100%;border-radius:99px;transition:width .6s var(--pt-ease)}',
    'html body .pt-stats-bar i.bar-ok{background:linear-gradient(90deg,#059669,#34d399);box-shadow:0 0 12px rgba(52,211,153,.35)}',
    'html body .pt-stats-bar i.bar-bad{background:linear-gradient(90deg,#e11d48,#fb7185);box-shadow:0 0 12px rgba(251,113,133,.3)}',
    'html body .pt-stats-bar i.bar-answered{background:linear-gradient(90deg,#4f46e5,#38bdf8)}',
    'html body .pt-stats-num{color:#94a3b8;white-space:nowrap;font-variant-numeric:tabular-nums}',
    'html body .pt-stats-pct{font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums;color:#f8fafc}',
    'html body .pt-stats-badge{display:inline-block;padding:3px 8px;border-radius:999px;font-size:.75rem;font-weight:700;white-space:nowrap;border:1px solid transparent}',
    'html body .pt-stats-badge.ok{background:rgba(16,185,129,.12);border-color:rgba(52,211,153,.32);color:#6ee7b7}',
    'html body .pt-stats-badge.bad{background:rgba(244,63,94,.12);border-color:rgba(251,113,133,.32);color:#fda4af}',
    'html body button.pt-stats-btn{margin-left:auto;padding:6px 11px;border-radius:999px;border:1px solid transparent;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;font-size:.76rem;font-weight:700;white-space:nowrap;text-align:center;cursor:pointer;font-family:inherit;transition:transform .25s var(--pt-ease),filter .25s var(--pt-ease),box-shadow .25s var(--pt-ease)}',
    'html body button.pt-stats-btn:hover{filter:brightness(1.12);box-shadow:0 6px 18px rgba(56,189,248,.22)}',
    'html body button.pt-stats-btn:active{transform:scale(.98)}',
    'html body button.pt-stats-btn.ghost{background:transparent;color:#93c5fd;border-color:rgba(147,197,253,.4)}',
    'html body button.pt-stats-btn:disabled{opacity:.55;cursor:default;border-color:rgba(148,163,184,.14);background:rgba(30,41,59,.5);color:#94a3b8}',
    'html body .pt-stats-mastered{margin-left:auto;color:#6ee7b7;font-size:.78rem;font-weight:700;white-space:nowrap}',
    'html body .pt-stats-row.pt-stats-sub{padding:5px 0 5px 10px;border-top:1px dashed rgba(148,163,184,.14);font-size:.76rem;background:rgba(148,163,184,.05)}',
    'html body .pt-stats-sub .pt-stats-name{min-width:100%;font-weight:600;color:#cbd5e1}',
    'html body .pt-stats-sub .pt-stats-badge{padding:2px 6px;font-size:.68rem}',
    'html body button.pt-stats-btn.compact{padding:4px 8px;font-size:.7rem}',
    'html body .pt-stats-empty{color:#94a3b8;font-size:.85rem;margin:4px 0 0}',
    'html body .pt-topic-list{display:grid;gap:10px}',
    'html body .pt-topic-card{background:rgba(2,6,23,.3);border:1px solid rgba(148,163,184,.13);border-radius:12px;padding:2px 10px 10px}',
    'html body .pt-topic-card .pt-stats-row{border-top:0;padding:8px 0}',
    'html body .pt-topic-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    'html body .pt-format-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;background:rgba(148,163,184,.09);border:1px solid rgba(148,163,184,.16);color:#cbd5e1;font-size:.72rem;font-weight:600;white-space:nowrap}',
    'html body .pt-format-pill.is-perfect{border-color:rgba(52,211,153,.35);background:rgba(16,185,129,.12);color:#6ee7b7}',
    'html body .pt-format-pill.has-miss{border-color:rgba(251,113,133,.35);background:rgba(244,63,94,.1);color:#fda4af}',
    'html body button.pt-pill-retry{padding:1px 7px;border-radius:999px;border:1px solid rgba(148,163,184,.28);background:rgba(30,41,59,.72);color:#e2e8f0;font-size:.66rem;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body button.pt-pill-retry:hover{border-color:rgba(56,189,248,.55);color:#fff}',
    'html body button.pt-pill-retry:active{transform:scale(.98)}',
    'html body button.pt-stats-grade{padding:10px 12px;border-radius:10px;border:1px solid rgba(148,163,184,.16);background:rgba(30,41,59,.55);color:#e2e8f0;font-size:.85rem;font-weight:700;text-align:center;cursor:pointer;flex:1 1 auto;font-family:inherit;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease),box-shadow .25s var(--pt-ease),background .25s var(--pt-ease)}',
    'html body button.pt-stats-grade:hover{border-color:rgba(56,189,248,.5);transform:translateY(-2px)}',
    'html body button.pt-stats-grade:active{transform:scale(.98)}',
    'html body button.pt-stats-grade.correct.on{border-color:rgba(52,211,153,.7);background:rgba(16,185,129,.16);color:#6ee7b7;box-shadow:0 0 18px rgba(16,185,129,.16)}',
    'html body button.pt-stats-grade.incorrect.on{border-color:rgba(251,113,133,.7);background:rgba(244,63,94,.14);color:#fda4af;box-shadow:0 0 18px rgba(244,63,94,.16)}',
    'html body .pt-stats-retry-banner{position:sticky;top:56px;z-index:60;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:rgba(15,23,42,.8);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(99,102,241,.45);color:#e2e8f0;border-radius:14px;padding:10px 13px;margin:0 0 14px;font-size:.88rem;box-shadow:0 8px 26px rgba(2,6,23,.3)}',
    'html body .pt-stats-retry-banner strong{color:#93c5fd}',
    'html body .pt-stats-retry-banner button{margin-left:auto;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;border:1px solid transparent;border-radius:999px;padding:7px 12px;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit}',
    'html body .pt-resume-highlight{animation:ptResumePulse 2s ease-out;border-radius:14px}',
    '@keyframes ptResumePulse{0%{box-shadow:0 0 0 0 rgba(99,102,241,.85)}45%{box-shadow:0 0 0 9px rgba(56,189,248,.25)}100%{box-shadow:0 0 0 0 rgba(56,189,248,0)}}',

    '/* score summary modal */',
    'html body #pt-stats-modal{position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(7,11,20,.78);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#e2e8f0;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body #pt-stats-modal .pt-stats-modal-card{width:min(560px,100%);max-height:min(86vh,760px);overflow:auto;background:rgba(15,23,42,.82);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(148,163,184,.16);border-radius:20px;padding:20px;box-shadow:0 24px 70px rgba(2,6,23,.65);animation:ptModalIn .4s var(--pt-ease) backwards}',
    'html body #pt-stats-modal .pt-stats-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}',
    'html body #pt-stats-modal .pt-stats-modal-head h2{margin:0;font-size:1.15rem;color:#f8fafc}',
    'html body #pt-stats-modal button.pt-stats-close{background:rgba(30,41,59,.65);color:#e2e8f0;border:1px solid rgba(148,163,184,.16);border-radius:999px;padding:6px 11px;cursor:pointer;font-family:inherit;font-size:.8rem;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-stats-modal button.pt-stats-close:hover{border-color:rgba(56,189,248,.5)}',
    'html body #pt-stats-modal button.pt-stats-close:active{transform:scale(.98)}',
    'html body #pt-stats-modal .pt-stats-card{background:rgba(2,6,23,.34);border-color:rgba(148,163,184,.14);color:#e2e8f0}',
    'html body #pt-stats-modal .pt-stats-name,html body #pt-stats-modal .pt-stats-pct,html body #pt-stats-modal .pt-stats-title{color:#e2e8f0}',
    'html body #pt-stats-modal .pt-stats-section{color:#7dd3fc}',
    'html body #pt-stats-modal .pt-stats-row{border-color:rgba(148,163,184,.12)}',
    'html body #pt-stats-modal .pt-stats-num{color:#94a3b8}',
    '@media (max-width:520px){html body .pt-stats-name{min-width:100%}html body button.pt-stats-btn{margin-left:0}html body .pt-stats-mastered{margin-left:0}}',

    '/* updates changelog modal: one scrolling body, sticky header, natural cards */',
    'html body #pt-updates-modal{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--pt-overlay);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--pt-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body #pt-updates-modal .pt-updates-card{display:flex;flex-direction:column;min-height:0;width:min(580px,100%);max-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 24px);overflow:hidden;background:var(--pt-surface);background-image:linear-gradient(var(--pt-surface),var(--pt-surface));background-color:var(--pt-bg);border:1px solid var(--pt-border);border-radius:20px;padding:20px;box-shadow:0 24px 70px var(--pt-shadow);animation:ptModalIn .4s var(--pt-ease) backwards}',
    'html body #pt-updates-modal .pt-updates-body{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 20px)}',
    'html body #pt-updates-modal .pt-updates-head{position:sticky;top:0;z-index:20;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px;padding:2px 0 10px;background:var(--pt-surface);background-image:linear-gradient(var(--pt-surface),var(--pt-surface));background-color:var(--pt-bg)}',
    'html body #pt-updates-modal .pt-updates-head h2{margin:0;font-size:1.2rem;color:var(--pt-text)}',
    'html body #pt-updates-modal .pt-updates-head p{margin:4px 0 0;color:var(--pt-text-muted);font-size:.82rem}',
    'html body #pt-updates-modal button.pt-updates-close{padding:6px 11px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.8rem;font-weight:700;cursor:pointer;white-space:nowrap;font-family:inherit;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-updates-modal button.pt-updates-close:hover{border-color:var(--pt-accent-primary);color:var(--pt-text)}',
    'html body #pt-updates-modal button.pt-updates-close:active{transform:scale(.98)}',
    'html body #pt-updates-modal .pt-update-card{position:relative;flex:0 0 auto;overflow-y:visible;background:var(--pt-surface);background-image:linear-gradient(var(--pt-surface),var(--pt-surface));background-color:var(--pt-bg);border:1px solid var(--pt-border);border-radius:14px;padding:14px;margin:0 0 16px;box-shadow:0 8px 24px rgba(0,0,0,.18)}',
    'html body #pt-updates-modal .pt-update-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}',
    'html body #pt-updates-modal .pt-update-version{padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);font-size:.72rem;font-weight:800}',
    'html body #pt-updates-modal .pt-update-latest{padding:3px 9px;border-radius:999px;background:var(--pt-accent-primary);color:var(--pt-on-accent);font-size:.66rem;font-weight:900;letter-spacing:.06em}',
    'html body #pt-updates-modal .pt-updates-version-badge{display:inline-flex;margin-top:8px;align-self:flex-start}',
    'html body #pt-updates-modal .pt-update-date{color:var(--pt-text-muted);font-size:.76rem}',
    'html body #pt-updates-modal .pt-update-title{margin:0 0 8px;color:var(--pt-text);font-size:1rem}',
    'html body #pt-updates-modal .pt-update-note{margin:0 0 10px;padding:8px 10px;border-radius:10px;border:1px solid var(--pt-accent-border);background:var(--pt-accent-soft);color:var(--pt-accent-highlight);font-size:.78rem;font-weight:700;overflow-wrap:anywhere}',
    'html body #pt-updates-modal .pt-update-items{margin:0;padding-left:18px;color:var(--pt-text);font-size:.85rem;line-height:1.55;overflow-wrap:anywhere}',
    'html body #pt-updates-modal .pt-update-items li+li{margin-top:5px}',

    '/* settings modal: themes, effects, resets and account controls */',
    'html body #pt-settings-modal{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--pt-overlay);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:var(--pt-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body #pt-settings-modal .pt-settings-card{width:min(680px,100%);max-height:min(88vh,820px);overflow:auto;overscroll-behavior:contain;scroll-behavior:smooth;background:var(--pt-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--pt-border);border-radius:20px;padding:22px;box-shadow:0 24px 70px var(--pt-shadow);animation:ptModalIn .4s var(--pt-ease) backwards}',
    'html body #pt-settings-modal .pt-settings-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px}',
    'html body #pt-settings-modal .pt-settings-head h2{margin:0;font-size:1.2rem;color:var(--pt-text)}',
    'html body #pt-settings-modal .pt-settings-head p{margin:4px 0 0;color:var(--pt-text-muted);font-size:.82rem}',
    'html body #pt-settings-modal button.pt-settings-close{padding:6px 11px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.8rem;font-weight:700;cursor:pointer;font-family:inherit}',
    'html body #pt-settings-modal .pt-settings-msg{min-height:1.2em;margin:10px 0 2px;color:var(--pt-accent-secondary);font-size:.8rem;font-weight:700;overflow-wrap:anywhere}',
    'html body #pt-settings-modal .pt-settings-msg.pt-auth-bad{color:var(--pt-bad)}',
    'html body #pt-settings-modal .pt-settings-section{margin-top:18px;padding-top:16px;border-top:1px solid var(--pt-border)}',
    'html body #pt-settings-modal .pt-settings-section h3{margin:0 0 4px;color:var(--pt-text);font-size:.94rem}',
    'html body #pt-settings-modal .pt-settings-section>p{margin:0 0 12px;color:var(--pt-text-muted);font-size:.78rem}',
    'html body #pt-settings-modal .pt-theme-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:9px}',
    'html body #pt-settings-modal .pt-theme-category{min-width:0;margin-bottom:14px}',
    'html body #pt-settings-modal .pt-theme-category:last-child{margin-bottom:0}',
    'html body #pt-settings-modal button.pt-theme-cat-toggle{display:flex;justify-content:space-between;align-items:center;width:100%;gap:10px;margin:0 0 2px;padding:9px 12px;border-radius:12px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-accent-highlight);font-family:inherit;font-size:.82rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;transition:border-color .25s var(--pt-ease),background .25s var(--pt-ease)}',
    'html body #pt-settings-modal button.pt-theme-cat-toggle:hover{border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal .pt-theme-cat-title{flex:1 1 auto;text-align:left;min-width:0}',
    'html body #pt-settings-modal .pt-theme-cat-count{flex:0 0 auto;background:var(--pt-accent-soft);border:1px solid var(--pt-accent-border);border-radius:999px;padding:2px 9px;color:var(--pt-text-muted);font-size:.68rem;font-weight:700;letter-spacing:0;text-transform:none}',
    'html body #pt-settings-modal .pt-theme-cat-chevron{flex:0 0 auto;color:var(--pt-accent-secondary);font-size:1rem;line-height:1;transition:transform .3s var(--pt-ease)}',
    'html body #pt-settings-modal .pt-theme-category .pt-theme-grid{max-height:0;opacity:0;overflow:hidden;transition:max-height .38s var(--pt-ease),opacity .25s var(--pt-ease)}',
    'html body #pt-settings-modal .pt-theme-category.open .pt-theme-grid{max-height:1600px;opacity:1}',
    'html body #pt-settings-modal .pt-settings-pillbar{display:flex;gap:6px;flex-wrap:wrap;min-width:0}',
    'html body #pt-settings-modal button.pt-pill-opt{flex:1 1 auto;min-width:104px;padding:8px 10px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted);font-family:inherit;font-size:.75rem;font-weight:800;text-align:center;white-space:normal;overflow-wrap:anywhere;cursor:pointer;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-settings-modal button.pt-pill-opt[aria-pressed="true"]{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));border-color:transparent;color:var(--pt-on-accent);box-shadow:0 6px 18px var(--pt-shadow)}',
    'html body #pt-settings-modal button.pt-pill-opt:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal button.pt-settings-toggle{min-width:168px;justify-content:center;border-color:var(--pt-accent-border);background:var(--pt-accent-soft);color:var(--pt-accent-highlight)}',
    'html body #pt-settings-modal button.pt-settings-toggle[aria-pressed="false"]{border-color:var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted)}',
    'html body #pt-settings-modal button.pt-theme-swatch{min-width:0;display:flex;align-items:center;gap:9px;padding:9px;border-radius:13px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:.78rem;font-weight:700;text-align:left;cursor:pointer;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease),box-shadow .25s var(--pt-ease)}',
    'html body #pt-settings-modal button.pt-theme-swatch:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal button.pt-theme-swatch.selected{border-color:var(--pt-accent-primary);box-shadow:0 0 0 1px var(--pt-accent-soft),0 8px 22px var(--pt-shadow)}',
    'html body #pt-settings-modal button.pt-theme-swatch[data-theme="custom"]{flex-wrap:wrap}',
    'html body #pt-settings-modal .pt-theme-idea{flex:1 1 100%;margin-top:2px;color:var(--pt-text-muted);font-size:.66rem;font-weight:600;line-height:1.35;white-space:normal}',
    'html body #pt-settings-modal .pt-theme-preview{position:relative;flex:0 0 auto;width:44px;height:38px;border-radius:9px;border:1px solid var(--pt-border);display:flex;align-items:flex-end;justify-content:center;gap:4px;padding:0 0 7px;overflow:hidden}',
    'html body #pt-settings-modal .pt-theme-preview i{width:8px;height:8px;border-radius:50%;display:block;box-shadow:0 0 8px currentColor}',
    'html body #pt-settings-modal .pt-settings-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--pt-border)}',
    'html body #pt-settings-modal .pt-settings-row:last-child{border-bottom:0}',
    'html body #pt-settings-modal .pt-settings-row-label{min-width:0;color:var(--pt-text);font-size:.85rem;font-weight:700}',
    'html body #pt-settings-modal .pt-settings-row-label small{display:block;color:var(--pt-text-muted);font-size:.73rem;font-weight:500;margin-top:2px;overflow-wrap:anywhere}',
    'html body #pt-settings-modal button.pt-settings-btn{padding:8px 13px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:.78rem;font-weight:800;cursor:pointer;white-space:nowrap;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-settings-modal button.pt-settings-btn:hover{border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal button.pt-settings-btn:active{transform:scale(.98)}',
    'html body #pt-settings-modal button.pt-settings-btn.confirm{border-color:var(--pt-bad);color:var(--pt-bad);background:var(--pt-bad-soft)}',
    'html body #pt-settings-modal button.pt-settings-btn.logout{border-color:var(--pt-bad);color:#fff;background:linear-gradient(135deg,#e11d48,#f43f5e)}',
    'html body #pt-settings-modal .pt-settings-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    'html body #pt-settings-modal button.pt-settings-fx{display:inline-flex;align-items:center;gap:7px;min-width:118px;justify-content:center;border-color:var(--pt-accent-border);background:var(--pt-accent-soft)}',
    'html body #pt-settings-modal button.pt-settings-fx[aria-pressed="false"]{border-color:var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted)}',
    'html body #pt-settings-modal button.pt-settings-fx .pt-settings-fx-dot{font-size:.9rem}',
    'html body #pt-settings-modal .pt-sound-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}',
    'html body #pt-settings-modal input#pt-settings-volume{flex:1 1 150px;min-width:110px;max-width:230px;accent-color:var(--pt-accent-primary);cursor:pointer}',
    'html body #pt-settings-modal output#pt-settings-volume-val{min-width:38px;text-align:right;color:var(--pt-accent-secondary);font-size:.8rem;font-weight:800;font-variant-numeric:tabular-nums}',
    'html body #pt-settings-modal #pt-settings-sound{min-width:92px}',
    'html body #pt-settings-modal .pt-haptics-note{margin:-6px 0 12px;font-size:.66rem;line-height:1.4;color:var(--pt-text-muted);opacity:.85}',
    'html body input#pt-haptic-switch{pointer-events:none;position:fixed;top:0;left:0;width:28px;height:28px;opacity:0.001;z-index:-1;margin:0;padding:0;border:0;appearance:auto;-webkit-appearance:switch}',
    'html body label#pt-haptic-label{pointer-events:none;position:fixed;top:0;left:0;width:28px;height:28px;opacity:0.001;z-index:-1;margin:0;padding:0}',
    /* Inline native Taptic labels live inside the tapped control itself. They
       never create a box or an overlay, so the finger reaches the real button. */
    'html body label.pt-native-haptic-lbl{display:contents;cursor:inherit}',
    'html body #pt-settings-modal label.pt-settings-btn{display:inline-flex;align-items:center;justify-content:center;padding:8px 13px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:.78rem;font-weight:800;cursor:pointer;white-space:nowrap;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease);user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}',
    'html body #pt-settings-modal label.pt-settings-btn:hover{border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal label.pt-settings-btn:active{transform:scale(.98)}',
    '/* surprise theme, custom theme builder, profile and UI reset */',
    'html body #pt-settings-modal button.pt-settings-surprise{width:100%;min-width:0;margin-bottom:12px;padding:10px 14px;border-radius:12px;border:1px solid var(--pt-accent-border);background:linear-gradient(135deg,var(--pt-accent-soft),var(--pt-surface-2));color:var(--pt-accent-highlight);font-family:inherit;font-size:.84rem;font-weight:800;cursor:pointer;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-settings-modal button.pt-settings-surprise:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary)}',
    'html body #pt-settings-modal .pt-custom-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;margin-top:10px}',
    'html body #pt-settings-modal .pt-custom-empty{grid-column:1/-1;margin:0;padding:9px 11px;border-radius:10px;border:1px dashed var(--pt-border);color:var(--pt-text-muted);font-size:.76rem;line-height:1.45}',
    'html body #pt-settings-modal .pt-custom-field{min-width:0;display:flex;flex-direction:column;gap:5px;color:var(--pt-text-muted);font-size:.74rem;font-weight:700}',
    'html body #pt-settings-modal .pt-custom-field.name,html body #pt-settings-modal .pt-custom-field.idea{grid-column:1/-1}',
    'html body #pt-settings-modal .pt-custom-field input{width:100%;min-width:0;padding:8px 10px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:inherit;font-size:.82rem}',
    'html body #pt-settings-modal .pt-custom-field input[type="color"]{height:40px;padding:3px;cursor:pointer}',
    'html body #pt-settings-modal .pt-custom-idea-help{margin:9px 0 0;color:var(--pt-text-muted);font-size:.68rem;font-weight:600;line-height:1.45}',
    'html body #pt-settings-modal input#pt-custom-code{width:100%;min-width:0;margin:10px 0 0;padding:9px 11px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.76rem}',
    'html body #pt-settings-modal .pt-emoji-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap;flex:1 1 320px;min-width:0}',
    'html body #pt-settings-modal .pt-emoji-controls input#pt-profile-emoji{flex:1 1 120px;min-width:90px;max-width:170px;padding:8px 11px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:inherit;font-size:1rem;text-align:center}',
    'html body #pt-settings-modal .pt-emoji-suggest{display:flex;gap:5px;flex-wrap:wrap;min-width:0}',
    'html body #pt-settings-modal button.pt-emoji-opt{min-width:34px;padding:6px 8px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:1rem;line-height:1;cursor:pointer}',
    'html body #pt-settings-modal button.pt-emoji-opt[data-emoji="None"]{min-width:48px;font-size:.68rem;font-weight:800}',
    'html body #pt-settings-modal button.pt-emoji-opt[aria-pressed="true"]{border-color:var(--pt-accent-primary);background:var(--pt-accent-soft)}',
    'html body #pt-settings-modal input#pt-profile-nickname{max-width:220px;min-width:0;padding:8px 11px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:inherit;font-size:.82rem}',
    'html body #pt-auth-bar .pt-auth-avatar{flex:0 0 auto;font-size:1.05rem;line-height:1}',
    'html body #pt-auth-bar .pt-auth-avatar:empty{display:none}',
    '@media (max-width:560px){html body #pt-settings-modal .pt-custom-grid{grid-template-columns:1fr}html body #pt-settings-modal .pt-custom-field.name{grid-column:auto}html body #pt-settings-modal .pt-settings-actions{min-width:0;width:100%}html body #pt-settings-modal button.pt-settings-btn{max-width:100%;white-space:normal;overflow-wrap:anywhere}html body #pt-auth-bar .pt-auth-avatar{font-size:.95rem}}',
    '/* one-time first-visit theme picker: renders above the login gate */',
    'html body #pt-theme-onboard{position:fixed;inset:0;z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--pt-overlay);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:var(--pt-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:fadeSlideUp .3s var(--pt-ease) backwards}',
    'html body #pt-theme-onboard *{box-sizing:border-box}',
    'html body #pt-theme-onboard .pt-onboard-card{position:relative;width:min(560px,100%);max-height:min(92vh,820px);overflow:auto;overscroll-behavior:contain;scroll-behavior:smooth;background:var(--pt-surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--pt-border);border-radius:22px;padding:26px;box-shadow:0 24px 80px var(--pt-shadow),0 0 40px var(--pt-glow-1);text-align:center}',
    'html body #pt-theme-onboard .pt-onboard-x{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted);font-size:.9rem;font-weight:800;cursor:pointer;font-family:inherit}',
    'html body #pt-theme-onboard .pt-onboard-mark{width:52px;height:52px;margin:0 auto 12px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:1.6rem;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);box-shadow:0 8px 26px var(--pt-glow-1)}',
    'html body #pt-theme-onboard .pt-onboard-sub{color:var(--pt-text-muted);font-size:.82rem;line-height:1.5;margin:0 auto 8px;max-width:440px}',
    'html body #pt-theme-onboard .pt-onboard-tip{margin:0 auto 4px;padding:10px 12px;border-radius:12px;border:1px solid var(--pt-border);background:var(--pt-accent-soft);color:var(--pt-text);font-size:.78rem;font-weight:700;line-height:1.5;max-width:480px;text-align:left}',
    'html body #pt-theme-onboard .pt-onboard-section{text-align:left;margin:14px 0 0;padding:14px;border:1px solid var(--pt-border);border-radius:14px;background:var(--pt-surface-2)}',
    'html body #pt-theme-onboard .pt-onboard-section h3{margin:0 0 7px;font-size:.92rem;letter-spacing:.01em;color:var(--pt-text)}',
    'html body #pt-theme-onboard .pt-onboard-note{margin:0 0 10px;padding:8px 10px;border-radius:9px;background:var(--pt-accent-soft);color:var(--pt-accent-highlight);font-size:.76rem;font-weight:700;line-height:1.4}',
    'html body #pt-theme-onboard .pt-onboard-name-field{display:flex;flex-direction:column;gap:5px;color:var(--pt-text-muted);font-size:.74rem;font-weight:700}',
    'html body #pt-theme-onboard .pt-onboard-name-field input{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:inherit;font-size:.95rem;font-weight:700}',
    'html body #pt-theme-onboard .pt-onboard-emoji{margin:0;justify-content:flex-start}',
    'html body #pt-theme-onboard h2{margin:0 0 6px;font-size:1.35rem;color:var(--pt-text)}',
    'html body #pt-theme-onboard>p{margin:0 0 16px;color:var(--pt-text-muted);font-size:.84rem;line-height:1.5}',
    'html body #pt-theme-onboard .pt-onboard-pills{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin-bottom:14px}',
    'html body #pt-theme-onboard .pt-onboard-pills button{padding:7px 12px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted);font-family:inherit;font-size:.74rem;font-weight:800;cursor:pointer;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-theme-onboard .pt-onboard-pills button[aria-pressed="true"]{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));border-color:transparent;color:var(--pt-on-accent)}',
    'html body #pt-theme-onboard .pt-onboard-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:9px;max-height:46vh;overflow:auto;overscroll-behavior:contain;scroll-behavior:smooth;padding:2px}',
    'html body #pt-theme-onboard button.pt-onboard-swatch{min-width:0;display:flex;align-items:center;gap:8px;padding:9px;border-radius:12px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:.76rem;font-weight:700;text-align:left;cursor:pointer;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body #pt-theme-onboard button.pt-onboard-swatch:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary)}',
    'html body #pt-theme-onboard button.pt-onboard-swatch.selected{border-color:var(--pt-accent-primary);box-shadow:0 0 0 1px var(--pt-accent-soft),0 6px 18px var(--pt-shadow)}',
    'html body #pt-theme-onboard .pt-onboard-preview{flex:0 0 auto;width:38px;height:34px;border-radius:9px;border:1px solid var(--pt-border);display:flex;align-items:flex-end;justify-content:center;gap:4px;padding:0 0 6px;overflow:hidden}',
    'html body #pt-theme-onboard .pt-onboard-preview i{width:7px;height:7px;border-radius:50%}',
    'html body #pt-theme-onboard .pt-onboard-emoji{display:flex;align-items:center;justify-content:flex-start;gap:7px;flex-wrap:nowrap;overflow-x:auto;padding:2px 0;margin:0 0 2px}',
    'html body #pt-theme-onboard .pt-onboard-emoji input{width:92px;height:40px;padding:0 7px;border-radius:11px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font-family:inherit;font-size:1.35rem;text-align:center}',
    'html body #pt-theme-onboard .pt-onboard-emoji button{width:34px;height:34px;padding:0;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-family:inherit;font-size:1rem;line-height:1;cursor:pointer}',
    'html body #pt-theme-onboard .pt-onboard-emoji button[data-onboard-emoji="None"]{width:48px;font-size:.68rem;font-weight:800}',
    'html body #pt-theme-onboard .pt-onboard-emoji button[aria-pressed="true"]{border-color:var(--pt-accent-primary);background:var(--pt-accent-soft)}',
    'html body #pt-theme-onboard .pt-onboard-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid var(--pt-border)}',
    'html body #pt-theme-onboard .pt-onboard-actions button{padding:11px 16px;border-radius:11px;font-family:inherit;font-size:.85rem;font-weight:800;cursor:pointer}',
    'html body #pt-theme-onboard .pt-onboard-keep{border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text-muted)}',
    'html body #pt-theme-onboard .pt-onboard-confirm{border:1px solid transparent;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);box-shadow:0 8px 22px var(--pt-glow-1)}',
    '/* study-review preferences: theme-aware reading scale + hidden feedback */',
    'html .qtext,html .qstem,html .pt-note-box label,html .pt-note-box textarea,html .pt-note-box small,html .choices button,html #out .fb,html #out .ex,html .answer-line,html .ansline,html .steps li,html .java-code code{font-size:calc(var(--pt-study-base,1rem) * var(--pt-font-scale,1));overflow-wrap:anywhere}',
    'html .qtext{--pt-study-base:1.03rem}html .qstem{--pt-study-base:1rem}html .choices button{--pt-study-base:.95rem}html #out .fb{--pt-study-base:.94rem}html #out .ex{--pt-study-base:.92rem}html .answer-line,html .ansline{--pt-study-base:1.06rem}html .steps li{--pt-study-base:.96rem}html .java-code code{--pt-study-base:.82rem}html .pt-note-box label{--pt-study-base:.86rem}html .pt-note-box textarea{--pt-study-base:.9rem}html .pt-note-box small{--pt-study-base:.74rem}',
    'html.pt-smooth-scroll{scroll-behavior:smooth}',
    'html.pt-instant-off:not(.pt-summary-open) #out .fb{display:none!important}',
    'html.pt-instant-off .choices button.ok,html.pt-instant-off .choices button.bad{background:var(--pt-surface-2)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important;box-shadow:none!important}',
    'html.pt-instant-off .choices button.pt-neutral-pick{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-primary)!important;color:var(--pt-accent-highlight)!important;box-shadow:0 0 0 1px var(--pt-accent-soft),0 6px 18px var(--pt-shadow)!important}',
    'html.pt-instant-off.pt-summary-open .choices button.ok{background:var(--pt-ok-soft)!important;border-color:var(--pt-ok)!important;color:var(--pt-ok)!important}',
    'html.pt-instant-off.pt-summary-open .choices button.bad{background:var(--pt-bad-soft)!important;border-color:var(--pt-bad)!important;color:var(--pt-bad)!important}',
    'html.pt-fx-level-off .pt-toast{display:none}',
    '@media (max-width:600px){html .qtext{--pt-study-base:.98rem}html .qstem{--pt-study-base:.96rem}html .choices button{--pt-study-base:.9rem}html #out .fb{--pt-study-base:.9rem}html #out .ex{--pt-study-base:.88rem}html .java-code code{--pt-study-base:.75rem}}',
    '@media (max-width:560px){html body #pt-settings-modal .pt-settings-card{padding:17px;max-height:min(92vh,820px)}html body #pt-settings-modal .pt-theme-grid{grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:7px}html body #pt-settings-modal button.pt-theme-swatch{padding:7px;font-size:.72rem;gap:7px}html body #pt-settings-modal .pt-theme-preview{width:36px;height:32px}html body #pt-settings-modal .pt-settings-actions{width:100%}html body #pt-settings-modal .pt-sound-controls{width:100%}html body #pt-settings-modal input#pt-settings-volume{max-width:none}html body #pt-settings-modal button.pt-settings-toggle{min-width:0;width:100%}html body #pt-settings-modal button.pt-pill-opt{min-width:88px;font-size:.72rem}}',

    '/* personalized greeting */',
    'html body .pt-greeting{margin:2px 0 0;color:var(--pt-text);font-size:.95rem;font-weight:700}',
    'html body .pt-greeting-sub{margin:3px 0 12px;color:var(--pt-accent-secondary);font-size:.85rem;font-weight:600}',
    'html body #pt-auth-bar .pt-update-new{animation:ptNewPulse 1.8s ease-in-out infinite}',

    '/* ambient drifting orbs (theme-tinted, FX-toggle aware) */',
    '@keyframes ptOrbDriftA{0%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(6vw,5vh,0) scale(1.12)}100%{transform:translate3d(-3vw,9vh,0) scale(.96)}}',
    '@keyframes ptOrbDriftB{0%{transform:translate3d(0,0,0) scale(1.05)}50%{transform:translate3d(-7vw,-6vh,0) scale(.92)}100%{transform:translate3d(4vw,-10vh,0) scale(1.14)}}',
    '@media (max-width:560px){html body #pt-theme-onboard{padding:12px}html body #pt-theme-onboard .pt-onboard-card{padding:20px}html body #pt-theme-onboard .pt-onboard-swatches{grid-template-columns:repeat(auto-fill,minmax(118px,1fr));max-height:48vh}html body #pt-theme-onboard .pt-onboard-actions button{flex:1 1 140px}}',
    'html body main{position:relative;z-index:1}',
    'html body .pt-ambient-orbs{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;contain:strict}',
    'html body .pt-ambient-orbs .pt-orb{position:absolute;width:46vmax;height:46vmax;border-radius:50%;filter:blur(80px);opacity:.62;will-change:transform;transform:translate3d(0,0,0)}',
    'html body .pt-ambient-orbs .pt-orb-a{left:-14vmax;top:-18vmax;background:radial-gradient(circle,var(--pt-glow-1),transparent 68%);animation:ptOrbDriftA 26s ease-in-out infinite alternate}',
    'html body .pt-ambient-orbs .pt-orb-b{right:-15vmax;top:24vh;background:radial-gradient(circle,var(--pt-glow-2),transparent 68%);animation:ptOrbDriftB 32s ease-in-out infinite alternate}',
    'html[data-pt-theme="minimal"] .pt-ambient-orbs,html.pt-fx-off .pt-ambient-orbs{display:none!important}',
    'html.pt-fx-off .hero,html.pt-fx-off .t,html.pt-fx-off .soon{animation:none!important}',
    'html[data-pt-theme="light"] .pt-ambient-orbs .pt-orb,html[data-pt-theme="sakura"] .pt-ambient-orbs .pt-orb{opacity:.32;filter:blur(96px)}',
    '@media (prefers-reduced-motion:reduce){html body .pt-ambient-orbs .pt-orb{animation:none!important}}',

    '/* review flagged, personal notes and tactile question polish */',
    'html body button.pt-review-flag-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1px solid var(--pt-accent-border);background:var(--pt-accent-soft);color:var(--pt-text);font-size:.8rem;font-weight:800;cursor:pointer;white-space:nowrap;font-family:inherit;transition:transform .3s var(--pt-ease),border-color .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body button.pt-review-flag-btn:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary);box-shadow:0 0 22px var(--pt-glow-1)}',
    'html body button.pt-review-flag-btn:active{transform:scale(.98)}',
    'html body .pt-flag-banner{border-color:var(--pt-accent-border)!important;background:var(--pt-surface)!important;box-shadow:0 10px 30px var(--pt-shadow),0 0 22px var(--pt-glow-1)}',
    'html body .pt-flag-banner strong{color:var(--pt-accent-highlight)}',
    'html body .pt-flag-banner button{border:1px solid var(--pt-accent-border)!important;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;color:var(--pt-on-accent)!important;border-radius:999px;padding:7px 12px;font-size:.78rem;font-weight:800;cursor:pointer;font-family:inherit;white-space:nowrap;transition:transform .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body .pt-flag-banner button:hover{transform:translateY(-2px);box-shadow:0 0 22px var(--pt-glow-2)}',
    'html body button.pt-note-btn{min-width:112px}',
    'html body button.pt-note-btn.has-note{border-color:var(--pt-accent-border);background:var(--pt-accent-soft);color:var(--pt-accent-highlight)}',
    'html body .pt-note-badge{display:inline-flex;align-items:center;justify-content:center;margin-left:5px;padding:1px 5px;border-radius:999px;background:var(--pt-accent-soft);color:var(--pt-accent-highlight);font-size:.8rem}',
    'html body .pt-note-box[hidden]{display:none!important}',
    'html body .pt-note-box{margin-top:12px;padding:12px;border-radius:14px;background:var(--pt-surface-2);border:1px solid var(--pt-border);color:var(--pt-text);animation:fadeSlideUp .3s var(--pt-ease)}',
    'html body .pt-note-box label{display:block;margin:0 0 6px;color:var(--pt-text);font-size:.8rem;font-weight:800}',
    'html body .pt-note-box textarea{width:100%;min-height:76px;resize:vertical;padding:10px 12px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-input);color:var(--pt-text);font:inherit;line-height:1.45;transition:border-color .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body .pt-note-box textarea:focus{outline:none;border-color:var(--pt-accent-primary);box-shadow:0 0 0 3px var(--pt-accent-soft),0 0 20px var(--pt-glow-1)}',
    'html body .pt-note-box textarea::placeholder{color:var(--pt-text-muted)}',
    'html body .pt-note-box small{display:block;margin-top:6px;color:var(--pt-text-muted);font-size:.72rem}',
    'html body .pt-card-answered,html body .pt-card-noted,html body .pt-card-flagged{border-left:3px solid var(--pt-accent-primary)}',
    'html body .pt-card-noted{border-left-color:var(--pt-accent-secondary)}',
    'html body .pt-card-flagged{border-left-color:var(--pt-accent-highlight);box-shadow:0 14px 40px var(--pt-shadow),0 0 20px var(--pt-glow-1)}',
    'html body .choices button{transition:transform .3s var(--pt-ease),border-color .3s var(--pt-ease),box-shadow .3s var(--pt-ease),background .3s var(--pt-ease)}',
    'html body .choices button:not(:disabled):hover{transform:translateY(-2px);border-color:var(--pt-accent-primary);box-shadow:0 0 20px var(--pt-glow-1)}',
    'html body .choices button:not(:disabled):active,html body .act button:not(:disabled):active,html body .pt-auth-act button:not(:disabled):active,html body a.pt-open:active,html body button.pt-open:active,html body button.pt-continue:active,html body button.pt-review-flag-btn:active,html body button.pt-note-btn:active{transform:scale(.985);transition-duration:.12s;transition-timing-function:cubic-bezier(.34,1.56,.64,1)}',

    '/* keyboard shortcut reference */',
    'html body #pt-settings-modal .pt-shortcut-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
    'html body #pt-settings-modal .pt-shortcut-pill{display:flex;align-items:center;gap:8px;min-width:0;padding:8px 10px;border-radius:12px;background:var(--pt-surface-2);border:1px solid var(--pt-border);color:var(--pt-text);font-size:.78rem;overflow-wrap:anywhere}',
    'html body #pt-settings-modal kbd{display:inline-block;min-width:26px;text-align:center;padding:3px 6px;border-radius:7px;background:var(--pt-accent-soft);border:1px solid var(--pt-accent-border);color:var(--pt-accent-highlight);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.74rem;font-weight:800}',
    '@media (max-width:420px){html body #pt-settings-modal .pt-shortcut-grid{grid-template-columns:1fr}}',

    '/* admin / user management modal */',
    'html body .pt-auth-admin-modal{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(7,11,20,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#f1f5f9;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body .pt-auth-admin-modal .pt-auth-admin-card{width:min(780px,100%);max-height:min(86vh,760px);overflow:auto;background:rgba(15,23,42,.82);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(148,163,184,.16);border-radius:20px;padding:20px 18px;box-shadow:0 24px 70px rgba(2,6,23,.65);animation:ptModalIn .4s var(--pt-ease) backwards}',
    'html body .pt-auth-admin-modal .pt-auth-admin-head{display:flex;align-items:center;justify-content:space-between;gap:12px}',
    'html body .pt-auth-admin-modal .pt-auth-admin-head h2{margin:0;font-size:1.2rem;color:#f8fafc}',
    'html body .pt-auth-admin-modal .pt-auth-admin-head button{background:rgba(30,41,59,.65);border:1px solid rgba(148,163,184,.16);border-radius:999px;color:#e2e8f0;padding:6px 10px;cursor:pointer;font-family:inherit}',
    'html body .pt-auth-admin-modal .pt-auth-admin-head button:hover{border-color:rgba(56,189,248,.5)}',
    'html body .pt-auth-admin-modal .pt-auth-admin-sub{color:#94a3b8;margin:5px 0 12px;font-size:.85rem}',
    'html body .pt-auth-admin-modal .pt-auth-admin-msg{font-size:.85rem;color:#94a3b8;min-height:1.2em;margin:0 0 12px}',
    'html body .pt-auth-admin-modal .pt-auth-admin-msg.pt-auth-bad{color:#fca5a5}',
    'html body .pt-auth-admin-modal form.pt-auth-add{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px}',
    'html body .pt-auth-admin-modal input.pt-auth-input{flex:1 1 190px;min-width:0;padding:10px 12px;border-radius:10px;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.18);color:#f1f5f9;font:inherit;transition:border-color .3s var(--pt-ease),box-shadow .3s var(--pt-ease)}',
    'html body .pt-auth-admin-modal input.pt-auth-input:focus{outline:none;border-color:#38bdf8;box-shadow:0 0 0 3px rgba(56,189,248,.16)}',
    'html body .pt-auth-admin-modal .pt-auth-role-tag{font-size:.75rem;color:#94a3b8;border:1px solid rgba(148,163,184,.2);border-radius:999px;padding:5px 10px;white-space:nowrap}',
    'html body .pt-auth-admin-modal button.pt-auth-btn-small{padding:8px 12px;border-radius:10px;border:1px solid transparent;background:linear-gradient(135deg,#4f46e5,#0ea5e9);color:#fff;font-size:.8rem;font-weight:600;cursor:pointer;white-space:nowrap;font-family:inherit;transition:transform .25s var(--pt-ease),filter .25s var(--pt-ease)}',
    'html body .pt-auth-admin-modal button.pt-auth-btn-small:hover{filter:brightness(1.12)}',
    'html body .pt-auth-admin-modal button.pt-auth-btn-small:active{transform:scale(.98)}',
    'html body .pt-auth-admin-modal button[data-act]{padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,.16);background:rgba(30,41,59,.6);color:#e2e8f0;font-size:.74rem;cursor:pointer;white-space:nowrap;font-family:inherit;transition:transform .25s var(--pt-ease),border-color .25s var(--pt-ease)}',
    'html body .pt-auth-admin-modal button[data-act]:hover{border-color:rgba(56,189,248,.5);color:#fff}',
    'html body .pt-auth-admin-modal button[data-act]:active{transform:scale(.98)}',
    'html body .pt-auth-admin-modal .pt-auth-table-wrap{overflow:auto;border:1px solid rgba(148,163,184,.14);border-radius:12px}',
    'html body .pt-auth-admin-modal table.pt-auth-table{width:100%;min-width:620px;table-layout:fixed;border-collapse:collapse;font-size:.76rem}',
    'html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(1),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(1){width:20%}',
    'html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(2),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(2){width:12%}',
    'html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(3),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(3){width:22%}',
    'html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(4),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(4){width:46%}',
    'html body .pt-auth-admin-modal table.pt-auth-table th,html body .pt-auth-admin-modal table.pt-auth-table td{text-align:left;padding:7px 8px;border-bottom:1px solid rgba(148,163,184,.12);white-space:nowrap;color:#cbd5e1}',
    'html body .pt-auth-admin-modal table.pt-auth-table th{color:#94a3b8;font-weight:600;background:rgba(2,6,23,.35)}',
    'html body .pt-auth-admin-modal table.pt-auth-table tr:last-child td{border-bottom:0}',
    'html body .pt-auth-admin-modal .pt-auth-password{display:inline-block;max-width:100%;padding:3px 7px;border-radius:6px;background:rgba(2,6,23,.55);border:1px solid rgba(148,163,184,.18);color:#bfdbfe;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.74rem;white-space:normal;overflow-wrap:anywhere}',
    'html body .pt-auth-admin-modal .pt-auth-muted{color:#64748b}',
    'html body .pt-auth-admin-modal .pt-auth-actions{display:inline-flex;align-items:center;gap:6px;white-space:normal;flex-wrap:wrap}',
    'html body #pt-settings-admin{position:relative;display:inline-flex;align-items:center;gap:6px}',
    'html body #pt-settings-admin .pt-pattern-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:linear-gradient(135deg,#f472b6,#a855f7);color:#fff;font-size:.64rem;font-weight:900;line-height:1;box-shadow:0 0 12px rgba(244,114,182,.45)}',
    'html body .pt-auth-admin-modal .pt-pattern-requests{margin:0 0 16px;padding:14px;border:1px solid rgba(148,163,184,.16);border-radius:14px;background:rgba(2,6,23,.35)}',
    'html body .pt-auth-admin-modal .pt-pattern-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}',
    'html body .pt-auth-admin-modal .pt-pattern-head h3{margin:0;font-size:.95rem;color:#f8fafc}',
    'html body .pt-auth-admin-modal .pt-pattern-head p{margin:0;color:#94a3b8;font-size:.74rem}',
    'html body .pt-auth-admin-modal .pt-pattern-count{padding:3px 8px;border-radius:999px;background:rgba(244,114,182,.16);border:1px solid rgba(244,114,182,.36);color:#f9a8d4;font-size:.68rem;font-weight:800}',
    'html body .pt-auth-admin-modal #pt-pattern-rows{display:grid;gap:9px;max-height:230px;overflow:auto;padding-right:4px;overscroll-behavior:contain}',
    'html body #pt-pattern-modal #pt-pattern-rows{max-height:min(58vh,520px)}',
    'html body .pt-auth-admin-modal .pt-pattern-card{padding:11px 12px;border:1px solid rgba(148,163,184,.14);border-radius:11px;background:rgba(30,41,59,.55)}',
    'html body .pt-auth-admin-modal .pt-pattern-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
    'html body .pt-auth-admin-modal .pt-pattern-user{font-size:.82rem;font-weight:800;color:#e2e8f0}',
    'html body .pt-auth-admin-modal .pt-pattern-meta{font-size:.68rem;color:#94a3b8}',
    'html body .pt-auth-admin-modal .pt-pattern-swatches{display:inline-flex;gap:5px;align-items:center;margin:7px 0}',
    'html body .pt-auth-admin-modal .pt-pattern-swatch{width:15px;height:15px;border-radius:5px;border:1px solid rgba(255,255,255,.35);box-shadow:0 0 0 1px rgba(2,6,23,.35)}',
    'html body .pt-auth-admin-modal .pt-pattern-swatch-label{font-size:.66rem;color:#94a3b8}',
    'html body .pt-auth-admin-modal .pt-pattern-idea{margin:0 0 9px;color:#cbd5e1;font-size:.8rem;line-height:1.45;white-space:pre-wrap;word-break:break-word}',
    'html body .pt-auth-admin-modal .pt-pattern-empty{padding:14px;text-align:center;color:#94a3b8;font-size:.8rem;border:1px dashed rgba(148,163,184,.2);border-radius:11px}',
    'html body .pt-auth-admin-modal .pt-pattern-status{padding:3px 8px;border-radius:999px;background:rgba(56,189,248,.16);border:1px solid rgba(56,189,248,.36);color:#bae6fd;font-size:.65rem;font-weight:800;white-space:nowrap}',
    'html body .pt-auth-admin-modal .pt-pattern-status.delivered{background:rgba(52,211,153,.16);border-color:rgba(52,211,153,.4);color:#a7f3d0}',
    'html body .pt-auth-admin-modal .pt-pattern-actions{display:flex;gap:7px;flex-wrap:wrap}',
    'html body .pt-auth-admin-modal .pt-pattern-builder{margin-top:9px;padding:10px;border:1px solid rgba(56,189,248,.24);border-radius:10px;background:rgba(2,6,23,.42);display:grid;gap:8px}',
    'html body .pt-auth-admin-modal .pt-pattern-builder[hidden]{display:none!important}',
    'html body .pt-auth-admin-modal .pt-pattern-builder label{display:grid;gap:4px;font-size:.68rem;color:#94a3b8}',
    'html body .pt-auth-admin-modal .pt-pattern-builder input,html body .pt-auth-admin-modal .pt-pattern-builder textarea{width:100%;box-sizing:border-box;padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,.2);background:rgba(2,6,23,.6);color:#e2e8f0;font:inherit;font-size:.75rem;resize:vertical}',
    'html body .pt-auth-admin-modal .pt-pattern-builder textarea{min-height:72px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.4}',
    'html body .pt-auth-admin-modal .pt-pattern-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
    'html body .pt-auth-admin-modal .pt-pattern-presets{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.68rem;color:#94a3b8}',
    'html body .pt-auth-admin-modal .pt-pattern-presets button{padding:4px 8px;border-radius:7px;border:1px solid rgba(148,163,184,.2);background:rgba(30,41,59,.6);color:#cbd5e1;font:inherit;font-size:.68rem;cursor:pointer}',
    'html body .pt-auth-admin-modal button.pt-pattern-deliver{border-color:rgba(52,211,153,.45);color:#a7f3d0}',
    'html body .pt-auth-admin-modal button[data-act="pattern-done"]{border-color:rgba(251,191,36,.4);color:#fde68a}',
    'html body .pt-auth-admin-modal button[data-act="pattern-build"]{border-color:rgba(244,114,182,.42);color:#f9a8d4}',
    'html body .pt-auth-admin-modal .pt-auth-password-cell{white-space:normal}',
    'html body .pt-auth-admin-modal .pt-auth-password-wrap{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}',
    'html body .pt-auth-admin-modal .pt-auth-password.revealed{max-width:240px;overflow:auto;color:#fde68a;border-color:rgba(251,191,36,.45);background:rgba(120,53,15,.3)}',
    'html body .pt-auth-admin-modal .pt-auth-password.revealed.pt-auth-password-hashed{max-width:none;overflow:hidden;white-space:nowrap;overflow-wrap:normal;text-overflow:ellipsis;font-size:.64rem;padding:2px 6px}',
    'html body .pt-auth-admin-modal button.pt-auth-password-toggle{padding:3px 7px;border-radius:7px;border:1px solid rgba(148,163,184,.2);background:rgba(30,41,59,.6);color:#bfdbfe;font-size:.68rem;line-height:1.4;cursor:pointer;font-family:inherit;white-space:nowrap}',
    '/* ultra-low-opacity themed background patterns (toggleable) */',
    'html[data-pt-theme] body{background-image:var(--pt-bg-pattern,none),radial-gradient(900px 620px at 4% -12%,var(--pt-glow-1),transparent 62%),radial-gradient(820px 600px at 96% 14%,var(--pt-glow-2),transparent 60%),radial-gradient(640px 480px at 52% 104%,var(--pt-glow-1),transparent 66%)!important;background-color:var(--pt-bg)!important;background-attachment:fixed!important}',
    'html.pt-bg-patterns-off[data-pt-theme] body{background-image:radial-gradient(900px 620px at 4% -12%,var(--pt-glow-1),transparent 62%),radial-gradient(820px 600px at 96% 14%,var(--pt-glow-2),transparent 60%),radial-gradient(640px 480px at 52% 104%,var(--pt-glow-1),transparent 66%)!important;background-color:var(--pt-bg)!important;background-attachment:fixed!important}',
    'html.pt-bg-patterns-off[data-pt-theme="minimal"] body{background-image:none!important;background-color:var(--pt-bg)!important}',
    'html[data-pt-theme] #pt-auth-gate{background-image:var(--pt-bg-pattern,none),radial-gradient(760px 560px at 12% -8%,var(--pt-glow-1),transparent 62%),radial-gradient(700px 540px at 92% 18%,var(--pt-glow-2),transparent 62%)!important;background-color:var(--pt-bg)!important}',
    'html.pt-bg-patterns-off[data-pt-theme] #pt-auth-gate{background-image:radial-gradient(760px 560px at 12% -8%,var(--pt-glow-1),transparent 62%),radial-gradient(700px 540px at 92% 18%,var(--pt-glow-2),transparent 62%)!important;background-color:var(--pt-bg)!important}',
    '/* theme-aware overrides so every theme keeps crisp contrast */',
    'html[data-pt-theme] #pt-auth-gate{background:radial-gradient(760px 560px at 12% -8%,var(--pt-glow-1),transparent 62%),radial-gradient(700px 540px at 92% 18%,var(--pt-glow-2),transparent 62%),var(--pt-bg)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-auth-gate .pt-auth-card{background:var(--pt-surface)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important;box-shadow:0 0 28px var(--pt-glow-1),0 12px 32px rgba(0,0,0,0.45)!important}',
    'html[data-pt-theme] .pt-auth-admin-modal .pt-auth-admin-card,html[data-pt-theme] #pt-stats-modal .pt-stats-modal-card,html[data-pt-theme] #pt-updates-modal .pt-updates-card{background:var(--pt-surface)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important;box-shadow:0 24px 70px var(--pt-shadow)!important}',
    'html[data-pt-theme] .pt-auth-admin-modal,html[data-pt-theme] #pt-stats-modal,html[data-pt-theme] #pt-updates-modal,html[data-pt-theme] #pt-theme-onboard{background:var(--pt-overlay)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-auth-gate h2,html[data-pt-theme] .pt-auth-admin-head h2,html[data-pt-theme] .pt-stats-modal-head h2,html[data-pt-theme] .pt-updates-head h2,html[data-pt-theme] .pt-stats-title{color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-auth-gate .pt-auth-lead,html[data-pt-theme] #pt-auth-gate .pt-auth-help,html[data-pt-theme] .pt-auth-admin-sub,html[data-pt-theme] .pt-auth-admin-msg,html[data-pt-theme] .pt-updates-head p,html[data-pt-theme] .pt-stats-num,html[data-pt-theme] .pt-stats-empty,html[data-pt-theme] .pt-auth-muted{color:var(--pt-text-muted)!important}',
    'html[data-pt-theme] #pt-auth-gate .pt-auth-chip,html[data-pt-theme] .pt-auth-role-tag{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-auth-gate .pt-auth-mark{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;color:var(--pt-on-accent)!important;box-shadow:0 8px 24px var(--pt-shadow)!important}',
    'html[data-pt-theme] input.pt-auth-input{background:var(--pt-input)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] input.pt-auth-input::placeholder{color:var(--pt-text-muted)!important}',
    'html[data-pt-theme] input.pt-auth-input:focus{border-color:var(--pt-accent-primary)!important;box-shadow:0 0 0 3px var(--pt-accent-soft),0 0 24px var(--pt-glow-2)!important}',
    'html[data-pt-theme] #pt-auth-gate .pt-auth-error{background:var(--pt-bad-soft)!important;border-color:var(--pt-bad)!important;color:var(--pt-bad)!important}',
    'html[data-pt-theme] button.pt-auth-back{color:var(--pt-accent-secondary)!important}',
    'html[data-pt-theme] button.pt-auth-primary,html[data-pt-theme] .pt-auth-admin-modal button.pt-auth-btn-small,html[data-pt-theme] button.pt-stats-btn:not(.ghost),html[data-pt-theme] .pt-stats-retry-banner button{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;color:var(--pt-on-accent)!important;border-color:transparent!important}',
    'html[data-pt-theme] button.pt-stats-btn.ghost{background:transparent!important;color:var(--pt-accent-primary)!important;border-color:var(--pt-accent-border)!important}',
    'html[data-pt-theme] button.pt-stats-btn:disabled{background:var(--pt-surface-2)!important;color:var(--pt-text-muted)!important;border-color:var(--pt-border)!important}',
    'html[data-pt-theme] .pt-auth-admin-modal button[data-act],html[data-pt-theme] .pt-auth-admin-modal .pt-auth-admin-head button,html[data-pt-theme] #pt-stats-modal button.pt-stats-close,html[data-pt-theme] #pt-updates-modal button.pt-updates-close{background:var(--pt-surface-2)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-stats-card,html[data-pt-theme] .pt-topic-card,html[data-pt-theme] .pt-format-pill,html[data-pt-theme] button.pt-pill-retry,html[data-pt-theme] .pt-stats-retry-banner,html[data-pt-theme] button.pt-stats-grade,html[data-pt-theme] .pt-auth-table-wrap,html[data-pt-theme] .pt-auth-password,html[data-pt-theme] .pt-pattern-requests,html[data-pt-theme] .pt-pattern-card{background:var(--pt-surface-2)!important;border-color:var(--pt-border)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-pattern-head h3,html[data-pt-theme] .pt-pattern-user,html[data-pt-theme] .pt-pattern-idea{color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-pattern-head p,html[data-pt-theme] .pt-pattern-meta,html[data-pt-theme] .pt-pattern-swatch-label,html[data-pt-theme] .pt-pattern-empty{color:var(--pt-text-muted)!important}',
    'html[data-pt-theme] .pt-pattern-count{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-accent-highlight)!important}',
    'html[data-pt-theme] #pt-settings-admin .pt-pattern-badge{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;color:var(--pt-on-accent)!important}',
    'html[data-pt-theme] body .pt-flag-banner{background:var(--pt-surface)!important;border-color:var(--pt-accent-border)!important;box-shadow:0 10px 30px var(--pt-shadow),0 0 22px var(--pt-glow-1)!important}',
    'html[data-pt-theme] body .pt-flag-banner strong{color:var(--pt-accent-highlight)!important}',
    'html[data-pt-theme] .pt-format-pill.is-perfect,html[data-pt-theme] .pt-format-pill.has-miss{background:var(--pt-surface-2)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-stats-name,html[data-pt-theme] .pt-stats-pct,html[data-pt-theme] .pt-auth-table td,html[data-pt-theme] .pt-update-title{color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-stats-section{color:var(--pt-accent-primary)!important}',
    'html[data-pt-theme] .pt-stats-bar{background:var(--pt-border)!important}',
    'html[data-pt-theme] .pt-stats-bar i.bar-ok{background:var(--pt-ok)!important}',
    'html[data-pt-theme] .pt-stats-bar i.bar-bad{background:var(--pt-bad)!important}',
    'html[data-pt-theme] .pt-stats-bar i.bar-answered{background:linear-gradient(90deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important}',
    'html[data-pt-theme] .pt-stats-badge.ok{background:var(--pt-ok-soft)!important;border-color:var(--pt-ok)!important;color:var(--pt-ok)!important}',
    'html[data-pt-theme] .pt-stats-badge.bad{background:var(--pt-bad-soft)!important;border-color:var(--pt-bad)!important;color:var(--pt-bad)!important}',
    'html[data-pt-theme] .pt-stats-mastered{color:var(--pt-ok)!important}',
    'html[data-pt-theme] button.pt-stats-grade.correct.on{border-color:var(--pt-ok)!important;background:var(--pt-ok-soft)!important;color:var(--pt-ok)!important}',
    'html[data-pt-theme] button.pt-stats-grade.incorrect.on{border-color:var(--pt-bad)!important;background:var(--pt-bad-soft)!important;color:var(--pt-bad)!important}',
    'html[data-pt-theme] .pt-stats-retry-banner strong{color:var(--pt-accent-secondary)!important}',
    'html[data-pt-theme] .pt-greeting{color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-greeting-sub{color:var(--pt-accent-secondary)!important}',
    'html[data-pt-theme] .pt-auth-table th{background:var(--pt-surface-2)!important;color:var(--pt-text-muted)!important;border-color:var(--pt-border)!important}',
    'html[data-pt-theme] .pt-auth-table td{border-color:var(--pt-border)!important}',
    'html[data-pt-theme] .pt-auth-table tr:last-child td{border-bottom:0}',
    'html[data-pt-theme] .pt-auth-password{color:var(--pt-text)!important}',
    'html[data-pt-theme] .pt-auth-admin-modal .pt-auth-btn-small:hover{filter:brightness(1.1)}',
    'html[data-pt-theme] .pt-update-date{color:var(--pt-text-muted)!important}',
    'html[data-pt-theme] .pt-update-note{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-accent-highlight)!important}',
    'html[data-pt-theme] .pt-update-version{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;color:var(--pt-on-accent)!important}',
    'html[data-pt-theme] .pt-update-items{color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-updates-modal .pt-update-card{background:var(--pt-surface)!important;background-image:linear-gradient(var(--pt-surface),var(--pt-surface))!important;background-color:var(--pt-bg)!important;border-color:var(--pt-border)!important;box-shadow:0 8px 24px rgba(0,0,0,.18)!important}',
    'html[data-pt-theme] .streak-badge{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-accent-highlight)!important;box-shadow:0 0 20px var(--pt-glow-1)!important}',
    'html[data-pt-theme] .streak-badge[data-tier="fire"],html[data-pt-theme] .streak-badge[data-tier="crown"]{background:var(--pt-accent-soft)!important;border-color:var(--pt-accent-primary)!important;color:var(--pt-accent-highlight)!important}',
    'html[data-pt-theme] .pt-toast{background:var(--pt-surface)!important;border-color:var(--pt-accent-border)!important;color:var(--pt-accent-highlight)!important;box-shadow:0 12px 34px var(--pt-shadow)!important}',
    'html[data-pt-theme] #zo .zbar{background:var(--pt-surface-2)!important;border-bottom:1px solid var(--pt-border)!important;color:var(--pt-text)!important;box-shadow:0 2px 12px var(--pt-shadow)!important}',
    'html[data-pt-theme] button.p,html[data-pt-theme] button.pt-auth-primary,html[data-pt-theme] .pills .pill.on,html[data-pt-theme] .subject-pill.on,html[data-pt-theme] .t button.pt-continue,html[data-pt-theme] button.pt-stats-btn:not(.ghost),html[data-pt-theme] .pt-stats-retry-banner button,html[data-pt-theme] .pt-flag-banner button,html[data-pt-theme] #pt-next-unanswered,html[data-pt-theme] #pt-mix-launch,html[data-pt-theme] #pt-mix-banner button,html[data-pt-theme] #pt-complete-card button:first-child,html[data-pt-theme] .pt-update-version,html[data-pt-theme] .pt-update-latest,html[data-pt-theme] .pt-pattern-badge,html[data-pt-theme] #tb{color:var(--pt-accent-fg,var(--pt-on-accent))!important;font-weight:700!important}',
    'html[data-pt-theme] #tb,html[data-pt-theme] #pt-mix-banner button,html[data-pt-theme] #pt-complete-card button:first-child,html[data-pt-theme] .pt-update-latest{background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary))!important;border-color:transparent!important;color:var(--pt-accent-fg,var(--pt-on-accent))!important;font-weight:700!important}',
    'html[data-pt-theme] .pt-float-pill,html[data-pt-theme] #pt-top-pill,html[data-pt-theme] .pt-difficulty-options button,html[data-pt-theme] .pt-difficulty-secondary{color:var(--pt-text)!important}',
    'html[data-pt-theme] #pt-float-pills-left button.pt-float-pill{color:var(--pt-text)!important;font-weight:800!important}',
    'html[data-pt-theme] #zm{background:var(--pt-overlay)!important}',
    '@media (max-width:520px){html body #pt-auth-gate .pt-auth-card{padding:22px}html body #pt-auth-bar{gap:7px;padding:0}html body .pt-topbar-shell{gap:2px;padding-left:4px;padding-right:4px}html body #pt-auth-bar .pt-auth-sync{font-size:.7rem;padding:5px 8px}html body #pt-auth-bar .pt-auth-user-badge{font-size:.74rem;padding:5px 9px}html body #pt-auth-bar button.pt-auth-btn{padding:5px 9px;font-size:.74rem}html body .pt-auth-admin-modal .pt-auth-admin-card{padding:12px}html body .pt-auth-admin-modal table.pt-auth-table{min-width:0;font-size:.7rem}html body .pt-auth-admin-modal table.pt-auth-table th,html body .pt-auth-admin-modal table.pt-auth-table td{padding:6px 4px}html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(1),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(1){width:28%}html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(2),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(2){width:14%}html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(3),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(3){width:24%}html body .pt-auth-admin-modal table.pt-auth-table th:nth-child(4),html body .pt-auth-admin-modal table.pt-auth-table td:nth-child(4){width:34%}html body .pt-auth-admin-modal .pt-auth-actions{flex-direction:column;align-items:flex-start;gap:4px}html body .pt-auth-admin-modal button[data-act]{padding:5px 7px;font-size:.7rem}}',
    '@media (prefers-reduced-motion:reduce){html *,html *::before,html *::after{animation-duration:.01ms!important;animation-delay:0ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}'
  ];
  var st=document.createElement('style');st.id='pt-auth-styles';st.textContent=css.join('\n');document.head.appendChild(st);
}
ptHadThemeAtBoot=lsGet('pt_theme')!==null;
injectThemeCSS();
injectCSS();
setTheme(currentTheme(),true);
applyStudyPrefs();
applyBgPatterns();

function lockPage(){
  document.body.classList.add('pt-auth-locked');
  document.body.style.overflow='hidden';
}
function unlockPage(){
  document.body.classList.remove('pt-auth-locked');
  if(document.body.style.overflow==='hidden')document.body.style.overflow='';
}

/* ---------- zero-dependency canvas confetti + effects toggle ---------- */

var FX_KEY='pt_fx_enabled';
var fxEnabled=(function(){var v=lsGet(FX_KEY);return v===null||v==='1'})();
var fxCanvas=null,fxCtx=null,fxParts=[],fxRAF=0,fxDpr=1;
function motionOK(){return !(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function particlesAllowed(){return fxEnabled&&prefFxLevel()==='full'}
function ripplesAllowed(){return fxEnabled&&prefFxLevel()!=='off'}
function ensureOrbs(){
  document.documentElement.classList.toggle('pt-fx-off',!fxEnabled);
  if(document.getElementById('pt-ambient-orbs')||!document.body)return;
  var d=document.createElement('div');d.id='pt-ambient-orbs';d.className='pt-ambient-orbs';
  d.innerHTML='<span class="pt-orb pt-orb-a"></span><span class="pt-orb pt-orb-b"></span>';
  document.body.appendChild(d);
}
ensureOrbs();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureOrbs,{once:true});
function sizeFX(){
  if(!fxCanvas)return;
  fxDpr=Math.min(2,window.devicePixelRatio||1);
  fxCanvas.width=Math.round(window.innerWidth*fxDpr);
  fxCanvas.height=Math.round(window.innerHeight*fxDpr);
  fxCanvas.style.width=window.innerWidth+'px';
  fxCanvas.style.height=window.innerHeight+'px';
  fxCtx=fxCanvas.getContext('2d');
  if(fxCtx)fxCtx.setTransform(fxDpr,0,0,fxDpr,0,0);
}
function ensureFX(){
  if(fxCanvas)return;
  fxCanvas=document.createElement('canvas');
  fxCanvas.id='pt-confetti';
  document.body.appendChild(fxCanvas);
  sizeFX();
  window.addEventListener('resize',sizeFX);
}
function stepFX(){
  fxRAF=0;
  if(!fxCtx)return;
  var w=window.innerWidth,h=window.innerHeight;
  fxCtx.clearRect(0,0,w,h);
  var alive=0,kept=[];
  for(var i=0;i<fxParts.length;i++){
    var p=fxParts[i];p.life++;
    if(p.life>p.max)continue;
    p.vy+=p.gravity;p.x+=p.vx;p.y+=p.vy;p.vx*=0.99;p.rot+=p.spin;
    var t=p.life/p.max;
    fxCtx.save();
    fxCtx.globalAlpha=Math.max(0,1-t*t);
    fxCtx.translate(p.x,p.y);
    fxCtx.rotate(p.rot);
    fxCtx.fillStyle=p.color;
    if(p.round){fxCtx.beginPath();fxCtx.arc(0,0,p.w/2,0,Math.PI*2);fxCtx.fill()}
    else fxCtx.fillRect(-p.w/2,-p.h/2,p.w,p.h*(0.6+Math.abs(Math.cos(p.rot))*0.4));
    fxCtx.restore();
    kept.push(p);alive++;
  }
  fxParts=kept;
  if(alive)fxRAF=requestAnimationFrame(stepFX);
  else fxCtx.clearRect(0,0,w,h);
}
function burst(originEl,options){
  options=options||{};
  /* Confetti and haptics share one rhythmic envelope: celebratory haptics fire
     even when visual effects/motion are reduced, as long as Haptics is ON. */
  if(!options.noHaptic&&!options.fromShower){
    try{PTHaptics.confetti()}catch(e){}
  }
  if(!options.force&&(!particlesAllowed()||!motionOK()))return;
  var rect=originEl&&originEl.getBoundingClientRect?originEl.getBoundingClientRect():null;
  var x=typeof options.x==='number'?options.x:(rect?rect.left+rect.width/2:window.innerWidth/2);
  var y=typeof options.y==='number'?options.y:(rect?rect.top+rect.height/2:window.innerHeight/2);
  var count=typeof options.count==='number'?Math.max(1,Math.min(64,options.count)):(20+Math.floor(Math.random()*9));
  var colors=options.colors||['#38bdf8','#6366f1','#34d399','#fbbf24','#f472b6','#f8fafc'];
  var power=options.power||1,spread=options.spread||1;
  ensureFX();
  for(var k=0;k<count;k++){
    var a=-Math.PI/2+(Math.random()-0.5)*Math.PI*1.1*spread;
    var speed=(2.8+Math.random()*4.5)*power;
    fxParts.push({x:x+(Math.random()-0.5)*10,y:y+(Math.random()-0.5)*10,
      vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
      gravity:0.15+Math.random()*0.09,rot:Math.random()*Math.PI*2,
      spin:(Math.random()-0.5)*0.36,w:5+Math.random()*6,h:3+Math.random()*5,
      life:0,max:48+Math.floor(Math.random()*14),
      color:colors[k%colors.length],round:Math.random()<0.24});
  }
  if(!fxRAF)fxRAF=requestAnimationFrame(stepFX);
}
function confettiShower(){
  try{PTHaptics.confetti()}catch(e){}
  if(!fxEnabled||!motionOK())return;
  [0.16,0.4,0.64,0.88].forEach(function(frac,k){
    setTimeout(function(){burst(null,{x:window.innerWidth*frac,y:window.innerHeight*0.1+Math.random()*36,count:26,power:1.35,spread:1.5,fromShower:true})},k*120);
  });
}
/* Shared entry point so every confetti launcher in a test page inherits the
   matching celebratory haptic rhythm. */
function launchConfetti(el,opts){burst(el,opts);return true}
window.launchConfetti=window.launchConfetti||launchConfetti;
function streakToast(n){
  if(!fxEnabled||!motionOK()||prefFxLevel()==='off')return;
  if(document.body&&document.body.classList.contains('pt-zen-on'))return;
  var texts={5:'🔥 5 in a Row! Nice Streak!',10:'🔥 10 in a Row! Unstoppable!',
    15:'🔥 15 in a Row! On Fire!',25:'🔥 25 in a Row! Legendary!'};
  var text=texts[n]||('🔥 '+n+' in a Row! Keep Going!');
  var el=document.createElement('div');
  el.className='pt-streak-banner';
  el.setAttribute('role','status');
  el.textContent=text;
  document.body.appendChild(el);
  setTimeout(function(){el.classList.add('pt-streak-banner-out')},1650);
  setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},2050);
}
function streakMilestone(n){
  /* Streak milestone is a celebratory confetti/haptic rhythm even when visual
     effects are off; haptics still respect the Haptics setting itself. */
  try{PTHaptics.confetti()}catch(e){}
  if(fxEnabled&&motionOK()){
    window.PTCelebrate.burst(null,{x:window.innerWidth/2,y:window.innerHeight*0.24,
      count:48,power:1.5,spread:1.7,
      colors:['#fbbf24','#fde68a','#38bdf8','#34d399','#a78bfa','#f472b6'],noHaptic:true});
    streakToast(n);
  }
}
/* Brief expanding emerald ring around the element that was just answered. */
function sparkle(el){
  if(!el||el.nodeType!==1||!ripplesAllowed()||!motionOK())return;
  el.classList.remove('pt-sparkle-ring');
  void el.offsetWidth;
  el.classList.add('pt-sparkle-ring');
  setTimeout(function(){if(el&&el.classList)el.classList.remove('pt-sparkle-ring')},700);
}
/* Smooth count-up for ring labels; falls back to an instant value when the
   Effects toggle is off or the visitor prefers reduced motion. */
function countUp(el,target,duration){
  if(!el)return;
  var end=Math.max(0,Math.round(target));
  if(el.__ptCountRAF){cancelAnimationFrame(el.__ptCountRAF);el.__ptCountRAF=0}
  if(!fxEnabled||!motionOK()||!window.requestAnimationFrame){el.textContent=end+'%';return}
  var startValue=parseInt(el.textContent,10);
  if(!isFinite(startValue))startValue=0;
  if(startValue===end){el.textContent=end+'%';return}
  var startTime=performance.now(),span=duration||700;
  function frame(now){
    var p=Math.min(1,(now-startTime)/span),eased=1-Math.pow(1-p,3);
    el.textContent=Math.round(startValue+(end-startValue)*eased)+'%';
    if(p<1)el.__ptCountRAF=requestAnimationFrame(frame);
    else el.__ptCountRAF=0;
  }
  el.__ptCountRAF=requestAnimationFrame(frame);
}
function fxLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-fx');
  if(!b)return;
  b.innerHTML='<span class="pt-settings-fx-dot">'+(fxEnabled?'🎉':'🔕')+'</span><span>'+(fxEnabled?'Effects On':'Effects Off')+'</span>';
  b.setAttribute('aria-pressed',fxEnabled?'true':'false');
  b.title=fxEnabled?'Mute animations':'Turn animations on';
}
function studyLabels(){
  if(!settingsModal)return;
  var p=studyPrefs();
  settingsModal.querySelectorAll('[data-font-scale]').forEach(function(b){
    b.setAttribute('aria-pressed',b.dataset.fontScale===p.fontScale?'true':'false');
  });
  settingsModal.querySelectorAll('[data-fx-level]').forEach(function(b){
    b.setAttribute('aria-pressed',b.dataset.fxLevel===p.fxLevel?'true':'false');
  });
  var inst=settingsModal.querySelector('#pt-settings-instant');
  if(inst){
    inst.setAttribute('aria-pressed',p.instantFeedback==='on'?'true':'false');
    inst.textContent=p.instantFeedback==='on'?'Instant Feedback On':'Hide Until Summary';
  }
  var adv=settingsModal.querySelector('#pt-settings-auto');
  if(adv){
    adv.setAttribute('aria-pressed',p.autoAdvance==='on'?'true':'false');
    adv.textContent=p.autoAdvance==='on'?'Auto-Advance On':'Auto-Advance Off';
  }
  var sq=settingsModal.querySelector('#pt-settings-shuffle-q');
  if(sq){
    sq.setAttribute('aria-pressed',p.shuffleQuestions==='on'?'true':'false');
    sq.textContent=p.shuffleQuestions==='on'?'Shuffle Questions On':'Shuffle Questions Off';
  }
  var sc=settingsModal.querySelector('#pt-settings-shuffle-c');
  if(sc){
    sc.setAttribute('aria-pressed',p.shuffleChoices==='on'?'true':'false');
    sc.textContent=p.shuffleChoices==='on'?'Shuffle Choices On':'Shuffle Choices Off';
  }
  settingsModal.querySelectorAll('[data-daily-goal]').forEach(function(b){
    b.setAttribute('aria-pressed',b.dataset.dailyGoal===p.dailyGoal?'true':'false');
  });
  difficultyLabel();
  bgPatternLabel();
}
function bgPatternLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-bg-patterns');
  if(!b)return;
  var on=prefBgPatterns();
  b.innerHTML='<span class="pt-settings-fx-dot">'+(on?'🪄':'🚫')+'</span><span>'+(on?'Patterns On':'Patterns Off')+'</span>';
  b.setAttribute('aria-pressed',on?'true':'false');
  b.title=on?'Turn themed background patterns off':'Turn themed background patterns on';
}
function difficultyLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-auto-difficulty');
  if(!b)return;
  var mode=prefAskDifficulty(),auto=mode==='auto';
  b.innerHTML='<span class="pt-settings-fx-dot">'+(auto?'🟢':'🏷️')+'</span><span>'+(auto?'Auto-Popup On':'Manual Button Only')+'</span>';
  b.setAttribute('aria-pressed',auto?'true':'false');
  b.title=auto?'Switch to manual difficulty button':'Pop up difficulty picker after every answer';
}
function updateUpdatesButton(){
  var b=bar&&bar.querySelector('#pt-updates-btn');
  if(!b)return;
  var latest=PT_UPDATES.length?PT_UPDATES[0].version:'';
  var seen=lsGet('pt_seen_update_version');
  b.innerHTML='<span>Updates</span>'+(latest&&seen!==latest?'<span class="pt-update-new">NEW</span>':'');
  b.setAttribute('aria-label',latest&&seen!==latest?'Updates — new in '+latest:'Updates');
  b.title=latest&&seen!==latest?'See what’s new in '+latest:'View release notes';
}
function setEffects(on){
  fxEnabled=!!on;
  lsSet(FX_KEY,fxEnabled?'1':'0');
  if(!fxEnabled){fxParts=[];if(fxCtx)fxCtx.clearRect(0,0,window.innerWidth,window.innerHeight)}
  ensureOrbs();
  fxLabel();
}
function volumeLabel(){
  var out=settingsModal&&settingsModal.querySelector('#pt-settings-volume-val');
  var slider=settingsModal&&settingsModal.querySelector('#pt-settings-volume');
  var v=soundVolume();
  if(slider&&slider.value!==String(v))slider.value=String(v);
  if(out)out.textContent=v+'%';
}
function soundLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-sound');
  if(!b)return;
  var on=PTSound.enabled();
  b.innerHTML='<span class="pt-settings-fx-dot">'+(on?'🔊':'🔇')+'</span><span>'+(on?'Mute':'Unmute')+'</span>';
  b.setAttribute('aria-pressed',on?'true':'false');
  b.title=on?'Mute sound effects':'Turn sound effects on';
  volumeLabel();
}
function setSoundVolume(v,preview){
  v=Math.max(0,Math.min(100,parseInt(v,10)||0));
  lsSet(VOLUME_KEY,v);
  if(v>0&&lsGet(SOUND_KEY)==='off')lsSet(SOUND_KEY,'on');
  volumeLabel();soundLabel();
  if(preview&&v>0)PTSound.pop();
}
function setSounds(on){
  PTSound.setEnabled(!!on);
  soundLabel();
}
var PTCelebrate={
  burst:burst,shower:confettiShower,streakMilestone:streakMilestone,toast:streakToast,
  ripple:sparkle,countUp:countUp,
  setEnabled:setEffects,
  toggle:function(){setEffects(!fxEnabled)},
  enabled:function(){return fxEnabled},
  level:prefFxLevel,
  setLevel:setFxLevel,
  particlesAllowed:particlesAllowed,
  ripplesAllowed:ripplesAllowed,
  particleCount:function(){return fxParts.length},
  test:function(){
    burst(null,{force:true,x:window.innerWidth/2,y:window.innerHeight*0.34,
      count:28,power:1.1,spread:1.35,
      colors:['#fbbf24','#38bdf8','#34d399','#a78bfa','#f472b6']});
    PTSound.chime();
    return true;
  }
};
window.PTCelebrate=PTCelebrate;

/* ---------- zero-dependency Web Audio UI & feedback sounds ----------
   The context is only created/resumed inside a real user gesture, so browsers
   never log an autoplay warning. No <audio> tags or external files are used. */

var SOUND_KEY='pt_sounds',VOLUME_KEY='pt_sound_volume';
var audioCtx=null,soundReady=false,soundArmed=false,audioLimiter=null;
/* One AudioContext for the entire page. Replay and the automatic intro must
   never end up with separate contexts, because a newly created one starts
   suspended again and silently drops every note. */
function sharedAudioCtx(){
  if(!window._ptSharedAudioCtx){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    try{window._ptSharedAudioCtx=new AC()}catch(e){return null}
  }
  audioCtx=window._ptSharedAudioCtx;
  return audioCtx;
}
function soundVolume(){var v=parseInt(lsGet(VOLUME_KEY),10);if(!isFinite(v))v=80;return Math.max(0,Math.min(100,v))}
function soundEnabled(){return soundVolume()>0&&lsGet(SOUND_KEY)!=='off'}
/* Intro audio has its own toggle, so it must stay audible even when general
   Sound Effects are muted; volume is still shared with the slider. */
function soundScale(){return introAudioActive?(introSoundEnabled()?soundVolume()/100:0):(soundEnabled()?soundVolume()/100:0)}
function armSound(){
  /* Called again on every unlock gesture: iOS leaves the context suspended
     until a physical tap, so the resume attempt must not be one-shot. */
  soundArmed=true;
  window.__ptAudioArmCalls=(window.__ptAudioArmCalls||0)+1;
  try{
    var ctx=sharedAudioCtx();
    if(!ctx)return null;
    if(ctx.state!=='running'&&typeof ctx.resume==='function'){
      var p=ctx.resume();if(p&&typeof p.catch==='function')p.catch(function(){});
    }
    if(!audioLimiter&&ctx.createDynamicsCompressor){
      try{
        audioLimiter=ctx.createDynamicsCompressor();
        audioLimiter.threshold.value=-12;audioLimiter.knee.value=12;audioLimiter.ratio.value=8;
        audioLimiter.attack.value=0.003;audioLimiter.release.value=0.12;
        audioLimiter.connect(ctx.destination);
      }catch(e){audioLimiter=null}
    }
    soundReady=!!ctx;
    return ctx;
  }catch(e){audioCtx=null;soundReady=false;return null}
}
/* The final Log In / Save Password & Enter gesture arms the shared Web Audio
   context synchronously. An already-signed-in reload arms it on first touch.
   There is no media element, preprime, queue or override on either path. */
function unlockIntroAudioContext(){
  return armSound();
}
function armSoundOnFirstInteraction(){
  window.__ptUserGestureSeen=true;
  if(window.__ptAudioArmedOnce)return;
  window.__ptAudioArmedOnce=true;
  armSound();
}
if(document.addEventListener){
  ['pointerdown','touchstart','keydown','click'].forEach(function(type){
    document.addEventListener(type,armSoundOnFirstInteraction,{capture:true,passive:true,once:true});
  });
}
function playTone(freq,delay,dur,vol,type,endFreq){
  var ctx=sharedAudioCtx();audioCtx=ctx;
  var peak=vol*2*soundScale(); /* base calls are ~0.10-0.14 -> ~0.20-0.28 at 100% */
  if(peak<=0.0002||!soundReady||!ctx)return;
  try{
    var t0=ctx.currentTime+delay;
    var osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type||'sine';
    osc.frequency.setValueAtTime(freq,t0);
    if(endFreq)osc.frequency.exponentialRampToValueAtTime(endFreq,t0+dur);
    gain.gain.setValueAtTime(0.0001,t0);
    gain.gain.exponentialRampToValueAtTime(peak,t0+Math.min(0.015,dur/3));
    gain.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    osc.connect(gain);gain.connect(audioLimiter||ctx.destination);
    osc.start(t0);osc.stop(t0+dur+0.02);
  }catch(e){}
}
function playNoise(delay,dur,vol,cutoff){
  var ctx=sharedAudioCtx();audioCtx=ctx;
  var peak=vol*2*soundScale(); /* same volume curve as playTone */
  if(peak<=0.0002||!soundReady||!ctx)return;
  try{
    var len=Math.max(1,Math.floor(ctx.sampleRate*dur));
    var buf=ctx.createBuffer(1,len,ctx.sampleRate),data=buf.getChannelData(0);
    for(var i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);
    var src=ctx.createBufferSource();src.buffer=buf;
    var filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff||1400;
    var gain=ctx.createGain(),t0=ctx.currentTime+delay;
    gain.gain.setValueAtTime(0.0001,t0);
    gain.gain.exponentialRampToValueAtTime(peak,t0+0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    src.connect(filter);filter.connect(gain);gain.connect(audioLimiter||ctx.destination);
    src.start(t0);src.stop(t0+dur+0.02);
  }catch(e){}
}
/* ---------- one cue table: sound envelope => matching haptic rhythm --------
   `at` is the millisecond offset of every audible transient in the cue's synth
   function. The haptic engine fires on those exact offsets, so a two-note
   "da-ding" is a two-pulse "buz-buzz", a four-note streak is a four-pulse
   roll, and the long distorted wrong-answer fall gets a heavier, longer buzz.
   `pattern` is the matching Vibration-API envelope for Android. */
var PT_CUES={
  correct:{
    at:[0,75],
    pattern:[26,34,30],
    audio:function(){playTone(523,0,0.085,0.14,'sine');playTone(659,0.075,0.085,0.13,'sine')}
  },
  streak:{
    at:[0,70,140,210],
    pattern:[35,30,24,22,20,20,32,40],
    audio:function(){[523,659,784,1046].forEach(function(f,k){playTone(f,k*0.07,0.075,0.145,'sine')})}
  },
  wrong:{
    at:[0,60,140],
    pattern:[58,54,50,54,62,40],
    audio:function(){playTone(190,0,0.14,0.11,'triangle',140);playNoise(0.06,0.12,0.05,900)}
  },
  flag:{
    at:[0,35],
    pattern:[13,18,13],
    audio:function(){playTone(700,0,0.035,0.10,'sine');playTone(900,0.035,0.035,0.09,'sine')}
  },
  pop:{
    at:[0],
    pattern:[9],
    audio:function(){playTone(420,0,0.04,0.10,'sine')}
  },
  introCharge:{
    at:[0,120,240,360,480],
    pattern:[16,58,13,40,14,40,17,46,22],
    audio:function(){
      playTone(90,0,0.58,0.055,'sawtooth',250);
      playTone(140,0.05,0.5,0.035,'triangle',380);
      [0.12,0.24,0.36,0.48].forEach(function(d,k){playTone(900+k*180,d,0.028,0.045,'square')});
    }
  },
  introImpact:{
    at:[0,70,160,300],
    pattern:[68,34,46,34,58,34,92,44],
    audio:function(){
      playNoise(0,0.30,0.16,2200);
      playTone(78,0,0.34,0.17,'sawtooth',38);
      playTone(1250,0,0.05,0.10,'square');
      playTone(2200,0.02,0.035,0.07,'square');
    }
  },
  introReveal:{
    at:[0,60],
    pattern:[16,28,18,38],
    audio:function(){
      playTone(920,0,0.04,0.09,'square');
      playTone(1320,0.06,0.04,0.085,'square');
      playNoise(0.02,0.10,0.05,3200);
    }
  }
};
function ptCueTimes(name){var c=PT_CUES[name];return c&&c.at?c.at.slice():[0]}
/* Every PTSound call now goes through this one gate, so no cue can ever play
   audio without its matching haptic schedule (and close calls collapse to a
   single cue through hapticPattern's 120ms dedupe). */
function ptCue(name,opts){
  var cue=PT_CUES[name];
  if(!cue)return false;
  opts=opts||{};
  if(opts.audio!==false){try{if(cue.audio)cue.audio()}catch(e){}}
  try{
    if(hapticsEnabled()){
      window.__ptCueLog=(window.__ptCueLog||[]).concat({
        name:name,
        at:(window.performance&&performance.now)?performance.now():Date.now(),
        offsets:(cue.at||[0]).slice(),
        pattern:(cue.pattern||[8]).slice()
      });
      if(window.__ptCueLog.length>200)window.__ptCueLog=window.__ptCueLog.slice(-200);
    }
  }catch(e){}
  /* Mark the moment this cue owned the touch channel. Legacy pages that call
     PTSound.flag() AND PTHaptics.tap() for one tap must not add a stray second
     buzz that contradicts the flag rhythm. */
  ptLastCueHapticAt=(window.performance&&performance.now)?performance.now():Date.now();
  try{
    /* Forced: this is the cue's own haptic, never a stray generic tick. */
    return cuePattern(name,PT_HAPTIC_COUNTS[name]||1,true);
  }catch(e){}
  return false;
}
var PTSound={
  correct:function(){return ptCue('correct')},
  streak:function(){return ptCue('streak')},
  wrong:function(){return ptCue('wrong')},
  flag:function(){return ptCue('flag')},
  pop:function(){return ptCue('pop')},
  enabled:soundEnabled,
  volume:soundVolume,
  setVolume:function(v){setSoundVolume(v,false)},
  mute:function(){lsSet(SOUND_KEY,'off');soundLabel()},
  unmute:function(){if(soundVolume()===0)lsSet(VOLUME_KEY,80);lsSet(SOUND_KEY,'on');soundLabel()},
  toggleMute:function(){if(soundEnabled()){PTSound.mute();return false}PTSound.unmute();return true},
  setEnabled:function(on){if(on)PTSound.unmute();else PTSound.mute()},
  toggle:function(){return PTSound.toggleMute()},
  preview:function(){return PTSound.pop()},
  chime:function(){return PTSound.streak()},
  introCharge:function(){return ptCue('introCharge')},
  introImpact:function(){return ptCue('introImpact')},
  introReveal:function(){return ptCue('introReveal')},
  ready:function(){return soundReady}
};
window.PTSound=PTSound;

/* ---------- crisp, optional phone haptics (no desktop/iOS errors) ----------
   Vibration is a progressive enhancement: unsupported browsers simply no-op,
   and the preference defaults to on in localStorage.pt_haptics. */

var HAPTICS_KEY='pt_haptics';
function hapticsEnabled(){var v=lsGet(HAPTICS_KEY);return v===null||v===''||v==='on'}
function vibrate(pattern){
  if(!hapticsEnabled())return false;
  /* Chrome logs a console error when Vibration API is called before any real
     user activation. Intro haptics on a fresh load must stay silent. */
  if(!ptGestureRecent())return false;
  try{
    if(!navigator||typeof navigator.vibrate!=='function')return false;
    return navigator.vibrate?.(pattern)!==false;
  }catch(e){return false}
}
/* iOS 17.4+ Safari/Chrome expose the Taptic Engine only when a real, sized
   switch control is activated synchronously inside a user gesture. WebKit skips
   display:none / 0x0 controls and drops taps delivered from setTimeout. */
var ptTaptic=null,ptLastGesture=0,ptLastRealFocus=null;
function ptRememberReal(t){
  if(!t||t.id==='pt-haptic-switch'||t.id==='pt-haptic-label')return;
  ptLastRealFocus=t;window.__ptLastRealFocus=t;
}
function ptRestoreRealFocus(){
  var cur=document.activeElement;
  if(!cur||cur.id!=='pt-haptic-switch')return false;
  var back=ptLastRealFocus;
  if(back&&back!==cur&&back.isConnected!==false&&back.focus){
    try{back.focus({preventScroll:true})}catch(err){try{back.focus()}catch(e2){}}
  }
  if(document.activeElement===cur){try{cur.blur()}catch(err){}}
  return document.activeElement!==cur;
}
function ptTrackRealFocus(){
  if(window.__ptFocusGuard)return;
  window.__ptFocusGuard=1;
  try{
    document.addEventListener('focusin',function(e){
      var t=e&&e.target;
      if(!t)return;
      /* The hidden switch must never keep focus: keyboard Enter would toggle
         it instead of the control the user tapped. Hand focus straight back to
         the last real control (text field, button, modal key). The extra
         microtask/rAF passes catch the browser's own post-activation focus,
         which lands after this handler on some engines. */
      if(t.id==='pt-haptic-switch'){
        ptRestoreRealFocus();
        try{Promise.resolve().then(ptRestoreRealFocus)}catch(err){}
        try{requestAnimationFrame(ptRestoreRealFocus)}catch(err){}
        return;
      }
      if(t.id==='pt-haptic-label')return;
      ptRememberReal(t);
    },true);
    /* Remember the control the finger actually landed on, even if that
       control does not accept focus (buttons, cards, swatches). */
    document.addEventListener('pointerdown',function(e){
      var target=ptHapticInteractive(e&&e.target);
      if(target)ptRememberReal(target);
    },true);
  }catch(e){}
}
function ptGestureRecent(){return ptLastGesture>0&&(performance.now()-ptLastGesture)<10000}
function ensureTapticSwitch(){
  if(ptTaptic)return ptTaptic;
  if(!document.body)return null;
  /* WebKit's Taptic Engine needs a real, sized switch and label, but neither may
     sit over the UI: both are non-interactive, 28x28, nearly transparent and
     pushed behind the page. Physical taps land directly on their own controls. */
  var input=document.createElement('input');
  input.id='pt-haptic-switch';
  input.type='checkbox';
  input.setAttribute('switch','');
  input.tabIndex=-1;
  input.setAttribute('aria-hidden','true');
  input.checked=false;
  input.style.cssText='pointer-events:none;position:fixed;top:0;left:0;width:28px;height:28px;opacity:0.001;z-index:-1;margin:0;padding:0;border:0;-webkit-appearance:switch;appearance:auto';
  var label=document.createElement('label');
  label.id='pt-haptic-label';
  label.htmlFor='pt-haptic-switch';
  label.setAttribute('for','pt-haptic-switch');
  label.setAttribute('aria-hidden','true');
  label.tabIndex=-1;
  label.style.cssText='pointer-events:none;position:fixed;top:0;left:0;width:28px;height:28px;opacity:0.001;z-index:-1;margin:0;padding:0';
  document.body.appendChild(input);
  document.body.appendChild(label);
  ptTaptic={input:input,label:label,clicks:0,inputClicks:0};
  input.addEventListener('click',function(e){
    ptTaptic.inputClicks++;
    window.__ptTapticInputClicks=(window.__ptTapticInputClicks||[]).concat(performance.now());
    window.__ptTapticTrustedClicks=(window.__ptTapticTrustedClicks||[]).concat({
      trusted:!!(e&&e.isTrusted),target:e&&e.target&&e.target.id?e.target.id:'pt-haptic-switch',at:performance.now()
    });
  },true);
  input.addEventListener('change',function(e){
    window.__ptTapticToggleCount=(window.__ptTapticToggleCount||0)+1;
    window.__ptTapticChangeEvents=(window.__ptTapticChangeEvents||[]).concat({
      trusted:!!(e&&e.isTrusted),target:'pt-haptic-switch',
      at:(window.performance&&performance.now)?performance.now():Date.now()
    });
    /* Re-arm so every subsequent label activation is a genuine toggle. */
    input.checked=false;
  },true);
  /* Synthetic label/switch clicks are plumbing, not user intent: keep them out
     of the app's own document click handlers (close-on-outside modals, nav
     drawers, delegated buttons) on every engine. Window capture fires before
     any document/body listener, and stopImmediatePropagation leaves the
     label's default activation untouched, so the switch still toggles. */
  if(!window.__ptHapticClickGuard){
    window.__ptHapticClickGuard=1;
    try{
      window.addEventListener('click',function(e){
        var t=e&&e.target;
        if(t&&(t.id==='pt-haptic-label'||t.id==='pt-haptic-switch')){
          try{e.stopImmediatePropagation()}catch(err){}
        }
      },true);
    }catch(e){}
  }
  window.__ptHapticSwitch=input;
  window.__ptHapticLabel=label;
  return ptTaptic;
}
function tapticBurst(count){
  if(!hapticsEnabled())return false;
  var box=ensureTapticSwitch();if(!box)return false;
  var n=Math.max(1,count||1);
  /* Activating a checkbox moves focus to it in Chromium. tapticBurst remembers
     the real control the user is on (text field, button, modal key) and the
     focus guard hands focus straight back, so typing and keyboard activation
     never jump to the hidden switch. */
  if(!ptLastRealFocus||!ptLastRealFocus.isConnected){ptRememberReal(document.activeElement)}
  /* iOS only plays the switch haptic when the <label for=…> is activated.
     Clicking the hidden <input> directly is silent on WebKit, so every pulse
     must go through the label. No timers inside the loop: the whole burst
     stays inside the active gesture. */
  for(var i=0;i<n;i++){
    try{box.input.checked=false}catch(e){}
    try{box.label.click()}catch(e){}
    try{box.input.checked=false}catch(e){}
  }
  ptRestoreRealFocus();
  return true;
}
/* Android gets Vibration API pulses plus programmatic switch toggles; iOS gets
   its Taptic Engine only from the trusted real <label for> taps below. */
var ptLastPatternKey='',ptLastPatternValue='',ptLastPatternAt=0,ptLastCueHapticAt=0;
/* Sequenced pulse trains let one haptic cue follow the exact rhythm of the
   audio envelope, confetti shower and CSS keyframes. navigator.vibrate gets
   the full patterned envelope once, and each scheduled delay re-fires the
   native taptic switch so iOS/Android stay in step with the visuals. */
var ptHapticTrainSeq=0;
function pulseTrain(delaysMs,pattern,count,label){
  if(!hapticsEnabled())return false;
  var delays=Array.isArray(delaysMs)&&delaysMs.length?delaysMs:[0];
  var seq=++ptHapticTrainSeq;
  var t0=(window.performance&&performance.now)?performance.now():Date.now();
  var events=delays.map(function(d){return {label:label||'pulse',at:t0+d,delay:d}});
  window.__ptHapticEvents=(window.__ptHapticEvents||[]).concat(events);
  window.__ptHapticLastTrain={label:label||'pulse',delays:delays.slice(),pattern:pattern?pattern.slice():[],count:count||1};
  var vibrated=false,tapped=false;
  try{vibrated=vibrate(pattern||[8])}catch(e){}
  try{tapped=tapticBurst(count||1)}catch(e){}
  for(var i=0;i<delays.length;i++){
    if(!delays[i])continue;
    (function(d,done){
      setTimeout(function(){
        if(!hapticsEnabled())return;
        /* A newer cue supersedes older taps so rhythms never pile up. */
        if(seq!==ptHapticTrainSeq)return;
        try{tapticBurst(1)}catch(e){}
        if(done&&typeof done==='function')try{done()}catch(e){}
      },d);
    })(delays[i],null);
  }
  return vibrated||tapped;
}
function hapticPattern(pattern,count,delays,label,force){
  /* Some test pages call both PTSound.correct() and PTHaptics.correct() for one
     answer. Collapse the identical back-to-back pattern into one cue so the
     vibration stays in lockstep with the sound instead of double-firing. */
  var key=String(label||'')+String(pattern)+'|'+count,now=(window.performance&&performance.now)?performance.now():Date.now();
  /* A generic tick fired in the same gesture as a sound cue would add a pulse
     the audio never had. The sound cue already scheduled the matching touch.
     `force` is used by ptCue so a real sound cue is never suppressed by its
     own timestamp, on any browser. */
  if(!force&&(!label||label==='tap'||label==='pulse')&&now-ptLastCueHapticAt<160)return true;
  if(ptLastPatternKey===key&&now-ptLastPatternAt<120)return true;
  if(ptLastPatternValue===String(pattern)+'|'+count&&now-ptLastPatternAt<120)return true;
  ptLastPatternKey=key;ptLastPatternValue=String(pattern)+'|'+count;ptLastPatternAt=now;
  return pulseTrain(delays||[0],pattern||[8],count||1,label||'pulse');
}
/* Every named tactile cue reads its offsets from the same PT_CUES table that
   drives the audio synth, so sound and touch can never drift apart. */
function cuePattern(name,count,force){
  var cue=PT_CUES[name]||{};
  return hapticPattern(cue.pattern||[8],count||1,cue.at||[0],name,!!force);
}
/* Generic "something was tapped" tick. It is intentionally suppressible: when
   the same gesture also produced a sound cue, the cue's own rhythm wins. */
function spotHaptic(){
  var cue=PT_CUES.pop||{pattern:[9],at:[0]};
  return hapticPattern(cue.pattern||[9],1,cue.at||[0],'tap',false);
}
/* Counts mirror the public PTHaptics helpers below (correct=two beats,
   streak=three, impact=three, etc.). */
var PT_HAPTIC_COUNTS={correct:2,streak:3,wrong:1,flag:1,pop:1,introCharge:2,introImpact:3,introReveal:2};
var ptLastHaptic=0,ptLastHapticTarget=null,ptLastTouchHaptic=0;
function ptIsIOS(){
  try{
    var ua=navigator.userAgent||'';
    if(/iPad|iPhone|iPod/.test(ua))return true;
    /* iPadOS 13+ masquerades as desktop Safari but reports touch points. */
    return navigator.platform==='MacIntel'&&(navigator.maxTouchPoints||0)>1;
  }catch(e){return false}
}
function ptHapticInteractive(el){
  if(!el||!el.closest)return null;
  var nativeLbl=el.closest('.pt-native-haptic-lbl');
  if(nativeLbl){
    /* iOS already receives its Taptic pulse from the trusted label tap itself,
       so a second programmatic pulse would double it. Android has no label
       haptic, so continue from the control that owns the label and tick once
       through the Vibration API. */
    if(ptIsIOS())return null;
    el=nativeLbl.parentElement||nativeLbl;
  }
  var hit=el.closest('button,a,.opt,.choice,.option,.choices>*,#pt-intro-bestow,#pt-intro-skip,#pt-intro-gate-skip,summary,[role="button"],[role="tab"],[role="option"],[role="link"],[role="menuitem"],[role="switch"],[onclick],[tabindex],'+
    '.pt-pill-opt,.pt-theme-swatch,.pt-theme-card,.pt-theme-cat-toggle,.pt-emoji-opt,.pt-settings-toggle,'+
    '.pt-settings-btn,.pt-custom-swatch,.pt-filter-chip,.pt-tab,.pt-tab-btn,.pill,.q-pill,.nav-pill,.question-pill,.pt-nav-pill,.pt-question-nav,.hub-card,.test-card,.t-tab,.t a,.t,.qimg,.pt-auth-user-badge,.pt-update-card,'+
    '[data-theme],[data-emoji],[data-font-scale],[data-fx-level],[data-daily-goal],[data-ui-reset],[data-reset]');
  if(hit)return hit;
  /* Text entry fields still deserve a touch tick on Android. Password fields
     and the auth gate are deliberately excluded, and iOS already gives its
     own keyboard feedback. */
  var textField=el.closest('input,textarea');
  if(textField){
    try{
      if(textField.closest('#pt-auth-gate,#pt-auth-modal,#pt-admin-modal,#pt-user-modal,.pt-auth-gate,.pt-auth-card'))return null;
      if(textField.matches('input[type="password"],input[type="checkbox"],input[type="radio"],input[type="range"],input[type="file"],input[type="color"],input[type="button"],input[type="submit"],input[type="reset"]'))return null;
      if(!textField.matches('input[type="text"],input[type="search"],input[type="email"],input[type="number"],input[type="tel"],input[type="url"],input:not([type]),textarea'))return null;
      if(textField.disabled||textField.readOnly)return null;
      return textField;
    }catch(e){return null}
  }
  /* Any other element the page itself marks/behaves as clickable (span badges,
     delegated handlers, cursor:pointer widgets) gets the same fallback tick. */
  var node=el;
  for(var i=0;i<6&&node&&node!==document.body;i++){
    if(node.matches&&node.matches('input,select,textarea,label'))return null;
    if(node.onclick)return node;
    try{if(window.getComputedStyle&&getComputedStyle(node).cursor==='pointer')return node}catch(e){}
    node=node.parentElement;
  }
  return null;
}
/* Passive, synchronous tap haptics: no forwarding layer, no preventDefault,
   and nothing ever painted above the control the finger actually touches.
   The tick fires on click (same event turn as the control's own handler) so a
   control that also plays a sound cue can replace it with the cue rhythm
   instead of buzzing twice. iOS wrapped-label taps return null below and keep
   the native Taptic pulse from the trusted label activation. */
function ptPassiveHaptic(e){
  var now=performance.now();
  ptLastGesture=now;
  if(!hapticsEnabled())return;
  /* touchstart only records the gesture; the click carries the tick. */
  if(e&&e.type==='touchstart')return;
  var t=e&&e.target?ptHapticInteractive(e.target):null;
  if(!t)return;
  if(t===ptLastHapticTarget&&now-ptLastHaptic<60)return;
  ptLastHaptic=now;ptLastHapticTarget=t;
  /* Text fields get the same tick as everything else. tapticBurst remembers
     the focused field and gives focus straight back, so the keyboard/caret
     never jump to the hidden switch. Defer one task so a cue fired by the
     control's own click handler can claim this tap first: otherwise Chrome
     would vibrate the generic tick and then immediately vibrate the cue's
     first beat on top of it (a double pulse the sound never had). */
  var stamp=now,seq=ptHapticTrainSeq;
  var fire=function(){
    try{
      if(!hapticsEnabled())return;
      if(ptHapticTrainSeq!==seq||ptLastCueHapticAt>stamp)return;
      try{tapticBurst(1)}catch(err){}
      try{if(navigator&&typeof navigator.vibrate==='function')navigator.vibrate?.([8])}catch(err){}
    }catch(err){}
  };
  try{setTimeout(fire,0)}catch(err){fire()}
}
if(document.addEventListener){
  document.addEventListener('pointerdown',function(){ptLastGesture=performance.now()},true);
  document.addEventListener('touchstart',function(){ptLastGesture=performance.now()},{capture:true,passive:true});
  document.addEventListener('keydown',function(){ptLastGesture=performance.now()},true);
  document.addEventListener('click',function(){ptLastGesture=performance.now()},{capture:true,passive:true});
}
var PTHaptics={
  correct:function(){return cuePattern('correct',2)},
  streak:function(){return cuePattern('streak',3)},
  confetti:function(){return cuePattern('streak',3)},
  wrong:function(){return cuePattern('wrong',1)},
  tap:spotHaptic,
  pop:spotHaptic,
  pulse:spotHaptic,
  flag:function(){return cuePattern('flag',1)},
  introCharge:function(){return cuePattern('introCharge',2)},
  introImpact:function(){return cuePattern('introImpact',3)},
  introReveal:function(){return cuePattern('introReveal',2)},
  enabled:hapticsEnabled,
  /* Which physical channel this device will actually use:
     'ios'     -> WebKit <input switch> Taptic Engine label taps
     'vibrate' -> Android/Chromium Vibration API (Chrome, Samsung Internet,
                  Edge, Opera, Brave, Firefox Android, OEM Chromium forks)
     'none'    -> desktop or a browser that exposes neither API            */
  engine:function(){
    try{
      if(ptIsIOS())return 'ios';
      if(navigator&&typeof navigator.vibrate==='function')return 'vibrate';
      return 'none';
    }catch(e){return 'none'}
  },
  supported:function(){return PTHaptics.engine()!=='none'},
  isIOS:function(){return ptIsIOS()},
  setEnabled:function(on){setHaptics(!!on)},
  toggle:function(){setHaptics(!hapticsEnabled());return hapticsEnabled()},
  tapticReady:function(){return !!ptTaptic}
};
window.PTHaptics=PTHaptics;
window.__ptHapticPatterns=(function(){
  var out={},k;
  for(k in PT_CUES){if(PT_CUES.hasOwnProperty(k))out[k]=PT_CUES[k].at.slice()}
  out.confetti=PT_CUES.streak.at.slice();
  out.tap=PT_CUES.pop.at.slice();
  out.pulse=PT_CUES.pop.at.slice();
  out.introImpact=out.introImpact.map(function(v){return v+580});
  out.introReveal=out.introReveal.map(function(v){return v+1160});
  return out;
})();
/* Vibration-API envelopes for diagnostics/tests (Android, Samsung Internet,
   Firefox Android, OEM Chromium forks). */
window.__ptHapticVibrate=(function(){
  var out={},k;
  for(k in PT_CUES){if(PT_CUES.hasOwnProperty(k))out[k]=(PT_CUES[k].pattern||[8]).slice()}
  out.tap=out.pop.slice();
  out.pulse=out.pop.slice();
  out.confetti=out.streak.slice();
  return out;
})();
if(document.addEventListener){
  document.addEventListener('touchstart',ptPassiveHaptic,{capture:true,passive:true});
  document.addEventListener('click',ptPassiveHaptic,{capture:true,passive:true});
  /* Checkbox / radio / select / colour / file controls get the same crisp
     tactile tick even though they are excluded from child wrapping (they own
     native controls). The volume slider is left out because its own change
     handler already fires a preview cue with haptics. */
  document.addEventListener('change',function(e){
    var t=e&&e.target;
    if(!t||!t.matches||!t.matches('input[type="checkbox"],input[type="radio"],input[type="color"],input[type="file"],select'))return;
    if(t.id==='pt-haptic-switch'||t.id==='pt-haptic-label')return;
    if(t.closest&&t.closest('#pt-auth-gate,#pt-auth-modal,#pt-admin-modal,#pt-user-modal'))return;
    PTHaptics.tap();
  },true);
  /* Tapping the zoom viewer's empty surface dismisses it. It is a scroll
     container, so it cannot carry a label without breaking panning; give the
     dismiss gesture its own tick instead (Android; iOS has no vibration API
     for non-label surfaces). */
  document.addEventListener('click',function(e){
    var t=e&&e.target;
    if(!t)return;
    if(t.id==='zo'||(t.classList&&t.classList.contains('zw')))PTHaptics.tap();
  },false);
}

/* ---------- inline native switch labels (zero overlay, zero forwarding) -----
   iOS WebKit only fires the Taptic Engine for a trusted physical tap that
   lands on <label for=pt-haptic-switch>. Wrapping a control's own children in
   such a label (display:contents) means the same finger tap also bubbles into
   the real button/.opt handler. Nothing is painted above the control and no
   click is synthesized or redirected. */
function ptWrapNativeChildren(el){
  if(!el||el.nodeType!==1)return false;
  if(el.id==='pt-haptic-switch'||el.id==='pt-haptic-label')return false;
  if(el.classList&&el.classList.contains('pt-native-haptic-lbl'))return false;
  if(!el.matches||el.matches('input,select,textarea,option,optgroup'))return false;
  /* Never nest a label inside another label: it would swallow its own tap. */
  try{if(el.closest&&el.closest('label'))return false}catch(e){}
  /* Do not wrap controls that contain form controls or labels; that creates
     nested/competing activation targets and can double-fire taps on WebKit. */
  try{if(el.querySelector&&el.querySelector('input,select,textarea,label'))return false}catch(e){}
  /* Skip elements that are already native-label wrappers or have no children. */
  try{if(el.querySelector&&el.querySelector('.pt-native-haptic-lbl'))return false}catch(e){}
  /* A contents label only hit-tests the control's text, so the padding rim
     would give no Taptic pulse. Add thin labels over the padding edges only:
     they fill the gap without covering any content, so the control's text,
     icons and inner hit targets keep working normally. */
  var canCover=false;
  try{
    if(!el.querySelector('a,button,input,select,textarea,label,[role="button"],[role="tab"],[role="link"],[role="option"],[role="menuitem"],[onclick],[tabindex]')){
      var cs0=window.getComputedStyle?getComputedStyle(el):null;
      var r0=el.getBoundingClientRect?el.getBoundingClientRect():null;
      if(r0&&r0.width>=8&&r0.height>=8&&!(cs0&&(cs0.display==='none'||cs0.visibility==='hidden'||cs0.opacity==='0')))canCover=true;
    }
  }catch(e){}
  /* Wrap childNodes (not just element children) so text-only controls such as
     <button>A) ...</button> and #pt-intro-bestow put their plain text inside
     the native label too. A real finger tap then lands on that label. */
  var kids=el.childNodes?Array.prototype.slice.call(el.childNodes):[];
  if(!kids.length){
    /* Icon and colour swatch buttons are painted entirely by CSS, so there is
       no content to move into a label. Add a transparent in-bounds label as
       the control's own child: it is not an overlay floating above the page,
       it is the button's own surface, so the same finger tap still reaches
       the button handler while WebKit sees a real <label for> and fires the
       Taptic Engine. */
    try{
      var tag=(el.tagName||'').toUpperCase();
      var role=(el.getAttribute&&el.getAttribute('role')||'').toLowerCase();
      if(tag!=='BUTTON'&&role!=='button')return false;
      var cs=window.getComputedStyle?getComputedStyle(el):null;
      if(cs&&(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'))return false;
      var rect=el.getBoundingClientRect?el.getBoundingClientRect():null;
      if(!rect||rect.width<8||rect.height<8)return false;
      if(cs&&cs.position==='static')el.style.position='relative';
      var fill=document.createElement('label');
      fill.className='pt-native-haptic-lbl pt-native-haptic-fill';
      fill.setAttribute('aria-hidden','true');
      fill.tabIndex=-1;
      fill.style.cssText='display:block;position:absolute;inset:0;margin:0;padding:0;border:0;background:transparent;cursor:inherit;font-size:0;line-height:0';
      if(hapticsEnabled())fill.setAttribute('for','pt-haptic-switch');
      el.appendChild(fill);
      window.__ptNativeHapticWrapped=(window.__ptNativeHapticWrapped||0)+1;
      return true;
    }catch(e){return false}
  }
  var label=document.createElement('label');
  label.className='pt-native-haptic-lbl';
  label.style.cssText='display:contents;cursor:inherit';
  if(hapticsEnabled())label.setAttribute('for','pt-haptic-switch');
  /* A native label wrapping anchor content can swallow navigation on some
     mobile/WebKit tap paths because the label activates the switch control.
     Keep the required wrapper, but provide a non-preventDefault navigation
     fallback for real anchor taps. */
  try{
    if(el.tagName==='A'&&el.getAttribute('href')){
      label.addEventListener('click',function(e){
        try{
          if(e&&e.defaultPrevented)return;
          if(e&&e.button)return;
          if(e&&((e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)))return;
          var a=el;
          var href=a.getAttribute('href');
          if(!href||href.charAt(0)==='#')return;
          if(a.target&&a.target!=='_self')return;
          if(a.hasAttribute('download'))return;
          var before=location.href;
          setTimeout(function(){
            try{
              if(location.href!==before)return;
              if(e&&e.defaultPrevented)return;
              location.href=a.href;
            }catch(err){}
          },0);
        }catch(err){}
      },false);
    }
  }catch(e){}
  for(var i=0;i<kids.length;i++){
    if(kids[i]&&kids[i].parentNode===el)label.appendChild(kids[i]);
  }
  el.appendChild(label);
  if(canCover){
    try{
      var es=window.getComputedStyle?getComputedStyle(el):null;
      if(es&&es.position==='static')el.style.position='relative';
      var padT=parseFloat(es?es.paddingTop:0)||0,padB=parseFloat(es?es.paddingBottom:0)||0;
      var padL=parseFloat(es?es.paddingLeft:0)||0,padR=parseFloat(es?es.paddingRight:0)||0;
      var edges=[];
      if(padT>=1)edges.push('top:0;left:0;right:0;height:'+padT+'px');
      if(padB>=1)edges.push('bottom:0;left:0;right:0;height:'+padB+'px');
      if(padL>=1)edges.push('left:0;top:'+padT+'px;bottom:'+padB+'px;width:'+padL+'px');
      if(padR>=1)edges.push('right:0;top:'+padT+'px;bottom:'+padB+'px;width:'+padR+'px');
      for(var ei=0;ei<edges.length;ei++){
        var edge=document.createElement('label');
        edge.className='pt-native-haptic-lbl pt-native-haptic-edge';
        edge.setAttribute('aria-hidden','true');
        edge.tabIndex=-1;
        edge.style.cssText='display:block;position:absolute;'+edges[ei]+';margin:0;padding:0;border:0;background:transparent;cursor:inherit;font-size:0;line-height:0;z-index:2';
        if(hapticsEnabled())edge.setAttribute('for','pt-haptic-switch');
        el.appendChild(edge);
      }
      window.__ptNativeHapticEdges=(window.__ptNativeHapticEdges||0)+edges.length;
    }catch(e2){}
  }
  window.__ptNativeHapticWrapped=(window.__ptNativeHapticWrapped||0)+1;
  return true;
}
/* Every clickable control on the site — top bar, cards, MCQs, tabs, chips,
   accordions, swatches, emoji pills, modal keys and Tools panels. Question
   choices are listed explicitly because test pages render them after boot. */
var PT_HAPTIC_CONTROL_SELECTOR='button,a,.choices button,.choices > *,.opt,.choice,.option,'+
  '#pt-intro-bestow,#pt-intro-skip,#pt-intro-gate-skip,#pt-auth-user-badge,.pt-auth-user-badge,summary,[role="button"],[role="tab"],[role="option"],[role="link"],[role="menuitem"],[role="switch"],[onclick],[tabindex="0"],'+
  '.pt-pill-opt,.pt-theme-swatch,.pt-theme-card,.pt-theme-cat-toggle,.pt-emoji-opt,.pt-settings-toggle,'+
  '.pt-settings-btn,.pt-custom-swatch,.pt-filter-chip,.pt-tab,.pt-tab-btn,.pill,.q-pill,.nav-pill,.question-pill,.pt-nav-pill,.pt-question-nav,.hub-card,.test-card,.t-tab,.t a,.qimg';
function ptIsHapticControl(el){
  if(!el||el.nodeType!==1||!el.matches)return false;
  if(el.id==='pt-haptic-switch'||el.id==='pt-haptic-label')return false;
  if(el.classList&&el.classList.contains('pt-native-haptic-lbl'))return false;
  try{return el.matches(PT_HAPTIC_CONTROL_SELECTOR)}catch(e){return false}
}
/* Selector matching catches declared controls. Some widgets (profile badge,
   delegated spans, third-party tool buttons) only advertise themselves with
   cursor:pointer or a tabindex/role. Scan those too so "every clickable thing"
   really means every clickable thing, including elements added later. */
function ptCollectPointerControls(root){
  var out=[];
  if(!root||root.nodeType!==1||!root.querySelectorAll)return out;
  var all;
  try{all=root.querySelectorAll('*')}catch(e){return out}
  var cap=Math.min(all.length,4000);
  for(var i=0;i<cap;i++){
    var el=all[i];
    if(!el||el.nodeType!==1)continue;
    if(el.id==='pt-haptic-switch'||el.id==='pt-haptic-label')continue;
    if(el.classList&&el.classList.contains('pt-native-haptic-lbl'))continue;
    if(!el.matches||el.matches('input,select,textarea,option,optgroup,area'))continue;
    try{if(el.closest('label'))continue}catch(e){}
    try{if(el.querySelector(':scope > label.pt-native-haptic-lbl'))continue}catch(e){}
    var clickable=false;
    try{
      if(el.onclick)clickable=true;
      else if(el.tabIndex>=0)clickable=true;
      else if(el.tagName==='BUTTON'||el.tagName==='A'||el.tagName==='SUMMARY')clickable=true;
      else{
        var role=(el.getAttribute&&el.getAttribute('role')||'').toLowerCase();
        if(role==='button'||role==='tab'||role==='option'||role==='link'||role==='menuitem'||role==='switch')clickable=true;
        else{
          var cs=window.getComputedStyle?getComputedStyle(el):null;
          if(cs&&cs.cursor==='pointer'&&cs.visibility!=='hidden'&&cs.display!=='none')clickable=true;
        }
      }
    }catch(e){}
    if(clickable)out.push(el);
  }
  return out;
}
function bindNativeSwitchLabels(root){
  if(!root)return 0;
  /* The real switch must exist before any label links to it, on every page. */
  ensureTapticSwitch();
  var list=[];
  try{
    if(root.nodeType===1&&ptIsHapticControl(root))list.push(root);
    if(root.querySelectorAll){
      list=list.concat(Array.prototype.slice.call(root.querySelectorAll(PT_HAPTIC_CONTROL_SELECTOR)));
      list=list.concat(ptCollectPointerControls(root));
    }
  }catch(e){}
  var n=0;
  for(var i=0;i<list.length;i++)if(ptWrapNativeChildren(list[i]))n++;
  if(n)ptSyncNativeHapticLabels();
  return n;
}
function ptSyncNativeHapticLabels(){
  var on=hapticsEnabled(),n=0;
  if(on)ensureTapticSwitch();
  var labels=document.querySelectorAll?document.querySelectorAll('label.pt-native-haptic-lbl'):[];
  for(var i=0;i<labels.length;i++){
    try{
      if(on)labels[i].setAttribute('for','pt-haptic-switch');
      else labels[i].removeAttribute('for');
      n++;
    }catch(e){}
  }
  window.__ptNativeHapticLabels=n;
  return n;
}
function ptNativeHapticObserver(){
  if(window.__ptNativeHapticObserver||!window.MutationObserver||!document.body)return;
  var mo=new MutationObserver(function(records){
    var added=0;
    for(var i=0;i<records.length;i++){
      var nodes=records[i].addedNodes;
      for(var j=0;j<nodes.length;j++){
        var node=nodes[j];
        if(!node||node.nodeType!==1)continue;
        if(node.classList&&node.classList.contains('pt-native-haptic-lbl'))continue;
        if(node.id==='pt-haptic-switch'||node.id==='pt-haptic-label')continue;
        added+=bindNativeSwitchLabels(node);
      }
      /* Async textContent updates (hub chips) replace children after mount;
         re-wrap those controls too so their next tap stays native. */
      var target=records[i].target;
      if(target&&target.nodeType===1&&ptIsHapticControl(target)){
        var hasLabel=false,kids=target.children;
        for(var k=0;k<kids.length;k++){
          if(kids[k].classList&&kids[k].classList.contains('pt-native-haptic-lbl')){hasLabel=true;break}
        }
        if(!hasLabel)added+=ptWrapNativeChildren(target);
      }
    }
    if(added)ptSyncNativeHapticLabels();
  });
  mo.observe(document.body,{childList:true,subtree:true});
  window.__ptNativeHapticObserver=mo;
}

/* The hidden switch/label pair above is the only haptic plumbing. Every tap is
   handled passively by ptPassiveHaptic, so no overlay can steal the first tap. */
function ptInitHaptics(){
  ptTrackRealFocus();
  ensureTapticSwitch();
  bindNativeSwitchLabels(document.body);
  ptSyncNativeHapticLabels();
  ptNativeHapticObserver();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ptInitHaptics,{once:true});
else ptInitHaptics();
/* Second full pass after every asset/render settles; idempotent. */
if(window.addEventListener)window.addEventListener('load',ptInitHaptics,{once:true});
function hapticsLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-haptics');
  if(!b)return;
  var on=hapticsEnabled();
  b.innerHTML='<span class="pt-settings-fx-dot">'+(on?'📳':'📴')+'</span><span>'+(on?'Haptics On':'Haptics Off')+'</span>';
  b.setAttribute('aria-pressed',on?'true':'false');
  b.title=on?'Turn vibrations off':'Turn vibrations on';
}
function setHaptics(on){
  on=!!on;
  lsSet(HAPTICS_KEY,on?'on':'off');
  /* Inline native labels stop linking to the switch the instant Haptics is
     off, so a physical tap can no longer flip #pt-haptic-switch. */
  ptSyncNativeHapticLabels();
  hapticsLabel();
  if(on)PTHaptics.pulse();
}

/* ---------- Smash-style Thunderbolt intro (home page only) ----------
   The overlay is built lazily so test pages never pay for it. Every frame is
   derived from one timeline value, which also gates the haptic/audio cues. */
/* Exact full-color Pikachu (#25) vector from jnovack/pokemon-svg, svg/25.svg.
   Source artwork (c) Nintendo/Creatures Inc./GAME FREAK Inc./The Pokemon Company.
   Path geometry is copied verbatim; only wrapper attributes are added below. */
var PIKACHU_SVG=`<svg id="pt-intro-pika-source" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" version="1.1" width="135px" height="169px" viewBox="-0.75 -0.25 134.7 169.1" preserveAspectRatio="xMidYMid meet"><g><path fill="#763a00" d="M78.85 140.5 Q70.75 145.75 67.05 147.65 64.2 149.15 62.3 146.65 60.45 144.15 62.05 143.2 66.0 140.8 71.75 136.25 77.35 131.8 79.45 129.55 75.8 125.1 74.0 123.6 L78.0 120.6 83.75 118.95 82.65 122.4 Q83.35 122.0 87.15 120.65 L86.7 125.15 85.8 126.05 90.15 132.35 Q87.65 134.75 78.85 140.5"/><path fill="#ffe100" d="M132.75 45.0 Q132.65 60.0 133.0 67.05 124.4 68.95 112.1 73.0 97.45 77.85 89.65 82.15 L94.3 88.9 100.35 97.0 Q91.7 102.75 87.8 106.05 L97.0 116.35 86.7 125.15 87.15 120.65 Q83.35 122.0 82.65 122.4 L83.75 118.95 78.0 120.6 82.95 116.4 Q78.25 113.5 71.35 108.2 L82.05 96.0 69.5 81.4 53.75 63.75 Q100.65 33.5 133.0 24.85 132.8 33.4 132.75 45.0"/><path fill="#763a00" d="M78.0 120.45 L83.65 118.25 84.25 118.3 84.35 118.75 83.3 121.55 86.85 119.95 Q87.7 119.65 87.7 120.4 87.65 122.4 87.0 125.15 L86.0 125.9 86.5 121.45 Q85.25 121.75 82.8 122.8 81.85 123.15 82.1 122.25 L82.95 119.7 Q78.9 120.95 76.8 121.7 L78.0 120.45"/><path fill="#542400" d="M79.2 140.3 L66.95 147.25 Q70.95 144.7 78.25 138.8 L88.5 130.0 90.25 132.35 Q86.5 135.8 79.2 140.3"/><path fill="#f9be00" d="M111.7 73.2 Q99.4 77.35 88.85 81.7 94.8 77.65 109.05 71.0 124.7 63.7 132.7 61.9 L132.9 67.05 Q124.95 68.75 111.7 73.2"/><path fill="#f9be00" d="M97.6 93.55 L100.45 97.05 86.9 105.8 Q94.8 96.05 97.6 93.55"/><path fill="#f9be00" d="M96.8 116.45 L92.5 119.9 87.2 124.25 87.5 122.25 Q92.15 115.25 94.1 113.25 L96.8 116.45"/><path fill="#542400" d="M87.2 124.25 L85.2 125.75 87.5 122.25 87.2 124.25"/><path fill="#0d131a" d="M133.85 24.35 Q133.5 29.15 133.6 45.4 L133.8 67.55 133.45 68.0 Q122.7 70.3 110.2 74.55 98.45 78.6 90.8 82.45 94.0 87.3 101.3 96.95 101.6 97.3 101.2 97.55 93.3 102.75 88.95 106.15 L97.85 116.3 Q98.15 116.6 97.8 116.9 L91.2 122.35 Q87.75 125.2 86.8 126.2 L90.95 132.35 90.9 132.9 Q88.95 134.85 82.2 139.2 75.05 143.75 67.5 147.75 L66.6 147.85 Q66.45 147.55 67.15 147.15 85.2 135.95 89.15 132.3 L85.1 126.35 Q84.9 126.05 85.15 125.8 L89.35 121.75 95.6 116.35 Q90.0 109.6 86.8 106.4 86.45 106.05 86.85 105.8 92.9 100.95 99.05 96.9 92.7 88.4 88.65 82.3 88.35 81.9 88.8 81.7 96.7 77.7 108.4 73.5 121.35 68.8 132.0 66.5 131.55 59.7 131.6 45.65 131.65 31.9 132.05 26.1 115.6 30.6 92.15 42.45 70.25 53.5 55.45 64.15 62.25 71.45 83.0 95.85 83.25 96.15 83.0 96.4 L77.55 102.45 72.55 108.15 Q81.45 114.85 83.6 116.2 84.05 116.5 83.65 116.9 L75.45 123.7 Q77.8 126.05 80.35 129.5 80.6 129.8 80.35 130.05 78.55 132.2 72.65 136.6 66.85 140.9 62.5 143.35 L61.7 143.45 Q61.5 143.2 62.05 142.8 L71.35 135.85 Q76.75 131.6 78.45 129.65 75.6 125.95 73.35 124.0 73.0 123.65 73.4 123.35 L81.65 116.6 Q76.8 113.4 70.45 108.7 70.1 108.4 70.4 108.1 L80.9 96.05 66.75 79.6 52.95 64.2 Q52.65 63.85 53.0 63.55 68.0 52.45 91.85 40.6 116.35 28.4 133.35 23.9 133.95 23.75 133.85 24.35"/><path fill="#0d131a" d="M12.5 12.55 Q9.45 14.25 7.15 20.4 5.2 25.6 4.9 30.5 2.6 23.6 1.35 12.55 0.05 1.25 1.7 0.8 3.3 0.35 6.6 4.2 9.25 7.3 12.5 12.55"/><path fill="#ffe100" d="M91.25 7.85 Q92.9 10.5 92.6 17.65 92.3 23.95 90.9 28.6 87.2 32.55 82.1 36.4 76.35 40.8 72.3 42.25 76.95 46.0 79.75 50.9 81.6 54.1 83.0 58.75 85.4 66.3 83.3 74.85 81.45 82.35 77.45 86.4 68.25 95.0 53.65 96.95 41.15 98.65 29.6 95.2 24.65 93.55 20.5 89.25 15.85 84.5 14.0 78.15 12.2 72.05 13.25 65.6 14.05 60.5 16.5 55.85 13.4 52.35 9.55 43.7 6.35 36.35 5.0 31.3 5.25 23.95 7.9 18.5 9.9 14.4 12.3 12.7 16.25 18.35 20.15 28.35 24.25 38.8 24.8 45.35 31.95 38.8 42.85 36.45 52.8 34.3 60.3 36.55 65.4 28.45 75.95 19.0 85.5 10.5 91.25 7.85"/><path fill="#ffe100" d="M33.95 92.7 Q43.6 88.05 51.05 86.4 57.05 85.1 67.0 85.15 76.8 85.15 77.45 86.4 80.25 91.75 83.05 101.5 86.05 112.1 87.45 122.45 91.0 149.25 81.65 156.25 74.8 161.45 57.7 155.1 50.2 152.4 46.65 151.55 42.1 150.5 37.3 150.7 32.45 150.9 28.7 149.6 25.3 148.45 23.8 146.55 20.4 142.15 21.25 131.7 21.9 123.85 24.45 115.75 L27.3 107.65 30.1 100.1 Q30.65 98.75 32.35 95.6 L33.95 92.7"/><path fill="#ffe100" d="M33.95 92.7 Q35.55 92.15 36.45 95.7 37.4 99.45 36.1 103.5 34.7 107.8 30.75 111.9 26.85 116.0 24.45 115.75 21.8 115.8 19.25 114.95 17.0 114.15 16.9 113.45 16.9 112.4 18.0 111.6 L16.2 108.3 Q15.3 106.5 15.4 106.2 15.65 105.8 17.35 105.95 17.3 103.0 19.55 104.2 19.65 101.85 21.5 103.55 23.0 101.15 25.5 98.7 27.65 96.55 29.6 95.2 31.2 93.65 33.95 92.7"/><path fill="#0d131a" d="M91.25 7.85 Q96.45 5.15 101.9 3.4 108.65 1.25 109.75 2.9 111.15 5.0 103.45 15.0 96.35 24.15 90.55 29.1 92.35 23.55 92.6 17.9 92.85 11.95 91.25 7.85"/><path fill="#ffe100" d="M15.95 146.25 Q18.6 144.05 21.65 143.1 24.45 149.75 33.7 150.65 29.3 152.85 23.25 153.8 17.15 154.7 16.1 153.3 14.05 153.8 13.7 152.75 13.4 151.9 14.1 150.85 12.65 148.95 15.95 146.25"/><path fill="#ffe100" d="M72.8 158.55 Q76.85 158.7 80.2 157.15 83.35 155.7 84.65 153.4 87.25 157.7 87.85 161.55 88.45 165.5 86.65 166.55 86.6 168.0 85.3 168.0 84.15 167.95 83.4 167.05 82.8 168.7 78.6 165.6 74.3 162.4 72.8 158.55"/><path fill="#b50005" d="M40.95 77.95 L44.35 75.75 Q45.35 75.0 47.35 74.4 L50.15 73.9 54.4 73.45 Q54.25 74.9 53.3 76.35 L47.8 76.65 Q44.95 77.7 44.25 79.8 L40.95 77.95"/><path fill="#e50012" d="M44.2 79.75 Q45.2 77.8 47.85 76.7 50.75 75.5 53.4 76.4 49.3 81.8 44.2 79.75"/><path fill="#f9be00" d="M17.0 112.75 Q17.8 113.35 20.6 113.4 L25.2 112.9 24.5 115.65 Q21.75 115.75 19.05 114.8 16.2 113.8 17.0 112.75"/><path fill="#f9be00" d="M47.25 98.05 Q47.2 97.35 50.7 96.8 L54.3 97.0 Q54.35 97.6 52.95 98.25 L50.75 98.9 48.6 98.8 Q47.25 98.55 47.25 98.05"/><path fill="#f9be00" d="M21.25 134.6 Q23.05 147.95 35.95 146.9 42.45 146.35 48.5 147.8 53.7 149.05 61.05 152.45 69.35 156.35 77.45 153.35 87.8 149.55 88.75 135.05 88.65 146.4 85.75 151.7 81.1 160.35 68.5 158.05 64.3 157.3 52.7 153.45 43.2 150.3 40.25 150.65 30.95 151.75 25.85 148.0 20.2 143.85 21.25 134.6"/><path fill="#f9be00" d="M17.65 145.2 Q17.9 144.85 19.75 144.15 L22.0 143.35 Q23.0 146.25 26.95 148.5 30.55 150.55 33.65 150.55 30.5 152.25 26.6 153.1 21.95 146.15 17.65 145.2"/><path fill="#f9be00" d="M76.6 163.9 L74.55 161.4 Q73.55 159.9 73.15 158.55 80.45 159.3 84.55 153.45 86.2 156.0 86.55 157.15 83.2 157.35 80.4 159.2 77.55 161.05 76.6 163.9"/><path fill="#0d131a" d="M25.15 62.8 Q27.5 62.15 29.65 63.6 31.75 65.05 32.5 67.8 33.3 70.45 32.05 72.6 30.9 74.6 28.5 75.35 26.1 76.05 23.75 74.85 21.45 73.65 20.8 71.3 20.0 68.55 21.2 66.1 22.4 63.55 25.15 62.8"/><path fill="#ffffff" d="M24.85 63.5 L27.1 63.6 Q28.15 64.1 28.55 65.15 28.95 66.3 28.55 67.35 28.1 68.45 26.9 68.9 L24.65 68.8 Q23.6 68.3 23.25 67.15 22.9 65.95 23.4 64.9 23.85 63.85 24.85 63.5"/><path fill="#0d131a" d="M60.95 51.5 Q63.75 50.6 66.4 52.1 69.15 53.6 69.75 56.65 70.3 59.2 69.0 61.55 67.75 63.9 65.4 64.7 62.65 65.65 60.15 64.35 57.75 63.1 56.9 60.6 55.9 57.5 57.2 54.85 58.4 52.3 60.95 51.5"/><path fill="#ffffff" d="M60.6 52.25 Q61.7 51.75 62.85 52.25 64.0 52.7 64.45 53.85 64.85 54.9 64.45 56.05 64.05 57.3 62.9 57.7 61.7 58.15 60.65 57.7 59.55 57.25 59.1 56.15 58.65 55.05 59.05 53.9 59.45 52.75 60.6 52.25"/><path fill="#0d131a" d="M43.9 70.65 Q43.85 70.45 44.95 70.15 L46.05 69.95 45.75 70.6 45.1 71.05 44.4 71.0 43.9 70.65"/><path fill="#e50012" d="M78.1 63.9 Q80.0 64.65 80.6 67.85 81.25 71.05 80.1 74.1 78.85 77.55 76.2 79.25 73.55 80.95 71.3 79.85 69.05 78.8 68.35 75.8 67.6 72.65 69.1 69.4 70.7 65.95 73.35 64.4 75.85 63.0 78.1 63.9"/><path fill="#e50012" d="M25.1 82.9 Q27.3 85.7 28.05 88.45 28.8 91.35 27.4 92.35 26.05 93.3 23.55 91.8 21.4 90.55 18.95 87.85 16.8 85.4 15.95 82.8 15.1 80.15 16.2 79.05 17.55 77.8 20.3 79.0 22.95 80.15 25.1 82.9"/><path fill="#0d131a" d="M5.15 1.95 Q11.15 7.65 16.8 18.7 23.5 31.85 25.3 44.95 L24.3 45.85 Q22.25 32.7 15.2 19.1 9.85 8.7 4.45 2.75 2.9 1.15 2.2 1.2 1.3 1.3 1.25 3.85 1.0 12.55 4.8 27.25 9.4 45.05 16.7 55.3 L16.2 56.55 Q8.25 46.3 3.45 28.6 -0.75 13.05 0.1 3.7 0.35 0.4 1.65 0.05 2.85 -0.25 5.15 1.95"/><path fill="#0d131a" d="M5.6 32.25 L4.55 29.7 Q5.0 23.65 6.95 19.05 8.85 14.5 11.95 12.1 L12.7 13.15 Q9.45 15.7 7.6 20.9 5.8 25.9 5.6 32.25"/><path fill="#0d131a" d="M93.55 25.2 Q103.85 14.45 108.4 6.5 109.85 4.0 109.3 3.25 L105.55 3.15 Q96.8 4.85 85.9 12.05 71.4 21.6 60.85 36.7 L59.7 36.35 Q70.8 20.0 85.05 10.65 95.7 3.65 105.25 2.05 109.55 1.3 110.4 2.6 111.15 3.8 109.45 7.05 104.7 15.95 94.25 26.65 82.45 38.7 72.85 42.7 L71.8 41.95 Q81.25 37.95 93.55 25.2"/><path fill="#0d131a" d="M91.6 28.0 L89.75 29.55 Q92.0 22.5 92.05 15.95 92.05 10.5 90.85 8.45 L91.85 7.75 Q93.15 10.0 93.35 15.0 93.55 21.2 91.6 28.0"/><path fill="#0d131a" d="M79.55 92.4 Q79.2 91.25 79.55 91.1 79.95 90.95 80.35 92.1 89.1 116.35 89.0 135.5 88.85 154.85 79.6 158.45 74.55 160.4 65.15 158.3 59.45 157.05 50.2 153.65 46.35 152.25 44.3 151.8 L38.1 151.35 30.25 150.85 Q25.75 149.85 22.85 146.6 19.15 142.55 21.0 129.15 22.85 115.45 29.45 100.75 29.9 99.75 30.3 99.9 30.65 100.05 30.2 101.05 24.15 115.85 22.4 128.9 20.75 141.7 24.15 145.5 26.9 148.6 30.8 149.5 L38.1 150.05 44.9 150.5 Q46.95 150.9 50.65 152.35 70.7 159.95 78.95 156.8 87.4 153.6 87.25 134.65 87.15 116.65 79.55 92.4"/><path fill="#0d131a" d="M28.8 94.95 L30.25 95.4 Q25.05 99.0 21.1 104.8 20.55 105.65 20.25 105.5 19.95 105.3 20.5 104.45 24.1 98.3 28.8 94.95"/><path fill="#0d131a" d="M37.0 78.5 Q36.55 78.2 36.75 77.95 L37.45 77.9 Q39.3 78.6 43.0 75.95 45.15 74.4 46.75 73.9 48.35 73.35 51.3 73.25 L54.65 72.75 Q56.0 72.25 56.35 71.05 56.6 70.45 56.9 70.55 57.2 70.6 57.1 71.25 56.5 74.3 51.3 74.5 L47.1 75.1 Q45.6 75.6 43.65 77.0 39.35 80.1 37.0 78.5"/><path fill="#0d131a" d="M41.5 77.55 Q45.5 80.65 48.9 79.45 50.7 78.8 52.05 77.15 53.4 75.5 53.9 73.45 L55.25 73.2 Q54.9 75.55 53.15 77.55 51.5 79.45 49.25 80.3 L44.95 80.55 Q42.6 80.05 40.4 78.3 L41.5 77.55"/><path fill="#0d131a" d="M14.1 147.4 Q16.4 144.4 21.55 142.5 L22.0 143.7 Q17.6 145.45 15.45 147.65 13.6 149.6 14.35 150.55 L13.6 151.6 Q12.0 150.15 14.1 147.4"/><path fill="#0d131a" d="M18.05 147.25 Q18.75 146.9 18.9 147.25 19.1 147.55 18.4 147.95 16.7 148.95 15.45 150.35 14.1 151.8 14.4 152.55 L16.1 152.7 16.55 153.8 14.5 154.0 Q13.3 153.85 13.05 153.15 12.55 151.8 14.4 149.85 16.05 148.1 18.05 147.25"/><path fill="#0d131a" d="M32.95 150.5 L35.0 150.8 Q29.45 153.55 22.55 154.5 15.75 155.4 15.2 153.55 14.9 152.6 16.45 151.15 18.1 149.55 20.3 149.0 21.0 148.85 21.1 149.15 21.2 149.5 20.55 149.75 18.9 150.4 17.7 151.4 16.55 152.4 16.7 153.0 16.9 153.85 21.7 153.4 27.3 152.85 32.95 150.5"/><path fill="#0d131a" d="M72.1 158.5 L73.55 158.4 Q74.9 162.05 78.55 164.9 81.8 167.45 82.75 166.9 83.2 166.6 82.6 164.95 82.05 163.3 80.85 161.35 80.5 160.85 80.8 160.65 81.05 160.5 81.45 160.95 83.0 162.8 83.65 165.15 84.3 167.6 83.35 168.1 81.9 168.85 78.0 165.95 73.65 162.7 72.1 158.5"/><path fill="#0d131a" d="M84.55 160.3 Q84.25 159.6 84.6 159.45 84.9 159.3 85.25 159.95 87.0 163.25 87.1 165.8 87.15 168.0 86.05 168.45 L84.7 168.5 Q83.8 168.3 83.1 167.55 L83.6 166.45 Q84.85 167.7 85.6 167.35 86.2 167.05 86.0 165.25 85.75 163.25 84.55 160.3"/><path fill="#0d131a" d="M84.15 153.9 L85.05 152.8 Q87.8 157.35 88.4 161.7 89.0 166.45 86.45 167.55 L86.6 166.15 Q87.85 164.95 87.1 161.25 86.35 157.65 84.15 153.9"/><path fill="#0d131a" d="M53.5 75.85 L53.05 76.75 Q50.85 76.05 48.2 77.05 45.55 78.05 44.7 79.9 L43.7 79.6 Q44.75 77.35 47.65 76.2 50.55 75.05 53.5 75.85"/><path fill="#0d131a" d="M17.6 53.15 Q18.15 52.35 18.5 52.55 18.85 52.8 18.35 53.6 14.95 59.4 14.05 65.6 13.15 71.85 14.85 78.0 16.7 84.7 21.5 89.3 26.25 93.8 33.25 95.75 34.6 96.15 34.5 96.5 L33.05 96.65 Q25.85 95.25 20.4 90.3 14.95 85.35 13.05 78.45 11.3 72.15 12.5 65.45 13.7 58.7 17.6 53.15"/><path fill="#0d131a" d="M50.35 35.0 Q57.1 34.8 62.45 36.8 63.35 37.15 63.25 37.5 L62.2 37.6 Q50.6 34.4 37.6 38.9 29.35 41.7 23.7 47.0 23.0 47.65 22.75 47.4 22.45 47.1 23.1 46.4 28.4 40.4 37.1 37.4 43.75 35.15 50.35 35.0"/><path fill="#0d131a" d="M83.2 56.3 Q85.65 63.25 84.6 71.5 83.4 80.85 78.0 86.5 77.35 87.2 77.1 86.95 76.8 86.7 77.35 85.95 82.05 79.8 83.05 71.15 83.95 63.35 81.6 56.8 78.15 46.95 70.2 41.35 69.35 40.75 69.6 40.45 69.8 40.15 70.7 40.65 74.9 43.1 78.2 47.2 81.45 51.3 83.2 56.3"/><path fill="#0d131a" d="M21.65 103.1 L21.05 103.85 Q20.45 103.4 20.2 103.5 L20.0 104.1 19.7 104.75 18.95 104.55 18.2 104.4 Q17.85 104.55 17.8 105.4 L17.6 106.35 16.7 106.35 15.95 106.5 Q15.75 106.8 17.1 109.15 L18.5 111.6 17.95 112.3 Q17.35 112.9 17.4 113.3 17.5 113.9 20.25 114.55 L24.55 115.0 24.3 116.2 Q22.15 116.4 19.25 115.4 16.35 114.45 16.15 113.5 16.0 112.6 17.35 111.55 14.5 106.8 14.85 105.95 15.0 105.6 15.75 105.5 L17.0 105.6 Q16.9 104.95 17.1 104.3 17.25 103.65 17.6 103.45 L18.35 103.35 Q18.85 103.45 19.2 103.7 19.3 102.55 19.9 102.4 L20.75 102.55 21.65 103.1"/><path fill="#ffe100" d="M94.05 98.6 Q88.8 105.25 81.2 107.9 75.95 109.7 69.45 103.55 62.9 97.35 66.05 92.95 69.25 88.5 74.75 84.15 81.15 79.05 86.8 77.5 88.85 74.25 89.45 74.1 L90.9 74.4 Q91.95 74.9 92.75 76.15 95.4 76.5 97.2 78.6 99.1 80.75 99.25 83.9 99.55 91.6 94.05 98.6"/><path fill="#f9be00" d="M98.7 81.3 Q101.5 88.85 94.8 97.85 88.5 106.4 81.15 107.4 87.95 104.25 93.55 95.85 99.1 87.5 98.7 81.3"/><path fill="#0d131a" d="M91.25 74.1 Q92.35 74.6 93.1 75.8 99.4 76.55 100.0 84.55 100.5 91.25 95.55 98.1 90.15 105.45 81.6 108.15 L80.55 108.05 Q80.4 107.65 81.3 107.3 89.05 104.35 94.15 97.5 99.1 90.85 98.7 84.7 98.2 78.0 93.1 76.8 92.45 76.75 92.25 76.3 91.9 75.65 91.0 75.25 L89.45 75.0 Q89.0 75.15 88.25 76.4 87.5 77.75 87.05 77.9 81.2 80.2 76.75 83.35 71.55 87.05 66.75 92.8 66.15 93.5 65.8 93.25 65.5 93.0 66.05 92.2 71.3 85.4 77.1 81.5 81.25 78.7 86.35 77.05 L87.6 75.45 Q88.5 74.0 89.25 73.85 90.2 73.6 91.25 74.1"/><path fill="#0d131a" d="M90.1 77.05 L91.0 76.9 Q91.25 77.05 90.75 77.6 90.2 78.25 90.2 78.45 90.2 78.8 90.5 79.25 L90.8 79.85 90.4 80.4 Q90.0 80.85 90.0 81.4 90.0 82.05 90.4 82.65 L90.8 83.4 90.55 84.0 Q90.25 84.5 90.3 84.9 90.35 85.3 90.9 85.9 L91.5 86.65 91.25 87.4 Q91.05 88.0 91.15 88.5 L91.95 89.2 93.3 89.65 Q93.95 89.7 93.95 90.05 L93.4 90.45 91.55 90.15 Q90.45 89.7 90.2 88.95 90.05 88.55 90.15 87.9 90.25 87.2 90.6 86.8 L89.75 86.1 Q89.35 85.6 89.3 85.1 89.1 84.2 90.0 83.4 89.05 82.6 88.9 81.55 88.8 80.45 89.9 79.7 89.25 79.2 89.25 78.35 89.2 78.0 89.5 77.6 L90.1 77.05"/><path fill="#0d131a" d="M17.6 53.15 Q18.15 52.35 18.5 52.55 18.85 52.8 18.35 53.6 14.95 59.4 14.05 65.6 13.15 71.85 14.85 78.0 16.7 84.7 21.5 89.3 26.25 93.8 33.25 95.75 34.6 96.15 34.5 96.5 L33.05 96.65 Q25.85 95.25 20.4 90.3 14.95 85.35 13.05 78.45 11.3 72.15 12.5 65.45 13.7 58.7 17.6 53.15"/></g></svg>`;
var INTRO_KEY='pt_intro_enabled',INTRO_SOUND_KEY='pt_intro_sound',MUTE_INTRO_AUDIO_KEY='pt_mute_intro_audio',INTRO_DURATION=2.2,INTRO_FAILSAFE_MS=3500;
var introOverlay=null,introRaf=0,introActive=false,introStart=0,introFired=null,introSparks=[],introCueTimers=[],introMountPending=false,introAudioActive=false,introSkipBound=false,introFailsafeTimer=null,introGateActive=false,introGateBound=false;

function introClearCurtain(){
  var d=document.documentElement;
  if(d&&d.classList)d.classList.remove('pt-intro-pending');
  var cs=document.getElementById('pt-intro-curtain-style');
  if(cs&&cs.parentNode)cs.parentNode.removeChild(cs);
}
/* Only a return from a test .html page inside this exact site directory counts
   as an internal intro skip. Empty, GitHub, Google and shared-link referrers
   are all fresh openings and must play the intro. Mirrors index.html exactly. */
function isIntroHomePath(path){
  path=String(path||'/');
  return path==='/'||path.charAt(path.length-1)==='/'||/\/index\.html$/i.test(path);
}
function introBasePath(){
  var path=String(location.pathname||'/'),cut=path.lastIndexOf('/');
  return cut>=0?path.slice(0,cut+1):'/';
}
function isInternalTestReferrer(){
  var ref=String(document.referrer||'');
  if(!ref)return false;
  try{
    var from=new URL(ref,location.href),to=new URL(location.href,location.href);
    if(from.origin!==to.origin)return false;
    var fp=from.pathname;
    if(fp.indexOf(introBasePath())!==0)return false;
    if(!/\.html$/i.test(fp))return false;
    return !isIntroHomePath(fp);
  }catch(e){}
  return false;
}
function shouldPlayIntro(){
  /* Authenticated-only: logged-out tabs go straight to the sign-in gate. */
  if(!session&&!getSession())return false;
  if(!isIntroHomePath(location.pathname))return false;
  try{if(sessionStorage.getItem('pt_intro_played')==='1')return false}catch(e){}
  if(isInternalTestReferrer())return false;
  try{if(localStorage.getItem('pt_intro_enabled')==='off')return false}catch(e){}
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  return true;
}
function introMarkPlayed(){try{sessionStorage.setItem('pt_intro_played','1')}catch(e){}}
function introEnabled(){return lsGet(INTRO_KEY)!=='off'}
function setIntroEnabled(on){
  lsSet(INTRO_KEY,on?'on':'off');
  introLabel();
  if(on)PTHaptics.tap();
}
function introLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-intro');
  if(!b)return;
  var on=introEnabled();
  b.innerHTML='<span class="pt-settings-fx-dot">'+(on?'⚡':'🚫')+'</span><span>'+(on?'Intro On':'Intro Off')+'</span>';
  b.setAttribute('aria-pressed',on?'true':'false');
  b.title=on?'Turn the startup intro off':'Turn the startup intro on';
}
/* Mute Intro Audio is OFF by default. The legacy pt_intro_sound value is
   honoured only until the new key is set, so upgrading accounts keep their
   choice. The cloud profile stores this in the existing JSONB column. */
function introMuteFlag(v){
  if(v===true||v===1||v==='1'||v==='on'||v==='true')return true;
  if(v===false||v===0||v==='0'||v==='off'||v==='false'||v==='')return false;
  return null;
}
function introAudioMuted(){
  var v=lsGet(MUTE_INTRO_AUDIO_KEY);
  if(v!==null&&v!=='')return introMuteFlag(v)===true;
  /* Cloud settings JSON may store the newer muteIntroAudio name. An explicit
     local choice above still wins, so old devices keep their saved choice. */
  var cloud=introMuteFlag(profileValue(profileCache,'muteIntroAudio'));
  if(cloud!==null)return cloud;
  return lsGet(INTRO_SOUND_KEY)==='off';
}
function introSoundEnabled(){return !introAudioMuted()}
function setIntroAudioMuted(on){
  on=!!on;
  lsSet(MUTE_INTRO_AUDIO_KEY,on?'1':'0');
  lsSet(INTRO_SOUND_KEY,on?'off':'on');
  persistProfilePatch({intro_sound:on?'off':'on',muteIntroAudio:on});
  introSoundLabel();
}
function setIntroSoundEnabled(on){setIntroAudioMuted(!on)}
function introSoundLabel(){
  var b=settingsModal&&settingsModal.querySelector('#pt-settings-intro-sound');
  if(!b)return;
  var muted=introAudioMuted();
  b.innerHTML='<span class="pt-settings-fx-dot">'+(muted?'🔇':'🔊')+'</span><span>'+(muted?'Muted':'Not muted')+'</span>';
  b.setAttribute('aria-pressed',muted?'true':'false');
  b.title=muted?'Unmute intro audio':'Mute startup and replay intro audio';
}
function introReduced(){return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function introClamp(v,a,b){return v<a?a:(v>b?b:v)}
function introSmooth(a,b,t){var p=introClamp((t-a)/(b-a),0,1);return p*p*(3-2*p)}
function introEase(p){return 1-Math.pow(1-introClamp(p,0,1),3)}
function introPulse(t,c,w){return Math.max(0,1-Math.abs(t-c)/w)}
function introFlicker(t,s){return 0.55+0.45*Math.abs(Math.sin(t*31+s*2.7)*Math.cos(t*17+s))}

/* Startup and ⚡ Replay Intro call PTSound directly: armSound() plus charge /
   impact / reveal on the same 0 / 580 / 1160ms timeline. No wrappers, queues,
   pending gestures, state flags, <audio> elements or Web Audio overrides. */
function introCue(name,t){
  if(!introFired||introFired[name])return;
  introFired[name]=t;
  window.__ptIntroEvents=introFired;
  /* One call now starts both the synth and the matching haptic envelope at
     the exact same offsets: charge 0/120/240/360/480ms, impact 580ms,
     reveal 1160ms. Audio is skipped when Mute Intro Audio is on; haptics
     still follow the separate Haptics toggle. */
  try{
    var cueName=name==='charge'?'introCharge':(name==='impact'?'introImpact':(name==='reveal'?'introReveal':''));
    if(cueName)ptCue(cueName,{audio:introAudioActive});
  }catch(e){}
  if(name==='charge'){
    introCueTimers.push(setTimeout(function(){introCue('impact',0.58)},580),
      setTimeout(function(){introCue('reveal',1.16)},1160));
  }
}
function introStyles(){
  if(document.getElementById('pt-intro-styles'))return;
  var st=document.createElement('style');st.id='pt-intro-styles';
  st.textContent=[
    'html body #pt-intro-overlay{position:fixed;inset:0;z-index:100005;overflow:hidden;pointer-events:auto;background:var(--pt-bg);color:var(--pt-text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
    'html body #pt-intro-overlay[hidden]{display:none!important}',
    'html body #pt-intro-overlay *{box-sizing:border-box}',
    'html body #pt-intro-overlay .pt-intro-arena{position:absolute;inset:0;background:radial-gradient(ellipse 60% 55% at 50% 78%,var(--pt-glow-1),transparent 70%),radial-gradient(ellipse 78% 62% at 50% 12%,var(--pt-glow-2),transparent 72%),radial-gradient(ellipse 48% 34% at 50% 67%,color-mix(in srgb,var(--pt-accent-highlight) 8%,transparent),transparent 80%),var(--pt-bg)}',
    'html body #pt-intro-overlay .pt-intro-arena::before{content:"";position:absolute;left:-20%;right:-20%;bottom:-6%;height:47%;background-image:linear-gradient(to right,color-mix(in srgb,var(--pt-accent-primary) 22%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in srgb,var(--pt-accent-primary) 22%,transparent) 1px,transparent 1px);background-size:92px 60px;transform:perspective(520px) rotateX(68deg);transform-origin:center bottom;opacity:.45;-webkit-mask-image:linear-gradient(to top,#000 5%,transparent 92%);mask-image:linear-gradient(to top,#000 5%,transparent 92%)}',
    'html body #pt-intro-overlay .pt-intro-arena::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 82% 88% at 50% 48%,transparent 38%,color-mix(in srgb,var(--pt-bg) 82%,#000) 100%)}',
    'html body #pt-intro-overlay .pt-intro-horizon{position:absolute;left:8%;right:8%;top:61%;height:2px;background:linear-gradient(90deg,transparent,var(--pt-accent-primary),var(--pt-accent-highlight),var(--pt-accent-primary),transparent);opacity:.45;filter:blur(1px)}',
    'html body #pt-intro-overlay .pt-intro-pool{position:absolute;left:50%;bottom:3%;width:min(720px,90vw);height:110px;margin-left:calc(min(720px,90vw) / -2);border-radius:50%;background:radial-gradient(ellipse at center,var(--pt-glow-1),transparent 72%);filter:blur(12px);opacity:.55}',
    /* Startup gate: the electric backdrop pulses while the user decides when
       to bestow greatness. The Pikachu stage stays hidden until that click. */
    'html body #pt-intro-overlay.pt-intro-staging .pt-intro-stage{opacity:0!important;visibility:hidden!important}',
    'html body #pt-intro-overlay.pt-intro-staging .pt-intro-arena{animation:pt-intro-stage-pulse 1.15s ease-in-out infinite}',
    'html body #pt-intro-overlay.pt-intro-staging .pt-intro-pool{animation:pt-intro-stage-pool 1.15s ease-in-out infinite}',
    '@keyframes pt-intro-stage-pulse{0%,100%{filter:brightness(.9)}50%{filter:brightness(1.24)}}',
    '@keyframes pt-intro-stage-pool{0%,100%{opacity:.42;transform:scale(.94)}50%{opacity:.85;transform:scale(1.06)}}',
    'html body #pt-intro-overlay .pt-intro-gate{position:absolute;inset:0;z-index:4;display:none;align-items:center;justify-content:center;flex-direction:column;padding:24px;text-align:center;background:radial-gradient(ellipse 58% 42% at 50% 48%,var(--pt-glow-1),transparent 74%),radial-gradient(ellipse 40% 28% at 50% 52%,var(--pt-glow-2),transparent 80%),transparent}',
    'html body #pt-intro-overlay.pt-intro-gate-open .pt-intro-gate{display:flex}',
    'html body #pt-intro-overlay .pt-intro-gate-kicker{margin-bottom:14px;font-size:11px;font-weight:900;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:var(--pt-accent-highlight);text-shadow:0 0 18px var(--pt-glow-1)}',
    'html body #pt-intro-overlay .pt-intro-bestow{appearance:none;-webkit-appearance:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer;border:1px solid var(--pt-accent-highlight);border-radius:999px;padding:17px 34px;background:linear-gradient(135deg,var(--pt-accent,var(--pt-accent-primary)),var(--pt-accent-highlight));box-shadow:0 0 26px var(--pt-glow-1),0 0 60px var(--pt-glow-2),inset 0 0 16px color-mix(in srgb,var(--pt-accent-highlight) 42%,transparent);color:var(--pt-bg,#0c0a09);font-family:inherit;font-size:clamp(15px,3.6vw,22px);font-weight:900;letter-spacing:.01em;animation:pt-intro-gate-glow 1.6s ease-in-out infinite;transition:transform .12s ease}',
    'html body #pt-intro-overlay .pt-intro-bestow:active{transform:scale(.97)}',
    '@keyframes pt-intro-gate-glow{0%,100%{box-shadow:0 0 22px var(--pt-glow-1),0 0 48px var(--pt-glow-2)}50%{box-shadow:0 0 36px var(--pt-glow-1),0 0 84px var(--pt-glow-2)}}',
    'html body #pt-intro-overlay .pt-intro-gate-skip{margin-top:16px;padding:6px 10px;border:0;background:none;color:var(--pt-text-muted);font-family:inherit;font-size:12px;font-weight:700;letter-spacing:.08em;text-decoration:underline;text-underline-offset:3px;opacity:.75;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    'html body #pt-intro-overlay .pt-intro-stage{position:absolute;inset:0;transform-origin:50% 72%;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-bolt-wrap{position:absolute;left:50%;top:-26px;width:230px;height:780px;margin-left:-115px;transform-origin:50% 0%;opacity:0;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-bolt-wrap svg{width:100%;height:100%;overflow:visible;display:block}',
    'html body #pt-intro-overlay .pt-intro-bolt-outline{fill:none;stroke:var(--pt-text);stroke-width:46;opacity:.26;filter:blur(20px)}',
    'html body #pt-intro-overlay .pt-intro-bolt-aura1{fill:none;stroke:var(--pt-accent-primary);stroke-width:40;opacity:.85;filter:blur(18px)}',
    'html body #pt-intro-overlay .pt-intro-bolt-aura2{fill:none;stroke:var(--pt-accent-secondary);stroke-width:20;opacity:.95;filter:blur(7px)}',
    'html body #pt-intro-overlay .pt-intro-bolt-plasma{fill:var(--pt-accent-primary);opacity:.55;filter:blur(3px)}',
    'html body #pt-intro-overlay .pt-intro-bolt-hot{fill:var(--pt-accent-highlight);opacity:.9;filter:blur(5px)}',
    'html body #pt-intro-overlay .pt-intro-bolt-core{fill:#ffffff;filter:drop-shadow(0 0 9px var(--pt-accent-highlight)) drop-shadow(0 0 22px var(--pt-accent-primary))}',
    'html body #pt-intro-overlay .pt-intro-bolt-tip{position:absolute;left:50%;top:66%;width:260px;height:260px;margin-left:-130px;border-radius:50%;background:radial-gradient(circle,#ffffff 0%,var(--pt-accent-highlight) 30%,var(--pt-accent-primary) 58%,transparent 74%);opacity:0;filter:blur(8px)}',
    'html body #pt-intro-overlay .pt-intro-aura{position:absolute;left:50%;bottom:2%;width:330px;height:220px;margin-left:-165px;border-radius:50%;background:radial-gradient(ellipse at center,var(--pt-glow-1),var(--pt-glow-2) 46%,transparent 74%);opacity:0;filter:blur(10px)}',
    'html body #pt-intro-overlay .pt-intro-speedlines{position:absolute;inset:-14% -8%;background:repeating-conic-gradient(from 0deg at 50% 68%,transparent 0deg 7deg,color-mix(in srgb,var(--pt-accent-highlight) 85%,#fff) 7.4deg 8deg,transparent 8.4deg 15deg);-webkit-mask-image:radial-gradient(circle at 50% 68%,transparent 0 22%,#000 24% 68%,transparent 71%);mask-image:radial-gradient(circle at 50% 68%,transparent 0 22%,#000 24% 68%,transparent 71%);opacity:0;will-change:transform,opacity;pointer-events:none}',
    'html body #pt-intro-overlay .pt-intro-ring{position:absolute;left:50%;bottom:96px;width:260px;height:100px;margin-left:-130px;border:3px solid var(--pt-accent-highlight);border-radius:50%;box-shadow:0 0 22px var(--pt-glow-1),inset 0 0 22px var(--pt-glow-2);opacity:0}',
    'html body #pt-intro-overlay .pt-intro-ring::before{content:"";position:absolute;left:4px;right:4px;top:50%;height:3px;margin-top:-1.5px;background:var(--pt-accent-highlight);box-shadow:0 0 12px var(--pt-glow-1);border-radius:999px}',
    'html body #pt-intro-overlay .pt-intro-ring::after{content:"";position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border:3px solid var(--pt-accent-highlight);border-radius:50%;background:var(--pt-surface);box-shadow:0 0 14px var(--pt-glow-1),inset 0 0 8px var(--pt-glow-2)}',
    'html body #pt-intro-overlay .pt-intro-pika-wrap{position:absolute;left:50%;bottom:-14px;width:310px;height:330px;margin-left:-155px;transform-origin:50% 100%;will-change:transform}',
    'html body #pt-intro-overlay .pt-intro-pika-wrap svg{width:100%;height:100%;overflow:visible;display:block}',
    /* Copied vector: gentle whole-sprite bounce + theme-matched electric aura. */
    'html body #pt-intro-overlay #pt-intro-pika-source{transform-origin:50% 92%;animation:pt-intro-pika-breathe 2.1s ease-in-out infinite;filter:drop-shadow(0 0 9px var(--pt-glow-1)) drop-shadow(0 0 20px var(--pt-glow-2))}',
    '@keyframes pt-intro-pika-breathe{0%,100%{transform:translateY(0) rotate(-.4deg)}50%{transform:translateY(-5px) rotate(.4deg)}}',
    'html body #pt-intro-overlay .pt-intro-pika-body{fill:#F6D02C;stroke:#23180A;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}',
    'html body #pt-intro-overlay .pt-intro-pika-body-grad{fill:url(#pt-intro-pika-body-grad);stroke:#23180A;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}',
    'html body #pt-intro-overlay .pt-intro-pika-head{fill:url(#pt-intro-pika-head-grad);stroke:#23180A;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}',
    'html body #pt-intro-overlay .pt-intro-pika-shadow{fill:#E2B408;opacity:.38}',
    'html body #pt-intro-overlay .pt-intro-pika-light{fill:#FFDE00;opacity:.6}',
    'html body #pt-intro-overlay .pt-intro-pika-line{fill:none;stroke:#23180A;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}',
    'html body #pt-intro-overlay .pt-intro-pika-detail{fill:none;stroke:#9A6512;stroke-width:1.6;stroke-linecap:round;opacity:.65}',
    'html body #pt-intro-overlay .pt-intro-pika-finger{fill:none;stroke:#23180A;stroke-width:1.5;stroke-linecap:round;opacity:.75}',
    'html body #pt-intro-overlay .pt-intro-pika-stripe{fill:none;stroke:#7A4A1D;stroke-width:2.5;stroke-linecap:round;opacity:.5}',
    'html body #pt-intro-overlay .pt-intro-pika-tip{fill:#1D1D1B}',
    'html body #pt-intro-overlay .pt-intro-pika-dark,html body #pt-intro-overlay .pt-intro-pika-nose{fill:#181818}',
    'html body #pt-intro-overlay .pt-intro-pika-eye{fill:#181818}',
    'html body #pt-intro-overlay .pt-intro-pika-glint{fill:#FFFFFF}',
    'html body #pt-intro-overlay .pt-intro-pika-mouth{fill:#E56B7C;stroke:#23180A;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}',
    'html body #pt-intro-overlay .pt-intro-pika-tongue{fill:#F39BA8;opacity:.98}',
    'html body #pt-intro-overlay .pt-intro-pika-cheek{fill:url(#pt-intro-pika-cheek-grad);stroke:#B4181C;stroke-width:1.2;filter:drop-shadow(0 0 8px rgba(229,37,33,.9))}',
    'html body #pt-intro-overlay .pt-intro-pika-cheek-aura{fill:#E52521;opacity:.35;filter:blur(6px)}',
    'html body #pt-intro-overlay .pt-intro-pika-volt{fill:#FFF3A0;stroke:#E52521;stroke-width:1;filter:drop-shadow(0 0 5px #E52521)}',
    'html body #pt-intro-overlay .pt-intro-pika-tail{fill:url(#pt-intro-pika-tail-grad);stroke:#23180A;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}',
    'html body #pt-intro-overlay .pt-intro-pika-tail-base{fill:#7A4A1D;stroke:#23180A;stroke-width:2.5;stroke-linejoin:round}',
    'html body #pt-intro-overlay .pt-intro-pika-tail-shine{fill:none;stroke:#FFF0A0;stroke-width:2;stroke-linecap:round;opacity:.55}',
    'html body #pt-intro-overlay .pt-intro-pika-rim{fill:none;stroke:#FFF0A0;stroke-width:4;opacity:.9;filter:drop-shadow(0 0 7px var(--pt-accent-primary))}',
    'html body #pt-intro-overlay .pt-intro-pika-rimwarm{fill:none;stroke:var(--pt-accent-primary);stroke-width:7;opacity:.45;filter:blur(4px)}',
    'html body #pt-intro-overlay .pt-intro-pika-bolts path{fill:#FFF7C2;stroke:#E52521;stroke-width:1;filter:drop-shadow(0 0 6px #E52521)}',
    'html body #pt-intro-overlay .pt-intro-shock{position:absolute;left:50%;top:72%;width:170px;height:170px;margin-left:-85px;margin-top:-85px;border-radius:50%;border:4px solid var(--pt-accent-highlight);box-shadow:0 0 34px var(--pt-glow-1),inset 0 0 26px var(--pt-glow-2);opacity:0;pointer-events:none}',
    'html body #pt-intro-overlay .pt-intro-shock:nth-of-type(2){border-color:var(--pt-accent-primary)}',
    'html body #pt-intro-overlay .pt-intro-shock:nth-of-type(3){border-color:var(--pt-accent-secondary)}',
    'html body #pt-intro-overlay .pt-intro-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 72%,#ffffff 0%,var(--pt-accent-highlight) 26%,var(--pt-accent-primary) 62%,transparent 100%);opacity:0;mix-blend-mode:screen}',
    'html body #pt-intro-overlay .pt-intro-sparks{position:absolute;inset:0;pointer-events:none}',
    'html body #pt-intro-overlay .pt-intro-spark{position:absolute;left:0;top:0;width:4px;height:16px;border-radius:2px;background:linear-gradient(to bottom,#ffffff,var(--pt-accent-highlight) 45%,var(--pt-accent-primary));box-shadow:0 0 10px var(--pt-accent-highlight),0 0 20px var(--pt-glow-1);opacity:0;transform-origin:50% 50%}',
    'html body #pt-intro-overlay .pt-intro-hero{position:absolute;left:50%;top:39%;width:min(980px,94vw);transform:translate(-50%,-50%);text-align:center;opacity:0;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-badge{display:inline-block;margin-bottom:16px;padding:7px 20px;border:1px solid var(--pt-accent-primary);border-radius:999px;background:color-mix(in srgb,var(--pt-surface) 72%,transparent);box-shadow:0 0 24px var(--pt-glow-1),inset 0 0 14px var(--pt-glow-2);font-size:15px;font-weight:800;letter-spacing:.34em;text-indent:.34em;color:var(--pt-accent-highlight);text-transform:uppercase;opacity:0;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-hero h1{margin:0;font-size:clamp(34px,7vw,86px);line-height:.95;font-weight:900;letter-spacing:-.015em;color:var(--pt-text);text-shadow:0 0 2px var(--pt-text),0 0 26px var(--pt-glow-1),0 0 64px var(--pt-glow-2);opacity:0;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-hero h1 .pt-intro-line{display:block}',
    'html body #pt-intro-overlay .pt-intro-hero h1 .pt-intro-accent{color:var(--pt-accent-primary);text-shadow:0 0 4px var(--pt-accent-primary),0 0 34px var(--pt-glow-1)}',
    'html body #pt-intro-overlay .pt-intro-sub{margin-top:16px;font-size:14px;font-weight:800;letter-spacing:.48em;text-indent:.48em;color:var(--pt-text-muted)}',
    'html body #pt-intro-overlay .pt-intro-skip{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:3;padding:7px 12px;border:1px solid var(--pt-accent-border);border-radius:999px;background:color-mix(in srgb,var(--pt-surface) 72%,transparent);color:var(--pt-text-muted);font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.72;pointer-events:none}',
    'html body #pt-intro-overlay .pt-intro-welcome{margin-top:12px;font-size:14px;font-weight:800;letter-spacing:.04em;color:var(--pt-accent-highlight);opacity:0;will-change:transform,opacity}',
    'html body #pt-intro-overlay .pt-intro-arcs{position:absolute;inset:-34px -10px}',
    'html body #pt-intro-overlay .pt-intro-arcs svg{width:100%;height:100%;overflow:visible}',
    'html body #pt-intro-overlay .pt-intro-arc{fill:none;stroke:var(--pt-accent-highlight);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 7px var(--pt-accent-primary))}',
    'html body #pt-intro-overlay .pt-intro-arc.pt-intro-white{stroke:#ffffff;stroke-width:1.4;opacity:.9}',
    '@media (max-width:560px){html body #pt-intro-overlay .pt-intro-pika-wrap{width:230px;height:245px;margin-left:-115px;bottom:-8px}html body #pt-intro-overlay .pt-intro-bolt-wrap{width:180px;height:620px;margin-left:-90px}html body #pt-intro-overlay .pt-intro-hero{top:41%;width:calc(100vw - 24px)}html body #pt-intro-overlay .pt-intro-badge{font-size:11px;letter-spacing:.2em;text-indent:.2em;padding:6px 12px;margin-bottom:12px}html body #pt-intro-overlay .pt-intro-sub{font-size:10px;letter-spacing:.28em;text-indent:.28em}html body #pt-intro-overlay .pt-intro-aura{width:250px;height:170px;margin-left:-125px}html body #pt-intro-overlay .pt-intro-ring{width:200px;height:78px;margin-left:-100px}}'
  ].join('\n');
  document.head.appendChild(st);
}
function ensureIntroOverlay(){
  if(introOverlay)return introOverlay;
  /* index.html mounts the electric backdrop on frame 0; adopt it instead of
     creating a second overlay so there is no flash while verifySession runs. */
  var early=document.getElementById('pt-intro-overlay'),wasEarly=!!(early&&early.classList&&early.classList.contains('pt-intro-early'));
  introStyles();
  var earlyStyle=document.getElementById('pt-intro-early-style');
  if(earlyStyle&&earlyStyle.parentNode)earlyStyle.parentNode.removeChild(earlyStyle);
  var boltPath='M95 0 L70 110 L120 210 L78 330 L130 450 L82 570 L122 680 L92 780 L145 780 L178 680 L138 570 L190 450 L132 330 L180 210 L130 110 L145 0 Z';
  var corePath='M112 0 L92 110 L142 210 L97 330 L152 450 L102 570 L142 680 L112 780 L128 780 L158 680 L118 570 L168 450 L113 330 L158 210 L108 110 L128 0 Z';
  var hotPath='M102 0 L82 110 L132 210 L90 330 L142 450 L94 570 L134 680 L104 780 L136 780 L166 680 L126 570 L178 450 L120 330 L168 210 L118 110 L136 0 Z';
  introOverlay=early||document.createElement('div');
  introOverlay.id='pt-intro-overlay';
  if(!wasEarly)introOverlay.hidden=true;
  introOverlay.classList.remove('pt-intro-early');
  introOverlay.setAttribute('aria-hidden','true');
  introOverlay.innerHTML='<div class="pt-intro-arena"><div class="pt-intro-horizon"></div><div class="pt-intro-pool" id="pt-intro-pool"></div></div>'+
    '<div class="pt-intro-gate" id="pt-intro-gate"><div class="pt-intro-gate-kicker">A little lightning is waiting</div>'+
      '<button type="button" class="pt-intro-bestow" id="pt-intro-bestow">⚡ Click to Bestow the Greatness</button>'+
      '<button type="button" class="pt-intro-gate-skip" id="pt-intro-gate-skip">Skip</button></div>'+
    '<div class="pt-intro-stage" id="pt-intro-stage">'+
      '<div class="pt-intro-bolt-wrap" id="pt-intro-bolt"><svg viewBox="0 0 230 780" preserveAspectRatio="none">'+
        '<path class="pt-intro-bolt-outline" d="'+boltPath+'"></path>'+
        '<path class="pt-intro-bolt-aura1" d="'+boltPath+'"></path>'+
        '<path class="pt-intro-bolt-aura2" d="'+boltPath+'"></path>'+
        '<path class="pt-intro-bolt-plasma" d="'+boltPath+'"></path>'+
        '<path class="pt-intro-bolt-hot" d="'+hotPath+'"></path>'+
        '<path class="pt-intro-bolt-core" d="'+corePath+'"></path></svg>'+
        '<div class="pt-intro-bolt-tip" id="pt-intro-bolt-tip"></div></div>'+
      '<div class="pt-intro-aura" id="pt-intro-aura"></div><div class="pt-intro-speedlines" id="pt-intro-speedlines"></div><div class="pt-intro-ring" id="pt-intro-ring"></div>'+
      '<div class="pt-intro-pika-wrap" id="pt-intro-pika">'+PIKACHU_SVG+'</div>'+
      '<div class="pt-intro-shock"></div><div class="pt-intro-shock"></div><div class="pt-intro-shock"></div>'+
      '<div class="pt-intro-sparks" id="pt-intro-sparks"></div>'+
      '<div class="pt-intro-flash" id="pt-intro-flash"></div>'+
      '<div class="pt-intro-hero" id="pt-intro-hero"><div class="pt-intro-badge" id="pt-intro-badge">Study Workspace</div>'+
        '<h1 id="pt-intro-title"><span class="pt-intro-line pt-intro-accent">GRADE 12</span><span class="pt-intro-line">PRACTICE TESTS</span></h1>'+
        '<div class="pt-intro-sub">MASTER · PRACTICE · EXCEL</div>'+
        '<div class="pt-intro-welcome" id="pt-intro-welcome"></div>'+
        '<div class="pt-intro-arcs"><svg viewBox="0 0 1000 280" preserveAspectRatio="none">'+
          '<path class="pt-intro-arc" d="M86 72 L132 48 L118 92 L176 64 L160 108 L224 82"></path>'+
          '<path class="pt-intro-arc pt-intro-white" d="M912 92 L858 62 L870 112 L812 78 L828 132 L764 104"></path>'+
          '<path class="pt-intro-arc" d="M128 218 L186 238 L168 190 L232 216 L214 176 L278 206"></path>'+
          '<path class="pt-intro-arc pt-intro-white" d="M876 206 L820 232 L836 188 L772 218 L790 178 L726 208"></path>'+
          '<path class="pt-intro-arc" d="M452 18 L486 40 L472 62 L512 78"></path></svg></div></div>'+
      '<div class="pt-intro-skip">Tap to skip</div>'+
    '</div>';
  if(introOverlay.parentNode!==document.body)document.body.appendChild(introOverlay);
  var sparkBox=introOverlay.querySelector('#pt-intro-sparks'),html='';
  introSparks=[];
  for(var i=0;i<46;i++){
    var angle=i*137.508*Math.PI/180;
    introSparks.push({angle:angle,dist:60+((i*47)%440),size:3+(i%5),rot:(i*53)%360,
      delay:(i%7)*0.012,side:i%2===0?-1:1,cAngle:(i*71)*Math.PI/180,cDist:26+(i%6)*9});
    html+='<div class="pt-intro-spark"></div>';
  }
  sparkBox.innerHTML=html;
  introSparks.forEach(function(s,i){s.node=sparkBox.children[i]});
  var shockEls=introOverlay.querySelectorAll('.pt-intro-shock');
  if(shockEls[1])shockEls[1].style.borderColor='var(--pt-accent-primary)';
  if(shockEls[2])shockEls[2].style.borderColor='var(--pt-accent-secondary)';
  return introOverlay;
}
function introSeek(t){
  t=introClamp(t,0,INTRO_DURATION);
  var w=introOverlay.clientWidth||window.innerWidth,h=introOverlay.clientHeight||window.innerHeight,cx=w/2,cy=h*0.72;
  var q=function(id){return introOverlay.querySelector('#'+id)};
  var charge=introSmooth(0.02,0.38,t);
  var descent=introClamp((t-0.34)/0.20,0,1),grow=Math.pow(descent,0.72);
  var boltFade=1-introSmooth(0.54,0.86,t);
  var impact=introPulse(t,0.58,0.14);
  var exit=introSmooth(1.78,2.20,t);
  /* Spring arrival drives the whole copied vector; its internal path geometry
     stays untouched. The CSS breathe animation adds the gentle idle bounce. */
  var pika=q('pt-intro-pika');
  var pin=introClamp((t-0.54)/0.32,0,1),pop=introEase(pin);
  var spring=pin>0?1+0.085*Math.sin(pin*Math.PI*1.9)*Math.pow(1-pin,1.5):0;
  var pikaScale=(0.62+0.38*pop)*spring;
  var pikaY=28*(1-pop)+1.8*charge*Math.sin(t*30)*(1-exit);
  pika.style.opacity=introClamp(pin*5,0,1).toFixed(3);
  pika.style.transform='translateY('+pikaY.toFixed(2)+'px) scale('+pikaScale.toFixed(4)+')';
  /* Theme-matched electric aura follows the same impact pulse as the sparks. */
  var source=q('pt-intro-pika-source');
  if(source)source.style.filter='drop-shadow(0 0 '+(7+11*charge+9*impact).toFixed(1)+'px var(--pt-accent-primary)) drop-shadow(0 0 '+(16+20*charge).toFixed(1)+'px var(--pt-glow-2))';

  q('pt-intro-aura').style.opacity=(charge*(0.68+0.32*Math.sin(t*26))*(1-introSmooth(1.28,1.72,t))).toFixed(3);
  q('pt-intro-speedlines').style.opacity=(charge*0.85*(1-introSmooth(0.72,1.05,t))).toFixed(3);
  q('pt-intro-speedlines').style.transform='scale('+(1.18-0.18*introEase(charge)).toFixed(3)+')';
  q('pt-intro-ring').style.opacity=(charge*0.9*(1-introSmooth(0.66,0.98,t))).toFixed(3);
  q('pt-intro-ring').style.transform='scale('+(0.70+0.40*charge).toFixed(3)+')';
  q('pt-intro-pool').style.opacity=(0.5+0.22*charge+0.16*impact).toFixed(3);
  q('pt-intro-bolt').style.opacity=(descent>0?boltFade*(0.82+0.18*introFlicker(t,3)):0).toFixed(3);
  q('pt-intro-bolt').style.transform='scaleY('+Math.max(0.001,grow).toFixed(4)+')';
  q('pt-intro-bolt-tip').style.opacity=(introPulse(t,0.58,0.14)*0.95+(descent>0?boltFade*0.18:0)).toFixed(3);
  q('pt-intro-bolt-tip').style.transform='scale('+(0.7+0.5*introEase(descent)).toFixed(3)+')';
  var flash=introClamp(introPulse(t,0.58,0.08)*0.96+introPulse(t,0.66,0.05)*0.3,0,1);
  q('pt-intro-flash').style.opacity=flash.toFixed(3);
  var shakeWindow=t<0.58?0:introClamp(1-(t-0.58)/0.36,0,1),shakeAmp=12*shakeWindow*shakeWindow;
  var sx=shakeAmp*Math.sin((t-0.58)*137)*0.85,sy=shakeAmp*Math.sin((t-0.58)*191+1.3)*0.65;
  var shocks=introOverlay.querySelectorAll('.pt-intro-shock');
  for(var r=0;r<shocks.length;r++){
    var sp=(t-(0.58+r*0.085))/0.62;
    shocks[r].style.opacity=(sp>=0&&sp<=1?Math.pow(1-sp,1.6)*0.95:0).toFixed(3);
    shocks[r].style.transform='scale('+(0.16+3.0*introEase(sp)).toFixed(3)+') rotate('+(r*18)+'deg)';
  }
  var burst=introClamp((t-0.58)/0.62,0,1);
  for(var k=0;k<introSparks.length;k++){
    var s=introSparks[k],x,y,op,sc;
    if(burst>0&&burst<1){
      var bp=introClamp((burst-s.delay)/(1-s.delay),0,1),travel=introEase(bp);
      x=cx+Math.cos(s.angle)*s.dist*travel;
      y=cy-120+Math.sin(s.angle)*s.dist*travel+170*bp*bp;
      op=bp<1?Math.pow(1-bp,1.35):0;sc=1.25-0.5*bp;
    }else if(t>0.08&&t<0.52&&charge>0.05){
      var cp=(t*2.6+s.delay*9+k*0.017)%1;
      x=cx+s.side*52+Math.cos(s.cAngle)*s.cDist*cp;
      y=h-196+Math.sin(s.cAngle)*s.cDist*cp;
      op=charge*(1-cp)*0.95;sc=0.45+0.5*(1-cp);
    }else{op=0;x=0;y=0;sc=1}
    s.node.style.opacity=op.toFixed(3);
    s.node.style.width=(s.size*0.9).toFixed(1)+'px';
    s.node.style.height=(s.size*4).toFixed(1)+'px';
    s.node.style.transform='translate('+(x-s.size/2).toFixed(1)+'px,'+(y-s.size*2).toFixed(1)+'px) rotate('+(s.rot+s.angle*57).toFixed(0)+'deg) scale('+sc.toFixed(3)+')';
  }
  /* Staggered title badge, headline and personalized welcome. */
  var hp=introSmooth(0.98,1.30,t),hs=0.9+0.1*introEase(hp),hy=26*(1-introEase(hp));
  var hero=q('pt-intro-hero');
  hero.style.opacity=(hp*(1-exit)).toFixed(3);
  hero.style.transform='translate(-50%, calc(-50% + '+hy.toFixed(2)+'px)) scale('+hs.toFixed(4)+')';
  var bp=introSmooth(1.04,1.30,t),tp=introSmooth(1.16,1.44,t),wp=introSmooth(1.38,1.70,t);
  var badge=q('pt-intro-badge'),title=q('pt-intro-title'),welcome=q('pt-intro-welcome');
  if(badge){badge.style.opacity=bp.toFixed(3);badge.style.transform='translateY('+(10*(1-introEase(bp))).toFixed(2)+'px)'}
  if(title){title.style.opacity=tp.toFixed(3);title.style.transform='translateY('+(12*(1-introEase(tp))).toFixed(2)+'px)'}
  if(welcome){welcome.style.opacity=wp.toFixed(3);welcome.style.transform='translateY('+(9*(1-introEase(wp))).toFixed(2)+'px)'}
  var arcs=introOverlay.querySelectorAll('.pt-intro-arc'),arcWin=introSmooth(1.30,1.55,t)*(1-introSmooth(2.02,2.30,t));
  for(var a=0;a<arcs.length;a++){
    arcs[a].style.opacity=(arcWin*introFlicker(t,a+1)*0.9).toFixed(3);
    arcs[a].style.strokeDasharray='240';
    arcs[a].style.strokeDashoffset=(240*(1-introFlicker(t,a+4))).toFixed(1);
  }
  var stage=q('pt-intro-stage');
  stage.style.opacity=(1-exit).toFixed(3);
  stage.style.transform='translate('+sx.toFixed(2)+'px,'+sy.toFixed(2)+'px)';
  /* Opacity + transform only on the final fade keeps the hand-off jank-free. */
  introOverlay.style.opacity=(1-exit).toFixed(3);
  introOverlay.style.transform=exit>0?'scale('+(1-0.012*exit).toFixed(4)+')':'none';
  if(!introFired)introFired={};
  window.__ptIntroEvents=introFired;
}
function introFinish(){
  introHardCleanup();
}
function introTick(now){
  if(!introActive)return;
  var t=(now-introStart)/1000;
  introSeek(t);
  if(t<INTRO_DURATION)introRaf=requestAnimationFrame(introTick);
  else introFinish();
}
/* Unconditional exit: always drops the curtain, the curtain style and the
   overlay, even if audio never resumed or verifySession() never answered. */
function introHardCleanup(){
  introCancelStage();
  introGateActive=false;
  if(introOverlay&&introOverlay.classList)introOverlay.classList.remove('pt-intro-gate-open');
  if(introFailsafeTimer){clearTimeout(introFailsafeTimer);introFailsafeTimer=null}
  if(window.__ptIntroFailsafeTimer){clearTimeout(window.__ptIntroFailsafeTimer);window.__ptIntroFailsafeTimer=null}
  introActive=false;introAudioActive=false;window.__ptIntroActive=false;
  if(introRaf){cancelAnimationFrame(introRaf);introRaf=0}
  introCueTimers.forEach(clearTimeout);introCueTimers=[];
  var ov=introOverlay||document.getElementById('pt-intro-overlay');
  if(ov){
    ov.hidden=true;
    if(ov.classList)ov.classList.remove('pt-intro-staging');
    ov.style.opacity='';ov.style.transform='';
  }
  if(!window.__ptIntroFinishedAt)window.__ptIntroFinishedAt=(window.performance&&performance.now)?performance.now():Date.now();
  introClearCurtain();
}
function introHideBackdrop(){introHardCleanup()}
function introCancelStage(){
  if(introOverlay&&introOverlay.classList){
    introOverlay.classList.remove('pt-intro-staging','pt-intro-gate-open');
  }
}
/* Normal startup waits for the user's click. No auto-kill timer runs here. */
function openIntroGate(){
  introCancelStage();
  if(!introOverlay)return false;
  introOverlay.hidden=false;
  introOverlay.classList.add('pt-intro-staging','pt-intro-gate-open');
  introGateActive=true;
  window.__ptIntroLaunched=false;
  window.__ptIntroAnimationStart=0;
  window.__ptIntroGateAt=(window.performance&&performance.now)?performance.now():Date.now();
  return true;
}
/* Started only when the intro actually launches (gate click or replay), never
   while the user is still deciding on the gate. */
function startIntroFailsafe(){
  if(window.__ptIntroFailsafeTimer){clearTimeout(window.__ptIntroFailsafeTimer);window.__ptIntroFailsafeTimer=null}
  if(introFailsafeTimer){clearTimeout(introFailsafeTimer);introFailsafeTimer=null}
  introFailsafeTimer=setTimeout(function(){
    introFailsafeTimer=null;
    window.__ptIntroFailsafeFired=true;
    introHardCleanup();
  },INTRO_FAILSAFE_MS);
}
function launchIntroAnimation(){
  introCancelStage();
  introGateActive=false;
  startIntroFailsafe();
  introFired={};window.__ptIntroEvents=introFired;
  introStart=performance.now();introActive=true;window.__ptIntroActive=true;
  window.__ptIntroLaunched=true;
  window.__ptIntroAnimationStart=introStart;
  introCueTimers.forEach(clearTimeout);introCueTimers=[];
  /* Same three-line Web Audio path for playIntro(false) and playIntro(true).
     Mute Intro Audio is the only condition; nothing checks ctx.state. The
     single introCue('charge') call below owns charge + impact + reveal audio
     AND their haptic envelopes, so the two can never drift apart. */
  introAudioActive=introSoundEnabled();
  if(introAudioActive)armSound();
  introCue('charge',0);
  window.__ptIntroHapticTimeline=ptCueTimes('introCharge')
    .concat(ptCueTimes('introImpact').map(function(v){return v+580}))
    .concat(ptCueTimes('introReveal').map(function(v){return v+1160}));
  introSeek(0);
  introRaf=requestAnimationFrame(introTick);
}
function playIntro(force){
  /* The curtain must stay up until <body> exists and the opaque overlay is painted. */
  if(!document.body){
    if(introMountPending)return true;
    introMountPending=true;
    var mount=function(){introMountPending=false;playIntro(force)};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
    else requestAnimationFrame(mount);
    return true;
  }
  /* Normal startup waits on the gate button; Replay Intro (force=true) comes
     from a Settings click and launches immediately. */
  introMarkPlayed();
  if(introActive)introFinish();
  var gate,bestow,skipLink;
  try{
    ensureIntroOverlay();
    if(!introOverlay||introOverlay.parentNode!==document.body)throw new Error('intro mount failed');
    /* Wrap the Bestow button's text immediately, before the gate is shown. */
    bindNativeSwitchLabels(introOverlay);
    ptSyncNativeHapticLabels();
    var welcome=introOverlay.querySelector('#pt-intro-welcome'),badge=profileBadgeText(currentUser());
    if(welcome)welcome.textContent=badge?('Welcome back, '+badge):'Welcome to your practice workspace';
    gate=introOverlay.querySelector('#pt-intro-gate');
    bestow=introOverlay.querySelector('#pt-intro-bestow');
    skipLink=introOverlay.querySelector('#pt-intro-gate-skip');
    if(!introGateBound){
      introGateBound=true;
      var launchFromGate=function(e){
        if(e&&e.stopPropagation)e.stopPropagation();
        /* Every tap keeps its default activation so the inline native label
           still delivers iOS's trusted switch toggle on tap #1. The button is
           type=button, so there is no default worth cancelling. */
        if(!introGateActive)return;
        introGateActive=false;
        if(gate)gate.hidden=true;
        introOverlay.classList.remove('pt-intro-gate-open');
        /* Trusted button gesture: unlock audio here, then launch animation. */
        armSound();
        launchIntroAnimation();
      };
      if(bestow){
        bestow.addEventListener('pointerdown',function(e){e.stopPropagation()},{passive:true});
        bestow.addEventListener('click',launchFromGate);
      }
      if(skipLink){
        skipLink.addEventListener('pointerdown',function(e){e.stopPropagation()},{passive:true});
        skipLink.addEventListener('click',function(e){
          e.stopPropagation();e.preventDefault();introHideBackdrop();
        });
      }
    }
    if(!introSkipBound){
      introSkipBound=true;
      /* Animation-only skip: the gate must be clicked or skipped explicitly. */
      var skipIntro=function(){
        if(introGateActive)return;
        var ov=introOverlay||document.getElementById('pt-intro-overlay');
        if(ov&&!ov.hidden)introFinish();
      };
      introOverlay.addEventListener('pointerdown',skipIntro,{passive:true});
      introOverlay.addEventListener('click',skipIntro);
    }
  }catch(e){introHideBackdrop();return false}
  requestAnimationFrame(function(){requestAnimationFrame(introClearCurtain)});
  if(force){
    if(gate)gate.hidden=true;
    introOverlay.classList.remove('pt-intro-gate-open');
    launchIntroAnimation();
    return true;
  }
  if(gate)gate.hidden=false;
  return openIntroGate();
}
function maybePlayIntro(){
  if(introMountPending||introActive||introGateActive)return true;
  window.__ptIntroAuthDecision=shouldPlayIntro();
  if(!window.__ptIntroAuthDecision){
    if(isInternalTestReferrer()||introReduced()||lsGet(INTRO_KEY)==='off')introMarkPlayed();
    introHideBackdrop();
    return false;
  }
  introMarkPlayed();
  /* Startup opens the click gate; the button starts the audio + animation. */
  return playIntro(false);
}
window.PTIntro={play:playIntro,maybe:maybePlayIntro,enabled:introEnabled,shouldPlay:shouldPlayIntro};

/* Thin Supabase PostgREST client: every request carries the publishable key. */
async function sb(path,options){
  options=options||{};
  var headers={apikey:ANON_KEY,Authorization:'Bearer '+ANON_KEY,'Content-Type':'application/json'};
  if(options.headers){Object.keys(options.headers).forEach(function(k){headers[k]=options.headers[k]})}
  var res;
  try{
    res=await fetch(SUPABASE_URL+'/rest/v1/'+path,{
      method:options.method||'GET',headers:headers,
      body:options.body==null?undefined:options.body
    });
  }catch(e){throw new Error('Network unavailable. Your answers are saved on this device.')}
  if(!res.ok){
    /* Supabase/PostgREST splits failures across HTTP status, code, message,
       details and hint. Read the raw body and surface every available piece
       so User Management shows the exact database/RLS reason. */
    var raw='';
    try{raw=await res.text()}catch(e){}
    var parts=['HTTP '+res.status],j=null;
    try{j=JSON.parse(raw)}catch(e){}
    if(j&&typeof j==='object'){
      if(j.code)parts.push('code '+j.code);
      ['message','details','hint'].forEach(function(k){
        if(j[k]!=null&&String(j[k]).trim()!=='')parts.push(String(j[k]).trim());
      });
    }else if(String(raw).trim())parts.push(String(raw).trim());
    throw new Error(parts.join(' · '));
  }
  if(res.status===204||res.status===205)return null;
  var text=await res.text();
  if(!text)return null;
  try{return JSON.parse(text)}catch(e){return null}
}

/* ---------- login gate ---------- */

function ensureGate(){
  if(gate)return gate;
  lockPage();
  gate=document.createElement('div');gate.id='pt-auth-gate';gate.className='pt-auth-gate';
  document.body.appendChild(gate);
  return gate;
}
function gateCard(inner){
  ensureGate();
  gate.innerHTML='<div class="pt-auth-card"><div class="pt-auth-mark">PT</div>'+inner+'<p class="pt-auth-help">'+HELP+'</p></div>';
}
function gateError(msg){var e=gate&&gate.querySelector('.pt-auth-error');if(e)e.textContent=msg||''}
function gateBusy(btn,label){if(!btn)return;btn.disabled=true;btn.textContent=label||'Please wait\u2026'}
function gateIdle(btn,label){if(!btn||!btn.isConnected)return;btn.disabled=false;btn.textContent=label}

function renderGate(step,message){
  lockPage();
  if(step==='checking'){
    gateCard('<h2>Checking your session\u2026</h2><div class="pt-auth-loading"><span class="pt-auth-spinner"></span><span>One moment</span></div>');
    return;
  }
  if(step==='user'){
    gateCard('<h2>Sign in to Practice Tests</h2><p class="pt-auth-lead">Your progress stays in sync across devices.</p>'+
      '<p class="pt-auth-error"></p><form id="pt-auth-form"><label class="pt-auth-label" for="pt-auth-user">Username</label>'+
      '<input class="pt-auth-input" id="pt-auth-user" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Your username">'+
      '<button class="pt-auth-primary" type="submit">Continue</button></form>');
    if(message)gateError(message);
    var u=gate.querySelector('#pt-auth-user');if(u)u.focus();
    wireForm(handleUsername);
    return;
  }
  if(step==='password'){
    gateCard('<span class="pt-auth-chip">'+esc(displayName(pendingUser?pendingUser.username:''))+'</span>'+
      '<h2>Welcome back</h2><p class="pt-auth-lead">Enter your password to continue.</p>'+
      '<p class="pt-auth-error"></p><form id="pt-auth-form"><label class="pt-auth-label" for="pt-auth-pass">Password</label>'+
      '<input class="pt-auth-input" id="pt-auth-pass" type="password" autocomplete="current-password" placeholder="Your password">'+
      '<button class="pt-auth-primary" type="submit">Log In</button><button class="pt-auth-back" type="button" data-back="1">\u2190 Use a different username</button></form>');
    wireForm(handleLogin);wireBack();
    var p=gate.querySelector('#pt-auth-pass');if(p)p.focus();
    return;
  }
  /* create */
  gateCard('<span class="pt-auth-chip">'+esc(displayName(pendingUser?pendingUser.username:''))+'</span>'+
    '<h2>Create Your Password</h2><p class="pt-auth-lead">First time here? Choose a password (at least 4 characters).</p>'+
    '<p class="pt-auth-error"></p><form id="pt-auth-form"><label class="pt-auth-label" for="pt-auth-new">New Password</label>'+
    '<input class="pt-auth-input" id="pt-auth-new" type="password" autocomplete="new-password" placeholder="At least 4 characters">'+
    '<label class="pt-auth-label" for="pt-auth-confirm">Confirm Password</label>'+
    '<input class="pt-auth-input" id="pt-auth-confirm" type="password" autocomplete="new-password" placeholder="Repeat your password">'+
    '<button class="pt-auth-primary" type="submit">Save Password &amp; Enter</button>'+
    '<button class="pt-auth-back" type="button" data-back="1">\u2190 Use a different username</button></form>');
  wireForm(handleCreate);wireBack();
  var n=gate.querySelector('#pt-auth-new');if(n)n.focus();
}
function wireBack(){
  var b=gate.querySelector('[data-back]');
  if(b)b.onclick=function(){pendingUser=null;renderGate('user')};
}
function wireForm(handler){
  var form=gate.querySelector('#pt-auth-form');
  if(!form)return;
  /* Log In / Save Password & Enter arms the shared AudioContext synchronously
     inside the trusted submit gesture, before any await fetch(). */
  form.onsubmit=async function(e){
    armSound();
    e.preventDefault();
    var btn=form.querySelector('.pt-auth-primary');
    gateError('');gateBusy(btn);
    try{await handler(form)}catch(err){gateError((err&&err.message)||'Something went wrong. Please try again.')}
    finally{gateIdle(btn,btn&&btn.dataset.label?btn.dataset.label:(form.querySelector('#pt-auth-pass')?'Log In':form.querySelector('#pt-auth-new')?'Save Password & Enter':'Continue'))}
  };
}
/* Passwords live in the original password column. SHA-256 is used when
   Web Crypto is available; a legacy plaintext value is still accepted so
   existing accounts keep working. Older rows with a password_hash value are
   still readable, but that column is never written — it is not in the schema. */
var AVP_MARK='::avp1:';
function encodeReadablePassword(v){
  try{
    var bytes=new TextEncoder().encode(String(v)),bin='';
    for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }catch(e){return ''}
}
function decodeReadablePassword(s){
  try{
    var b=String(s||'').replace(/-/g,'+').replace(/_/g,'/');
    while(b.length%4)b+='=';
    var bin=atob(b),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }catch(e){return ''}
}
function splitStoredPassword(v){
  var s=String(v==null?'':v),i=s.indexOf(AVP_MARK);
  if(i>0){
    var readable=decodeReadablePassword(s.slice(i+AVP_MARK.length));
    if(readable)return {hash:s.slice(0,i),readable:readable};
  }
  return {hash:s,readable:''};
}
function rowStoredPasswordValue(row){return row?(row.password||row.password_hash||null):null}
function rowPasswordHash(row){
  var v=rowStoredPasswordValue(row);
  return v==null?null:(splitStoredPassword(v).hash||null);
}
function rowReadablePassword(row){
  var v=rowStoredPasswordValue(row);
  var readable=v?splitStoredPassword(v).readable:'';
  if(readable)return readable;
  var jsonReadable=profileValue(row,'adminViewPassword');
  return typeof jsonReadable==='string'&&jsonReadable.trim()?jsonReadable:'';
}
async function passwordDigest(pw){
  try{
    if(window.crypto&&crypto.subtle&&crypto.subtle.digest&&window.TextEncoder){
      var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(pw)));
      return Array.prototype.map.call(new Uint8Array(buf),function(b){return ('0'+b.toString(16)).slice(-2)}).join('');
    }
  }catch(e){}
  return hashPattern('pt-pw|'+String(pw)); /* non-secure contexts fallback */
}
async function passwordMatches(row,pw){
  var stored=rowPasswordHash(row);if(!stored)return false;
  if(String(pw)===String(stored))return true;
  try{return (await passwordDigest(pw))===String(stored)}catch(e){return false}
}
async function handleUsername(form){
  var name=norm(form.querySelector('#pt-auth-user').value);
  if(!name){gateError('Enter your username.');return}
  try{
    var rows=await sb('app_users?username=eq.'+enc(name)+'&select=*');
    if(!rows||!rows.length){gateError(NOT_FOUND);return}
    pendingUser=rows[0];
    renderGate(rowPasswordHash(pendingUser)?'password':'create');
  }catch(e){
    console.error('[PTAuth] app_users lookup failed:',(e&&e.message)||e);
    gateError('Account lookup failed: '+((e&&e.message)||e));
  }
}
async function handleLogin(form){
  var pw=form.querySelector('#pt-auth-pass').value;
  if(!pw){gateError('Enter your password.');return}
  if(!pendingUser)return;
  try{
    var rows=await sb('app_users?username=eq.'+enc(pendingUser.username)+'&select=*');
    var row=rows&&rows[0];
    if(!row){pendingUser=null;renderGate('user','Account not found. To sign up, contact Big P.');return}
    pendingUser=row; /* use the fresh select=* row for column/JSON detection */
    if(!rowPasswordHash(row)){renderGate('create');return}
    if(!(await passwordMatches(row,pw))){gateError(WRONG_PASSWORD);return}
    saveSession(row.username,row.role);
    /* Hydrate before unlock() starts the intro so cloud Mute Intro Audio is
       already applied to the very first cue. */
    await hydrateProfile(row);
    unlock(session);
  }catch(e){
    console.error('[PTAuth] app_users login lookup failed:',(e&&e.message)||e);
    gateError('Login failed: '+((e&&e.message)||e));
  }
}
async function handleCreate(form){
  var pw=form.querySelector('#pt-auth-new').value;
  var confirm=form.querySelector('#pt-auth-confirm').value;
  if(pw.length<4){gateError('Password must be at least 4 characters.');return}
  if(pw!==confirm){gateError('Passwords do not match.');return}
  if(!pendingUser)return;
  try{
    /* Store the SHA-256 hash plus a reversible readable copy in the password
       column. Login still uses only the hash; Admin's Show can always read the
       original password without depending on any JSON column. */
    var passCol=appUsersPasswordColumn(Object.keys(pendingUser));
    var hash=await passwordDigest(pw);
    var stored=hash+AVP_MARK+encodeReadablePassword(pw);
    var body={};body[passCol]=stored;
    await sb('app_users?username=eq.'+enc(pendingUser.username),{
      method:'PATCH',headers:{'Prefer':'return=minimal'},
      body:JSON.stringify(body)
    });
    pendingUser[passCol]=stored;
    saveSession(pendingUser.username,pendingUser.role);
    /* Seed profileCache from the same select=* row, then use the exact same
       persistProfilePatch path that theme / emoji / intro_sound use, so the
       readable copy lands in the JSON column profileValue() reads. */
    await hydrateProfile(pendingUser);
    await persistProfilePatch({adminViewPassword:String(pw)});
    if(profileCache)pendingUser=profileCache;
    unlock(session);
  }catch(e){
    console.error('[PTAuth] app_users password save failed:',(e&&e.message)||e);
    gateError('Could not save password: '+((e&&e.message)||e));
  }
}

/* ---------- logged-in user bar ---------- */

function ensureBar(){
  if(bar)return bar;
  bar=document.createElement('div');bar.id='pt-auth-bar';bar.className='pt-auth-userbar';
  bar.innerHTML='<span class="pt-topbar-left-group" id="pt-topbar-left-group"></span>'+
    '<div class="pt-topbar-spacer" aria-hidden="true"></div>'+
    '<span class="pt-topbar-right-group" id="pt-topbar-right-group">'+
      '<span class="pt-auth-sync" id="pt-auth-sync"></span>'+
      '<button type="button" class="pt-auth-btn pt-pattern-requests-btn" id="pt-pattern-requests-btn" hidden aria-label="Pattern Requests">🎨 Pattern Requests</button>'+
      '<button type="button" class="pt-auth-btn pt-updates-btn" id="pt-updates-btn"></button>'+
      '<span class="pt-auth-user-badge" id="pt-auth-user-badge"></span>'+
      '<button type="button" class="pt-auth-btn pt-settings-btn" id="pt-settings-btn" aria-label="Settings" title="Settings">⚙️</button>'+
    '</span>';

  ptTopbarShell=document.createElement('div');ptTopbarShell.className='pt-topbar-shell';
  ptTopbarScroll=document.createElement('div');ptTopbarScroll.className='pt-topbar-scroll';
  ptTopbarLeft=document.createElement('button');ptTopbarLeft.type='button';
  ptTopbarLeft.className='pt-scroll-arrow pt-scroll-left';ptTopbarLeft.setAttribute('aria-label','Scroll top bar left');
  ptTopbarLeft.textContent='‹';
  ptTopbarRight=document.createElement('button');ptTopbarRight.type='button';
  ptTopbarRight.className='pt-scroll-arrow pt-scroll-right';ptTopbarRight.setAttribute('aria-label','Scroll top bar right');
  ptTopbarRight.textContent='›';
  ptTopbarLeft.addEventListener('click',function(){ptTopbarStep(-1)});
  ptTopbarRight.addEventListener('click',function(){ptTopbarStep(1)});
  ptTopbarScroll.appendChild(bar);
  ptTopbarShell.appendChild(ptTopbarLeft);
  ptTopbarShell.appendChild(ptTopbarScroll);
  ptTopbarShell.appendChild(ptTopbarRight);
  document.body.insertBefore(ptTopbarShell,document.body.firstChild);

  bar.querySelector('#pt-updates-btn').onclick=openUpdatesModal;
  bar.querySelector('#pt-settings-btn').onclick=openSettings;
  bar.querySelector('#pt-auth-user-badge').onclick=function(){
    if(isAdminAccount())openAdmin();
    else openSettings();
  };
  bar.querySelector('#pt-pattern-requests-btn').onclick=function(){openPatternModal()};
  updateUpdatesButton();
  updatePatternRequestsButton();
  setSync(SAVED);
  initTopbarScroll();
  return bar;
}
/* Admin / Parmeet only. Sits directly after "Saved to cloud ✓" in the right
   group; regular students never see it. */
function updatePatternRequestsButton(count){
  var btn=document.getElementById('pt-pattern-requests-btn');
  if(!btn)return;
  var admin=isAdminAccount();
  btn.hidden=!admin;
  btn.setAttribute('aria-hidden',admin?'false':'true');
  if(!admin)return;
  if(typeof count==='number'){
    var old=btn.querySelector('.pt-pattern-top-badge');if(old)old.remove();
    var n=Math.max(0,parseInt(count,10)||0);
    if(n>0){var b=document.createElement('span');b.className='pt-pattern-top-badge';b.textContent=n>99?'99+':String(n);btn.appendChild(b)}
    btn.title=n>0?n+' new pattern requests':'No new pattern requests';
  }
}
function ptTopbarStep(dir){
  if(!ptTopbarScroll)return;
  if(window.PTHaptics&&PTHaptics.tap)try{PTHaptics.tap()}catch(e){}
  var amount=Math.max(160,ptTopbarScroll.clientWidth*0.72)*(dir<0?-1:1);
  try{ptTopbarScroll.scrollBy({left:amount,behavior:'smooth'})}
  catch(e){ptTopbarScroll.scrollLeft+=amount}
  ptTopbarUpdateArrows();
}
function ptTopbarUpdateArrows(){
  if(!ptTopbarScroll||!ptTopbarLeft||!ptTopbarRight)return;
  var max=ptTopbarScroll.scrollWidth-ptTopbarScroll.clientWidth;
  var can=max>2;
  ptTopbarLeft.classList.toggle('pt-scroll-visible',can&&ptTopbarScroll.scrollLeft>2);
  ptTopbarRight.classList.toggle('pt-scroll-visible',can&&ptTopbarScroll.scrollLeft<max-2);
}
function initTopbarScroll(){
  if(!ptTopbarScroll||ptTopbarScroll.dataset.ptScrollReady)return;
  ptTopbarScroll.dataset.ptScrollReady='1';
  ptTopbarScroll.addEventListener('scroll',ptTopbarUpdateArrows,{passive:true});
  ptTopbarScroll.addEventListener('click',function(e){
    var item=e.target&&e.target.closest?e.target.closest('#pt-auth-bar .pt-topbar-left-group > *, #pt-auth-bar .pt-topbar-right-group > *'):null;
    if(!item)return;
    try{item.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}catch(err){}
  });
  window.addEventListener('resize',function(){ptTopbarUpdateArrows();updateTopOffset()},{passive:true});
  if(window.ResizeObserver){
    /* Coalesce resize notifications into one animation frame. Reading layout
       and writing the top-offset var from inside the observer callback makes
       WebKit report "ResizeObserver loop completed with undelivered
       notifications", which surfaces as a page error. Deferring one frame
       keeps the top bar responsive without nesting observations. */
    var topbarSoon=function(){
      if(ptTopbarRoScheduled)return;
      var run=function(){ptTopbarRoScheduled=0;ptTopbarUpdateArrows();updateTopOffset()};
      try{ptTopbarRoScheduled=requestAnimationFrame(run)}catch(e){ptTopbarRoScheduled=setTimeout(run,16)}
    };
    ptTopbarRO=new ResizeObserver(topbarSoon);
    ptTopbarRO.observe(ptTopbarScroll);
    if(bar)ptTopbarRO.observe(bar);
    if(ptTopbarShell)ptTopbarRO.observe(ptTopbarShell);
  }
  if(window.MutationObserver&&bar){
    new MutationObserver(function(){ptTopbarUpdateArrows();updateTopOffset()}).observe(bar,{childList:true});
  }
  updateTopOffset();
}
function updateTopOffset(){
  var doc=document.documentElement;if(!doc||!doc.style)return;
  var h=0;
  if(bar&&bar.offsetHeight)h=Math.max(h,bar.offsetHeight);
  if(ptTopbarShell&&ptTopbarShell.classList.contains('pt-topbar-on')&&ptTopbarShell.offsetHeight)h=Math.max(h,ptTopbarShell.offsetHeight);
  if(!h){
    var safe=0;
    try{safe=parseFloat(getComputedStyle(doc).getPropertyValue('--pt-safe-top'))||0}catch(e){}
    h=64+safe;
  }
  doc.style.setProperty('--pt-top-offset',Math.ceil(h)+'px');
}
function setSync(text,warn){
  ensureBar();
  var el=bar.querySelector('#pt-auth-sync');
  if(el){el.textContent=text;el.classList.toggle('pt-auth-warn',!!warn)}
}
function unlock(s){
  session=s||getSession();
  if(!session)return;
  ensureBar();
  bar.classList.add('pt-auth-on');
  if(ptTopbarShell)ptTopbarShell.classList.add('pt-topbar-on');
  document.body.classList.add('pt-topbar-visible');
  ptTopbarUpdateArrows();
  updateTopOffset();
  updateProfileUI();
  updatePatternRequestsButton();
  setSync(SAVED);
  if(gate)gate.remove();
  gate=null;
  unlockPage();
  ptPositionFloatPills();
  callbacks.unlock.forEach(function(fn){try{fn(session)}catch(e){}});
  /* The intro is gated to authenticated home-page entry only. Test pages and
     internal returns skip it before any overlay or curtain is created. */
  maybePlayIntro();
  scheduleOnboardAfterIntro();
  showThemeDeliveryNotice();
}
function lock(){
  clearSession();
  if(introActive)introFinish();
  introClearCurtain();
  if(adminModal)closeAdmin();
  if(settingsModal)closeSettings();
  if(bar)bar.classList.remove('pt-auth-on');
  if(ptTopbarShell)ptTopbarShell.classList.remove('pt-topbar-on');
  document.body.classList.remove('pt-topbar-visible');
  updateTopOffset();
  renderGate('user');
  callbacks.lock.forEach(function(fn){try{fn()}catch(e){}});
}
async function verifySession(s){
  try{
    var rows=await sb('app_users?username=eq.'+enc(s.username)+'&select=*');
    if(!rows||!rows.length)return null;
    var row=rows[0];
    /* A stored session for an account with no password is no longer valid
       (e.g. after Admin reset). boot() will clear it and show the login gate. */
    if(!rowPasswordHash(row))return null;
    await hydrateProfile(row);
    return {username:norm(row.username),role:row.role||'student'};
  }catch(e){return s} /* offline: keep the locally stored session */
}
function boot(){
  if(booted)return;
  booted=true;
  ensureBar();
  var s=getSession();
  if(!s){introHideBackdrop();renderGate('user');return}
  renderGate('checking');
  verifySession(s).then(function(valid){
    if(valid&&valid.username){session=valid;lsSet(K_ROLE,valid.role||'student');unlock(valid)}
    else{clearSession();introHideBackdrop();renderGate('user')}
  });
}

/* ---------- admin / user management ---------- */

/* The insert payload is derived from rows already fetched from app_users, so
   it only ever uses SQL columns that are actually present in the schema.
   Auto-generated id/created_at and the legacy read-only password_hash are
   deliberately excluded. */
function appUsersColumns(){
  var rows=[];
  if(Array.isArray(adminRows))rows=rows.concat(adminRows);
  if(profileCache&&typeof profileCache==='object')rows.push(profileCache);
  var skip={id:1,created_at:1,password_hash:1},cols=[];
  rows.forEach(function(row){
    if(!row||typeof row!=='object')return;
    Object.keys(row).forEach(function(k){
      if(!skip[k]&&cols.indexOf(k)<0)cols.push(k);
    });
  });
  return cols;
}
function appUsersPasswordColumn(cols){
  var preferred=['password','pass'];
  for(var i=0;i<preferred.length;i++){if(cols.indexOf(preferred[i])>=0)return preferred[i]}
  for(var j=0;j<cols.length;j++){if(/pass/i.test(cols[j])&&cols[j]!=='password_hash')return cols[j]}
  return 'password';
}
function adminSelectedRole(){
  var el=adminModal&&adminModal.querySelector('.pt-auth-role-tag');
  return norm(String(el&&el.textContent||'').replace(/^role\s*:\s*/,''))||'student';
}
/* An explicit id is only sent if the database rejects an insert without one.
   Its type is copied from the already-fetched app_users rows (integer -> max+1,
   UUID string -> crypto.randomUUID()), never guessed. */
function appUsersIdRows(){
  var rows=[];
  if(Array.isArray(adminRows)&&adminRows.length)rows=rows.concat(adminRows);
  if(profileCache&&typeof profileCache==='object')rows.push(profileCache);
  return rows.filter(function(r){return r&&Object.prototype.hasOwnProperty.call(r,'id')});
}
function generatedAppUserId(){
  var rows=appUsersIdRows();if(!rows.length)return null;
  if(typeof rows[0].id==='number'){
    var max=-Infinity;
    rows.forEach(function(r){var n=Number(r.id);if(isFinite(n)&&n>max)max=n});
    return isFinite(max)?max+1:null;
  }
  if(typeof rows[0].id==='string'){
    if(window.crypto&&crypto.randomUUID)try{return crypto.randomUUID()}catch(e){}
    return 'id_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10);
  }
  return null;
}
function insertNeedsIdError(err){
  var m=String((err&&err.message)||err||'');
  return /column\s+["']?id["']?/i.test(m)&&/(not.?null|null value|required|missing)/i.test(m);
}

function adminMsg(text,bad){
  var host=patternModal||adminModal;
  if(!host)return;
  var el=host.querySelector('#pt-auth-admin-msg')||host.querySelector('#pt-pattern-admin-msg')||host.querySelector('.pt-auth-admin-msg');
  if(el){el.textContent=text||'';el.classList.toggle('pt-auth-bad',!!bad)}
}
/* Nickname and avatar emoji are JSONB values, never top-level SQL columns. */
function rowNickname(row){
  if(!row)return '';
  var direct=String(profileValue(row,'nickname')||'').trim();if(direct)return direct;
  var t=parseThemeStorage(profileValue(row,'custom_theme'))||{};
  var p=t.patternRequest&&typeof t.patternRequest==='object'?t.patternRequest:{};
  var settings=t.settings&&typeof t.settings==='object'?t.settings:{};
  var profile=t.profile&&typeof t.profile==='object'?t.profile:{};
  var fromRequest=String(p.userName||'').trim();
  var em=firstEmojiGrapheme(fromRequest);
  if(em)fromRequest=fromRequest.slice(em.length).trim(); /* emoji is added by the caller */
  return fromRequest||String(t.nickname||settings.nickname||profile.nickname||'').trim();
}
function patternRequestFromRow(row){
  var t=parseThemeStorage(profileValue(row,'custom_theme'));
  var s=profileSettings(row);
  var idea=String((t&&t.idea)||profileValue(row,'patternIdea')||'').trim();if(!idea)return null;
  if(!t){
    t={name:String(s.themeName||'My Custom Theme').trim()||'My Custom Theme',
      bg:validHex(s.bgColor)?s.bgColor:'#0f172a',surface:validHex(s.surfaceColor)?s.surfaceColor:'#1e293b',
      accent:validHex(s.accentColor)?s.accentColor:'#38bdf8',idea:idea,svg:'',pattern:''};
  }
  var uid=norm(row&&row.username)||'';
  var p=t.patternRequest&&typeof t.patternRequest==='object'?t.patternRequest:{};
  var fallbackId='legacy_'+enc(uid)+'_'+hashPattern(uid+'|'+idea);
  var em=firstEmojiGrapheme(profileValue(row,'emoji')||p.emoji||'');
  var baseName=rowNickname(row)||displayName(uid);
  var st=String(p.status||'');
  return {id:String(p.id||fallbackId),userName:(em?em+' ':'')+baseName,
    userEmail:String(p.userEmail||(row&&row.email)||''),uid:uid,
    themeName:t.name,accentColor:t.accent,bgColor:t.bg,
    surfaceColor:validHex(t.surface)?t.surface:(validHex(s.surfaceColor)?s.surfaceColor:'#1e293b'),
    svg:t.svg||'',patternIdea:idea,
    createdAt:p.createdAt||profileValue(row,'patternRequestedAt')||new Date(0).toISOString(),
    status:st==='done'||st==='delivered'?'delivered':'new'};
}
async function loadPatternRequests(){
  /* select=* only; no assumed column names, and sorting happens in JS. */
  try{
    var rows=await sb('app_users?select=*');
    rows=(rows||[]).slice().sort(function(a,b){
      return String(profileValue(a,'patternRequestedAt')||'').localeCompare(String(profileValue(b,'patternRequestedAt')||''));
    });
    return rows.map(patternRequestFromRow).filter(Boolean);
  }catch(e){
    var msg=(e&&e.message)||'Could not load pattern requests.';
    console.error('[PTAuth] Pattern Requests select failed:',msg);
    adminMsg('Pattern Requests load failed: '+msg,true);
    throw e;
  }
}
function patternDate(iso){
  var d=new Date(iso);
  if(isNaN(d.getTime()))return String(iso||'');
  try{return d.toLocaleString()}catch(e){return d.toISOString()}
}
function updatePatternBadges(count,total){
  var n=Math.max(0,parseInt(count,10)||0);
  var all=Math.max(n,parseInt(total,10)||0);
  var btn=settingsModal&&settingsModal.querySelector('#pt-settings-admin');
  if(btn){
    var old=btn.querySelector('.pt-pattern-badge');if(old)old.remove();
    if(n>0){var b=document.createElement('span');b.className='pt-pattern-badge';b.textContent=n>99?'99+':String(n);btn.appendChild(b)}
    btn.setAttribute('aria-label','Admin / Users — '+n+' new pattern requests');
  }
  [patternModal,adminModal].forEach(function(m){
    var countEl=m&&m.querySelector('#pt-pattern-request-count');
    if(countEl)countEl.textContent=all>0?(n+' new · '+all+' total'):'0 requests';
  });
  updatePatternRequestsButton(n);
}
async function refreshPatternBadge(){
  if(!isAdminAccount())return;
  try{
    var reqs=await loadPatternRequests();
    updatePatternBadges(reqs.filter(function(r){return r.status==='new'}).length,reqs.length);
  }catch(e){}
}
function renderPatternRequests(rows,host){
  host=host||patternModal||adminModal;
  var wrap=host&&host.querySelector('#pt-pattern-rows');if(!wrap)return;
  var reqs=(rows||[]).map(patternRequestFromRow).filter(function(r){return !!r&&typeof r.patternIdea==='string'&&!!r.patternIdea.trim()});
  reqs.sort(function(a,b){
    if(a.status!==b.status)return a.status==='new'?-1:1;
    return String(b.createdAt).localeCompare(String(a.createdAt));
  });
  var fresh=reqs.filter(function(r){return r.status==='new'}).length;
  updatePatternBadges(fresh,reqs.length);
  if(!reqs.length){wrap.innerHTML='<div class="pt-pattern-empty">0 requests — no pattern ideas submitted yet</div>';return}
  var presets=Object.keys(PATTERN_PRESETS).map(function(k){
    return '<button type="button" data-pattern-preset="'+esc(k)+'">'+esc(PATTERN_PRESETS[k].label)+'</button>';
  }).join('');
  wrap.innerHTML=reqs.map(function(r){
    var delivered=r.status==='delivered';
    return '<article class="pt-pattern-card" data-pattern-request="'+esc(r.id)+'" data-status="'+r.status+'">'+
      '<div class="pt-pattern-top"><span class="pt-pattern-user">'+esc(r.userName)+'</span>'+
      '<span class="pt-pattern-status'+(delivered?' delivered':'')+'">'+(delivered?'Delivered ✓':'New')+'</span>'+
      '<span class="pt-pattern-meta">'+esc(patternDate(r.createdAt))+'</span></div>'+
      '<div class="pt-pattern-swatches" aria-label="Theme colors">'+
        '<span class="pt-pattern-swatch" title="Primary / Accent '+esc(r.accentColor)+'" style="background:'+esc(r.accentColor)+'"></span>'+
        '<span class="pt-pattern-swatch" title="Background '+esc(r.bgColor)+'" style="background:'+esc(r.bgColor)+'"></span>'+
        '<span class="pt-pattern-swatch" title="Card '+esc(r.surfaceColor)+'" style="background:'+esc(r.surfaceColor)+'"></span>'+
        '<span class="pt-pattern-swatch-label">'+esc(r.themeName)+' · primary '+esc(r.accentColor)+' · bg '+esc(r.bgColor)+' · card '+esc(r.surfaceColor)+'</span></div>'+
      '<p class="pt-pattern-idea">'+esc(r.patternIdea)+'</p>'+
      '<div class="pt-pattern-actions">'+
        '<button type="button" data-act="pattern-build" data-user="'+esc(r.uid)+'" data-request-id="'+esc(r.id)+'" aria-expanded="false">✨ Create &amp; Send Theme</button>'+
        (delivered?'':'<button type="button" data-act="pattern-done" data-user="'+esc(r.uid)+'" data-request-id="'+esc(r.id)+'" title="Dismiss this pattern request">Mark Done</button>')+
      '</div>'+
      '<div class="pt-pattern-builder" hidden>'+
        '<label>Theme Name<input type="text" data-build-name value="'+esc(r.themeName)+'"></label>'+
        '<div class="pt-pattern-colors">'+
          '<label>Primary<input type="color" data-build-accent value="'+esc(r.accentColor)+'"></label>'+
          '<label>Background<input type="color" data-build-bg value="'+esc(r.bgColor)+'"></label>'+
          '<label>Card<input type="color" data-build-surface value="'+esc(r.surfaceColor)+'"></label>'+
        '</div>'+
        '<label>Custom SVG Pattern / Pattern Template<textarea data-build-svg spellcheck="false" placeholder="Paste SVG markup or a data:image/svg+xml URI">'+esc(r.svg||'')+'</textarea></label>'+
        '<div class="pt-pattern-presets"><span>Presets:</span>'+presets+'</div>'+
        '<button type="button" class="pt-pattern-deliver" data-act="pattern-deliver" data-user="'+esc(r.uid)+'" data-request-id="'+esc(r.id)+'">Deliver to '+esc(displayName(r.uid))+'</button>'+
      '</div>'+
    '</article>';
  }).join('');
}
async function refreshAdmin(){
  if(!adminModal)return;
  var body=adminModal.querySelector('#pt-auth-admin-rows');
  try{
    var rows=await sb('app_users?select=*');
    rows=(rows||[]).slice().sort(function(a,b){return String(a.username||'').localeCompare(String(b.username||''))});
    adminRows=rows; /* live in-memory rows used to derive the POST payload */
    if(!body||!body.isConnected)return;
    body.innerHTML=rows.map(function(r){
      var pass=rowPasswordHash(r);
      return '<tr><td><b>'+esc(displayName(r.username))+'</b></td><td>'+esc(r.role||'student')+'</td>'+
        '<td class="pt-auth-password-cell" data-user="'+esc(r.username)+'" data-revealed=""><span class="pt-auth-password-wrap"><span class="pt-auth-password">'+(pass?'••••••••':'Not set')+'</span>'+
        (pass?'<button type="button" class="pt-auth-password-toggle" data-act="toggle-password" data-user="'+esc(r.username)+'" aria-label="Show password for '+esc(displayName(r.username))+'">👁 Show</button>':'')+'</span></td>'+
        '<td><span class="pt-auth-actions"><button type="button" data-act="reset" data-user="'+esc(r.username)+'">Reset Password</button>'+
        (r.role==='student'?'<button type="button" data-act="delete" data-user="'+esc(r.username)+'">Delete User</button>':'')+'</span></td></tr>';
    }).join('');
    if(!rows.length)body.innerHTML='<tr><td colspan="4">No users yet.</td></tr>';
  }catch(e){
    /* Log and display the exact error; never clear previously loaded state. */
    var msg=(e&&e.message)||'Could not load users.';
    console.error('[PTAuth] User Management select failed:',msg);
    adminMsg('User Management load failed: '+msg,true);
    if(body&&body.isConnected&&/Loading/.test(body.textContent)){
      body.innerHTML='<tr><td colspan="4">Could not load users: '+esc(msg)+'</td></tr>';
    }
  }
}
async function refreshPatternRequests(){
  if(!patternModal)return;
  var wrap=patternModal.querySelector('#pt-pattern-rows');
  try{
    /* select=* only; the badge and cards are derived entirely from settings JSON. */
    var rows=await sb('app_users?select=*');
    rows=(rows||[]).slice().sort(function(a,b){
      return String(profileValue(a,'patternRequestedAt')||'').localeCompare(String(profileValue(b,'patternRequestedAt')||''));
    });
    if(!wrap||!wrap.isConnected)return;
    renderPatternRequests(rows,patternModal);
  }catch(e){
    var msg=(e&&e.message)||'Could not load pattern requests.';
    console.error('[PTAuth] Pattern Requests refresh failed:',msg);
    adminMsg('Pattern Requests load failed: '+msg,true);
    if(wrap&&wrap.isConnected&&/Loading/.test(wrap.textContent)){
      wrap.innerHTML='<div class="pt-pattern-empty">Could not load pattern requests: '+esc(msg)+'</div>';
    }
  }
}
function refreshHostModal(host){
  if(host===patternModal)return refreshPatternRequests();
  return refreshAdmin();
}
function closeHostModal(host){
  if(host===patternModal)closePatternModal();
  else closeAdmin();
}
function closeAdmin(){
  if(patternModal)closePatternModal();
  if(adminKeyHandler){document.removeEventListener('keydown',adminKeyHandler);adminKeyHandler=null}
  if(adminModal)adminModal.remove();
  adminModal=null;
}
function closePatternModal(){
  if(adminKeyHandler){document.removeEventListener('keydown',adminKeyHandler);adminKeyHandler=null}
  if(patternModal)patternModal.remove();
  patternModal=null;
}
function closeOpenAdminModal(){
  if(patternModal)closePatternModal();
  else if(adminModal)closeAdmin();
}
/* Shared by User Management and the standalone Pattern Requests modal. */
function bindAdminActions(host){
  host.addEventListener('click',async function(e){
    var preset=e.target.closest('[data-pattern-preset]');
    if(preset){
      var presetData=PATTERN_PRESETS[preset.dataset.patternPreset];
      if(presetData){
        var presetBuilder=preset.closest('.pt-pattern-builder');
        var presetArea=presetBuilder&&presetBuilder.querySelector('[data-build-svg]');
        if(presetArea)presetArea.value=presetData.svg;
        adminMsg('Preset “'+presetData.label+'” added to the pattern field.');
      }
      return;
    }
    var b=e.target.closest('[data-act]');if(!b)return;
    var act=b.dataset.act,u=b.dataset.user;
    if(act==='close'){closeHostModal(host);return}
    if(!u||!host.isConnected)return;
    try{
      if(act==='toggle-password'){
        var cell=b.closest('.pt-auth-password-cell'),badge=cell&&cell.querySelector('.pt-auth-password');
        if(!cell||!badge)return;
        if(cell.dataset.revealed==='1'){
          badge.textContent='••••••••';badge.classList.remove('revealed','pt-auth-password-hashed');cell.dataset.revealed='';
          b.textContent='👁 Show';b.setAttribute('aria-label','Show password for '+displayName(u));
          return;
        }
        var passRows=await sb('app_users?username=eq.'+enc(u)+'&select=*');
        var row=passRows&&passRows[0];
        var storedPass=row?rowPasswordHash(row):null;
        if(!storedPass){badge.textContent='Not set';b.hidden=true;adminMsg('No password is set for '+displayName(u)+'.',true);return}
        /* Prefer the original readable password. Older rows only have a hash,
           so show the stored value exactly as in the older versions. */
        var readable=rowReadablePassword(row);
        badge.textContent=readable||String(rowStoredPasswordValue(row));
        badge.classList.toggle('pt-auth-password-hashed',!readable);
        badge.classList.add('revealed');cell.dataset.revealed='1';
        b.textContent='🙈 Hide';b.setAttribute('aria-label','Hide password for '+displayName(u));
        return;
      }
      if(act==='pattern-build'){
        var card=b.closest('.pt-pattern-card'),builder=card&&card.querySelector('.pt-pattern-builder');
        if(!builder)return;
        var open=builder.hidden;
        builder.hidden=!open;
        b.setAttribute('aria-expanded',open?'true':'false');
        b.textContent=open?'✕ Close Builder':'✨ Create & Send Theme';
        return;
      }
      if(act==='pattern-deliver'){
        var deliverCard=b.closest('.pt-pattern-card'),deliverBuilder=deliverCard&&deliverCard.querySelector('.pt-pattern-builder');
        if(!deliverBuilder)throw new Error('Theme builder not found.');
        function bval(sel){var el=deliverBuilder.querySelector(sel);return el?String(el.value||'').trim():''}
        var themeName=bval('[data-build-name]')||'Big P Custom Theme';
        var bg=bval('[data-build-bg]'),surface=bval('[data-build-surface]'),accent=bval('[data-build-accent]'),svg=bval('[data-build-svg]');
        if(!validHex(bg)||!validHex(surface)||!validHex(accent))throw new Error('Choose valid hex colors before delivering.');
        var targetRows=await sb('app_users?username=eq.'+enc(u)+'&select=*');
        var target=targetRows&&targetRows[0];if(!target)throw new Error('Target user not found.');
        var targetRequest=patternRequestFromRow(target);
        if(!targetRequest||targetRequest.id!==b.dataset.requestId)throw new Error('This request was already updated.');
        var now=new Date().toISOString();
        var delivered={name:themeName,bg:bg,surface:surface,accent:accent,idea:targetRequest.patternIdea,svg:svg,pattern:'',
          patternRequest:{id:targetRequest.id,userName:targetRequest.userName,uid:u,
            themeName:themeName,accentColor:accent,bgColor:bg,surfaceColor:surface,patternIdea:targetRequest.patternIdea,
            createdAt:targetRequest.createdAt,status:'delivered',deliveredAt:now},deliveredAt:now};
        var themeList=customThemeListFromProfile(target).filter(function(x){return norm(x.name)!==norm(themeName)});
        themeList.push(delivered);if(themeList.length>24)themeList=themeList.slice(-24);
        var notice={id:'theme_delivery_'+Date.now().toString(36),themeName:themeName,theme:delivered,read:false,createdAt:now};
        await sb('app_users?username=eq.'+enc(u),{method:'PATCH',headers:{'Prefer':'return=minimal'},
          body:JSON.stringify(settingsPatchFor(target,{customThemes:themeList,custom_theme:JSON.stringify(delivered),themeDeliveryNotice:notice}))});
        adminMsg('Delivered “'+themeName+'” to '+displayName(u)+'.');
        await refreshHostModal(host);
        return;
      }
      if(act==='pattern-done'){
        var reqRows=await sb('app_users?username=eq.'+enc(u)+'&select=*');
        var row=reqRows&&reqRows[0];
        var current=patternRequestFromRow(row);
        if(!current||current.id!==b.dataset.requestId)throw new Error('This request was already updated.');
        var stored=parseThemeStorage(profileValue(row,'custom_theme'))||{name:current.themeName,bg:current.bgColor,surface:current.surfaceColor,accent:current.accentColor,idea:current.patternIdea,svg:'',pattern:''};
        stored.patternRequest={id:current.id,userName:current.userName,uid:current.uid,
          themeName:current.themeName,accentColor:current.accentColor,bgColor:current.bgColor,surfaceColor:current.surfaceColor,
          patternIdea:current.patternIdea,createdAt:current.createdAt,status:'delivered',resolvedAt:new Date().toISOString()};
        await sb('app_users?username=eq.'+enc(u),{method:'PATCH',headers:{'Prefer':'return=minimal'},
          body:JSON.stringify(settingsPatchFor(row,{custom_theme:JSON.stringify(stored),patternIdea:current.patternIdea}))});
        adminMsg('Pattern request marked delivered for '+current.userName+'.');
        await refreshHostModal(host);
      }else if(act==='reset'){
        await sb('app_users?username=eq.'+enc(u),{method:'PATCH',headers:{'Prefer':'return=minimal'},
          body:JSON.stringify({password:''})});
        adminMsg('Password reset for '+displayName(u)+'. They will create a new password next login.');
        /* If Admin resets their own account, end that session immediately. */
        if(norm(u)===currentUserId()){lock();return}
        await refreshHostModal(host);
      }else if(act==='delete'){
        if(b.dataset.confirmed!=='1'){b.dataset.confirmed='1';b.textContent='Confirm delete?';return}
        await sb('app_users?username=eq.'+enc(u),{method:'DELETE',headers:{'Prefer':'return=minimal'}});
        adminMsg('Deleted '+displayName(u)+'.');
        await refreshHostModal(host);
      }
    }catch(err){
      var msg=(err&&err.message)||'Action failed.';
      console.error('[PTAuth] Admin action failed:',msg);
      adminMsg(msg,true);
    }
  });
}
function openAdmin(){
  if(!isAdminAccount())return;
  if(patternModal)closePatternModal();
  if(adminModal)return;
  adminModal=document.createElement('div');adminModal.className='pt-auth-admin-modal';adminModal.id='pt-auth-admin-modal';
  adminModal.innerHTML='<div class="pt-auth-admin-card" role="dialog" aria-modal="true" aria-label="User management">'+
    '<div class="pt-auth-admin-head"><h2>User Management</h2><button type="button" data-act="close" aria-label="Close">\u2715</button></div>'+
    '<p class="pt-auth-admin-sub">Reset passwords, add students and remove accounts.</p>'+
    '<p class="pt-auth-admin-msg" id="pt-auth-admin-msg"></p>'+
    '<form class="pt-auth-add" id="pt-auth-add-form"><input class="pt-auth-input" id="pt-auth-new-user" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="New username">'+
    '<span class="pt-auth-role-tag">role: student</span><button class="pt-auth-btn-small" type="submit">Add New User</button></form>'+
    '<div class="pt-auth-table-wrap"><table class="pt-auth-table"><thead><tr><th>User</th><th>Role</th><th>Password</th><th>Actions</th></tr></thead>'+
    '<tbody id="pt-auth-admin-rows"><tr><td colspan="4">Loading\u2026</td></tr></tbody></table></div></div>';
  document.body.appendChild(adminModal);
  adminModal.addEventListener('click',function(e){if(e.target===adminModal)closeAdmin()});
  adminKeyHandler=function(e){if(e.key==='Escape')closeOpenAdminModal()};
  document.addEventListener('keydown',adminKeyHandler);
  adminModal.querySelector('#pt-auth-add-form').onsubmit=async function(e){
    e.preventDefault();
    var input=adminModal.querySelector('#pt-auth-new-user');
    var u=norm(input.value);
    if(!u){adminMsg('Enter a username.',true);return}
    try{
      var cols=appUsersColumns(),passCol=appUsersPasswordColumn(cols);
      if(cols.indexOf('username')<0||cols.indexOf('role')<0||cols.indexOf(passCol)<0){
        throw new Error('Could not determine the app_users columns from the loaded rows.');
      }
      var payload={username:u,role:adminSelectedRole()};
      /* Empty string marks "no password yet" and satisfies a NOT NULL password
         column; rowPasswordHash() treats it as unset so first login creates one. */
      payload[passCol]='';
      var post=function(body){return sb('app_users',{method:'POST',headers:{'Prefer':'return=minimal'},
        body:JSON.stringify(body)})};
      try{
        await post(payload);
      }catch(err){
        /* Retry only when the database says the primary key is required. */
        if(!insertNeedsIdError(err))throw err;
        var newId=generatedAppUserId();
        if(newId==null)throw err;
        payload.id=newId;
        await post(payload);
      }
      input.value='';adminMsg('Added '+displayName(u)+'. They can set a password on their first login.');
      await refreshAdmin();
    }catch(err){
      var msg=(err&&err.message)||'Could not add user.';
      console.error('[PTAuth] Add user failed:',msg);
      adminMsg(msg,true);
    }
  };
  bindAdminActions(adminModal);
  refreshAdmin();
}
/* Standalone top-bar modal: pattern requests only — no account table or form. */
function openPatternModal(){
  if(!isAdminAccount())return;
  if(adminModal)closeAdmin();
  if(patternModal)return;
  patternModal=document.createElement('div');patternModal.className='pt-auth-admin-modal';patternModal.id='pt-pattern-modal';
  patternModal.innerHTML='<div class="pt-auth-admin-card" role="dialog" aria-modal="true" aria-label="Pattern Requests">'+
    '<div class="pt-auth-admin-head"><h2>🎨 Pattern Requests</h2><button type="button" data-act="close" aria-label="Close">\u2715</button></div>'+
    '<p class="pt-auth-admin-sub">Review custom theme ideas and deliver finished patterns.</p>'+
    '<p class="pt-auth-admin-msg" id="pt-pattern-admin-msg"></p>'+
    '<section class="pt-pattern-requests" aria-label="Pattern Requests">'+
      '<div class="pt-pattern-head"><h3>Submitted Ideas <span class="pt-pattern-count" id="pt-pattern-request-count">0 new</span></h3>'+
      '<p>Custom theme ideas submitted by users</p></div>'+
      '<div id="pt-pattern-rows"><div class="pt-pattern-empty">Loading pattern requests…</div></div></section></div>';
  document.body.appendChild(patternModal);
  patternModal.addEventListener('click',function(e){if(e.target===patternModal)closePatternModal()});
  adminKeyHandler=function(e){if(e.key==='Escape')closeOpenAdminModal()};
  document.addEventListener('keydown',adminKeyHandler);
  bindAdminActions(patternModal);
  refreshPatternRequests();
}

/* ---------- progress sync + score statistics ---------- */

function pKey(user,testId){return 'pt_progress_'+user+'_'+testId}
function pRead(user,testId){
  var k=pKey(user,testId);
  try{var raw=localStorage.getItem(k);if(raw)return JSON.parse(raw)}catch(e){}
  try{return mem[k]?JSON.parse(mem[k]):null}catch(e){return null}
}
function pWrite(user,testId,val){
  var k=pKey(user,testId),raw=JSON.stringify(val);
  mem[k]=raw;
  try{localStorage.setItem(k,raw)}catch(e){}
}
function asMap(v){
  if(!v)return {};
  if(Array.isArray(v)){var o={};v.forEach(function(x,i){o[i]=x});return o}
  return typeof v==='object'?v:{};
}
/* __stats is derived data: never feed it back into question inputs. Notes,
   difficulty tags and timestamps are metadata but are safe to keep in answers. */
function stripStats(v){
  var src=asMap(v),out={};
  Object.keys(src).forEach(function(k){if(k!=='__stats')out[k]=src[k]});
  return out;
}
function countAnswers(v){
  var src=asMap(v),n=0;
  Object.keys(src).forEach(function(k){
    if(k!=='__stats'&&k!=='__notes'&&k!=='__tags'&&k!=='__lastAt')n++;
  });
  return n;
}
/* Derived stats and the duplicate local timestamp are removed when restoring a
   saved row; notes and difficulty tags stay with the question set they belong to. */
function stripMeta(v){
  var src=asMap(v),out={};
  Object.keys(src).forEach(function(k){if(k!=='__stats'&&k!=='__lastAt')out[k]=src[k]});
  return out;
}
function lastAtKey(testId){return 'pt_last_at_'+testId}
function getLastAt(testId){
  if(!testId)return '';
  var v=lsGet(lastAtKey(testId));
  return v||'';
}
function setLastAt(testId,iso){
  if(!testId)return '';
  var v=iso||new Date().toISOString();
  lsSet(lastAtKey(testId),v);
  return v;
}
function clearLastAt(testId){if(testId)lsDel(lastAtKey(testId))}
function validTag(v){var s=norm(v);return s==='easy'||s==='shaky'||s==='tough'?s:''}
function tagMap(v){
  var t=asMap(v).__tags;
  return t&&typeof t==='object'&&!Array.isArray(t)?t:{};
}
function gradeAnswer(q,val){
  if(val==null||val==='')return null;
  if(q.written){
    if(val==='CORRECT'||val==='gotit')return 'correct';
    if(val==='INCORRECT'||val==='missit')return 'incorrect';
    return null;
  }
  if(!q.correct)return null;
  return val===q.correct?'correct':'incorrect';
}
function qFormats(q){return q.formats||(q.format?[q.format]:[])}
function qTopics(q){return q.topics||(q.topic?[q.topic]:[])}
function scopeMatches(q,scope){
  if(!q)return false;
  if(!scope||scope==='all')return true;
  if(scope.indexOf('format:')===0)return qFormats(q).indexOf(scope.slice(7))>=0;
  if(scope.indexOf('topic:')===0){
    var parts=scope.split(':');
    if(qTopics(q).indexOf(parts[1])<0)return false;
    return parts.length<3||qFormats(q).indexOf(parts[2])>=0;
  }
  return (q.cats||[]).indexOf(scope)>=0;
}
function blankStats(){return {answered:0,correct:0,incorrect:0,total:0}}
function computeStats(catalog,answers){
  if(!catalog||!catalog.questions)return null;
  var formats=catalog.formats||[],topics=catalog.topics||[],cats=catalog.categories||[];
  var overall=blankStats();overall.total=catalog.questions.length;
  var fPer={},tPer={},cPer={};
  var nestedIds=['mcq','written'],nestedLabels={mcq:'Multiple Choice',written:'Written Response'};
  formats.forEach(function(c){
    fPer[c.id]=blankStats();
    if(nestedLabels[c.id])nestedLabels[c.id]=c.label||nestedLabels[c.id];
  });
  topics.forEach(function(c){
    var p=blankStats(),nested={};
    nestedIds.forEach(function(fid){nested[fid]=blankStats()});
    p.formats=nested;tPer[c.id]=p;
  });
  cats.forEach(function(c){cPer[c.id]=blankStats()});
  catalog.questions.forEach(function(q){
    var fmts=qFormats(q);
    fmts.forEach(function(id){if(fPer[id])fPer[id].total++});
    qTopics(q).forEach(function(id){
      var p=tPer[id];if(!p)return;
      p.total++;
      fmts.forEach(function(fid){var sf=p.formats[fid];if(sf)sf.total++});
    });
    (q.cats||[]).forEach(function(id){if(cPer[id])cPer[id].total++});
    var g=gradeAnswer(q,answers[q.id]);
    if(!g)return;
    overall[g]++;overall.answered++;
    fmts.forEach(function(id){var p=fPer[id];if(p){p[g]++;p.answered++}});
    qTopics(q).forEach(function(id){
      var p=tPer[id];if(!p)return;
      p[g]++;p.answered++;
      fmts.forEach(function(fid){var sf=p.formats[fid];if(sf){sf[g]++;sf.answered++}});
    });
    (q.cats||[]).forEach(function(id){var p=cPer[id];if(p){p[g]++;p.answered++}});
  });
  var weakestTopic=null;
  topics.forEach(function(c){
    var p=tPer[c.id];
    if(!p||p.incorrect<=0||p.answered<=0)return;
    var acc=p.correct/p.answered;
    if(!weakestTopic||acc<weakestTopic.accuracy||
       (acc===weakestTopic.accuracy&&p.incorrect>weakestTopic.incorrect)){
      weakestTopic={id:c.id,label:c.label,answered:p.answered,correct:p.correct,
        incorrect:p.incorrect,accuracy:acc};
    }
  });
  return {
    overall:overall,
    weakestTopic:weakestTopic,
    formats:formats.map(function(c){var p=fPer[c.id];p.id=c.id;p.label=c.label;return p}),
    topics:topics.map(function(c){
      var p=tPer[c.id],nested=p.formats;
      p.formats=nestedIds.map(function(fid){
        var sf=nested[fid];sf.id=fid;sf.label=nestedLabels[fid];return sf;
      });
      p.id=c.id;p.label=c.label;return p;
    }),
    /* Combined legacy view: categories registered by the page (formats for
       Physics, body systems for Biology). */
    subcategories:cats.map(function(c){var p=cPer[c.id];p.id=c.id;p.label=c.label;return p})
  };
}
function currentUser(){return session?session.username:''}
function currentUserId(){return norm(currentUser()||lsGet(K_USER))}
function isAdminAccount(s){
  s=s||session;
  return !!s&&(s.role==='main'||s.role==='admin'||norm(s.username)==='parmeet');
}

function filterKey(testId){return 'pt_launch_filter_'+testId}
function setLaunchFilter(testId,filter){
  try{sessionStorage.setItem(filterKey(testId),JSON.stringify(filter||{}))}catch(e){}
}
function takeLaunchFilter(testId){
  try{
    var raw=sessionStorage.getItem(filterKey(testId));
    if(!raw)return null;
    sessionStorage.removeItem(filterKey(testId));
    return JSON.parse(raw);
  }catch(e){return null}
}
function continueKey(testId){return 'pt_continue_'+testId}
function setContinue(testId){
  try{sessionStorage.setItem(continueKey(testId),'1')}catch(e){}
}
function takeContinue(testId){
  try{
    var on=sessionStorage.getItem(continueKey(testId))==='1';
    sessionStorage.removeItem(continueKey(testId));
    return on;
  }catch(e){return false}
}
function nextQuestionId(catalog,answers){
  if(!catalog||!catalog.questions)return '';
  for(var i=0;i<catalog.questions.length;i++){
    var q=catalog.questions[i];
    if(!gradeAnswer(q,answers[q.id]))return q.id;
  }
  return '';
}

function createProgress(cfg){
  var testId=cfg.testId,timer=null,catalog=cfg.catalog||null;
  function snapshot(){
    var s=cfg.get()||{},answers=stripStats(s.answers),lastAt=getLastAt(testId);
    if(lastAt)answers.__lastAt=lastAt;
    return {answers:answers,flags:asMap(s.flags),lastQuestionId:s.lastQuestionId||''};
  }
  function statsWithMeta(s){
    var st=computeStats(catalog,s.answers);
    if(st){
      st.lastQuestionId=s.lastQuestionId||'';
      st.nextQuestionId=nextQuestionId(catalog,s.answers);
    }
    return st;
  }
  function payload(){
    var s=snapshot(),answers={};
    Object.keys(s.answers).forEach(function(k){answers[k]=s.answers[k]});
    var stats=statsWithMeta(s);
    if(stats)answers.__stats=stats;
    return {answers:answers,flags:s.flags,updated_at:new Date().toISOString()};
  }
  function persist(){pWrite(currentUser(),testId,payload())}
  function restoreLocal(){
    var raw=pRead(currentUser(),testId)||{},saved=asMap(raw.answers),st=saved.__stats||{};
    cfg.set({answers:stripMeta(saved),flags:asMap(raw.flags),lastQuestionId:st.lastQuestionId||''});
    if(saved.__lastAt)setLastAt(testId,saved.__lastAt);
  }
  async function loadCloud(){
    if(!currentUser())return;
    setSync(SAVED);
    try{
      var list=await sb('user_progress?username=eq.'+enc(currentUser())+'&test_id=eq.'+enc(testId)+'&select=*');
      if(list&&list.length){
        var saved=asMap(list[0].answers),st=asMap(saved.__stats)||{};
        cfg.set({answers:stripMeta(saved),flags:asMap(list[0].flags),lastQuestionId:st.lastQuestionId||''});
        if(saved.__lastAt)setLastAt(testId,saved.__lastAt);
        persist();
      }
      setSync(SAVED);
    }catch(e){setSync('Offline \u2014 saved locally',true)}
  }
  async function push(){
    if(!currentUser())return;
    var p=payload();
    try{
      await sb('user_progress',{
        method:'POST',headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
        body:JSON.stringify({username:currentUser(),test_id:testId,answers:p.answers,flags:p.flags,updated_at:p.updated_at})
      });
      setSync(SAVED);
    }catch(e){setSync('Offline \u2014 saved locally',true)}
  }
  function changed(){
    persist();
    setSync(SYNCING);
    if(timer)clearTimeout(timer);
    timer=setTimeout(function(){timer=null;push()},600);
  }
  function flush(){
    if(timer){clearTimeout(timer);timer=null}
    persist();setSync(SYNCING);
    return push();
  }
  function reset(){
    cfg.set({answers:{},flags:{},lastQuestionId:''});
    clearLastAt(testId);
    return flush();
  }
  function clearIncorrect(scope){
    var s=snapshot(),removed=0;
    (catalog&&catalog.questions?catalog.questions:[]).forEach(function(q){
      if(!scopeMatches(q,scope))return;
      if(gradeAnswer(q,s.answers[q.id])==='incorrect'){delete s.answers[q.id];removed++}
    });
    cfg.set({answers:stripMeta(s.answers),flags:s.flags,lastQuestionId:s.lastQuestionId});
    return flush();
  }
  /* Difficulty tags live in answers.__tags so the existing user_progress row
     carries them to Supabase without a schema change. They are never graded. */
  function getTag(qid){return validTag(tagMap(asMap((cfg.get()||{}).answers))[String(qid||'')])}
  function tags(){
    var src=tagMap(asMap((cfg.get()||{}).answers)),out={};
    Object.keys(src).forEach(function(k){var v=validTag(src[k]);if(v)out[k]=v});
    return out;
  }
  function setTag(qid,value){
    qid=String(qid||'');if(!qid)return '';
    value=validTag(value);
    var s=cfg.get()||{},answers=asMap(s.answers),map=tagMap(answers);
    if(value)map[qid]=value;else delete map[qid];
    answers.__tags=map;
    cfg.set({answers:answers,flags:asMap(s.flags),lastQuestionId:s.lastQuestionId||''});
    changed();
    return value;
  }
  var api={
    restoreLocal:restoreLocal,loadCloud:loadCloud,changed:changed,push:push,
    reset:reset,clearIncorrect:clearIncorrect,flush:flush,
    answers:function(){return snapshot().answers},flags:function(){return snapshot().flags},
    stats:function(){return statsWithMeta(snapshot())},
    catalog:function(){return catalog},
    count:function(){return countAnswers(snapshot().answers)},
    tag:getTag,tags:tags,setTag:setTag
  };
  progressRegistry[testId]=api;
  return api;
}
async function rows(){
  if(!currentUser())return {};
  var out={};
  /* Cloud rows win, but local progress still powers the workspace between syncs. */
  try{
    var list=await sb('user_progress?username=eq.'+enc(currentUser())+'&select=test_id,answers,updated_at');
    (list||[]).forEach(function(r){out[r.test_id]=asMap(r.answers)});
  }catch(e){}
  try{
    var prefix='pt_progress_'+currentUser()+'_';
    for(var i=0;i<localStorage.length;i++){
      var key=localStorage.key(i);
      if(!key||key.indexOf(prefix)!==0)continue;
      var id=key.slice(prefix.length),raw=JSON.parse(localStorage.getItem(key)||'{}');
      if(!out[id])out[id]=asMap(raw.answers);
    }
  }catch(e){}
  Object.keys(out).forEach(function(k){if(!out[k].__lastAt&&getLastAt(k))out[k].__lastAt=getLastAt(k)});
  return out;
}
async function counts(){
  var all=await rows(),out={};
  Object.keys(all).forEach(function(k){out[k]=countAnswers(all[k])});
  return out;
}
async function flagCounts(){
  if(!currentUser())return {};
  try{
    var list=await sb('user_progress?username=eq.'+enc(currentUser())+'&select=test_id,flags'),out={};
    (list||[]).forEach(function(r){
      var n=Object.keys(asMap(r.flags)).length;
      if(n)out[r.test_id]=n;
    });
    return out;
  }catch(e){return {}}
}
async function resetTest(testId){
  var user=norm(currentUser());
  if(!user||!testId)return false;
  try{
    sessionStorage.removeItem(filterKey(testId));sessionStorage.removeItem(continueKey(testId));
    sessionStorage.setItem('pt_difficulty_prompt_'+testId,'1');
  }catch(e){}
  var inst=progressRegistry[testId];
  if(inst){await inst.reset()}
  else{
    pWrite(user,testId,{answers:{},flags:{},lastQuestionId:''});
    try{
      await sb('user_progress',{
        method:'POST',headers:{'Prefer':'resolution=merge-duplicates,return=minimal'},
        body:JSON.stringify({username:user,test_id:testId,answers:{},flags:{},updated_at:new Date().toISOString()})
      });
      setSync(SAVED);
    }catch(e){setSync('Offline — saved locally',true)}
  }
  try{
    document.dispatchEvent(new CustomEvent('pt-progress-reset',{detail:{testId:testId}}));
  }catch(e){}
  return true;
}

/* ---------- shared score markup ---------- */

function completionPct(s){return s&&s.total>0?Math.round(s.answered/s.total*100)+'%':'0%'}
function retryButton(scope,n,mastered,label,compact){
  if(n>0)return '<button type="button" class="pt-stats-btn'+(compact?' compact':'')+'" data-scope="'+esc(scope)+'">'+(label||('Retry Incorrect ('+n+')'))+'</button>';
  if(mastered)return '<span class="pt-stats-mastered">Mastered \u2713</span>';
  return '';
}
function statBar(s){
  if(!s||!s.total)return '<span class="pt-stats-bar"><i class="bar-answered" style="width:0%"></i></span>';
  var ok=Math.round(s.correct/s.total*100),bad=Math.round(s.incorrect/s.total*100);
  return '<span class="pt-stats-bar"><i class="bar-ok" style="width:'+ok+'%"></i><i class="bar-bad" style="width:'+bad+'%"></i></span>';
}
function statsSubRow(s,scope){
  var name='<span class="pt-stats-name">\u21b3 '+esc(s.label)+'</span>';
  if(!s.total)return '<div class="pt-stats-row pt-stats-sub">'+name+'<span class="pt-stats-num">0 / 0 \u00b7 None</span></div>';
  return '<div class="pt-stats-row pt-stats-sub">'+name+
    statBar(s)+
    '<span class="pt-stats-num">'+s.answered+' / '+s.total+'</span>'+
    '<span class="pt-stats-badge ok">Correct \u2713 '+s.correct+'</span>'+
    '<span class="pt-stats-badge bad">Incorrect \u2717 '+s.incorrect+'</span>'+
    retryButton(scope,s.incorrect,false,null,true)+'</div>';
}
function statsRow(s,scope,zeroNote,showPct){
  var num=s.total?(s.answered+' / '+s.total):('0 / 0'+(zeroNote?' \u00b7 '+zeroNote:' \u00b7 0 Qs'));
  return '<div class="pt-stats-row"><span class="pt-stats-name">'+esc(s.label)+'</span>'+
    statBar(s)+
    '<span class="pt-stats-num">'+num+'</span>'+
    '<span class="pt-stats-badge ok">Correct \u2713 '+s.correct+'</span>'+
    '<span class="pt-stats-badge bad">Incorrect \u2717 '+s.incorrect+'</span>'+
    (showPct===false?'':'<span class="pt-stats-pct">'+completionPct(s)+'</span>')+
    retryButton(scope,s.incorrect,s.total>0&&s.answered===s.total)+'</div>';
}
function statsSection(label,list,prefix,zeroNoteFor,subRows,showPct){
  if(!list||!list.length)return '';
  var h='<p class="pt-stats-section">'+esc(label)+'</p>';
  list.forEach(function(s){
    var scope=prefix+s.id;
    h+=statsRow(s,scope,zeroNoteFor?zeroNoteFor(s):'',showPct);
    if(subRows)h+=subRows(s,scope);
  });
  return h;
}
function formatPillLabel(f){
  if(!f)return '';
  if(f.id==='mcq')return 'MCQ';
  if(f.id==='written')return 'Written';
  return f.label||f.id;
}
function topicPills(t,scope){
  var list=(t&&t.formats?t.formats:[]).filter(function(f){return f&&f.total>0});
  if(!list.length)return '';
  var pills=list.map(function(f){
    var cls=f.answered===0?'':(f.incorrect?' has-miss':' is-perfect');
    var retry=f.incorrect>0?'<button type="button" class="pt-pill-retry" data-scope="'+esc(scope+':'+f.id)+'">Retry ('+f.incorrect+')</button>':'';
    return '<span class="pt-format-pill'+cls+'"><b>'+esc(formatPillLabel(f))+':</b> '+f.answered+' / '+f.total+retry+'</span>';
  });
  return '<div class="pt-topic-pills">'+pills.join('')+'</div>';
}
function topicSection(topics,menuOnly){
  var list=(topics||[]).filter(function(t){return !menuOnly||t.answered>0});
  if(!list.length)return '';
  var h='<p class="pt-stats-section">By System / Topic</p><div class="pt-topic-list">';
  list.forEach(function(t){
    var scope='topic:'+t.id;
    h+='<div class="pt-topic-card">'+statsRow(t,scope,'',false)+topicPills(t,scope)+'</div>';
  });
  return h+'</div>';
}
function statsHTML(stats,opts){
  if(!stats||!stats.overall)return '<p class="pt-stats-empty">No answers saved yet \u2014 start a test to see your breakdown.</p>';
  opts=opts||{};
  var o=stats.overall;
  var h='<div class="pt-stats-row pt-stats-overall"><span class="pt-stats-name">Overall</span>'+
    statBar(o)+
    '<span class="pt-stats-num">'+o.answered+' / '+o.total+' Answered</span>'+
    '<span class="pt-stats-badge ok">Correct \u2713 '+o.correct+'</span>'+
    '<span class="pt-stats-badge bad">Incorrect \u2717 '+o.incorrect+'</span>'+
    (o.total>0&&o.answered===o.total?'<span class="pt-stats-mastered">Mastered \u2713</span>':'')+'</div>';
  var visible=function(list){return (list||[]).filter(function(s){return s.answered>0})};
  /* Expanded menu cards stay decluttered: Overall only.
     The in-test Score Summary calls statsHTML() without opts.menu and keeps
     every format / topic / subcategory breakdown. */
  if(opts.menu)return h;
  if(stats.formats&&stats.formats.length){
    h+=statsSection('By Question Format',visible(stats.formats),'format:',function(s){
      return s.label==='Written Response'?'No written questions':'';
    },null,false);
  }
  if(stats.topics&&stats.topics.length){
    h+=topicSection(visible(stats.topics),opts.menu);
  }else if(stats.subcategories&&stats.subcategories.length){
    h+=statsSection('By Subcategory',visible(stats.subcategories),'',null,null,false);
  }
  return h;
}
function closeStatsModal(){
  var m=document.getElementById('pt-stats-modal');
  if(m)m.remove();
  document.documentElement.classList.remove('pt-summary-open');
  if(window.__ptStatsKeyHandler){document.removeEventListener('keydown',window.__ptStatsKeyHandler);window.__ptStatsKeyHandler=null}
}
function openStatsModal(stats,onRetry,title,opts){
  closeStatsModal();
  opts=opts||{};
  var flagCount=opts.flagCount||0;
  var ov=stats&&stats.overall;
  var done=!!(ov&&ov.total>0&&ov.answered>=ov.total);
  var great=!!(ov&&ov.answered>0&&Math.round(ov.correct/ov.answered*100)>=80);
  if(done||great){try{PTCelebrate.shower()}catch(e){}}
  var wrongCount=ov?ov.incorrect:0;
  var m=document.createElement('div');m.id='pt-stats-modal';
  m.innerHTML='<div class="pt-stats-modal-card"><div class="pt-stats-modal-head"><h2>'+esc(title||'Score Summary')+'</h2>'+
    '<button type="button" class="pt-stats-close">Close</button></div>'+
    '<div class="pt-stats-actions">'+
      (flagCount>0?'<button type="button" class="pt-review-flag-btn" data-flag-review>\u2691 Review Flagged ('+flagCount+')</button>':'')+
      (wrongCount>0?'<button type="button" class="pt-review-flag-btn pt-clear-wrong" data-clear-wrong data-confirm="0">Clear Wrong Answers Only ('+wrongCount+')</button>':
        '<span class="pt-stats-no-wrong">No wrong answers to clear ✓</span>')+
    '</div>'+
    '<div class="pt-stats-card"><p class="pt-stats-title">Score Breakdown</p>'+statsHTML(stats)+'</div></div>';
  document.body.appendChild(m);
  document.documentElement.classList.add('pt-summary-open');
  function close(){closeStatsModal()}
  m.addEventListener('click',function(e){
    if(e.target===m){PTHaptics.tap();close();return}
    if(e.target.closest('.pt-stats-close'))close();
  });
  m.addEventListener('click',function(e){
    var f=e.target.closest('button[data-flag-review]');
    if(f&&typeof opts.onFlagged==='function'){close();opts.onFlagged();return}
    var c=e.target.closest('button[data-clear-wrong]');
    if(c){
      if(c.dataset.confirm!=='1'){
        c.dataset.confirm='1';c.textContent='Confirm Clear Wrong?';
        try{PTSound.pop()}catch(e){}
        return;
      }
      var id=(typeof ergonomicsTestId!=='undefined'&&ergonomicsTestId)||(typeof studyCurrentMeta==='function'&&studyCurrentMeta()?studyCurrentMeta().id:'');
      var inst=id&&PTProgress.get?PTProgress.get(id):null;
      if(!inst){c.disabled=true;c.textContent='Unavailable';return}
      inst.clearIncorrect('all');
      try{PTSound.pop()}catch(e){}
      try{document.dispatchEvent(new CustomEvent('pt-clear-wrong',{detail:{testId:id}}))}catch(e){}
      var fresh=inst.stats();
      closeStatsModal();
      openStatsModal(fresh,onRetry,title,opts);
      return;
    }
    var b=e.target.closest('button[data-scope]');
    if(b&&typeof onRetry==='function'){close();onRetry(b.dataset.scope)}
  });
  window.__ptStatsKeyHandler=function(e){if(e.key==='Escape')close()};
  document.addEventListener('keydown',window.__ptStatsKeyHandler);
}

function closeUpdatesModal(){
  var m=document.getElementById('pt-updates-modal');
  if(m&&m.parentNode)m.parentNode.removeChild(m);
  if(window.__ptUpdatesKeyHandler){document.removeEventListener('keydown',window.__ptUpdatesKeyHandler);window.__ptUpdatesKeyHandler=null}
}
function openUpdatesModal(){
  closeUpdatesModal();
  var latest=PT_UPDATES.length?PT_UPDATES[0].version:'';
  if(latest)lsSet('pt_seen_update_version',latest);
  updateUpdatesButton();
  var cards=PT_UPDATES.map(function(u,i){
    var items=(u.items||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('');
    return '<article class="pt-update-card'+(i===0?' pt-update-latest-card':'')+'"><div class="pt-update-meta">'+
      (i===0?'<span class="pt-update-latest">LATEST</span>':'')+
      '<span class="pt-update-version">'+esc(u.version)+'</span><span class="pt-update-date">'+esc(u.date)+'</span></div>'+
      '<h3 class="pt-update-title">'+esc(u.title)+'</h3>'+
      (u.note?'<p class="pt-update-note">'+esc(u.note)+'</p>':'')+
      '<ul class="pt-update-items">'+items+'</ul></article>';
  }).join('');
  var m=document.createElement('div');m.id='pt-updates-modal';
  m.innerHTML='<div class="pt-updates-card"><div class="pt-updates-body">'+
    '<div class="pt-updates-head"><div>'+
    '<h2>What’s new</h2><p>Release notes for your study workspace</p>'+
    (latest?'<span class="pt-update-version pt-updates-version-badge">'+esc(latest)+'</span>':'')+'</div>'+
    '<button type="button" class="pt-updates-close">Close ✕</button></div>'+
    cards+'</div></div>';
  document.body.appendChild(m);
  function close(){closeUpdatesModal()}
  m.addEventListener('click',function(e){
    if(e.target===m){PTHaptics.tap();close();return}
    if(e.target.closest('.pt-updates-close'))close();
  });
  window.__ptUpdatesKeyHandler=function(e){if(e.key==='Escape')close()};
  document.addEventListener('keydown',window.__ptUpdatesKeyHandler);
}

/* ---------- settings modal: themes, effects, resets and account ---------- */

/* Reset actions mirror tests-registry.js so new PT_TESTS entries appear automatically. */
function registeredTests(){return Array.isArray(window.PT_TESTS)?window.PT_TESTS:[]}
function resetTestList(){
  var tests=registeredTests(),counts={};
  tests.forEach(function(t){var k=t.subject||t.title||t.id;counts[k]=(counts[k]||0)+1});
  return tests.map(function(t){
    var k=t.subject||t.title||t.id;
    return {id:t.id,label:counts[k]>1?(t.title||k):k};
  }).filter(function(t){return !!t.id});
}
function closeSettings(){
  if(settingsKeyHandler){document.removeEventListener('keydown',settingsKeyHandler);settingsKeyHandler=null}
  if(settingsModal&&settingsModal.parentNode)settingsModal.parentNode.removeChild(settingsModal);
  settingsModal=null;
}
function settingsMsg(text,bad){
  if(!settingsModal)return;
  var themed=String(text||'').indexOf('Theme set to ')===0;
  var el=settingsModal.querySelector(themed?'#pt-theme-msg':'#pt-settings-msg')||
    settingsModal.querySelector('#pt-settings-msg');
  if(el){el.textContent=text||'';el.classList.toggle('pt-auth-bad',!!bad)}
}
function themeSwatchHTML(id){
  var p=id==='custom'?customTheme():(THEMES[id]||THEME_FALLBACK[id]),on=currentTheme()===id;
  var idea=id==='custom'?String((readCustomTheme()||{}).idea||''):'';
  return '<button type="button" class="pt-theme-swatch'+(on?' selected':'')+'" data-theme="'+id+'" aria-pressed="'+(on?'true':'false')+'">'+
    '<span class="pt-theme-preview" style="background:'+esc(p.bg)+';border-color:'+esc(p.border)+'">'+
      '<i style="background:'+esc(p.primary)+'"></i><i style="background:'+esc(p.secondary)+'"></i><i style="background:'+esc(p.highlight)+'"></i>'+
    '</span><span>'+esc(themeLabel(id))+'</span>'+
    (idea?'<small class="pt-theme-idea">'+esc(idea)+'</small>':'')+'</button>';
}
function customThemeSwatchHTML(t,i){
  var p=deriveCustomTheme(t),active=currentTheme()==='custom'&&!!readThemeStorage()&&norm(readThemeStorage().name)===norm(t.name);
  return '<button type="button" class="pt-theme-swatch'+(active?' selected':'')+'" data-custom-theme-index="'+i+'" aria-pressed="'+(active?'true':'false')+'">'+
    '<span class="pt-theme-preview" style="background:'+esc(p.bg)+';border-color:'+esc(p.border)+'">'+
      '<i style="background:'+esc(p.primary)+'"></i><i style="background:'+esc(p.secondary)+'"></i><i style="background:'+esc(p.highlight)+'"></i>'+
    '</span><span>'+esc(t.name)+'</span>'+
    (t.idea?'<small class="pt-theme-idea">'+esc(t.idea)+'</small>':'')+'</button>';
}
var themeCatOpen=null; /* null = recompute defaults (only active theme's category open) */
function categoryForTheme(id){
  for(var i=0;i<THEME_CATEGORIES.length;i++){
    if(THEME_CATEGORIES[i].ids.indexOf(id)>=0)return THEME_CATEGORIES[i].label;
  }
  return THEME_CATEGORIES[0].label;
}
function renderThemeGrid(){
  if(!settingsModal)return;
  var grid=settingsModal.querySelector('#pt-theme-grid');
  if(!grid)return;
  if(!themeCatOpen){
    themeCatOpen={};
    var activeCat=categoryForTheme(currentTheme());
    THEME_CATEGORIES.forEach(function(c){themeCatOpen[c.label]=(c.label===activeCat)});
    themeCatOpen[CUSTOM_THEME_CAT]=true;
  }
  var customList=readCustomThemeList();
  var customOpen=!!themeCatOpen[CUSTOM_THEME_CAT];
  var customCount=customList.length;
  var customEmpty='<p class="pt-custom-empty">No saved custom themes yet — build one below and it will appear here.</p>';
  var custom='<div class="pt-theme-category'+(customOpen?' open':'')+'" data-theme-category="'+CUSTOM_THEME_CAT+'">'+
    '<button type="button" class="pt-theme-cat-toggle" data-theme-cat="'+CUSTOM_THEME_CAT+'" aria-expanded="'+(customOpen?'true':'false')+'">'+
      '<span class="pt-theme-cat-title">'+CUSTOM_THEME_CAT+'</span>'+
      '<span class="pt-theme-cat-count">'+customCount+' theme'+(customCount===1?'':'s')+'</span>'+
      '<span class="pt-theme-cat-chevron" aria-hidden="true">'+(customOpen?'▾':'▸')+'</span></button>'+
    '<div class="pt-theme-grid">'+(customList.length?customList.map(customThemeSwatchHTML).join(''):customEmpty)+'</div></div>';
  grid.innerHTML=custom+THEME_CATEGORIES.map(function(cat){
    var open=!!themeCatOpen[cat.label];
    return '<div class="pt-theme-category'+(open?' open':'')+'" data-theme-category="'+esc(cat.label)+'">'+
      '<button type="button" class="pt-theme-cat-toggle" data-theme-cat="'+esc(cat.label)+'" aria-expanded="'+(open?'true':'false')+'">'+
        '<span class="pt-theme-cat-title">'+esc(cat.label)+'</span>'+
        '<span class="pt-theme-cat-count">'+cat.ids.length+' themes</span>'+
        '<span class="pt-theme-cat-chevron" aria-hidden="true">'+(open?'▾':'▸')+'</span></button>'+
      '<div class="pt-theme-grid">'+cat.ids.map(themeSwatchHTML).join('')+'</div></div>';
  }).join('');
}
function toggleThemeCategory(btn){
  var label=btn.dataset.themeCat;
  if(!themeCatOpen)themeCatOpen={};
  var open=!themeCatOpen[label];
  themeCatOpen[label]=open;
  var wrap=btn.closest('.pt-theme-category');
  if(wrap)wrap.classList.toggle('open',open);
  btn.setAttribute('aria-expanded',open?'true':'false');
  var ch=btn.querySelector('.pt-theme-cat-chevron');
  if(ch)ch.textContent=open?'▾':'▸';
  PTSound.pop();
}

/* ---------- one-time first-visit theme picker ---------- */

var onboardModal=null,onboardFilter=null,onboardOriginal=null;
function closeOnboard(){
  if(onboardModal&&onboardModal.parentNode)onboardModal.parentNode.removeChild(onboardModal);
  onboardModal=null;
  if(window.__ptOnboardKeyHandler){document.removeEventListener('keydown',window.__ptOnboardKeyHandler);window.__ptOnboardKeyHandler=null}
}
function renderOnboardSwatches(){
  if(!onboardModal)return;
  var box=onboardModal.querySelector('#pt-onboard-swatches');
  if(!box)return;
  var cat=THEME_CATEGORIES.filter(function(c){return c.label===onboardFilter})[0]||THEME_CATEGORIES[0];
  onboardFilter=cat.label;
  box.innerHTML=cat.ids.map(function(id){
    var p=THEMES[id]||THEME_FALLBACK[id],on=currentTheme()===id;
    return '<button type="button" class="pt-onboard-swatch'+(on?' selected':'')+'" data-onboard-theme="'+id+'" aria-pressed="'+(on?'true':'false')+'">'+
      '<span class="pt-onboard-preview" style="background:'+esc(p.bg)+';border-color:'+esc(p.border)+'">'+
        '<i style="background:'+esc(p.primary)+'"></i><i style="background:'+esc(p.secondary)+'"></i><i style="background:'+esc(p.highlight)+'"></i>'+
      '</span><span>'+esc(THEME_LABELS[id])+'</span></button>';
  }).join('');
  onboardModal.querySelectorAll('[data-onboard-cat]').forEach(function(b){
    b.setAttribute('aria-pressed',b.dataset.onboardCat===onboardFilter?'true':'false');
  });
}
function onboardKey(uid){return 'pt_onboarded_'+norm(uid)}
function markOnboardedLocal(uid){
  var keyUid=norm(uid||currentUserId()||(profileCache&&profileCache.username)||'');
  if(keyUid)lsSet(onboardKey(keyUid),'1');
  lsSet('pt_theme_onboarded','1');
  if(profileCache)mergeProfileCache({onboarded:true,firstLoginSetupDone:true});
}
function localOnboarded(uid){
  var keyUid=norm(uid||currentUserId()||(profileCache&&profileCache.username)||'');
  return !!(keyUid&&lsGet(onboardKey(keyUid))==='1');
}
/* Onboarding is done when the cloud profile says so, OR this username already
   completed onboarding locally on this device (guards PATCH lag/offline). Other
   usernames on the same device keep their own per-user local key. */
function cloudOnboarded(){
  return !!(profileCache&&(profileValue(profileCache,'onboarded')===true||profileValue(profileCache,'firstLoginSetupDone')===true));
}
function onboardDoneLocal(uid){
  return cloudOnboarded()||localOnboarded(uid);
}
function onboardUsername(){
  /* Prefer the active session; a stale profileCache from the previous account
     must never become the displayed/onboarding username. */
  var u=currentUserId()||(profileCache&&profileCache.username)||currentUser()||'';
  return String(u||'');
}
function ptIntroBlockingOnboard(){
  if(introActive||introGateActive)return true;
  var ov=document.getElementById('pt-intro-overlay');
  if(ov&&!ov.hidden){
    if(document.documentElement.classList.contains('pt-intro-pending'))return true;
    if(ov.classList.contains('pt-intro-gate-open')||ov.classList.contains('pt-intro-staging'))return true;
  }
  return false;
}
function scheduleOnboardAfterIntro(){
  if(onboardModal)return;
  if(ptIntroBlockingOnboard()){
    if(window.__ptOnboardWaitTimer)clearTimeout(window.__ptOnboardWaitTimer);
    window.__ptOnboardWaitTimer=setTimeout(scheduleOnboardAfterIntro,350);
    return;
  }
  openOnboardIfNeeded();
}
async function hydrateProfile(row){
  if(!row)return;
  /* Merge the cloud sidecar BEFORE publishing the row globally: boot's session
     check and the onboarding check can hydrate concurrently, and publishing an
     unmerged row lets the onboarding check see onboarded:null and re-prompt. */
  await hydrateProfileSidecar(row);
  profileCache=row;
  var cloudTheme=profileValue(row,'theme');
  if(!ptHadThemeAtBoot&&cloudTheme)setTheme(cloudTheme,true);
  var cloudCustomTheme=profileValue(row,'custom_theme');
  if(cloudCustomTheme){
    try{
      var t=parseThemeStorage(cloudCustomTheme);
      if(t){
        lsSet('pt_custom_theme',JSON.stringify(t));
        injectThemeCSS();applyBgPatterns();
      }
    }catch(e){}
  }
  /* Merge every saved theme from local storage, the cloud JSON column and any
     legacy row.settings object instead of overwriting the local list. */
  var orderedThemes=syncCustomThemeList();
  if(!readThemeStorage()&&orderedThemes.length){lsSet('pt_custom_theme',JSON.stringify(orderedThemes[orderedThemes.length-1]))}
  var rowSettings=profileSettings(row);
  var cloudNickname=rowNickname(row);
  if(cloudNickname){
    profileStoreValue('pt_nickname',cloudNickname,row.username);
  }else if(Object.prototype.hasOwnProperty.call(rowSettings,'nickname')){
    /* The account explicitly cleared its display name on another device. */
    profileStoreValue('pt_nickname','',row.username);
  }
  var cloudEmoji=firstEmojiGrapheme(profileValue(row,'emoji')||'');
  if(cloudEmoji){
    profileStoreValue('pt_avatar',cloudEmoji,row.username);
    profileStoreValue('pt_emoji',cloudEmoji,row.username);
  }else if(Object.prototype.hasOwnProperty.call(rowSettings,'emoji')){
    /* Avatar removal is a real account change; do not let a stale local copy win. */
    profileStoreValue('pt_avatar','',row.username);
    profileStoreValue('pt_emoji','',row.username);
  }
  /* Keep the legacy unscoped mirrors in step with this account so even an older
     cached build cannot surface the previous account's nickname or avatar. */
  lsSet('pt_nickname',profileStoredValue('pt_nickname',row.username));
  lsSet('pt_avatar',profileStoredValue('pt_avatar',row.username));
  lsSet('pt_emoji',profileStoredValue('pt_emoji',row.username));
  /* An explicit local choice (including Mute Intro Audio ON) wins over a
     possibly stale cloud value; fresh devices still inherit either the legacy
     intro_sound flag or the newer settings.muteIntroAudio boolean. */
  var hasCloudMute=Object.prototype.hasOwnProperty.call(rowSettings,'muteIntroAudio');
  var cloudMute=profileValue(row,'muteIntroAudio');
  var cloudIntroSound=profileValue(row,'intro_sound');
  if((hasCloudMute||cloudIntroSound)&&lsGet(MUTE_INTRO_AUDIO_KEY)===null&&lsGet(INTRO_SOUND_KEY)===null){
    var muteFlag=hasCloudMute?introMuteFlag(cloudMute):null;
    var muted=muteFlag===true||(muteFlag===null&&cloudIntroSound==='off');
    lsSet(MUTE_INTRO_AUDIO_KEY,muted?'1':'0');
    lsSet(INTRO_SOUND_KEY,muted?'off':'on');
  }
  if(cloudOnboarded())markOnboardedLocal();
  updateProfileUI();
  showThemeDeliveryNotice();
}
function showThemeDeliveryNotice(){
  var u=currentUserId();if(!u||!profileCache||!document.body)return;
  var notice=jsonObj(profileValue(profileCache,'themeDeliveryNotice'));
  if(!notice||notice.read===true||!notice.themeName)return;
  if(document.getElementById('pt-theme-delivery-notice'))return;
  var el=document.createElement('div');el.id='pt-theme-delivery-notice';el.setAttribute('role','status');
  el.innerHTML='<span class="pt-delivery-text">🎨 Big P made your custom theme \''+esc(notice.themeName)+'\'! Added to MY CUSTOM THEMES.</span>'+
    '<span class="pt-delivery-actions"><button type="button" class="pt-delivery-apply">Apply Theme</button>'+
    '<button type="button" class="pt-delivery-close" aria-label="Dismiss theme delivery">✕</button></span>';
  document.body.appendChild(el);
  el.querySelector('.pt-delivery-close').onclick=function(){dismissThemeDeliveryNotice(false)};
  el.querySelector('.pt-delivery-apply').onclick=function(){dismissThemeDeliveryNotice(true)};
}
async function dismissThemeDeliveryNotice(apply){
  var el=document.getElementById('pt-theme-delivery-notice');
  var notice=profileCache?jsonObj(profileValue(profileCache,'themeDeliveryNotice')):null;
  if(apply&&notice){
    var t=parseThemeStorage(jsonObj(notice.theme));
    if(t){
      upsertCustomTheme(t);
      lsSet('pt_custom_theme',JSON.stringify(t));
      injectThemeCSS();applyBgPatterns();setTheme('custom',true);
      renderCustomThemeInputs(t);
      if(settingsModal)settingsMsg('Applied delivered theme “'+t.name+'”.');
      if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-custom-theme-change',{detail:t}));
    }
  }
  if(el)el.remove();
  if(notice&&profileCache){
    notice.read=true;
    mergeProfileCache({themeDeliveryNotice:notice});
    persistProfilePatch({themeDeliveryNotice:notice});
  }
}
function renderOnboardEmoji(){
  if(!onboardModal)return;
  var current=profileAvatar(),input=onboardModal.querySelector('#pt-onboard-emoji');
  if(input)input.value=current;
  onboardModal.querySelectorAll('[data-onboard-emoji]').forEach(function(b){
    var val=b.dataset.onboardEmoji;
    b.setAttribute('aria-pressed',(val==='None'?!current:firstEmojiGrapheme(val)===current)?'true':'false');
  });
}
async function finishOnboard(keepDefault){
  if(!onboardModal)return;
  var uid=onboardUsername();
  var username=String(uid||'').trim();
  if(keepDefault&&onboardOriginal)setTheme(onboardOriginal,true);
  var nameInput=onboardModal.querySelector('#pt-onboard-name');
  var nick=String(nameInput&&nameInput.value||'').trim()||displayName(username)||'';
  if(nick){nick=nick.charAt(0).toUpperCase()+nick.slice(1);profileStoreValue('pt_nickname',nick)}
  var input=onboardModal.querySelector('#pt-onboard-emoji'),emoji=profileAvatar();
  if(input)emoji=setProfileEmoji(input.value,true);
  markOnboardedLocal(username||uid);
  closeOnboard();
  updateProfileUI();
  try{
    await persistProfilePatch({onboarded:true,firstLoginSetupDone:true,theme:currentTheme(),
      emoji:emoji||null,nickname:nick||null,displayName:nick||null});
  }catch(e){}
}
async function openOnboardIfNeeded(){
  if(onboardModal||!document.body)return;
  var uid=currentUserId();
  if(!uid)return; /* brand-new accounts are prompted immediately after login */
  /* Never cover the intro: wait until it finishes or is skipped. */
  if(ptIntroBlockingOnboard()){scheduleOnboardAfterIntro();return}
  var username=onboardUsername()||uid;
  if(onboardDoneLocal(username)){markOnboardedLocal(username);return}
  if(!profileCache||norm(profileCache.username)!==uid||profileValue(profileCache,'onboarded')==null){
    try{
      var rows=await sb('app_users?username=eq.'+enc(uid)+'&select=*');
      if(rows&&rows[0])await hydrateProfile(rows[0]);
    }catch(e){}
    /* The intro may have started while the profile request was in flight. */
    if(ptIntroBlockingOnboard()){scheduleOnboardAfterIntro();return}
  }
  username=onboardUsername()||uid;
  if(onboardDoneLocal(username)){markOnboardedLocal(username);return}
  if(onboardModal)return;
  var prefill=displayNickname(username)||username;
  var cloudEmoji=firstEmojiGrapheme(profileValue(profileCache,'emoji')||'');
  if(cloudEmoji){try{profileStoreValue('pt_avatar',cloudEmoji);profileStoreValue('pt_emoji',cloudEmoji)}catch(e){}}
  onboardOriginal=currentTheme();
  onboardFilter=categoryForTheme(onboardOriginal);
  onboardModal=document.createElement('div');onboardModal.id='pt-theme-onboard';
  window.__ptOnboardOpenCount=(window.__ptOnboardOpenCount||0)+1;
  onboardModal.innerHTML='<div class="pt-onboard-card" role="dialog" aria-modal="true" aria-label="Welcome — personalise your workspace">'+
    '<button type="button" class="pt-onboard-x" aria-label="Skip for now">\u2715</button>'+
    '<div class="pt-onboard-mark">\u26a1</div>'+
    '<h2>Pick Your Color Theme</h2>'+
    '<p class="pt-onboard-sub">You can change any of these \u2014 plus sounds, haptics, and custom themes \u2014 anytime in \u2699\ufe0f Settings.</p>'+
    '<p class="pt-onboard-tip">Tip: Check out \u2699\ufe0f Settings anytime \u2014 you can create your own custom themes, change your display name, customize your avatar icon, and tweak sounds &amp; haptics!</p>'+
    '<section class="pt-onboard-section" data-onboard-section="theme">'+
      '<h3>1. Choose Your Color Theme</h3>'+
      '<p class="pt-onboard-note">You can also create your own custom themes anytime in \u2699\ufe0f Settings!</p>'+
      '<div class="pt-onboard-pills">'+THEME_CATEGORIES.map(function(c){
        return '<button type="button" data-onboard-cat="'+esc(c.label)+'" aria-pressed="false">'+esc(c.label)+'</button>';
      }).join('')+'</div>'+
      '<div id="pt-onboard-swatches" class="pt-onboard-swatches"></div>'+
    '</section>'+
    '<section class="pt-onboard-section" data-onboard-section="name">'+
      '<h3>2. Choose Your Display Name</h3>'+
      '<label class="pt-onboard-name-field" for="pt-onboard-name">Display name<input type="text" id="pt-onboard-name" maxlength="32" autocomplete="nickname" placeholder="Your display name" value="'+esc(prefill)+'"></label>'+
    '</section>'+
    '<section class="pt-onboard-section" data-onboard-section="avatar">'+
      '<h3>3. Choose Your Avatar Icon (Any Emoji)</h3>'+
      '<div class="pt-onboard-emoji"><input type="text" id="pt-onboard-emoji" maxlength="12" aria-label="Profile emoji" placeholder="\u2728" value="'+esc(cloudEmoji||'')+'">'+
        AVATAR_CHOICES.map(function(a){
          return '<button type="button" data-onboard-emoji="'+esc(a)+'" aria-pressed="false" title="'+esc(a)+'">'+esc(a)+'</button>';
        }).join('')+'</div>'+
    '</section>'+
    '<div class="pt-onboard-actions"><button type="button" class="pt-onboard-keep">Skip</button>'+
      '<button type="button" class="pt-onboard-confirm">Save &amp; Start</button></div></div>';
  document.body.appendChild(onboardModal);
  renderOnboardSwatches();renderOnboardEmoji();
  /* Newly mounted modal controls become tactile immediately, even before the
     next MutationObserver microtask. */
  bindNativeSwitchLabels(onboardModal);
  onboardModal.addEventListener('input',function(e){
    if(e.target&&e.target.id==='pt-onboard-emoji'){
      var v=String(e.target.value||'').trim();
      if(!v||v==='None'){setProfileEmoji('',true);renderOnboardEmoji();return}
      var em=firstEmojiGrapheme(v);
      if(em){setProfileEmoji(em,true);renderOnboardEmoji()}
    }
  });
  onboardModal.addEventListener('change',function(e){
    if(e.target&&e.target.id==='pt-onboard-emoji'){setProfileEmoji(e.target.value,true);renderOnboardEmoji()}
  });
  onboardModal.addEventListener('click',function(e){
    if(e.target.closest('.pt-onboard-x')||e.target.closest('.pt-onboard-keep')){finishOnboard(true);return}
    var em=e.target.closest('[data-onboard-emoji]');
    if(em){setProfileEmoji(em.dataset.onboardEmoji,true);renderOnboardEmoji();PTSound.pop();return}
    var cat=e.target.closest('[data-onboard-cat]');
    if(cat){onboardFilter=cat.dataset.onboardCat;renderOnboardSwatches();PTSound.pop();return}
    var sw=e.target.closest('[data-onboard-theme]');
    if(sw){setTheme(sw.dataset.onboardTheme,true);renderOnboardSwatches();PTSound.pop();return}
    if(e.target.closest('.pt-onboard-confirm')){finishOnboard(false);return}
    if(e.target===onboardModal){finishOnboard(true);return}
  });
  window.__ptOnboardKeyHandler=function(e){if(e.key==='Escape')finishOnboard(true)};
  document.addEventListener('keydown',window.__ptOnboardKeyHandler);
}
function resetButtonHTML(id,label){
  return '<button type="button" class="pt-settings-btn" data-reset="'+esc(id)+'" data-label="'+esc(label)+'">'+esc(label)+'</button>';
}
async function handleSettingsReset(btn){
  var key=btn.dataset.reset||'';
  if(btn.dataset.confirm!=='1'){
    if(settingsModal)settingsModal.querySelectorAll('[data-reset]').forEach(function(x){x.dataset.confirm='0';x.textContent=x.dataset.label||''});
    btn.dataset.confirm='1';btn.textContent='Confirm Reset?';
    settingsMsg('Tap again to confirm '+(btn.dataset.label||'this reset')+'.');
    return;
  }
  btn.disabled=true;btn.textContent='Resetting\u2026';
  try{
    if(key==='all'){
      var list=resetTestList();
      for(var k=0;k<list.length;k++)await resetTest(list[k].id);
      settingsMsg('All test progress reset and synced to the cloud.');
    }else{
      await resetTest(key);
      settingsMsg((btn.dataset.label||'Test')+' progress reset and synced to the cloud.');
    }
  }catch(err){settingsMsg((err&&err.message)||'Reset failed. Please try again.',true)}
  finally{
    if(settingsModal)settingsModal.querySelectorAll('[data-reset]').forEach(function(x){
      x.disabled=false;x.dataset.confirm='0';x.textContent=x.dataset.label||'';
    });
  }
}
function randomBuiltInTheme(){
  var current=currentTheme(),pool=THEME_ORDER.filter(function(id){return id!==current});
  if(!pool.length)pool=THEME_ORDER.slice();
  var id=pool[Math.floor(Math.random()*pool.length)];
  setTheme(id);
  PTSound.pop();
  return id;
}
function renderCustomThemeInputs(t){
  if(!settingsModal)return;
  t=t||readCustomTheme()||customThemeDefaults();
  var name=settingsModal.querySelector('#pt-custom-name'),bg=settingsModal.querySelector('#pt-custom-bg'),
    surface=settingsModal.querySelector('#pt-custom-surface'),accent=settingsModal.querySelector('#pt-custom-accent'),
    idea=settingsModal.querySelector('#pt-custom-idea'),code=settingsModal.querySelector('#pt-custom-code');
  if(name)name.value=t.name;
  if(bg)bg.value=t.bg;
  if(surface)surface.value=t.surface;
  if(accent)accent.value=t.accent;
  if(idea)idea.value=t.idea||'';
  if(code)code.value=themeCode(t);
}
function customThemeFromInputs(){
  if(!settingsModal)return null;
  function val(id){var el=settingsModal.querySelector(id);return el?String(el.value||'').trim():''}
  var t={name:val('#pt-custom-name')||'My Custom Theme',bg:val('#pt-custom-bg'),
    surface:val('#pt-custom-surface'),accent:val('#pt-custom-accent'),idea:val('#pt-custom-idea').slice(0,240)};
  if(!validHex(t.bg)||!validHex(t.surface)||!validHex(t.accent)){
    settingsMsg('Choose valid hex colours for all three theme swatches.',true);return null;
  }
  return t;
}
function applyCustomTheme(t,msg){
  if(!t){settingsMsg('That theme code could not be read. Use Name|#bg|#surface|#accent.',true);return false}
  var stored=readThemeStorage()||{name:'My Custom Theme',bg:'#0f172a',surface:'#1e293b',accent:'#38bdf8',idea:'',svg:'',pattern:''};
  var clean=parseThemeStorage({name:t.name,bg:t.bg,surface:t.surface,accent:t.accent,idea:t.idea||'',
    svg:t.svg||stored.svg||'',pattern:t.pattern||''})||{name:String(t.name||'My Custom Theme'),bg:t.bg,surface:t.surface,accent:t.accent,idea:String(t.idea||'').slice(0,240),svg:'',pattern:''};
  var request=makePatternRequest(clean);
  if(request)clean.patternRequest=request;
  lsSet('pt_custom_theme',JSON.stringify(clean));
  upsertCustomTheme(clean);
  persistProfilePatch({custom_theme:JSON.stringify(clean),customThemes:readCustomThemeList(),custom_themes:readCustomThemeList()});
  injectThemeCSS();applyBgPatterns();renderCustomThemeInputs(clean);setTheme('custom',true);
  if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-custom-theme-change',{detail:clean}));
  if(settingsModal)settingsMsg(msg||('Custom theme “'+clean.name+'” saved and applied.'+(request?' Pattern request sent to Admin.':'')));
  PTSound.pop();
  return true;
}
async function copyCustomCode(){
  var t=customThemeFromInputs();if(!t)return;
  var ok=await copyStudyText(themeCode(t));
  settingsMsg(ok?'Theme code copied: '+themeCode(t):'Copy blocked — select the code field and copy manually.',!ok);
}
var UI_PREF_KEYS=['pt_font_scale','pt_instant_feedback','pt_auto_advance','pt_fx_level','pt_sound_volume','pt_haptics','pt_intro_enabled','pt_mute_intro_audio','pt_intro_sound',
  'pt_bg_patterns','pt_daily_goal','pt_shuffle_questions','pt_shuffle_choices','pt_ask_difficulty'];
function handleUIReset(btn){
  if(btn.dataset.confirm!=='1'){
    if(settingsModal)settingsModal.querySelectorAll('[data-ui-reset]').forEach(function(x){x.dataset.confirm='0';x.textContent='Reset UI Preferences'});
    btn.dataset.confirm='1';btn.textContent='Confirm UI Reset?';
    settingsMsg('Tap again to restore UI preferences only — progress stays saved.');
    return;
  }
  UI_PREF_KEYS.forEach(lsDel);
  applyStudyPrefs();applyBgPatterns();fxLabel();soundLabel();hapticsLabel();introLabel();introSoundLabel();studyLabels();
  if(settingsModal)settingsModal.querySelectorAll('[data-ui-reset]').forEach(function(x){
    x.disabled=false;x.dataset.confirm='0';x.textContent='Reset UI Preferences';
  });
  settingsMsg('UI preferences restored to defaults. Your answers, themes and profile are untouched.');
}
function openSettings(){
  if(settingsModal)return;
  closeUpdatesModal();
  closeStatsModal();
  /* Re-merge local + cloud saved themes every time Settings opens so the
     MY CUSTOM THEMES list and builder can never lose older saved themes. */
  syncCustomThemeList();
  settingsModal=document.createElement('div');settingsModal.id='pt-settings-modal';
  var isAdmin=isAdminAccount();
  var customNow=readCustomTheme()||customThemeDefaults();
  settingsModal.innerHTML='<div class="pt-settings-card" role="dialog" aria-modal="true" aria-label="Settings">'+
    '<div class="pt-settings-head"><div><h2>Settings</h2><p>Make the workspace yours.</p></div>'+
      '<button type="button" class="pt-settings-close" aria-label="Close settings">Close \u2715</button></div>'+
    '<p class="pt-settings-msg" id="pt-settings-msg"></p>'+
    '<section class="pt-settings-section"><h3>Color Theme</h3><p>27 looks in four groups — changes apply instantly and stay saved.</p>'+
      '<p class="pt-settings-msg" id="pt-theme-msg"></p>'+
      '<button type="button" class="pt-settings-surprise" id="pt-settings-surprise">🎲 Surprise Me (Random Theme)</button>'+
      '<div id="pt-theme-grid"></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Background Patterns<small>Ultra-subtle pure-CSS textures, unique to every theme</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-bg-patterns" aria-pressed="true"></button></div></section>'+
    '<section class="pt-settings-section"><h3>🎨 Custom Theme Builder</h3><p>Build a palette, save it, then share it with a copy-friendly code.</p>'+
      '<div class="pt-custom-grid">'+
        '<label class="pt-custom-field name">Theme Name<input type="text" id="pt-custom-name" maxlength="40" value="'+esc(customNow.name)+'"></label>'+
        '<label class="pt-custom-field">Background<input type="color" id="pt-custom-bg" value="'+esc(customNow.bg)+'"></label>'+
        '<label class="pt-custom-field">Card Surface<input type="color" id="pt-custom-surface" value="'+esc(customNow.surface)+'"></label>'+
        '<label class="pt-custom-field">Primary Accent<input type="color" id="pt-custom-accent" value="'+esc(customNow.accent)+'"></label>'+
        '<label class="pt-custom-field idea">Pattern Idea / Suggestion<input type="text" id="pt-custom-idea" maxlength="240" placeholder="An electric Pikachu storm, cherry blossoms, neon palms…" value="'+esc(customNow.idea||'')+'"></label>'+
      '</div>'+
      '<p class="pt-custom-idea-help">Put an idea for a pattern — Big P will add it, and if you want it done ASAP let him know irl!</p>'+
      '<input type="text" id="pt-custom-code" spellcheck="false" aria-label="Theme share code" value="'+esc(themeCode(customNow))+'">'+
      '<div class="pt-settings-actions">'+
        '<button type="button" class="pt-settings-btn" id="pt-custom-save">Save &amp; Apply Custom Theme</button>'+
        '<button type="button" class="pt-settings-btn" id="pt-custom-copy">📋 Copy Theme Code</button>'+
        '<button type="button" class="pt-settings-btn" id="pt-custom-import">📥 Paste / Import Code</button>'+
      '</div></section>'+
    '<section class="pt-settings-section"><h3>Study &amp; Review</h3><p>Reading comfort and answer-flow settings apply to every test page.</p>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Reading Text Size<small>Scales question stems, choices, explanations and notes</small></span>'+
        '<span class="pt-settings-pillbar">'+['compact','normal','large'].map(function(v){return '<button type="button" class="pt-pill-opt" data-font-scale="'+v+'" aria-pressed="false">'+FONT_SCALE_LABELS[v]+'</button>'}).join('')+'</span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Instant Answer Feedback<small>Hide right/wrong colours and explanations until Score Summary</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-instant" aria-pressed="true"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Auto-Advance on Correct<small>Moves to the next unanswered question 850 ms after a correct MCQ</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-auto" aria-pressed="false"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Auto-Ask Difficulty<small>Pop up Easy / Shaky / Tough after each answer, or use the manual button</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-auto-difficulty" aria-pressed="false"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Shuffle Questions<small>Randomize the order questions appear in while keeping progress IDs intact</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-shuffle-q" aria-pressed="false"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Shuffle MCQ Choices<small>Randomize A/B/C/D positions while grading against the original answer key</small></span>'+
        '<button type="button" class="pt-settings-btn pt-settings-toggle" id="pt-settings-shuffle-c" aria-pressed="false"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Daily Question Goal<small>Track today\u2019s answered questions on the workspace pill</small></span>'+
        '<span class="pt-settings-pillbar">'+Object.keys(STUDY_GOALS).map(function(v){return '<button type="button" class="pt-pill-opt" data-daily-goal="'+v+'" aria-pressed="false">'+STUDY_GOALS[v]+'</button>'}).join('')+'</span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Celebrations Level<small>Choose confetti particles, glows only, or no celebration effects</small></span>'+
        '<span class="pt-settings-pillbar">'+['full','subtle','off'].map(function(v){return '<button type="button" class="pt-pill-opt" data-fx-level="'+v+'" aria-pressed="false">'+FX_LEVELS[v]+'</button>'}).join('')+'</span></div></section>'+
    '<section class="pt-settings-section"><h3>Keyboard Shortcuts</h3><p>When you are not typing in a note or input.</p>'+
      '<div class="pt-shortcut-grid">'+
        '<span class="pt-shortcut-pill"><kbd>A</kbd>–<kbd>D</kbd><span>Choose an answer (or 1–4)</span></span>'+
        '<span class="pt-shortcut-pill"><kbd>F</kbd><span>Flag / unflag question</span></span>'+
        '<span class="pt-shortcut-pill"><kbd>N</kbd> / <kbd>→</kbd><span>Next question</span></span>'+
        '<span class="pt-shortcut-pill"><kbd>P</kbd> / <kbd>←</kbd><span>Previous question</span></span>'+
        '<span class="pt-shortcut-pill"><kbd>Z</kbd><span>Focus / Zen Mode</span></span>'+
        '<span class="pt-shortcut-pill"><kbd>?</kbd><span>Shortcut help overlay</span></span>'+
      '</div></section>'+
    '<section class="pt-settings-section"><h3>Celebrations &amp; Confetti</h3><p>Streak milestones and score showers.</p>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Animations<small>Milestone confetti, toasts and micro-effects</small></span>'+
      '<button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-fx" aria-pressed="true"></button></div>'+
      '<div class="pt-settings-row pt-sound-row"><span class="pt-settings-row-label">Sound Volume<small>Answer, streak, flag and UI feedback</small></span>'+
      '<span class="pt-sound-controls"><input type="range" id="pt-settings-volume" min="0" max="100" step="1" value="80" aria-label="Sound volume">'+
      '<output id="pt-settings-volume-val" for="pt-settings-volume">80%</output>'+
      '<button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-sound" aria-pressed="true"></button></span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Haptics / Vibrations<small>Short tactile feedback on supported phones</small></span>'+
      '<span class="pt-settings-actions"><button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-haptics" aria-pressed="true"></button>'+
      '<label for="pt-haptic-switch" role="button" tabindex="0" class="pt-settings-btn" id="pt-settings-test-haptics">Test Haptics</label></span></div>'+
      '<p class="pt-haptics-note">Works on Android &amp; iPhone (iOS 17.4+ Safari; requires System Haptics enabled in iOS Settings).</p>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Intro Animation<small>Smash-style Thunderbolt startup on the home page, once per browser session</small></span>'+
      '<span class="pt-settings-actions"><button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-intro" aria-pressed="true"></button>'+
      '<button type="button" class="pt-settings-btn" id="pt-settings-replay-intro">⚡ Replay Intro</button></span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Mute Intro Audio<small>Silence the startup intro and ⚡ Replay Intro completely</small></span>'+
      '<button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-intro-sound" aria-pressed="false"></button></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">🎉 Test Effects<small>Mini confetti burst, chime at the current volume and a haptic tap</small></span>'+
      '<button type="button" class="pt-settings-btn pt-settings-fx" id="pt-settings-test-effects">Test Effects 🎉</button></div></section>'+
    '<section class="pt-settings-section"><h3>Reset Progress</h3><p>Each reset clears that test\u2019s answers, written self-grades and flags.</p>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Individual tests<small>Two-step confirmation protects your streak</small></span>'+
      '<span class="pt-settings-actions">'+resetTestList().map(function(t){return resetButtonHTML(t.id,'Reset '+t.label)}).join('')+'</span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Everything<small>Clear Physics 12 and Biology 12 together</small></span>'+
      '<span class="pt-settings-actions">'+resetButtonHTML('all','Reset All Tests')+'</span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">UI Preferences Only<small>Font scale, feedback, volume, patterns, goals, shuffles and haptics — progress stays saved</small></span>'+
      '<span class="pt-settings-actions"><button type="button" class="pt-settings-btn" data-ui-reset data-confirm="0">Reset UI Preferences</button></span></div></section>'+
    '<section class="pt-settings-section"><h3>Account &amp; Profile</h3><p>Session tools live here so the header stays clean.</p>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Display Nickname<small>Used in the top bar and greetings; sign-in username never changes</small></span>'+
        '<input type="text" id="pt-profile-nickname" maxlength="32" value="'+esc(displayNickname(session&&session.username))+'"></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Avatar Emoji<small>Pick a companion or type/paste any emoji for the top bar</small></span>'+
        '<span class="pt-emoji-controls"><input type="text" id="pt-profile-emoji" maxlength="12" aria-label="Profile emoji" placeholder="✨" value="'+esc(profileAvatar())+'">'+
        '<span class="pt-emoji-suggest">'+AVATAR_CHOICES.map(function(a){
          return '<button type="button" class="pt-emoji-opt" data-emoji="'+esc(a)+'" aria-pressed="false" title="'+esc(a)+'">'+esc(a)+'</button>';
        }).join('')+'</span></span></div>'+
      '<div class="pt-settings-row"><span class="pt-settings-row-label">Signed in as<small data-profile-summary>'+esc(profileBadgeText(session&&session.username))+'</small></span>'+
      '<span class="pt-settings-actions">'+(isAdmin?'<button type="button" class="pt-settings-btn" id="pt-settings-admin">Admin / Users</button>':'')+
      '<button type="button" class="pt-settings-btn logout" id="pt-settings-logout">Log Out</button></span></div></section></div>';
  document.body.appendChild(settingsModal);
  themeCatOpen=null; /* only the active theme's category starts expanded */
  renderThemeGrid();
  fxLabel();
  soundLabel();
  hapticsLabel();
  introLabel();
  introSoundLabel();
  studyLabels();
  profileLabels();
  if(isAdmin)refreshPatternBadge();
  settingsModal.addEventListener('input',function(e){
    if(e.target&&e.target.id==='pt-settings-volume')setSoundVolume(e.target.value,false);
    if(e.target&&e.target.id==='pt-profile-emoji'){
      var v=String(e.target.value||'').trim();
      if(!v||v==='None')setProfileEmoji('');
      else{var em=firstEmojiGrapheme(v);if(em)setProfileEmoji(em)}
      return;
    }
    if(e.target&&['pt-custom-name','pt-custom-bg','pt-custom-surface','pt-custom-accent','pt-custom-idea'].indexOf(e.target.id)>=0){
      var code=settingsModal.querySelector('#pt-custom-code'),t=customThemeFromInputs();
      if(code&&t)code.value=themeCode(t);
    }
  });
  settingsModal.addEventListener('change',function(e){
    if(e.target&&e.target.id==='pt-settings-volume')setSoundVolume(e.target.value,true);
    if(e.target&&e.target.id==='pt-profile-nickname')saveNickname(e.target.value);
    if(e.target&&e.target.id==='pt-profile-emoji')saveAvatar(e.target.value);
  });
  settingsModal.addEventListener('click',function(e){
    if(e.target===settingsModal){PTHaptics.tap();closeSettings();return}
    if(e.target.closest('.pt-settings-close')){closeSettings();return}
    if(e.target.closest('#pt-settings-surprise')){randomBuiltInTheme();return}
    if(e.target.closest('#pt-settings-bg-patterns')){setBgPatterns(!prefBgPatterns());return}
    if(e.target.closest('#pt-custom-save')){applyCustomTheme(customThemeFromInputs());return}
    if(e.target.closest('#pt-custom-copy')){copyCustomCode();return}
    if(e.target.closest('#pt-custom-import')){
      var t=parseThemeCode(settingsModal.querySelector('#pt-custom-code').value);
      renderCustomThemeInputs(t);
      applyCustomTheme(t,t?'Theme code imported and applied.':null);
      return;
    }
    var em=e.target.closest('[data-emoji]');if(em){saveAvatar(em.dataset.emoji);return}
    var catBtn=e.target.closest('[data-theme-cat]');if(catBtn){toggleThemeCategory(catBtn);return}
    var customSwatch=e.target.closest('[data-custom-theme-index]');
    if(customSwatch){
      var list=readCustomThemeList(),chosen=list[parseInt(customSwatch.dataset.customThemeIndex,10)];
      if(chosen){
        lsSet('pt_custom_theme',JSON.stringify(chosen));
        writeCustomThemeList(list);
        /* Applying a saved theme is a selection change too: sync it (and the
           list it came from) to the account's JSON profile column. */
        persistProfilePatch({custom_theme:JSON.stringify(chosen),customThemes:list,custom_themes:list});
        injectThemeCSS();applyBgPatterns();renderCustomThemeInputs(chosen);setTheme('custom',true);
        settingsMsg('Custom theme “'+chosen.name+'” applied.');
        PTSound.pop();
      }
      return;
    }
    var theme=e.target.closest('[data-theme]');if(theme){var changed=currentTheme()!==theme.dataset.theme;setTheme(theme.dataset.theme);if(changed)PTSound.pop();return}
    var scale=e.target.closest('[data-font-scale]');if(scale){setFontScale(scale.dataset.fontScale);return}
    var level=e.target.closest('[data-fx-level]');if(level){setFxLevel(level.dataset.fxLevel);return}
    if(e.target.closest('#pt-settings-instant')){setInstantFeedback(!prefInstantFeedback());return}
    if(e.target.closest('#pt-settings-auto')){setAutoAdvance(!prefAutoAdvance());return}
    if(e.target.closest('#pt-settings-auto-difficulty')){setAskDifficulty(prefAskDifficulty()==='auto'?'manual':'auto');return}
    if(e.target.closest('#pt-settings-shuffle-q')){setShuffleQuestions(!prefShuffleQuestions());return}
    if(e.target.closest('#pt-settings-shuffle-c')){setShuffleChoices(!prefShuffleChoices());return}
    var goal=e.target.closest('[data-daily-goal]');if(goal){setDailyGoal(goal.dataset.dailyGoal);return}
    if(e.target.closest('#pt-settings-fx')){setEffects(!fxEnabled);return}
    if(e.target.closest('#pt-settings-sound')){PTSound.toggleMute();return}
    if(e.target.closest('#pt-settings-haptics')){
      setHaptics(!hapticsEnabled());
      try{PTHaptics.tap()}catch(err){}
      return;
    }
    if(e.target.closest('#pt-settings-test-haptics')){
      try{PTHaptics.streak()}catch(err){}
      settingsMsg('Haptic pulse sent');
      return;
    }
    if(e.target.closest('#pt-settings-intro')){setIntroEnabled(!introEnabled());return}
    if(e.target.closest('#pt-settings-intro-sound')){setIntroAudioMuted(!introAudioMuted());return}
    if(e.target.closest('#pt-settings-replay-intro')){closeSettings();playIntro(true);return}
    if(e.target.closest('#pt-settings-test-effects')){PTCelebrate.test();settingsMsg('Test effects fired — chime at '+soundVolume()+'% volume.');return}
    var uiReset=e.target.closest('[data-ui-reset]');if(uiReset){handleUIReset(uiReset);return}
    var reset=e.target.closest('[data-reset]');if(reset){handleSettingsReset(reset);return}
    if(e.target.closest('#pt-settings-admin')){closeSettings();openAdmin();return}
    if(e.target.closest('#pt-settings-logout')){closeSettings();lock()}
  });
  settingsKeyHandler=function(e){
    if(e.key==='Escape'){closeSettings();return}
    if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='pt-settings-test-haptics'){
      e.preventDefault();
      try{e.target.click()}catch(err){}
    }
  };
  document.addEventListener('keydown',settingsKeyHandler);
}
/* ---------- personalized greeting ---------- */

/* Four accurate local-time buckets. Each template contains <Name>, replaced with
   the capitalized display name at selection time. 28 variations per bucket. */
var GREETING_BUCKETS={
  morning:[ /* 5:00 AM – 11:59 AM */
    'Morning grind, <Name> ☀️',
    'Early bird gets the 95%, <Name> ☕',
    'Rise and review, <Name> 🌅',
    'Fresh brain, fresh questions, <Name> 🧠',
    'Morning warm-up unlocked, <Name> ⚡',
    'Coffee first, calculus second, <Name> ☕',
    'Sun’s up, flashcards out, <Name> 🌞',
    'First-period focus, <Name> 🎯',
    'Breakfast, then brain gains, <Name> 🥞',
    'Morning momentum starts here, <Name> 🚀',
    'Dew on the grass, derivs on the page, <Name> 🌄',
    'Alarm was worth it, <Name> ⏰',
    'Quiet morning, loud progress, <Name> 📈',
    'Coffee loaded, cache warmed, <Name> ☕',
    'Before the bell rings, <Name> 🔔',
    'Sunrise study streak, <Name> 🌅',
    'Morning MCQ calibration, <Name> 🎯',
    'Your brain booted faster than the Wi-Fi, <Name> 💻',
    'Fresh page, fresh shot at 100%, <Name> 📝',
    'Outrunning the snooze button, <Name> ⏱️',
    'Morning light, clear mind, <Name> ✨',
    'One latte, two problem sets, <Name> ☕',
    'Start strong, finish stronger, <Name> 💪',
    'The early solution clears the day, <Name> 🧠',
    'Sun-up syllabus sweep, <Name> 🌞',
    'Morning review, zero regrets, <Name> ✅',
    'Caffeine and confidence, <Name> ⚡',
    'Today’s first win is already loading, <Name> 🎮'
  ],
  afternoon:[ /* 12:00 PM – 4:59 PM */
    'Afternoon lock-in, <Name> ⚡',
    'Post-lunch review mode, <Name> 📚',
    'Midday momentum, <Name> 🚀',
    'Keeping the streak alive, <Name> 🔥',
    'Afternoon brain gains, <Name> 💡',
    'Halfway through the day, <Name> 🎯',
    'Lunch break over, focus back on, <Name> 🥪',
    'Second wind, first-place energy, <Name> 🌬️',
    'Clock’s ticking, you’re clicking, <Name> 🖱️',
    'Afternoon answer spree, <Name> ✅',
    'Noon to four, learn more, <Name> 📖',
    'Cafeteria chatter? Not your problem, <Name> 🎧',
    'Peak productivity window, <Name> ⏱️',
    'Turn the page, keep the pace, <Name> 📘',
    'Midday check-in: still winning, <Name> 🏆',
    'Sun high, standards higher, <Name> ☀️',
    'Mini-review, major payoff, <Name> 🧠',
    'Afternoon lab brain activated, <Name> 🔬',
    'Bell schedule can’t stop you, <Name> 🛑',
    'Grind now, breeze later, <Name> 🌬️',
    'Three o’clock, still on task, <Name> 🕒',
    'Synced progress, steady nerves, <Name> ☁️',
    'Your notes are doing overtime, <Name> 📓',
    'Momentum is a habit, <Name> 🔁',
    'Half the day left, all the focus, <Name> 🎯',
    'Afternoon glow-up, <Name> ✨',
    'Question queue, cleared, <Name> 🧹',
    'Study now, victory lap later, <Name> 🏁'
  ],
  evening:[ /* 5:00 PM – 9:59 PM */
    'Evening review session, <Name> 🌆',
    'Prime study hours, <Name> ✨',
    'Dinner’s done, time to lock in, <Name> 🎧',
    'Evening grind mode, <Name> 🔥',
    'Knocking out practice sets, <Name> 💪',
    'Steady evening progress, <Name> 📘',
    'Sunset, then success, <Name> 🌇',
    'Homework first, chill second, <Name> 🎮',
    'Golden hour, golden answers, <Name> 🌅',
    'Evening reset, full focus, <Name> 🧠',
    'Desk lamp on, distractions off, <Name> 💡',
    'After-dinner brain window, <Name> 🍽️',
    'The quiet hours are your edge, <Name> 🌙',
    'Evening streak, still unbroken, <Name> 🔥',
    'One more set before bed, <Name> 📚',
    'City lights, study lights, <Name> 🌃',
    'Slow evening, sharp answers, <Name> 🎯',
    'Your future self is cheering, <Name> 📣',
    'Prime time, no prime-time TV, <Name> 📺',
    'Evening paper, morning confidence, <Name> 📝',
    'Wind down? Not yet, <Name> ⏳',
    'Focus mode: evening edition, <Name> 🎧',
    'The sun set, your standards didn’t, <Name> 🌇',
    'Tea, notes, and a plan, <Name> 🍵',
    'Evening reps, morning results, <Name> 🏋️',
    'Closer to done with every click, <Name> ✅',
    'Night shift scholar, <Name> 🌆',
    'Finish the set, own the evening, <Name> 🏆'
  ],
  lateNight:[ /* 10:00 PM – 4:59 AM */
    'Late-night study session, <Name> 🌙',
    'Midnight oil burning, <Name> 🕯️',
    'Night owl review mode, <Name> 🦉',
    'After-hours grind, <Name> 🌌',
    'Past bedtime, still locking in, <Name> 😴',
    'Quiet house, sharp focus, <Name> 🌠',
    '3 AM academic weapon arc, <Name> ⚔️',
    'Stars out, flashcards out, <Name> ⭐',
    'Nobody’s awake, everybody’s answers are, <Name> 🤫',
    'Moonlight and multiple choice, <Name> 🌙',
    'Sleep can wait, this set can’t, <Name> ⏳',
    'Night-mode brain, unlocked, <Name> 🌗',
    'Silence is your study buddy, <Name> 🤐',
    'The clock says stop, you say one more, <Name> 🕐',
    'Midnight notes, morning wins, <Name> 🌃',
    'Dreaming of a 95, studying for it now, <Name> 💭',
    'After-dark answer streak, <Name> 🔥',
    'Pillow? Later. Problem set? Now, <Name> 📚',
    '2 AM and still dangerous with a pencil, <Name> ✏️',
    'Quiet hours, loud ambition, <Name> 🌌',
    'Night owl, straight-A flight path, <Name> 🦉',
    'Caffeine expired, focus didn’t, <Name> ☕',
    'The world is asleep, you’re ahead, <Name> 🌠',
    'Midnight grind, dawn payoff, <Name> 🌅',
    'No notifications, no excuses, <Name> 📵',
    'After-hours scholar energy, <Name> 🧠',
    'Sheet one, star many, <Name> 🌟',
    'Last set before lights out, <Name> 💡'
  ]
};

/* 114 distinct sub-lines: course-specific humour with genuine motivation. */
var STUDY_SUB_LINES=[
  'One question closer to surviving Grade 12.',
  'Procrastination fears a synced progress bar.',
  'Formula sheet locked & loaded.',
  'Small sessions compound. You’re up.',
  'Question by question — that’s the whole strategy.',
  'Every wrong MCQ now is a right answer on test day.',
  'Torque = r × F × sin(θ), and your grades are rotating upward.',
  'Le Chatelier says: add more study pressure, shift toward 100%.',
  'Remember the + C in Calculus and the semicolon in Java.',
  'Your future exam-day self is thanking you right now.',
  "Mitochondria is the powerhouse of the cell, and you're the powerhouse of this unit.",
  "Don't let a NullPointerException catch you on test day.",
  'Net force zero? Not on your study plan.',
  'If equilibrium shifts, shift your focus back to the notes.',
  'A great answer has good units and better timing.',
  'Chem equilibrium is like your motivation: keep adding reactant.',
  'Kₑq favours the side with more practice.',
  'Reaction rate up, panic rate down.',
  'Catalysts lower activation energy; review sessions lower confusion.',
  'Solubility rules: most answers are soluble if you show your work.',
  'Acid, base, salt — you can handle all three.',
  'Electrons go from high to low potential; you go from zero to hero.',
  'Oxidation is loss, procrastination is loss too.',
  'Hebden charts don’t memorize themselves.',
  'Data table down, confidence up.',
  'Titration curve steep, your learning curve steeper.',
  'pH 7 isn’t neutral about your progress.',
  'Buffer solution: keeps calm when the quiz gets acidic.',
  'The cell membrane is selective; so should your distractions be.',
  'ATP powers the cell; your streak powers the semester.',
  'Mitosis: one focused you becomes two prepared halves.',
  'Homeostasis means balance, not zero effort.',
  'Enzymes speed things up, including your comeback.',
  'Diffusion moves from high to low; your grade moves the other way.',
  'Circulation delivers oxygen; review delivers options.',
  'Alveoli trade gases; you trade distraction for focus.',
  'Digestion breaks things down; you break problems down.',
  'Nucleus: the control centre. Your planner: the control centre.',
  'Natural selection favours the prepared.',
  'Genotype: diligent. Phenotype: thriving.',
  'A limit is about where you’re heading, not where you are.',
  'Continuity means no gaps in your study streak.',
  'Derivative of effort is progress.',
  'Integrate small sessions into a big score.',
  'Squeeze theorem: sandwiched between doubt and done.',
  'Asymptotes are just goals you approach with class.',
  'If it’s 0/0, simplify — life’s too short for unsolved limits.',
  'Chain rule: every small step compounds.',
  'The + C is the universe’s reminder to stay humble.',
  'Slope today, mastery tomorrow.',
  'Instantaneous rate of change: that’s you, right now.',
  'A tangent touches once; you touch every question.',
  'Area under the curve = area under your control.',
  'Java compiles once; your habits compile daily.',
  'Objects hold state; you hold the line.',
  'Encapsulate the chaos, expose the answers.',
  'Abstraction: hide the messy code, show the result.',
  'Wrapper classes wrap values; you wrap up units.',
  'StringBuilder grows without making a scene.',
  'Semicolons end statements; determination ends excuses.',
  'No null answers on test day.',
  'Your brain is the only IDE that needs no updates.',
  'Debug the mistake, not your confidence.',
  'Loops: do the work until it sticks.',
  'Recursion: solve the small problem, trust the base case.',
  'If it throws an error, catch the lesson.',
  'Methods return results; you return to chapter one stronger.',
  'Static means shared — share your notes, not your stress.',
  'Physics formulas are less scary when you actually use them.',
  'Every vector has direction; so does your study plan.',
  'Momentum is mass times velocity; progress is focus times time.',
  'Conservation of energy: you can’t create time, only spend it well.',
  'Friction is real; so is your traction.',
  'Circuits flow better when the path is clear.',
  'Ohm’s law: V = IR, and effort = results.',
  'Waves need a medium; you need a quiet room.',
  'Optics: focus the light, focus the mind.',
  'Torque rewards the right angle and the right lever.',
  'Angular momentum keeps spinning when you keep showing up.',
  'Gravitational potential is high when you’re ahead.',
  'A free-body diagram solves half the battle.',
  'Sign conventions are annoying; being prepared isn’t.',
  'Units first, drama never.',
  'Show the derivation, earn the marks.',
  'Your eraser has seen more action than your phone.',
  'Notes written by you are notes understood by you.',
  'Flight mode is a study superpower.',
  'One focused tab beats twelve open ones.',
  'A timer is a promise to your future self.',
  'Retrieval practice: the brain’s favourite workout.',
  'Spaced repetition beats cramming every single time.',
  'Sleep is part of the study plan, not a betrayal.',
  'Water, snack, break, repeat.',
  'Confidence is just familiarity in a good outfit.',
  'The hard question is the one that teaches the most.',
  'Redo the wrong one until it feels obvious.',
  'Score summary is feedback, not a verdict.',
  'Flagged questions are future points in disguise.',
  'Your notes are a map; read the map.',
  'Small sessions compound like interest.',
  'You don’t need motivation; you need a start time.',
  'Done is better than perfect, but reviewed is better than done.',
  'The streak only works if you show up.',
  'Precision beats panic every time.',
  'Grade 12 is a season; you’re in your prime.',
  'Tomorrow’s easier because of tonight’s effort.',
  'Templates are training wheels; mastery is the ride.',
  'Your future self already bought the celebration snack.',
  'Read the question twice, answer once.',
  'Assumptions are where marks go to hide.',
  'A clean workspace is a clean headspace.',
  'Review is not repetition; it’s upgrading.',
  'You are the variable that changes the outcome.',
  'Every solution you write is a door you open.'
];

function ssGet(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
function ssSet(k,v){try{sessionStorage.setItem(k,String(v))}catch(e){}}
function bucketForHour(h){
  if(h>=5&&h<12)return 'morning';
  if(h>=12&&h<17)return 'afternoon';
  if(h>=17&&h<22)return 'evening';
  return 'lateNight';
}
/* Pick an index at random, never the exact one shown last in this tab. */
function pickAvoidRepeat(key,len){
  var last=ssGet(key),idx=Math.floor(Math.random()*len);
  if(len>1&&String(idx)===last)idx=(idx+1+Math.floor(Math.random()*(len-1)))%len;
  ssSet(key,idx);
  return idx;
}
function greetingFor(user,hour){
  var h=(typeof hour==='number')?hour:new Date().getHours();
  var bucket=bucketForHour(h),lines=GREETING_BUCKETS[bucket],name=displayNickname(user);
  var li=pickAvoidRepeat('pt_greeting_idx_'+bucket,lines.length);
  var si=pickAvoidRepeat('pt_subline_idx',STUDY_SUB_LINES.length);
  return {lead:lines[li].replace('<Name>',name),sub:STUDY_SUB_LINES[si],
    bucket:bucket,leadIndex:li,subIndex:si};
}
function renderGreeting(root,user){
  if(!root)return;
  user=user||currentUser();
  if(!user){root.textContent='';return}
  var g=greetingFor(user);
  root.textContent=g.lead;
  var sub=document.getElementById('pt-greeting-sub');
  if(sub)sub.textContent=g.sub;
}
function renderCommunity(){
  renderGreeting(document.getElementById('pt-greeting'));
}
var PTCommunity={render:renderCommunity,greeting:renderGreeting,greetingFor:greetingFor,
  buckets:function(){return GREETING_BUCKETS},subLines:function(){return STUDY_SUB_LINES},
  bucketForHour:bucketForHour};
if(document.addEventListener)document.addEventListener('pt-profile-change',function(){renderCommunity();updateProfileUI()});

/* Shared answer-flow hooks. Every existing test page renders MCQ choices as
   .choices button and feedback into #out, so these preferences can be applied
   without touching any question, answer key, solution or figure. */
var advanceTimer=null,advanceTarget=null;
function cancelAdvance(){if(advanceTimer){clearTimeout(advanceTimer);advanceTimer=null}advanceTarget=null}
function markNeutralPick(){
  if(prefInstantFeedback())return;
  var buttons=document.querySelectorAll('#app .choices button');
  if(!buttons.length)return;
  var all=Array.prototype.slice.call(buttons);
  var chosen=all.filter(function(b){return b.classList.contains('bad')||b.classList.contains('pt-neutral-pick')});
  if(!chosen.length){var oks=all.filter(function(b){return b.classList.contains('ok')});if(oks.length===1)chosen=oks}
  if(chosen.length!==1)return;
  chosen[0].classList.add('pt-neutral-pick');
}
function scheduleAdvance(){
  if(!prefAutoAdvance()||!prefInstantFeedback()){cancelAdvance();return}
  var out=document.getElementById('out');
  if(!out)return;
  var fb=out.querySelector('.fb.ok'),next=out.querySelector('#next');
  var eligible=!!fb&&fb.textContent.indexOf('You got it right!')>=0&&!!next&&next.textContent.indexOf('Next question')>=0;
  if(!eligible||document.querySelector('#app .card.pt-card-answered')){cancelAdvance();return}
  if(advanceTarget===next&&advanceTimer)return;
  cancelAdvance();
  advanceTarget=next;
  advanceTimer=setTimeout(function(){
    advanceTimer=null;advanceTarget=null;
    if(next.isConnected&&document.getElementById('out')===out&&
       prefAutoAdvance()&&prefInstantFeedback()&&
       document.documentElement.classList.contains('pt-smooth-scroll'))next.click();
  },850);
}
var studyObserver=null;
function observeStudyDOM(){
  if(studyObserver||!window.MutationObserver||!document.body)return;
  studyObserver=new MutationObserver(function(){
    markNeutralPick();
    scheduleAdvance();
  });
  studyObserver.observe(document.body,{childList:true,subtree:true});
}
function wireStudyHooks(){
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('.choices button'):null;
    if(t)t.classList.add('pt-neutral-pick');
  },true);
  document.addEventListener('pt-study-prefs-change',function(){
    markNeutralPick();
    scheduleAdvance();
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeStudyDOM,{once:true});
  else observeStudyDOM();
}
wireStudyHooks();
var PTStudyPrefs={get:studyPrefs,fontScale:prefFontScale,instantFeedback:function(){return prefInstantFeedback()?'on':'off'},
  autoAdvance:function(){return prefAutoAdvance()?'on':'off'},fxLevel:prefFxLevel,
  setFontScale:setFontScale,setInstantFeedback:setInstantFeedback,setAutoAdvance:setAutoAdvance,setFxLevel:setFxLevel};
window.PTStudyPrefs=PTStudyPrefs;

var PTAuth={
  init:function(opts){
    opts=opts||{};
    var wasBooted=booted;
    if(typeof opts.onUnlock==='function')callbacks.unlock.push(opts.onUnlock);
    if(typeof opts.onLock==='function')callbacks.lock.push(opts.onLock);
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
    else boot();
    if(wasBooted&&session&&opts.onUnlock){try{opts.onUnlock(session)}catch(e){}}
    return PTAuth;
  },
  session:function(){return session?{username:session.username,role:session.role}:null},
  setSync:setSync,
  setEffects:setEffects,
  openUpdates:openUpdatesModal,
  openSettings:openSettings,
  playIntro:function(){return playIntro(true)},
  unlockIntroAudioContext:unlockIntroAudioContext,
  maybePlayIntro:maybePlayIntro,
  introEnabled:introEnabled,
  introSoundEnabled:introSoundEnabled,
  introAudioMuted:introAudioMuted,
  setIntroAudioMuted:setIntroAudioMuted,
  setIntroSoundEnabled:setIntroSoundEnabled,
  setTheme:setTheme,
  studyPrefs:studyPrefs,
  setFontScale:setFontScale,
  setInstantFeedback:setInstantFeedback,
  setAutoAdvance:setAutoAdvance,
  setCelebrationsLevel:setFxLevel,
  setBgPatterns:setBgPatterns,
  randomTheme:randomBuiltInTheme,
  customTheme:function(){return readCustomTheme()},
  applyCustomTheme:applyCustomTheme,
  parseThemeCode:parseThemeCode,
  testEffects:function(){return PTCelebrate.test()},
  profile:function(){return {nickname:displayNickname(currentUser()),avatar:profileAvatar()}},
  setNickname:saveNickname,
  setAvatar:saveAvatar,
  community:PTCommunity,
  lock:lock,
  api:sb
};
var PTProgress={create:createProgress,rows:rows,counts:counts,flagCounts:flagCounts,countAnswers:countAnswers,
  setLaunchFilter:setLaunchFilter,takeLaunchFilter:takeLaunchFilter,
  setContinue:setContinue,takeContinue:takeContinue,
  get:function(testId){return progressRegistry[testId]||null},
  computeStats:computeStats,scopeMatches:scopeMatches,statsHTML:statsHTML,
  lastAt:getLastAt,setLastAt:setLastAt,
  openStatsModal:openStatsModal,closeStatsModal:closeStatsModal,resetTest:resetTest};

/* ---------- floating Next Unanswered jump pill ---------- */
var nextPillStyle=document.createElement('style');nextPillStyle.id='pt-next-pill-style';
nextPillStyle.textContent=[
 'html body #pt-next-unanswered{position:fixed;bottom:max(14px, env(safe-area-inset-bottom,0px));left:max(14px, env(safe-area-inset-left,0px));right:auto;z-index:8500;display:inline-flex;align-items:center;gap:7px;max-width:min(360px, calc(100vw - 28px));padding:11px 16px;border:1px solid var(--pt-accent-border);border-radius:999px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-accent-fg, var(--pt-on-accent));font:700 .82rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:.01em;box-shadow:0 10px 28px var(--pt-shadow),0 0 0 1px rgba(255,255,255,.08) inset;cursor:pointer;white-space:nowrap;transition:transform .3s var(--pt-ease),box-shadow .3s var(--pt-ease),opacity .25s var(--pt-ease)}',
 'html body #pt-next-unanswered:hover{transform:translateY(-3px);box-shadow:0 16px 34px var(--pt-shadow)}',
 'html body #pt-next-unanswered:active{transform:scale(.97)}',
 'html body #pt-next-unanswered[hidden]{display:none!important}',
 'html body #pt-next-unanswered .pt-next-arrow{font-size:1rem;line-height:1}',
 '@media (max-width:520px){html body #pt-next-unanswered{padding:10px 13px;font-size:.76rem;max-width:calc(100vw - 28px)}}',
 '@media (prefers-reduced-motion:reduce){html body #pt-next-unanswered{transition:none}}'
].join('\n');
document.head.appendChild(nextPillStyle);

function nextPillLabel(q){
  var s=String((q&&(q.label||q.id))||'?');
  if(/^Q\d+$/.test(s))return s;
  return s;
}
/* Test pages declare queue/i with top-level let, so they are reachable from a
   global Function but not as window properties. This bridge stays read-only
   except for the one intentional navigation assignment. */
function nextPillState(){
  try{
    return (new Function([
      'try{',
      'if(typeof queue==="undefined"||typeof i==="undefined"||!queue.length)return null;',
      'return {ids:queue.map(function(q){return q.id}),index:i};',
      '}catch(e){return null}'
    ].join('\n')))();
  }catch(e){return null}
}
function nextPillGo(index){
  try{
    return (new Function('index',[
      'try{',
      'if(typeof queue==="undefined"||typeof i==="undefined"||!queue[index])return false;',
      'i=index;',
      'if(typeof show==="function")show();else if(typeof begin==="function")begin(queue);',
      'return true;',
      '}catch(e){return false}'
    ].join('\n')))(index);
  }catch(e){return false}
}
function initNextUnanswered(){
  var tests=window.PT_TESTS||[],meta=null,path=(location.pathname||'').split('/').pop();
  for(var k=0;k<tests.length;k++){if(tests[k].url===path){meta=tests[k];break}}
  if(!meta||!document.getElementById('app'))return;
  var btn=document.createElement('button');
  btn.type='button';btn.id='pt-next-unanswered';btn.hidden=true;
  btn.setAttribute('aria-label','Jump to the next unanswered question');
  btn.innerHTML='<span class="pt-next-label">Next Unanswered</span><span class="pt-next-arrow" aria-hidden="true">→</span>';
  var leftHolder=document.getElementById('pt-float-pills-left');
  (leftHolder||document.body).appendChild(btn);
  var label=btn.querySelector('.pt-next-label'),current=null;
  function hide(){btn.hidden=true;current=null}
  function refresh(){
    var card=document.querySelector('#app .card');
    if(!card||document.getElementById('home')||!card.querySelector('.choices,#rev,.qtext,.qimg')){hide();return}
    var inst=window.PTProgress&&PTProgress.get?PTProgress.get(meta.id):null;
    var catalog=inst&&inst.catalog?inst.catalog():null;
    var answers=inst&&inst.answers?inst.answers():{};
    var all=(catalog&&catalog.questions)||[],byId={};
    all.forEach(function(q){byId[q.id]=q});
    var bridge=nextPillState(),list=[];
    if(bridge&&bridge.ids.length){
      bridge.ids.forEach(function(id){if(byId[id])list.push(byId[id])});
    }else list=all.slice();
    if(!list.length){hide();return}
    var at=bridge&&typeof bridge.index==='number'?bridge.index:-1;
    var currentQ=(at>=0&&list[at])?list[at]:null;
    /* Show Next Unanswered only when viewing an already-answered question. */
    if(!currentQ||!gradeAnswer(currentQ,answers[currentQ.id])){hide();return}
    var open=list.filter(function(q){return !gradeAnswer(q,answers[q.id])});
    if(!open.length){hide();return}
    var target=null;
    for(var n=0;n<open.length;n++){if(at<0||list.indexOf(open[n])>at){target=open[n];break}}
    if(!target)target=open[0];
    current={ids:list.map(function(q){return q.id}),nextId:target.id};
    label.textContent='Next Unanswered ('+nextPillLabel(target)+')';
    btn.hidden=false;
  }
  function pulse(){
    var card=document.querySelector('#app .card');
    if(!card)return;
    card.classList.remove('pt-resume-highlight');void card.offsetWidth;
    card.classList.add('pt-resume-highlight');
    try{card.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){card.scrollIntoView()}
    setTimeout(function(){card.classList.remove('pt-resume-highlight')},2000);
  }
  btn.addEventListener('click',function(){
    if(!current)return;
    var at=current.ids.indexOf(current.nextId);
    if(at>=0)nextPillGo(at);
    try{PTSound.pop()}catch(e){}
    pulse();refresh();
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});
  else refresh();
  if(window.MutationObserver){
    var app=document.getElementById('app'),mo=new MutationObserver(refresh);
    mo.observe(app,{childList:true,subtree:true});
  }
  setInterval(refresh,400);
  window.PTNextUnanswered={refresh:refresh,state:nextPillState};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initNextUnanswered,{once:true});
else initNextUnanswered();

/* ---------- study tools: navigator, shuffles, notes, mix, goals, badges ----------
   Everything here is additive: question data, answer keys and figures are never
   rewritten. Test-page lexical state is reached through the same Function bridge
   used by the Next Unanswered pill. */
var STUDY_GOALS={off:'Off','15':'15 Qs/day','25':'25 Qs/day','50':'50 Qs/day'};
function readJSONKey(k,fb){
  try{var raw=lsGet(k);if(!raw)return fb;var v=JSON.parse(raw);return v==null?fb:v}catch(e){return fb}
}
function writeJSONKey(k,v){try{lsSet(k,JSON.stringify(v))}catch(e){}}
function prefShuffleQuestions(){return lsGet('pt_shuffle_questions')==='on'}
function prefShuffleChoices(){return lsGet('pt_shuffle_choices')==='on'}
function prefDailyGoal(){
  var goals=STUDY_GOALS||{off:'Off','15':'15 Qs/day','25':'25 Qs/day','50':'50 Qs/day'};
  var v=norm(lsGet('pt_daily_goal')||'25');return goals[v]?v:'25';
}
function setShuffleQuestions(on){
  lsSet('pt_shuffle_questions',on?'on':'off');applyStudyPrefs();
  try{sessionStorage.removeItem('pt_q_order_reload')}catch(e){}
  if(!on)studyRestoreQueue();
  if(settingsModal)settingsMsg(on?'Questions will appear in a fresh random order.':'Question order restored to the test sequence.');
}
function setShuffleChoices(on){
  lsSet('pt_shuffle_choices',on?'on':'off');applyStudyPrefs();
  if(!on)studyRestoreChoices();
  if(settingsModal)settingsMsg(on?'MCQ choices will be shuffled without changing the answer key.':'MCQ choices restored to A–D order.');
}
function setDailyGoal(v){
  if(!STUDY_GOALS[v])v='25';
  lsSet('pt_daily_goal',v);applyStudyPrefs();refreshDailyPill();
  if(settingsModal)settingsMsg(v==='off'?'Daily goal turned off.':'Daily goal set to '+STUDY_GOALS[v]+'.');
}
function studyFeedback(){try{if(window.PTSound&&PTSound.pop)PTSound.pop()}catch(e){}}
function dayKey(d){
  d=d||new Date();
  var m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');
  return d.getFullYear()+'-'+m+'-'+day;
}
function dailyRecords(){return readJSONKey('pt_daily_log_'+dayKey(),[])}
function answerHistory(){return readJSONKey('pt_answer_history',[])}
function correctStreak(){
  var best=0,run=0,h=answerHistory();
  for(var i=0;i<h.length;i++){
    if(h[i]&&h[i].ok){run++;if(run>best)best=run}else run=0;
  }
  return best;
}
function studyDayStreak(){
  var days=readJSONKey('pt_study_days',[]).slice().sort(),best=0,run=0,prev=null;
  days.forEach(function(d){
    if(prev&&Math.round((Date.parse(d)-Date.parse(prev))/86400000)===1)run++;else run=1;
    if(run>best)best=run;prev=d;
  });
  return best;
}
function recordDailyAnswer(testId,qid,ok){
  if(!testId||!qid)return;
  var dk=dayKey(),key='pt_daily_log_'+dk,recs=readJSONKey(key,[]),marker=testId+'|'+qid;
  if(!recs.some(function(r){return r&&r.k===marker})){
    recs.push({k:marker,testId:testId,qid:qid,ok:!!ok,ts:Date.now()});
    writeJSONKey(key,recs);
  }
  var days=readJSONKey('pt_study_days',[]);
  if(days.indexOf(dk)<0){days.push(dk);writeJSONKey('pt_study_days',days)}
  var hist=answerHistory();hist.push({testId:testId,qid:qid,ok:!!ok,ts:Date.now()});
  if(hist.length>5000)hist=hist.slice(-5000);
  writeJSONKey('pt_answer_history',hist);
  var hr=new Date().getHours();
  if((hr>=23||hr<4)&&lsGet('pt_night_owl')!=='1')lsSet('pt_night_owl','1');
  if(document.dispatchEvent&&window.CustomEvent)document.dispatchEvent(new CustomEvent('pt-study-progress',{detail:{testId:testId,qid:qid,ok:!!ok}}));
  refreshDailyPill();
}
function wrapProgressForDailyTracking(){
  if(PTProgress.__studyWrapped)return;
  var original=PTProgress.create;
  PTProgress.create=function(cfg){
    var inst=original(cfg),testId=(cfg&&cfg.testId)||'',last=inst.answers()||{};
    var origChanged=inst.changed;
    inst.changed=function(){
      var before=last||{},after=inst.answers()||{},keys=Object.keys(after);
      var cat=inst.catalog&&inst.catalog(),byId={};
      if(cat&&cat.questions)cat.questions.forEach(function(q){byId[q.id]=q});
      var answeredChange=false,fresh=[];
      for(var n=0;n<keys.length;n++){
        var k=keys[n];if(k==='__notes'||k==='__tags'||k==='__stats'||k==='__lastAt')continue;
        if(!Object.prototype.hasOwnProperty.call(before,k)||before[k]!==after[k]){
          answeredChange=true;
          var ok=gradeAnswer(byId[k],after[k])==='correct';
          recordDailyAnswer(testId,k,ok);
          fresh.push({qid:k,ok:ok});
        }
      }
      if(answeredChange)setLastAt(testId);
      var result=origChanged.apply(inst,arguments);
      for(var f=0;f<fresh.length;f++)onAnswerRecorded(testId,fresh[f].qid,fresh[f].ok);
      last=Object.assign({},after);
      return result;
    };
    ['restoreLocal','loadCloud','reset','clearIncorrect'].forEach(function(fn){
      var o=inst[fn];if(typeof o!=='function')return;
      inst[fn]=function(){var r=o.apply(inst,arguments);last=Object.assign({},inst.answers()||{});return r};
    });
    return inst;
  };
  PTProgress.__studyWrapped=true;
}
wrapProgressForDailyTracking();
if(document.addEventListener){
  document.addEventListener('pt-study-progress',function(e){
    var d=e&&e.detail;
    if(d&&d.testId&&d.qid)setLastAt(d.testId);
  });
}

/* Test pages keep queue/i/answers in top-level let bindings. */
function studyState(){
  try{
    return (new Function([
      'try{',
      'if(typeof Q==="undefined"||typeof queue==="undefined")return null;',
      'var an=(typeof answers==="undefined"?{}:answers),fl=(typeof flags==="undefined"?{}:flags),o={};',
      'Object.keys(an).forEach(function(k){o[k]=an[k]});',
      'var f={};Object.keys(fl).forEach(function(k){f[k]=fl[k]});',
      'return {all:Q.map(function(q){return q.id}),queue:queue.map(function(q){return q.id}),',
      'index:(typeof i==="number"?i:0),answers:o,flags:f,hasShow:typeof show==="function"};',
      '}catch(e){return null}'
    ].join('\n')))();
  }catch(e){return null}
}
function studyGoIndex(idx){
  try{
    return (new Function('idx',[
      'try{',
      'if(typeof queue==="undefined"||typeof i==="undefined"||!queue[idx])return false;',
      'i=idx;if(typeof show==="function")show();return true;',
      '}catch(e){return false}'
    ].join('\n')))(idx);
  }catch(e){return false}
}
function studyGoId(qid){
  var st=studyState();if(!st)return false;
  var at=st.queue.indexOf(qid);return at<0?false:studyGoIndex(at);
}
function studyApplyQueue(ids,keepId){
  try{
    return (new Function('ids','keepId',[
      'try{',
      'if(typeof Q==="undefined"||typeof queue==="undefined")return false;',
      'var by={};Q.forEach(function(q){by[q.id]=q});',
      'queue=ids.map(function(id){return by[id]}).filter(Boolean);',
      'if(typeof i==="number"){var at=keepId?queue.map(function(q){return q.id}).indexOf(keepId):-1;i=at>=0?at:0}',
      'if(typeof show==="function")show();return true;',
      '}catch(e){return false}'
    ].join('\n')))(ids,keepId||'');
  }catch(e){return false}
}
function studyCurrentMeta(){
  var tests=window.PT_TESTS||[],path=(location.pathname||'').split('/').pop();
  for(var k=0;k<tests.length;k++)if(tests[k].url===path)return tests[k];
  return null;
}
function shuffleList(list){
  var a=list.slice();
  if(a.length>1){
    /* A shuffle that lands on the original order looks broken, so retry. */
    for(var attempt=0;attempt<10;attempt++){
      for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}
      if(!a.every(function(v,n){return v===list[n]}))return a;
    }
    a.push(a.shift());
  }
  return a;
}
function questionOrder(testId,allIds){
  var key='pt_q_order_'+testId,order=readJSONKey(key,null);
  if(!Array.isArray(order)||order.length!==allIds.length||allIds.some(function(id){return order.indexOf(id)<0})||
     (allIds.length>1&&order.every(function(id,n){return id===allIds[n]}))){
    order=shuffleList(allIds);writeJSONKey(key,order);
  }
  return order;
}
function applyQuestionShuffle(meta){
  if(!prefShuffleQuestions())return false;
  var st=studyState();if(!st||!st.all.length)return false;
  var order=questionOrder(meta.id,st.all),rank={};
  order.forEach(function(id,n){rank[id]=n});
  var next=st.queue.slice().sort(function(a,b){
    var ra=rank[a]===undefined?1e9:rank[a],rb=rank[b]===undefined?1e9:rank[b];return ra-rb;
  });
  if(next.join('|')===st.queue.join('|'))return false;
  return studyApplyQueue(next,st.queue[st.index]);
}
function choiceOrder(testId,qid,letters){
  var key='pt_c_order_'+testId+'_'+qid,order=readJSONKey(key,null);
  if(!Array.isArray(order)||order.length!==letters.length||letters.some(function(l){return order.indexOf(l)<0})||
     (letters.length>1&&order.every(function(l,n){return l===letters[n]}))){
    order=shuffleList(letters);writeJSONKey(key,order);
  }
  return order;
}
function relabelledChoiceHTML(btn,letter){
  var original=btn.dataset.ptChoiceHTML||btn.innerHTML;
  btn.dataset.ptChoiceHTML=original;
  var out=original.replace(/^<b>\s*[A-D]\s*\.\s*<\/b>/i,'<b>'+letter+'.</b>');
  if(out===original)out=original.replace(/^\s*[A-D]\s*\./,letter+'.');
  if(out===original)out=original.replace(/^\s*[A-D]\s*$/,letter);
  if(out===original)out=original.replace(new RegExp('\\b'+btn.dataset.ptChoiceLetter+'\\b'),letter);
  return out;
}
function applyChoiceShuffle(meta){
  if(!prefShuffleChoices())return;
  var st=studyState();if(!st||!st.queue[st.index])return;
  var qid=st.queue[st.index],buttons=Array.prototype.slice.call(document.querySelectorAll('#app .card .choices button'));
  if(buttons.length<2)return;
  buttons.forEach(function(b){
    if(!b.dataset.ptChoiceLetter)b.dataset.ptChoiceLetter=b.dataset.l||'';
    if(!b.dataset.ptChoiceHTML)b.dataset.ptChoiceHTML=b.innerHTML;
    b.innerHTML=relabelledChoiceHTML(b,b.dataset.ptChoiceLetter);
  });
  var letters=buttons.map(function(b){return b.dataset.ptChoiceLetter}),order=choiceOrder(meta.id,qid,letters);
  var parent=buttons[0].parentNode,visible='ABCD';
  order.forEach(function(orig,pos){
    var b=buttons.filter(function(x){return x.dataset.ptChoiceLetter===orig})[0];
    if(!b)return;
    b.style.order=String(pos);
    b.innerHTML=relabelledChoiceHTML(b,visible[pos]||orig);
    parent.appendChild(b);
  });
}
/* Turning a shuffle off puts the live session back into its natural order while
   keeping the current question and every saved answer untouched. */
function studyRestoreQueue(){
  if(prefShuffleQuestions())return false;
  var st=studyState();if(!st||!st.all.length)return false;
  var rank={};st.all.forEach(function(id,n){rank[id]=n});
  var next=st.queue.slice().sort(function(a,b){
    var ra=rank[a]===undefined?1e9:rank[a],rb=rank[b]===undefined?1e9:rank[b];return ra-rb;
  });
  if(next.join('|')===st.queue.join('|'))return false;
  return studyApplyQueue(next,st.queue[st.index]);
}
function studyRestoreChoices(){
  if(prefShuffleChoices())return;
  var buttons=Array.prototype.slice.call(document.querySelectorAll('#app .card .choices button'));
  if(!buttons.length)return;
  var parent=buttons[0].parentNode;
  buttons.forEach(function(b){
    if(b.dataset.ptChoiceHTML)b.innerHTML=b.dataset.ptChoiceHTML;
    b.style.order='';
  });
  buttons.sort(function(a,b){
    return String(a.dataset.ptChoiceLetter||a.dataset.l||'').localeCompare(String(b.dataset.ptChoiceLetter||b.dataset.l||''));
  }).forEach(function(b){parent.appendChild(b)});
}
function recordNoteSnippet(meta){
  var ta=document.querySelector('#app #pt-note-text');if(!ta)return;
  var st=studyState();if(!st||!st.queue[st.index])return;
  var qid=st.queue[st.index],card=document.querySelector('#app .card'),parts=[];
  if(card){
    var qt=card.querySelector('.qtext'),jc=card.querySelector('.java-code'),im=card.querySelector('#qi');
    if(qt&&qt.textContent.trim())parts.push(qt.textContent.trim());
    if(jc&&jc.textContent.trim())parts.push(jc.textContent.trim());
    if(im&&im.alt)parts.push(im.alt);
  }
  var text=parts.join(' ').replace(/\s+/g,' ').slice(0,160)||('Question '+qid);
  var key='pt_note_snips_'+meta.id,map=readJSONKey(key,{});
  if(map[qid]!==text){map[qid]=text;writeJSONKey(key,map)}
}
/* Notes can jump into a test before its mode picker has started a queue. */
function studyEnsureQueue(){
  var st=studyState();if(st&&st.queue&&st.queue.length)return true;
  try{
    return (new Function([
      'try{',
      'if(typeof Q==="undefined"||typeof begin!=="function")return false;',
      'begin(Q.slice());return true;',
      '}catch(e){return false}'
    ].join('\n')))();
  }catch(e){return false}
}
function flashStudyCard(){
  var card=document.querySelector('#app .card');if(!card)return;
  card.classList.remove('pt-resume-highlight');void card.offsetWidth;card.classList.add('pt-resume-highlight');
  try{card.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){card.scrollIntoView()}
  setTimeout(function(){card.classList.remove('pt-resume-highlight')},2200);
}
function consumeJump(meta){
  var qid;try{qid=sessionStorage.getItem('pt_jump_'+meta.id);sessionStorage.removeItem('pt_jump_'+meta.id)}catch(e){}
  if(!qid)return false;
  setTimeout(function(){
    studyEnsureQueue();
    if(studyGoId(qid))flashStudyCard();
  },40);
  return true;
}
function questionCountLabel(n){
  var count=Math.max(0,Number(n)||0);
  return count>0?'1\u2013'+count:'0';
}
function injectNavButton(n){
  var row=document.querySelector('#app .pt-intro-row');if(!row)return;
  var b=row.querySelector('[data-pt-nav-open]');
  if(!b){
    b=document.createElement('button');b.type='button';
    b.className='pt-score-link pt-nav-toggle';b.setAttribute('data-pt-nav-open','1');
    b.innerHTML='<span>📋 Questions</span>';
    row.insertBefore(b,row.querySelector('[data-score]')||null);
  }
  b.innerHTML='<span>📋 Questions ('+questionCountLabel(n)+')</span>';
}
function closeNavDrawer(){
  var d=document.getElementById('pt-nav-drawer');if(d)d.remove();
}
function toggleNavCollapse(){
  var d=document.getElementById('pt-nav-drawer');if(!d)return;
  d.classList.toggle('collapsed');
  var b=d.querySelector('[data-pt-nav-collapse]');
  if(b)b.textContent=d.classList.contains('collapsed')?'Expand':'Collapse';
}
function openNavDrawer(meta){
  closeNavDrawer();
  var st=studyState();if(!st||!st.queue.length)return;
  var inst=PTProgress.get?PTProgress.get(meta.id):null,cat=inst&&inst.catalog&&inst.catalog(),byId={};
  if(cat&&cat.questions)cat.questions.forEach(function(q){byId[q.id]=q});
  var answers=st.answers,flags=st.flags,notes=answers.__notes||{},counts={ok:0,bad:0,flag:0,note:0};
  var visible=st.queue.map(function(qid,idx){return {qid:qid,idx:idx}}).filter(function(x){
    return !prefUnansweredOnly()||!gradeAnswer(byId[x.qid],answers[x.qid]);
  });
  var cells=visible.map(function(x){
    var qid=x.qid,idx=x.idx,g=gradeAnswer(byId[qid],answers[qid]),fl=!!flags[qid],nt=!!notes[qid];
    if(g==='correct')counts.ok++;else if(g==='incorrect')counts.bad++;
    if(fl)counts.flag++;if(nt)counts.note++;
    return '<button type="button" class="pt-nav-cell'+(g==='correct'?' ok':g==='incorrect'?' bad':'')+(fl?' flag':'')+(nt?' note':'')+'"'+
      ' data-pt-nav-idx="'+idx+'" title="Question '+(idx+1)+(g?' \u00b7 '+g:'')+(fl?' \u00b7 flagged':'')+(nt?' \u00b7 note':'')+'">'+
      '<span>'+(idx+1)+'</span>'+(fl?'<i>⚑</i>':'')+(nt?'<b>•</b>':'')+'</button>';
  }).join('')||'<p class="pt-study-empty">No unanswered questions in this set.</p>';
  var d=document.createElement('div');d.id='pt-nav-drawer';
  d.innerHTML='<div class="pt-nav-card" role="dialog" aria-label="Question navigator">'+
    '<div class="pt-nav-head"><div><h3>📋 Questions ('+questionCountLabel(visible.length)+')</h3>'+
    '<p>'+esc(meta.title||meta.subject)+'</p></div>'+
    '<div class="pt-nav-tools"><button type="button" data-pt-nav-collapse>Collapse</button>'+
    '<button type="button" data-pt-nav-close aria-label="Close navigator">✕</button></div></div>'+
    '<div class="pt-nav-body"><div class="pt-nav-grid">'+cells+'</div>'+
    '<div class="pt-nav-legend"><span><i class="ok"></i>Correct '+counts.ok+'</span><span><i class="bad"></i>Incorrect '+counts.bad+'</span>'+
    '<span><i class="flag"></i>Flagged '+counts.flag+'</span><span><i class="note"></i>Note '+counts.note+'</span><span><i></i>Unanswered</span></div></div></div>';
  document.body.appendChild(d);
  studyFeedback();
}
function jumpFromNavigator(idx){
  if(!studyGoIndex(idx))return;
  closeNavDrawer();studyFeedback();
  setTimeout(flashStudyCard,50);
}
function mixSession(){try{return readJSONKey('pt_study_mix_active',null)}catch(e){return null}}
function mixURL(id){
  var t=(window.PT_TESTS||[]).filter(function(x){return x.id===id})[0];return t?t.url:'index.html';
}
function mixTitle(id){
  var t=(window.PT_TESTS||[]).filter(function(x){return x.id===id})[0];return t?(t.title||t.subject):id;
}
function renderMixBanner(meta){
  var s=mixSession(),banner=document.getElementById('pt-mix-banner');
  if(!s||!Array.isArray(s.ids)||s.ids[s.idx]!==meta.id){if(banner)banner.remove();return}
  if(!banner){banner=document.createElement('div');banner.id='pt-mix-banner';document.body.appendChild(banner)}
  var last=s.idx>=s.ids.length-1;
  banner.innerHTML='<span class="pt-mix-label">🔀 Study Mix <b>'+(s.idx+1)+' / '+s.ids.length+'</b> · '+esc(mixTitle(meta.id))+'</span>'+
    '<button type="button" data-pt-mix-next>'+(last?'Finish Mix ✓':'Next Test →')+'</button>'+
    '<button type="button" data-pt-mix-exit aria-label="Exit Study Mix">✕</button>';
}
function mixAdvance(exitOnly){
  var s=mixSession();if(!s){location.href='index.html';return}
  if(exitOnly||s.idx>=s.ids.length-1){
    try{lsDel('pt_study_mix_active');sessionStorage.removeItem('pt_study_mix_active')}catch(e){}
    location.href='index.html';return;
  }
  s.idx++;writeJSONKey('pt_study_mix_active',s);try{sessionStorage.setItem('pt_study_mix_active',JSON.stringify(s))}catch(e){}
  location.href=mixURL(s.ids[s.idx]);
}
/* ---------- in-test ergonomics: difficulty, Zen, shortcuts and review ---------- */
var PT_ERG={globalReady:false,readyId:'',zen:false};
var PT_TAG_LABEL={easy:'🟢 Easy',shaky:'🟡 Shaky',tough:'🔴 Tough'};
var ptLastScrollY=0;
function ptTyping(){
  var a=document.activeElement;
  return !!(a&&(/INPUT|TEXTAREA|SELECT/i.test(a.tagName)||a.isContentEditable));
}
function ptBlockingModal(){
  return !!(document.getElementById('pt-auth-gate')||document.getElementById('pt-auth-admin-modal')||
    document.getElementById('pt-stats-modal')||document.getElementById('pt-updates-modal')||
    document.getElementById('pt-settings-modal')||document.getElementById('zo')||
    (document.getElementById('pt-shortcut-overlay')&&!document.getElementById('pt-shortcut-overlay').hidden));
}
function ptCurrentMeta(){return studyCurrentMeta()||PT_ERG.meta||null}
function ptCurrentQid(){
  var st=studyState();
  return st&&st.queue&&st.queue[st.index]?st.queue[st.index]:'';
}
function ptQuestionMap(meta){
  var inst=meta&&PTProgress.get?PTProgress.get(meta.id):null,cat=inst&&inst.catalog&&inst.catalog(),by={};
  (cat&&cat.questions||[]).forEach(function(q){by[q.id]=q});
  return by;
}
function prefUnansweredOnly(){return lsGet('pt_unanswered_only')==='on'}
function setUnansweredOnly(on){
  on=!!on;
  lsSet('pt_unanswered_only',on?'on':'off');
  if(on){
    var idx=ptNextUnanswered(0),st=studyState();
    if(idx<0&&st&&st.queue&&st.queue.length){
      var el=document.createElement('div');el.className='pt-streak-banner';el.setAttribute('role','status');
      el.textContent='✓ No unanswered questions left';document.body.appendChild(el);
      setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el)},1800);
    }else if(idx>=0&&st&&idx!==st.index){studyGoIndex(idx)}
  }
  refreshErgonomicButtons();studyFeedback();
  return on;
}
function ptSetZen(on){
  on=!!on;
  PT_ERG.zen=on;
  document.body.classList.toggle('pt-zen-on',on);
  document.querySelectorAll('#pt-zen-btn').forEach(function(b){b.textContent=on?'🧘 Exit Zen':'🧘 Zen Mode';b.setAttribute('aria-pressed',on?'true':'false')});
  if(on)ptCloseDifficulty();
  studyFeedback();
  return on;
}
function ptOpenShortcutHelp(){
  var o=document.getElementById('pt-shortcut-overlay');
  if(o){o.hidden=false;return}
  o=document.createElement('div');o.id='pt-shortcut-overlay';
  o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Keyboard shortcuts');
  var rows=[
    ['<kbd>A</kbd>–<kbd>D</kbd>','Answer A–D'],['<kbd>1</kbd>–<kbd>4</kbd>','Answer A–D'],
    ['<kbd>F</kbd>','Flag / unflag'],['<kbd>N</kbd> / <kbd>→</kbd>','Next question'],
    ['<kbd>P</kbd> / <kbd>←</kbd>','Previous question'],['<kbd>Z</kbd>','Zen Mode'],
    ['<kbd>?</kbd>','This shortcut guide']
  ];
  o.innerHTML='<div class="pt-shortcut-card"><div class="pt-shortcut-head"><div>'+
    '<h3>⌨️ Keyboard Shortcuts</h3><p>Fast controls while you practice. Shortcuts pause while you type.</p></div>'+
    '<button type="button" class="pt-shortcut-close" aria-label="Close shortcuts">✕</button></div>'+
    '<div class="pt-shortcut-list">'+rows.map(function(r){return '<span class="pt-shortcut-row"><span>'+r[0]+'</span><span>'+r[1]+'</span></span>'}).join('')+'</div></div>';
  document.body.appendChild(o);
}
function ptCloseShortcutHelp(){
  var o=document.getElementById('pt-shortcut-overlay');if(o)o.hidden=true;
}
function ptGlobalKeys(e){
  if(ptTyping()||e.ctrlKey||e.metaKey||e.altKey)return;
  var help=document.getElementById('pt-shortcut-overlay');
  if(help&&!help.hidden){
    e.preventDefault();e.stopImmediatePropagation();
    if(e.key==='Escape'||e.key==='?')ptCloseShortcutHelp();
    return;
  }
  if(ptBlockingModal())return;
  if(e.key==='?'||(e.key==='/'&&e.shiftKey)){
    e.preventDefault();e.stopImmediatePropagation();ptOpenShortcutHelp();return;
  }
  if(String(e.key||'').toUpperCase()==='Z'){
    e.preventDefault();e.stopImmediatePropagation();ptSetZen(!PT_ERG.zen);
  }
}
function ptCloseDifficulty(){
  ['pt-difficulty-prompt','pt-difficulty-picker'].forEach(function(id){
    var el=document.getElementById(id);if(el&&el.parentNode)el.parentNode.removeChild(el);
  });
}
function ptRefreshDifficultyButton(){
  var meta=ptCurrentMeta(),qid=ptCurrentQid(),b=document.getElementById('pt-difficulty-btn');
  if(!b||!meta)return;
  var inst=PTProgress.get?PTProgress.get(meta.id):null,tag=inst&&inst.tag?inst.tag(qid):'';
  b.dataset.qid=qid;
  if(tag){b.dataset.tag=tag;b.textContent=PT_TAG_LABEL[tag];b.title='Question tagged '+tag+' — click to change'}
  else{delete b.dataset.tag;b.textContent='🏷️ Difficulty';b.title='Tag this question Easy, Shaky or Tough'}
}
function refreshErgonomicButtons(){
  var meta=ptCurrentMeta();if(!meta||!document.getElementById('app'))return;
  var row=document.querySelector('#app .pt-intro-row');
  if(row){
    function pill(id,html,pressed){
      var b=document.getElementById(id);
      if(!b){b=document.createElement('button');b.type='button';b.id=id;b.className='pt-ergonomic-pill';row.insertBefore(b,row.querySelector('[data-score]')||null)}
      b.innerHTML=html;b.setAttribute('aria-pressed',pressed?'true':'false');return b;
    }
    pill('pt-unanswered-filter',prefUnansweredOnly()?'◉ Unanswered Only':'◯ Unanswered Only',prefUnansweredOnly()).title='Hide answered questions while reviewing';
    pill('pt-shortcut-help-btn','? Shortcuts',false).title='Show keyboard shortcuts';
    pill('pt-zen-btn',PT_ERG.zen?'🧘 Exit Zen':'🧘 Zen Mode',PT_ERG.zen).title='Focus Mode (Z)';
  }
  var note=document.querySelector('#app .pt-outer-actions #pt-note');
  if(!note){
    var candidates=Array.prototype.slice.call(document.querySelectorAll('#app .act.pt-auth-act'));
    for(var n=0;n<candidates.length;n++){
      if(candidates[n].querySelector('#pt-auth-flag')&&candidates[n].querySelector('#pt-note')){note=candidates[n].querySelector('#pt-note');break}
    }
  }
  if(note){
    var act=note.parentNode;act.classList.add('pt-outer-actions');
    var b=document.getElementById('pt-difficulty-btn');
    if(!b){b=document.createElement('button');b.type='button';b.id='pt-difficulty-btn';b.className='pt-auth-flag pt-difficulty-tag';act.insertBefore(b,note.nextSibling)}
  }
  ptRefreshDifficultyButton();
}
function ptOpenDifficultyPicker(qid){
  qid=String(qid||ptCurrentQid()||'');if(!qid||ptBlockingModal())return;
  ptCloseDifficulty();
  var meta=ptCurrentMeta(),inst=meta&&PTProgress.get?PTProgress.get(meta.id):null;
  var current=inst&&inst.tag?inst.tag(qid):'',p=document.createElement('div');
  p.id='pt-difficulty-picker';p.setAttribute('role','dialog');p.setAttribute('aria-label','Choose question difficulty');
  p.dataset.qid=qid;
  p.innerHTML='<h3>Choose Question Difficulty</h3><p>'+(current?'Currently '+PT_TAG_LABEL[current]+' · update your tag.':'How did this question feel? Your tag is saved with your progress.')+'</p>'+
    '<div class="pt-difficulty-options">'+
      '<button type="button" data-difficulty-tag="easy" data-qid="'+esc(qid)+'">🟢 Easy</button>'+
      '<button type="button" data-difficulty-tag="shaky" data-qid="'+esc(qid)+'">🟡 Shaky</button>'+
      '<button type="button" data-difficulty-tag="tough" data-qid="'+esc(qid)+'">🔴 Tough</button>'+
    '</div><button type="button" class="pt-difficulty-secondary" data-difficulty-stop>Stop Asking Auto-Popups</button>';
  document.body.appendChild(p);
}
function ptMaybeShowPreTestPrompt(meta){
  meta=meta||ptCurrentMeta();
  if(!meta||!document.getElementById('app')||ptBlockingModal())return;
  if(document.getElementById('pt-difficulty-prompt')||document.getElementById('pt-difficulty-picker'))return;
  var reset=false;try{reset=sessionStorage.getItem('pt_difficulty_prompt_'+meta.id)==='1'}catch(e){}
  if(prefAskDifficulty()&&!reset)return;
  var p=document.createElement('div');p.id='pt-difficulty-prompt';p.setAttribute('role','dialog');p.setAttribute('aria-label','Question difficulty preference');
  p.innerHTML='<h3>Ask question difficulty after every question?</h3>'+
    '<p>Choose once — you can change this anytime in Settings (⚙️).</p>'+
    '<div class="pt-difficulty-options">'+
      '<button type="button" data-difficulty-mode="auto">Yes, Ask Me</button>'+
      '<button type="button" data-difficulty-mode="manual">No, Manual Only</button>'+
    '</div>';
  p.style.width='min(320px,calc(100vw - 24px))';
  p.querySelector('.pt-difficulty-options').style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
  document.body.appendChild(p);
}
function ptNextUnanswered(delta){
  var st=studyState();if(!st||!st.queue||!st.queue.length)return -1;
  var meta=ptCurrentMeta(),by=ptQuestionMap(meta),start=st.index;
  if(delta===0&&!gradeAnswer(by[st.queue[start]],st.answers[st.queue[start]]))return start;
  for(var n=start+(delta||1);n>=0&&n<st.queue.length;n+=delta||1){
    var id=st.queue[n];
    if(!gradeAnswer(by[id],st.answers[id]))return n;
  }
  return -1;
}
function ptRandomQuestion(meta){
  meta=meta||ptCurrentMeta();
  var st=studyState();if(!st||!st.queue||!st.queue.length)return false;
  var by=ptQuestionMap(meta),open=[],any=[];
  st.queue.forEach(function(id,n){if(!by[id])return;any.push(n);if(!gradeAnswer(by[id],st.answers[id]))open.push(n)});
  var pool=open.length?open:any;if(!pool.length)return false;
  var at=pool[Math.floor(Math.random()*pool.length)];
  if(!studyGoIndex(at))return false;
  studyFeedback();flashStudyCard();return true;
}
  /* Keep floating pills clear of the shared Tools button (bottom-right).
     Left cluster: Random Q + Next Unanswered only. Right cluster: Top only. */
  function ptPositionFloatPills(){
    var right=document.getElementById('pt-float-pills');
    var tb=document.getElementById('tb');
    var bottom='';
    if(tb&&!document.body.classList.contains('pt-auth-locked')){
      var r=tb.getBoundingClientRect();
      if(r.width&&r.height){
        var vh=document.documentElement.clientHeight||window.innerHeight;
        bottom=Math.max(0,vh-r.top+12)+'px';
      }
    }
    /* The left cluster (Random Q + Next Unanswered) stays pinned to the
       bottom-left safe area; only the right-side Top pill lifts above Tools. */
    if(right){ if(bottom){ if(right.style.bottom!==bottom) right.style.bottom=bottom; } else if(right.style.bottom) right.style.bottom=''; }
  }
  function ptEnsureFloatPills(meta){
    var left=document.getElementById('pt-float-pills-left');
    if(!left){left=document.createElement('div');left.id='pt-float-pills-left';left.className='pt-float-pills';document.body.appendChild(left)}
    var holder=document.getElementById('pt-float-pills');
    if(!holder){holder=document.createElement('div');holder.id='pt-float-pills';holder.className='pt-float-pills';document.body.appendChild(holder)}
    var next=document.getElementById('pt-next-unanswered');
    if(next&&next.parentNode!==left)left.appendChild(next);
    if(!left.querySelector('#pt-random-q')){
      var rq=document.createElement('button');rq.type='button';rq.id='pt-random-q';rq.className='pt-float-pill';
      rq.innerHTML='🎲 Random Q';rq.title='Jump to a random unanswered question';left.appendChild(rq);
    }
    if(!holder.querySelector('#pt-top-pill')){
      var tbtn=document.createElement('button');tbtn.type='button';tbtn.id='pt-top-pill';tbtn.className='pt-float-pill';
      tbtn.innerHTML='↑ Top';tbtn.title='Back to the top';tbtn.hidden=true;holder.appendChild(tbtn);
    }
    var strayRight=holder.querySelector('#pt-random-q'); if(strayRight&&strayRight.parentNode===holder) left.appendChild(strayRight);
    ptPositionFloatPills();
  }
  function ptUpdateScrollUI(){
  ptPositionFloatPills();
  var y=window.pageYOffset||document.documentElement.scrollTop||0;
  var top=document.getElementById('pt-top-pill');if(top)top.hidden=y<220;
  var barShell=document.querySelector('.pt-topbar-shell');
  if(barShell){
    if(window.innerWidth<=640&&!document.body.classList.contains('pt-zen-on')){
      if(y>ptLastScrollY+5&&y>90)barShell.classList.add('pt-auth-bar-hidden');
      else if(y<ptLastScrollY-5)barShell.classList.remove('pt-auth-bar-hidden');
    }else barShell.classList.remove('pt-auth-bar-hidden');
  }
  ptLastScrollY=y;
}
function initPTGlobalUI(){
  if(PT_ERG.globalReady)return;PT_ERG.globalReady=true;
  var exit=document.createElement('button');exit.type='button';exit.id='pt-zen-exit';
  exit.innerHTML='🧘 Exit Zen Mode (Z)';document.body.appendChild(exit);
  document.addEventListener('keydown',ptGlobalKeys,true);
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('button'):null;
    if(!t)return;
    if(t.closest('#pt-zen-btn')||t.closest('#pt-zen-exit')){ptSetZen(!PT_ERG.zen);return}
    if(t.closest('#pt-shortcut-help-btn')){ptOpenShortcutHelp();return}
    if(t.closest('.pt-shortcut-close')||(t.id==='pt-shortcut-overlay')){ptCloseShortcutHelp();return}
    if(t.closest('#pt-unanswered-filter')){setUnansweredOnly(!prefUnansweredOnly());return}
    if(t.closest('#pt-difficulty-btn')){ptOpenDifficultyPicker(ptCurrentQid());return}
    var tagBtn=t.closest('[data-difficulty-tag]');
    if(tagBtn){
      var meta=ptCurrentMeta(),qid=tagBtn.dataset.qid||ptCurrentQid(),inst=meta&&PTProgress.get?PTProgress.get(meta.id):null;
      if(inst&&inst.setTag)inst.setTag(qid,tagBtn.dataset.difficultyTag);
      ptCloseDifficulty();ptRefreshDifficultyButton();studyFeedback();return;
    }
    if(t.closest('[data-difficulty-stop]')){setAskDifficulty('manual');ptCloseDifficulty();refreshErgonomicButtons();return}
    var mode=t.closest('[data-difficulty-mode]');
    if(mode){
      setAskDifficulty(mode.dataset.difficultyMode||'manual');ptCloseDifficulty();
      try{sessionStorage.removeItem('pt_difficulty_prompt_'+(ptCurrentMeta()||{}).id)}catch(e){}
      refreshErgonomicButtons();return;
    }
    if(t.closest('#pt-random-q')){ptRandomQuestion(ptCurrentMeta());return}
    if(t.closest('#pt-top-pill')){try{window.scrollTo({top:0,behavior:'smooth'})}catch(e){window.scrollTo(0,0)}return}
    if(t.closest('[data-pt-complete-retry]')){
      var m=ptCurrentMeta();if(!m)return;
      var existing=document.getElementById('retry');if(existing){existing.click();return}
      PTProgress.setLaunchFilter(m.id,{mode:'incorrect',scope:'all'});location.href='index.html';return;
    }
    if(t.closest('[data-pt-complete-home]')){location.href='index.html';return}
  });
  document.addEventListener('click',function(e){
    if(!prefUnansweredOnly()||ptBlockingModal())return;
    var b=e.target&&e.target.closest?e.target.closest('#next'):null;
    if(!b)return;
    var idx=ptNextUnanswered(1);if(idx<0)return;
    e.preventDefault();e.stopImmediatePropagation();e.stopPropagation();
    studyGoIndex(idx);studyFeedback();
  },true);
  document.addEventListener('keydown',function(e){
    if(!prefUnansweredOnly()||ptTyping()||ptBlockingModal()||e.ctrlKey||e.metaKey||e.altKey)return;
    var k=String(e.key||'').toUpperCase(),delta=0;
    if(e.key==='ArrowRight'||k==='N')delta=1;
    else if(e.key==='ArrowLeft'||k==='P')delta=-1;
    if(!delta)return;
    var idx=ptNextUnanswered(delta);if(idx<0)return;
    e.preventDefault();e.stopImmediatePropagation();e.stopPropagation();
    studyGoIndex(idx);studyFeedback();
  },true);
  window.addEventListener('scroll',ptUpdateScrollUI,{passive:true});
  window.addEventListener('resize',ptUpdateScrollUI,{passive:true});
  window.addEventListener('pt-tools-ready',ptPositionFloatPills);
  window.addEventListener('load',ptPositionFloatPills,{once:true});
  if(window.MutationObserver)new MutationObserver(ptUpdateScrollUI).observe(document.body,{childList:true,subtree:true});
  ptUpdateScrollUI();
}
function onAnswerRecorded(testId,qid,ok){
  if(ok){
    var h=answerHistory(),run=0;
    for(var n=h.length-1;n>=0;n--){if(h[n]&&h[n].ok)run++;else break}
    if([5,10,15,25].indexOf(run)>=0)streakToast(run);
  }
  if(prefAskDifficulty()==='auto'&&qid&&!PT_ERG.zen&&!ptBlockingModal()){
    setTimeout(function(){
      if(prefAskDifficulty()==='auto'&&!PT_ERG.zen&&!ptBlockingModal())ptOpenDifficultyPicker(qid);
    },110);
  }
}
function initErgonomics(meta){
  if(!meta||!document.getElementById('app'))return;
  PT_ERG.meta=meta;
  if(PT_ERG.readyId===meta.id)return;
  PT_ERG.readyId=meta.id;
  ptEnsureFloatPills(meta);
  ptMaybeShowPreTestPrompt(meta);
}
if(document.body)initPTGlobalUI();
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initPTGlobalUI,{once:true});
window.PTErgonomics={
  prefs:function(){return {difficulty:prefAskDifficulty()||'unset',unansweredOnly:prefUnansweredOnly(),zen:PT_ERG.zen}},
  setDifficulty:setAskDifficulty,setUnansweredOnly:setUnansweredOnly,setZen:ptSetZen,
  showPrompt:ptMaybeShowPreTestPrompt,openPicker:ptOpenDifficultyPicker,
  tag:function(qid,value){var m=ptCurrentMeta(),inst=m&&PTProgress.get?PTProgress.get(m.id):null;return inst&&inst.setTag?inst.setTag(qid,value):''},
  tags:function(){var m=ptCurrentMeta(),inst=m&&PTProgress.get?PTProgress.get(m.id):null;return inst&&inst.tags?inst.tags():{}},
  random:ptRandomQuestion,help:ptOpenShortcutHelp,streak:streakToast,state:studyState
};

function ptTopbarLeftGroup(){return document.getElementById('pt-topbar-left-group')||document.getElementById('pt-auth-bar')}
function ensureTopbarTestPills(){
  var left=ptTopbarLeftGroup();if(!left)return null;
  function pill(id,text,cls){
    var b=document.getElementById(id);
    if(!b){
      b=document.createElement('button');b.type='button';b.id=id;
      b.className='pt-auth-btn pt-hub-chip '+(cls||'');b.textContent=text;left.appendChild(b);
    }
    return b;
  }
  var home=pill('pt-test-home-btn','\u2190 Home','pt-test-home-chip');
  pill('pt-daily-goal-pill','Today: 0 / 25 Qs \uD83C\uDFAF','pt-goal-chip');
  var notes=pill('pt-my-notes-btn','\uD83D\uDCDD My Notes (0)');
  var badges=pill('pt-badges-btn','\uD83C\uDFC5 Badges');
  home.onclick=function(){var link=document.querySelector('a.back-link[href="index.html"]');if(link)link.click();else location.href='index.html'};
  notes.onclick=function(){if(window.PTStudy&&window.PTStudy.openNotes)window.PTStudy.openNotes()};
  badges.onclick=function(){if(window.PTStudy&&window.PTStudy.openBadges)window.PTStudy.openBadges()};
  if(!ptTestPillsReady){ptTestPillsReady=true;refreshStudyHubChips()}
  return left;
}
function initTestStudyExtras(){
  var meta=studyCurrentMeta();if(!meta||!document.getElementById('app'))return;
  var busy=false,jumped=false,app=document.getElementById('app');
  function tick(){
    if(busy)return;busy=true;
    try{
      var st=studyState();
      injectNavButton(st&&st.all?st.all.length:(meta.totalQuestions||0));
      ensureTopbarTestPills();
      if(prefShuffleQuestions())applyQuestionShuffle(meta);
      applyChoiceShuffle(meta);
      recordNoteSnippet(meta);
      if(!jumped&&consumeJump(meta))jumped=true;
      renderMixBanner(meta);
      initErgonomics(meta);
      refreshErgonomicButtons();
      ptEnsureFloatPills(meta);
      ptMaybeShowPreTestPrompt(meta);
      ptInjectCompletionCard(meta);
    }catch(e){}
    finally{setTimeout(function(){busy=false},0)}
  }
  document.addEventListener('click',function(e){
    if(e.target.closest('[data-pt-nav-open]')){openNavDrawer(meta);return}
    if(e.target.closest('[data-pt-nav-close]')){closeNavDrawer();return}
    if(e.target.closest('[data-pt-nav-collapse]')){toggleNavCollapse();return}
    var cell=e.target.closest('[data-pt-nav-idx]');
    if(cell){jumpFromNavigator(+cell.dataset.ptNavIdx);return}
    if(e.target.closest('[data-pt-mix-next]')){mixAdvance(false);return}
    if(e.target.closest('[data-pt-mix-exit]')){mixAdvance(true);return}
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(tick,0)},{once:true});
  else setTimeout(tick,0);
  if(window.MutationObserver)new MutationObserver(tick).observe(app,{childList:true,subtree:true});
  setInterval(tick,450);
}

/* ---------- index hub chips, notes, badges, daily goal and study mix ---------- */
async function collectProgressRows(){
  var out={},u=currentUser(),tests=window.PT_TESTS||[];
  tests.forEach(function(t){var r=pRead(u,t.id);if(r&&r.answers)out[t.id]=r.answers});
  try{var cloud=await rows();Object.keys(cloud||{}).forEach(function(k){out[k]=cloud[k]})}catch(e){}
  return out;
}
function noteEntriesFrom(row){
  var notes=(row&&row.__notes)||{},out=[];
  Object.keys(notes).forEach(function(qid){
    var text=String(notes[qid]||'').trim();if(text)out.push({qid:qid,text:text});
  });
  return out;
}
function refreshDailyPill(){
  var goal=prefDailyGoal(),n=dailyRecords().length;
  var el=document.getElementById('pt-daily-goal-pill');
  if(el){
    el.textContent=goal==='off'?('Today: '+n+' Qs 🎯'):('Today: '+n+' / '+goal+' Qs 🎯');
    el.title='Questions answered today. Change the goal in Settings.';
  }
  var card=document.getElementById('pt-daily-goal');if(!card)return;
  var pct=goal==='off'?0:Math.min(100,Math.round(n/(parseInt(goal,10)||1)*100));
  card.dataset.goal=goal;
  card.setAttribute('aria-label',goal==='off'?('Today: '+n+' questions answered. Daily goal off.'):('Today: '+n+' of '+goal+' questions answered, '+pct+' percent.'));
  var count=document.getElementById('pt-daily-goal-count');
  if(count)count.textContent=goal==='off'?(n+' Qs'):(n+' / '+goal+' Qs');
  var pctEl=document.getElementById('pt-daily-goal-pct');if(pctEl)pctEl.textContent=pct+'%';
  var label=document.getElementById('pt-daily-goal-ring-label');if(label)label.textContent=pct+'%';
  var bar=document.getElementById('pt-daily-goal-bar');if(bar)bar.style.width=pct+'%';
  var ring=document.getElementById('pt-daily-goal-ring');
  if(ring)ring.style.strokeDashoffset=String(131.95*(1-pct/100));
  var track=document.getElementById('pt-daily-goal-progress');
  if(track)track.setAttribute('aria-valuenow',String(pct));
  var hint=document.getElementById('pt-daily-goal-hint');
  if(hint)hint.textContent=goal==='off'?'Daily goal is off — keep learning!':(n>=parseInt(goal,10)?'Daily goal reached. Nice work!':('Answer '+(parseInt(goal,10)-n)+' more question'+((parseInt(goal,10)-n)===1?'':'s')+' today.'));
}
async function refreshStudyHubChips(){
  var btn=document.getElementById('pt-my-notes-btn'),badge=document.getElementById('pt-badges-btn');
  refreshDailyPill();
  try{
    var data=await badgeData();
    if(btn)btn.textContent='📝 My Notes ('+(Number(data.values&&data.values.notes)||0)+')';
    if(badge)badge.textContent='🏅 Badges ('+data.unlocked+'/'+data.total+')';
  }catch(e){}
}
async function copyStudyText(text){
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);return true}}catch(e){}
  try{
    var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';
    document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok;
  }catch(e){return false}
}
function closeStudyModal(id){var m=document.getElementById(id);if(m)m.remove()}
async function openNotesModal(){
  closeStudyModal('pt-study-notes-modal');closeStatsModal();closeSettings();refreshStudyHubChips();
  var rows=await collectProgressRows(),tests=window.PT_TESTS||[],groups=[];
  tests.forEach(function(t){
    var entries=noteEntriesFrom(rows[t.id]);if(!entries.length)return;
    var snips=readJSONKey('pt_note_snips_'+t.id,{});
    entries.forEach(function(en){en.snippet=snips[en.qid]||('Question '+en.qid)});
    groups.push({test:t,entries:entries});
  });
  var total=groups.reduce(function(n,g){return n+g.entries.length},0);
  var m=document.createElement('div');m.id='pt-study-notes-modal';
  m.innerHTML='<div class="pt-study-modal-card" role="dialog" aria-modal="true" aria-label="My Study Notes">'+
    '<div class="pt-study-modal-head"><div><h2>📝 My Study Notes</h2><p>'+total+' personal note'+(total===1?'':'s')+' across '+groups.length+' test'+(groups.length===1?'':'s')+'</p></div>'+
    '<div class="pt-study-modal-actions"><button type="button" id="pt-notes-copy">Copy All Notes</button>'+
    '<button type="button" data-study-close aria-label="Close notes">✕</button></div></div>'+
    '<label class="pt-notes-search"><input type="search" id="pt-notes-search" placeholder="Search notes, questions or tests…" autocomplete="off"></label>'+
    '<div class="pt-study-modal-body" id="pt-notes-list"></div></div>';
  document.body.appendChild(m);
  var list=m.querySelector('#pt-notes-list'),search=m.querySelector('#pt-notes-search');
  function markdown(){
    return groups.map(function(g){
      var head='## '+g.test.subject+' — '+(g.test.title||g.test.id)+'\n';
      return head+g.entries.map(function(en){
        return '### '+en.qid+'\n> '+en.snippet+'\n\n'+en.text+'\n';
      }).join('\n');
    }).join('\n---\n\n');
  }
  function render(){
    var q=search.value.trim().toLowerCase();
    var html=groups.map(function(g){
      var es=g.entries.filter(function(en){
        return !q||(en.qid+' '+en.text+' '+en.snippet+' '+g.test.subject+' '+g.test.title).toLowerCase().indexOf(q)>=0;
      });
      if(!es.length)return '';
      return '<section class="pt-notes-group"><h3>'+esc(g.test.subject)+' <small>'+esc(g.test.title||g.test.id)+'</small></h3>'+
        es.map(function(en){
          return '<article class="pt-note-entry"><span class="pt-note-q">'+esc(en.qid)+'</span>'+
            '<div><p class="pt-note-snippet">'+esc(en.snippet)+'</p><p class="pt-note-text">'+esc(en.text)+'</p></div>'+
            '<button type="button" data-pt-note-jump="'+esc(g.test.id)+'|'+esc(en.qid)+'">Jump to Question →</button></article>';
        }).join('')+'</section>';
    }).join('');
    list.innerHTML=html||'<p class="pt-study-empty">No saved notes match your search.</p>';
  }
  search.addEventListener('input',render);render();
  m.querySelector('#pt-notes-copy').onclick=async function(){
    await copyStudyText(markdown());this.textContent='Copied ✓';studyFeedback();
    var self=this;setTimeout(function(){self.textContent='Copy All Notes'},1600);
  };
  m.addEventListener('click',function(e){
    if(e.target===m){PTHaptics.tap();closeStudyModal(m.id);return}
    if(e.target.closest('[data-study-close]')){closeStudyModal(m.id);return}
    var j=e.target.closest('[data-pt-note-jump]');if(j){closeStudyModal(m.id);jumpToQuestion(j.dataset.ptNoteJump);return}
  });
  var key=function(e){if(e.key==='Escape'){closeStudyModal(m.id);document.removeEventListener('keydown',key)}};
  document.addEventListener('keydown',key);
  search.focus();
}
function jumpToQuestion(spec){
  var p=String(spec||'').split('|'),testId=p[0],qid=p.slice(1).join('|');
  try{sessionStorage.setItem('pt_jump_'+testId,qid)}catch(e){}
  location.href=mixURL(testId);
}
async function badgeData(){
  var data=await collectProgressRows(),tests=window.PT_TESTS||[],answered=0,notes=0;
  tests.forEach(function(t){
    var row=data[t.id];answered+=countAnswers(row||{});
    notes+=noteEntriesFrom(row).length;
  });
  var themes=readJSONKey('pt_theme_history',[]).length,sweep=false;
  tests.forEach(function(t){
    var row=data[t.id],st=row&&row.__stats&&row.__stats.overall;
    if(st&&st.answered>0&&st.answered>=t.totalQuestions&&st.correct>=st.answered)sweep=true;
  });
  var values={answered:answered,notes:notes,streak:correctStreak(),night:lsGet('pt_night_owl')==='1',
    themes:themes,sweep:sweep};
  var defs=[
    {id:'first',icon:'👣',name:'First Steps',desc:'Answer 10 or more questions',ok:values.answered>=10,value:Math.min(values.answered,10)+' / 10'},
    {id:'century',icon:'💯',name:'Century Club',desc:'Answer 100 or more questions',ok:values.answered>=100,value:Math.min(values.answered,100)+' / 100'},
    {id:'halfk',icon:'🏆',name:'Half-Thousand',desc:'Answer 500 or more questions',ok:values.answered>=500,value:Math.min(values.answered,500)+' / 500'},
    {id:'hot',icon:'🔥',name:'Hot Streak',desc:'Get 10 answers correct in a row',ok:values.streak>=10,value:Math.min(values.streak,10)+' / 10'},
    {id:'owl',icon:'🦉',name:'Night Owl',desc:'Study between 11 PM and 4 AM',ok:values.night,value:values.night?'Unlocked':'Late-night session'},
    {id:'note',icon:'📝',name:'Note Taker',desc:'Save 5 or more personal notes',ok:values.notes>=5,value:Math.min(values.notes,5)+' / 5'},
    {id:'theme',icon:'🎨',name:'Theme Explorer',desc:'Try 5 or more colour themes',ok:values.themes>=5,value:Math.min(values.themes,5)+' / 5'},
    {id:'sweep',icon:'🧹',name:'Subject Sweep',desc:'Score 100% on any full test',ok:values.sweep,value:values.sweep?'Complete':'Not yet'}
  ];
  return {values:values,badges:defs,unlocked:defs.filter(function(b){return b.ok}).length,total:defs.length};
}
async function openBadgesModal(){
  closeStudyModal('pt-study-badges-modal');closeStatsModal();closeSettings();refreshStudyHubChips();
  var data=await badgeData();
  try{
    var seen=JSON.parse(lsGet('pt_badges_seen')||'[]');
    if(!Array.isArray(seen))seen=[];
    var newly=data.badges.filter(function(b){return b.ok&&seen.indexOf(b.id)<0}).map(function(b){return b.id});
    if(newly.length){
      seen=seen.concat(newly);
      lsSet('pt_badges_seen',JSON.stringify(seen.slice(-200)));
      try{PTCelebrate.shower()}catch(e){}
    }
  }catch(e){}
  var m=document.createElement('div');m.id='pt-study-badges-modal';
  m.innerHTML='<div class="pt-study-modal-card" role="dialog" aria-modal="true" aria-label="Personal badges">'+
    '<div class="pt-study-modal-head"><div><h2>🏅 Personal Badges</h2><p>'+data.unlocked+' of '+data.total+' unlocked · '+data.values.answered+' answers logged</p></div>'+
    '<button type="button" data-study-close aria-label="Close badges">✕</button></div>'+
    '<div class="pt-study-modal-body"><div class="pt-badge-grid">'+
    data.badges.map(function(b){
      return '<article class="pt-badge'+(b.ok?' unlocked':'')+'"><span class="pt-badge-icon">'+b.icon+'</span>'+
        '<h3>'+b.name+'</h3><p>'+b.desc+'</p><small>'+b.value+'</small>'+
        '<span class="pt-badge-state">'+(b.ok?'Unlocked':'Locked')+'</span></article>';
    }).join('')+'</div></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){
    if(e.target===m){PTHaptics.tap();closeStudyModal(m.id);return}
    if(e.target.closest('[data-study-close]'))closeStudyModal(m.id);
  });
  var key=function(e){if(e.key==='Escape'){closeStudyModal(m.id);document.removeEventListener('keydown',key)}};
  document.addEventListener('keydown',key);
}
var mixSelected={};
try{var mixSaved=readJSONKey('pt_study_mix',[]);mixSaved.forEach(function(id){mixSelected[id]=true})}catch(e){}
function syncMixCheckboxes(){
  var tests=window.PT_TESTS||[];
  document.querySelectorAll('#g .t').forEach(function(card){
    var a=card.querySelector('a[href]'),href=a?a.getAttribute('href'):'';
    var t=tests.filter(function(x){return x.url===href})[0];if(!t)return;
    var label=card.querySelector('.pt-mix-check');
    if(!label){
      label=document.createElement('label');label.className='pt-mix-check';
      label.innerHTML='<input type="checkbox" aria-label="Include in Mix"> <span>Include in Mix</span>';
      card.insertBefore(label,card.querySelector('.t-actions')||null);
    }
    var input=label.querySelector('input');input.checked=!!mixSelected[t.id];
    input.onchange=function(){
      if(input.checked)mixSelected[t.id]=true;else delete mixSelected[t.id];
      studyFeedback();updateMixBar();
    };
  });
}
function updateMixBar(){
  var bar=document.getElementById('pt-mix-launch');if(!bar)return;
  var n=Object.keys(mixSelected).length;
  bar.textContent='🔀 Launch Study Mix ('+n+' tests selected) →';
  bar.hidden=!document.body.classList.contains('pt-mix-mode');
  bar.disabled=n===0;
}
function launchStudyMix(){
  var ids=Object.keys(mixSelected).filter(function(id){return !!mixSelected[id]});
  if(!ids.length){studyFeedback();return}
  ids=ids.filter(function(id){return mixURL(id)!=='index.html'}).slice(0,10);
  if(!ids.length)return;
  lsSet('pt_study_mix',JSON.stringify(ids));
  var session={ids:ids,idx:0,ts:Date.now()};
  writeJSONKey('pt_study_mix_active',session);
  try{sessionStorage.setItem('pt_study_mix_active',JSON.stringify(session))}catch(e){}
  studyFeedback();location.href=mixURL(ids[0]);
}
function initIndexStudyExtras(){
  if(!document.getElementById('hubGrid'))return;
  var bar=document.getElementById('pt-auth-bar');if(!bar)return;
  var left=document.getElementById('pt-topbar-left-group')||bar;
  function chip(id,html,cls){
    var b=document.getElementById(id);if(!b){b=document.createElement('button');b.type='button';b.id=id;b.className='pt-auth-btn pt-hub-chip '+(cls||'');left.appendChild(b)}
    b.innerHTML=html;return b;
  }
  chip('pt-daily-goal-pill','<span>Today: 0 / 25 Qs 🎯</span>','pt-goal-chip');
  chip('pt-my-notes-btn','📝 My Notes (0)');
  chip('pt-badges-btn','🏅 Badges');
  chip('pt-study-mix-btn','🔀 Study Mix');
  var launch=document.getElementById('pt-mix-launch');
  if(!launch){launch=document.createElement('button');launch.type='button';launch.id='pt-mix-launch';document.body.appendChild(launch)}
  launch.hidden=true;updateMixBar();refreshStudyHubChips();
  document.addEventListener('click',function(e){
    if(e.target.closest('#pt-my-notes-btn')){openNotesModal();return}
    if(e.target.closest('#pt-badges-btn')){openBadgesModal();return}
    if(e.target.closest('#pt-study-mix-btn')){
      document.body.classList.toggle('pt-mix-mode');studyFeedback();syncMixCheckboxes();updateMixBar();return;
    }
    if(e.target.closest('#pt-mix-launch')){launchStudyMix();return}
  });
  document.addEventListener('pt-study-progress',refreshStudyHubChips);
  document.addEventListener('pt-theme-change',function(){setTimeout(refreshStudyHubChips,50)});
  window.addEventListener('storage',function(e){
    var k=e.key||'';
    if(k==='pt_daily_goal'||k.indexOf('pt_daily_log_')===0)refreshDailyPill();
  });
  syncMixCheckboxes();
  if(window.MutationObserver){
    var g=document.getElementById('g');
    if(g)new MutationObserver(syncMixCheckboxes).observe(g,{childList:true,subtree:true});
  }
  setInterval(refreshStudyHubChips,5000);
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){initTestStudyExtras();initIndexStudyExtras()},0)},{once:true});
}else setTimeout(function(){initTestStudyExtras();initIndexStudyExtras()},0);

/* Public accessors for pages and verification. */
var PTStudyTools={
  prefs:function(){return studyPrefs()},
  setShuffleQuestions:setShuffleQuestions,setShuffleChoices:setShuffleChoices,setDailyGoal:setDailyGoal,
  dailyRecords:dailyRecords,recordDailyAnswer:recordDailyAnswer,answerHistory:answerHistory,
  correctStreak:correctStreak,studyDayStreak:studyDayStreak,badgeData:badgeData,
  openNotes:openNotesModal,openBadges:openBadgesModal,collectRows:collectProgressRows,
  jumpToQuestion:jumpToQuestion,launchStudyMix:launchStudyMix,
  state:studyState,goIndex:studyGoIndex,goId:studyGoId,openNavigator:function(){var m=studyCurrentMeta();if(m)openNavDrawer(m)},
  copyText:copyStudyText
};
window.PTStudy=PTStudyTools;
PTStudyPrefs.shuffleQuestions=prefShuffleQuestions;
PTStudyPrefs.shuffleChoices=prefShuffleChoices;
PTStudyPrefs.dailyGoal=prefDailyGoal;
PTStudyPrefs.setShuffleQuestions=setShuffleQuestions;
PTStudyPrefs.setShuffleChoices=setShuffleChoices;
PTStudyPrefs.setDailyGoal=setDailyGoal;
PTAuth.setShuffleQuestions=setShuffleQuestions;
PTAuth.setShuffleChoices=setShuffleChoices;
PTAuth.setDailyGoal=setDailyGoal;
PTAuth.openNotes=openNotesModal;
PTAuth.openBadges=openBadgesModal;

/* Theme-matched styling for every new surface. */
var ptStudyExtrasStyle=document.createElement('style');ptStudyExtrasStyle.id='pt-study-extras-style';
ptStudyExtrasStyle.textContent=[
 'html body #pt-auth-bar .pt-goal-chip{display:inline-flex;align-items:center;padding:5px 11px;border-radius:999px;background:var(--pt-accent-soft);border:1px solid var(--pt-accent-border);color:var(--pt-accent-primary);font-weight:800;white-space:nowrap;font-size:.75rem}',
 'html body #pt-auth-bar .pt-hub-chip{font-size:.75rem}',
 'html body button.pt-nav-toggle{margin:0 0 12px;white-space:nowrap}',
 'html body #pt-nav-drawer{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));right:14px;z-index:9400;width:min(420px,calc(100vw - 28px));max-height:calc(100vh - 110px);overflow:auto;border:1px solid var(--pt-border);border-radius:16px;background:var(--pt-surface);box-shadow:0 22px 70px var(--pt-shadow);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:ptModalIn .3s var(--pt-ease)}',
 'html body #pt-nav-drawer .pt-nav-card{display:grid;gap:10px;padding:14px}',
 'html body #pt-nav-drawer .pt-nav-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}',
 'html body #pt-nav-drawer .pt-nav-head h3{margin:0;font-size:.95rem;color:var(--pt-text)}',
 'html body #pt-nav-drawer .pt-nav-head p{margin:3px 0 0;font-size:.7rem;color:var(--pt-text-muted);overflow-wrap:anywhere}',
 'html body #pt-nav-drawer .pt-nav-tools{display:flex;gap:6px;flex:0 0 auto}',
 'html body #pt-nav-drawer .pt-nav-tools button{padding:4px 8px;border-radius:8px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.68rem;font-weight:800;cursor:pointer}',
 'html body #pt-nav-drawer .pt-nav-body{display:grid;gap:10px;overflow:hidden;transition:opacity .28s var(--pt-ease)}',
 'html body #pt-nav-drawer.collapsed .pt-nav-body{display:none}',
 'html body #pt-nav-drawer .pt-nav-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:6px}',
 'html body #pt-nav-drawer .pt-nav-cell{position:relative;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border:1px solid var(--pt-border);border-radius:10px;background:var(--pt-surface-2);color:var(--pt-text);font:800 .76rem/1 Inter,ui-sans-serif,system-ui,sans-serif;cursor:pointer;transition:transform .22s var(--pt-ease),border-color .22s,background .22s}',
 'html body #pt-nav-drawer .pt-nav-cell:hover{transform:translateY(-2px);border-color:var(--pt-accent-primary)}',
 'html body #pt-nav-drawer .pt-nav-cell.ok{background:var(--pt-ok-soft);border-color:var(--pt-ok);color:var(--pt-ok)}',
 'html body #pt-nav-drawer .pt-nav-cell.bad{background:var(--pt-bad-soft);border-color:var(--pt-bad);color:var(--pt-bad)}',
 'html body #pt-nav-drawer .pt-nav-cell.flag{box-shadow:inset 0 0 0 2px #f59e0b}',
 'html body #pt-nav-drawer .pt-nav-cell i{position:absolute;top:1px;right:3px;font-size:.55rem;font-style:normal;color:#f59e0b}',
 'html body #pt-nav-drawer .pt-nav-cell b{position:absolute;bottom:1px;left:4px;font-size:.7rem;color:var(--pt-accent-primary)}',
 'html body #pt-nav-drawer .pt-nav-legend{display:flex;flex-wrap:wrap;gap:7px 11px;padding-top:8px;border-top:1px dashed var(--pt-border);color:var(--pt-text-muted);font-size:.64rem}',
 'html body #pt-nav-drawer .pt-nav-legend span{display:inline-flex;align-items:center;gap:4px}',
 'html body #pt-nav-drawer .pt-nav-legend i{width:9px;height:9px;border-radius:3px;border:1px solid var(--pt-border);background:var(--pt-surface-2)}',
 'html body #pt-nav-drawer .pt-nav-legend i.ok{background:var(--pt-ok-soft);border-color:var(--pt-ok)}',
 'html body #pt-nav-drawer .pt-nav-legend i.bad{background:var(--pt-bad-soft);border-color:var(--pt-bad)}',
 'html body #pt-nav-drawer .pt-nav-legend i.flag{border-color:#f59e0b}',
 'html body #pt-nav-drawer .pt-nav-legend i.note{background:var(--pt-accent-primary);border-color:var(--pt-accent-primary)}',
 'html body #pt-mix-banner{position:fixed;top:calc(64px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9600;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);padding:8px 10px;border:1px solid var(--pt-accent-border);border-radius:999px;background:var(--pt-surface);color:var(--pt-text);box-shadow:0 12px 34px var(--pt-shadow);font:700 .74rem/1.2 Inter,ui-sans-serif,system-ui,sans-serif}',
 'html body #pt-mix-banner button{padding:5px 10px;border-radius:999px;border:1px solid var(--pt-accent-primary);background:var(--pt-accent-primary);color:var(--pt-on-accent);font:inherit;cursor:pointer;white-space:nowrap}',
 'html body #pt-mix-banner button[data-pt-mix-exit]{background:var(--pt-surface-2);color:var(--pt-text);border-color:var(--pt-border)}',
 'html body #pt-mix-launch{position:fixed;bottom:calc(18px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:9500;padding:12px 20px;border:1px solid var(--pt-accent-primary);border-radius:999px;background:linear-gradient(135deg,var(--pt-accent-primary),var(--pt-accent-secondary));color:var(--pt-on-accent);font:800 .84rem/1.2 Inter,ui-sans-serif,system-ui,sans-serif;box-shadow:0 14px 36px var(--pt-shadow);cursor:pointer;white-space:nowrap}',
 'html body #pt-mix-launch[hidden]{display:none!important}',
 'html body #pt-mix-launch:disabled{opacity:.55;cursor:not-allowed}',
 'html body .pt-mix-check{display:none;align-items:center;gap:6px;margin:8px 0 0;padding:6px 9px;border-radius:9px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-size:.7rem;font-weight:800;cursor:pointer}',
 'html body.pt-mix-mode .pt-mix-check{display:inline-flex}',
 'html body #pt-study-notes-modal,html body #pt-study-badges-modal{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:18px;background:var(--pt-overlay);backdrop-filter:blur(12px);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:ptModalIn .3s var(--pt-ease)}',
 'html body .pt-study-modal-card{width:min(820px,100%);max-height:calc(100vh - 36px);overflow:auto;border:1px solid var(--pt-border);border-radius:20px;background:var(--pt-surface);color:var(--pt-text);box-shadow:0 30px 90px var(--pt-shadow)}',
 'html body .pt-study-modal-head{position:sticky;top:0;z-index:1;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid var(--pt-border);background:var(--pt-surface)}',
 'html body .pt-study-modal-head h2{margin:0;font-size:1.1rem}',
 'html body .pt-study-modal-head p{margin:4px 0 0;color:var(--pt-text-muted);font-size:.74rem}',
 'html body .pt-study-modal-head button{padding:6px 11px;border-radius:9px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font-weight:800;cursor:pointer}',
 'html body .pt-study-modal-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:flex-end}',
 'html body .pt-notes-search{display:block;padding:14px 20px 0}',
 'html body .pt-notes-search input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font:inherit;font-size:.82rem}',
 'html body .pt-study-modal-body{padding:16px 20px 22px;display:grid;gap:14px}',
 'html body .pt-notes-group h3{margin:0 0 8px;font-size:.86rem;color:var(--pt-accent-primary)}',
 'html body .pt-notes-group h3 small{color:var(--pt-text-muted);font-weight:600}',
 'html body .pt-note-entry{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:start;padding:11px 12px;margin-bottom:8px;border-radius:12px;border:1px solid var(--pt-border);background:var(--pt-surface-2)}',
 'html body .pt-note-q{flex:0 0 auto;padding:3px 7px;border-radius:7px;background:var(--pt-accent-soft);color:var(--pt-accent-primary);font-size:.7rem;font-weight:800}',
 'html body .pt-note-snippet{margin:0 0 5px;color:var(--pt-text-muted);font-size:.7rem;line-height:1.4;overflow-wrap:anywhere}',
 'html body .pt-note-text{margin:0;color:var(--pt-text);font-size:.8rem;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}',
 'html body .pt-note-entry button{padding:5px 9px;border-radius:8px;border:1px solid var(--pt-accent-border);background:var(--pt-surface);color:var(--pt-accent-primary);font-size:.68rem;font-weight:800;cursor:pointer;white-space:nowrap}',
 'html body .pt-study-empty{margin:0;color:var(--pt-text-muted);font-size:.8rem}',
 'html body .pt-badge-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}',
 'html body .pt-badge{display:grid;gap:5px;padding:14px;border-radius:14px;border:1px solid var(--pt-border);background:var(--pt-surface-2);opacity:.58;filter:grayscale(.7)}',
 'html body .pt-badge.unlocked{opacity:1;filter:none;border-color:var(--pt-accent-primary);box-shadow:0 0 0 1px var(--pt-accent-soft)}',
 'html body .pt-badge-icon{font-size:1.6rem;line-height:1}',
 'html body .pt-badge h3{margin:0;font-size:.84rem;color:var(--pt-text)}',
 'html body .pt-badge p{margin:0;color:var(--pt-text-muted);font-size:.68rem;line-height:1.4}',
 'html body .pt-badge small{color:var(--pt-accent-primary);font-size:.68rem;font-weight:800}',
 'html body .pt-badge-state{justify-self:start;padding:3px 8px;border-radius:999px;background:var(--pt-surface);border:1px solid var(--pt-border);color:var(--pt-text-muted);font-size:.62rem;font-weight:800}',
 'html body .pt-badge.unlocked .pt-badge-state{background:var(--pt-accent-soft);color:var(--pt-accent-primary);border-color:var(--pt-accent-border)}',
 /* In-test ergonomics, Zen Mode and review helpers. */
 'html body .pt-topbar-shell{transition:transform .3s var(--pt-ease)}',
 'html body .pt-topbar-shell.pt-auth-bar-hidden{transform:translateY(-110%)}',
 'html body #pt-auth-bar.pt-auth-bar-hidden{transform:none}',
 'html body.pt-zen-on #pt-auth-bar,html body.pt-zen-on .pt-topbar-shell,html body.pt-zen-on .pt-intro-row,html body.pt-zen-on #app > .row,html body.pt-zen-on #app > .bar,html body.pt-zen-on .pt-outer-actions,html body.pt-zen-on #pt-note-box,html body.pt-zen-on #pt-float-pills,html body.pt-zen-on #pt-float-pills-left,html body.pt-zen-on #pt-next-unanswered,html body.pt-zen-on #pt-nav-drawer,html body.pt-zen-on #pt-mix-banner,html body.pt-zen-on #pt-difficulty-prompt,html body.pt-zen-on #pt-difficulty-picker{display:none!important}',
 'html body #pt-zen-exit{position:fixed;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9600;display:none;padding:9px 14px;border-radius:999px;border:1px solid var(--pt-accent-border);background:var(--pt-surface);color:var(--pt-accent-primary);font:800 .76rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 10px 28px var(--pt-shadow);cursor:pointer;opacity:.84}',
 'html body.pt-zen-on #pt-zen-exit{display:inline-flex;align-items:center;gap:6px;animation:ptModalIn .25s var(--pt-ease)}',
 'html body #pt-zen-exit:hover{opacity:1}',
 'html body button.pt-ergonomic-pill{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font:800 .76rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap;transition:transform .2s var(--pt-ease),border-color .2s var(--pt-ease),box-shadow .2s var(--pt-ease)}',
 'html body button.pt-ergonomic-pill:hover{transform:translateY(-2px);border-color:var(--pt-accent-border);box-shadow:0 8px 20px var(--pt-shadow)}',
 'html body button.pt-ergonomic-pill[aria-pressed="true"]{background:var(--pt-accent-soft);border-color:var(--pt-accent-border);color:var(--pt-accent-primary)}',
 'html body button.pt-difficulty-tag[data-tag="easy"]{color:#34d399}',
 'html body button.pt-difficulty-tag[data-tag="shaky"]{color:#fbbf24}',
 'html body button.pt-difficulty-tag[data-tag="tough"]{color:#fb7185}',
 'html body #pt-difficulty-prompt,html body #pt-difficulty-picker{position:fixed;z-index:9700;width:min(340px,calc(100vw - 24px));padding:14px;border:1px solid var(--pt-accent-border);border-radius:16px;background:var(--pt-surface);color:var(--pt-text);box-shadow:0 20px 54px var(--pt-shadow);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;animation:ptModalIn .25s var(--pt-ease)}',
 'html body #pt-difficulty-prompt{left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(82px + env(safe-area-inset-bottom,0px))}',
 'html body #pt-difficulty-picker{right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(82px + env(safe-area-inset-bottom,0px))}',
 'html body #pt-difficulty-prompt h3,html body #pt-difficulty-picker h3{margin:0 0 4px;font-size:.9rem;color:var(--pt-text);line-height:1.3}',
 'html body #pt-difficulty-prompt p,html body #pt-difficulty-picker p{margin:0 0 10px;font-size:.7rem;color:var(--pt-text-muted);line-height:1.4}',
 'html body .pt-difficulty-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}',
 'html body .pt-difficulty-options button{padding:9px 6px;border-radius:11px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);font:800 .75rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;white-space:nowrap}',
 'html body .pt-difficulty-options button:hover{border-color:var(--pt-accent-border);box-shadow:0 0 0 1px var(--pt-accent-soft)}',
 'html body .pt-difficulty-secondary{margin-top:9px;width:100%;padding:6px;border-radius:9px;border:1px solid var(--pt-border);background:transparent;color:var(--pt-text-muted);font:700 .68rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer}',
 'html body .pt-difficulty-secondary:hover{color:var(--pt-accent-primary);border-color:var(--pt-accent-border)}',
 'html body #pt-float-pills-left{position:fixed;left:max(14px, env(safe-area-inset-left,0px));bottom:max(14px, env(safe-area-inset-bottom,0px));right:auto;z-index:8500;display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:8px;max-width:calc(100vw - 92px);pointer-events:none}',
 'html body #pt-float-pills-left > *{pointer-events:auto}',
 'html body #pt-float-pills-left #pt-next-unanswered{position:static!important;left:auto!important;right:auto!important;bottom:auto!important;z-index:auto!important;flex:0 0 auto;max-width:100%}',
 'html body #pt-float-pills{position:fixed;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:8500;display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;max-width:calc(100vw - 36px);pointer-events:none}',
 'html body #pt-float-pills > *{pointer-events:auto}',
 'html body #pt-float-pills #pt-next-unanswered{position:static;right:auto;bottom:auto;z-index:auto;flex:0 0 auto;max-width:100%}',
 'html body #pt-float-pills button.pt-float-pill,html body #pt-float-pills-left button.pt-float-pill{padding:10px 13px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface);color:var(--pt-text);font:800 .76rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;box-shadow:0 10px 28px var(--pt-shadow);cursor:pointer;white-space:nowrap;transition:transform .2s var(--pt-ease)}',
 'html body #pt-float-pills button.pt-float-pill:hover,html body #pt-float-pills-left button.pt-float-pill:hover{transform:translateY(-3px);border-color:var(--pt-accent-border)}',
 'html body #pt-float-pills button[hidden],html body #pt-float-pills-left button[hidden]{display:none!important}',
 'html body #pt-shortcut-overlay{position:fixed;inset:0;z-index:9800;display:flex;align-items:center;justify-content:center;padding:18px;background:var(--pt-overlay);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
 'html body #pt-shortcut-overlay[hidden]{display:none!important}',
 'html body #pt-shortcut-overlay .pt-shortcut-card{width:min(520px,100%);max-height:80vh;overflow:auto;padding:20px;border-radius:18px;border:1px solid var(--pt-border);background:var(--pt-surface);color:var(--pt-text);box-shadow:0 26px 76px var(--pt-shadow);animation:ptModalIn .25s var(--pt-ease)}',
 'html body #pt-shortcut-overlay .pt-shortcut-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px}',
 'html body #pt-shortcut-overlay h3{margin:0;font-size:1rem}',
 'html body #pt-shortcut-overlay p{margin:4px 0 0;font-size:.72rem;color:var(--pt-text-muted)}',
 'html body #pt-shortcut-overlay button.pt-shortcut-close{padding:5px 9px;border-radius:9px;border:1px solid var(--pt-border);background:var(--pt-surface-2);color:var(--pt-text);cursor:pointer}',
 'html body #pt-shortcut-overlay .pt-shortcut-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:8px}',
 'html body #pt-shortcut-overlay .pt-shortcut-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid var(--pt-border);background:var(--pt-surface-2);font-size:.75rem;color:var(--pt-text)}',
 'html body #pt-shortcut-overlay kbd{min-width:24px;padding:3px 6px;border-radius:6px;border:1px solid var(--pt-border);background:var(--pt-surface);color:var(--pt-accent-primary);font:800 .7rem/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;text-align:center}',
 'html body #pt-complete-card{margin:14px 0;padding:18px;border-radius:18px;border:1px solid var(--pt-accent-border);background:linear-gradient(135deg,var(--pt-accent-soft),var(--pt-surface));color:var(--pt-text);box-shadow:0 16px 44px var(--pt-shadow);text-align:center;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}',
 'html body #pt-complete-card h2{margin:0;font-size:1.15rem;color:var(--pt-accent-primary)}',
 'html body #pt-complete-card p{margin:6px 0 13px;font-size:.82rem;color:var(--pt-text-muted)}',
 'html body #pt-complete-card .pt-complete-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
 'html body #pt-complete-card button{padding:9px 14px;border-radius:999px;border:1px solid var(--pt-border);background:var(--pt-surface);color:var(--pt-text);font:800 .76rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer}',
 'html body #pt-complete-card button:first-child{border-color:var(--pt-accent-border);background:var(--pt-accent-primary);color:var(--pt-on-accent)}',
 'html body .pt-streak-banner{position:fixed;left:50%;top:84px;z-index:100007;transform:translateX(-50%);padding:11px 20px;border-radius:999px;border:1px solid rgba(251,191,36,.48);background:rgba(15,23,42,.9);color:#fde68a;font:800 .86rem/1.2 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;white-space:nowrap;box-shadow:0 16px 42px rgba(2,6,23,.55),0 0 28px rgba(251,191,36,.2);animation:ptToastIn .35s var(--pt-ease) backwards}',
 'html[data-pt-theme] body .pt-streak-banner{background:var(--pt-surface);border-color:var(--pt-accent-border);color:var(--pt-accent-highlight);box-shadow:0 16px 42px var(--pt-shadow)}',
 'html body .pt-streak-banner-out{animation:ptToastOut .35s var(--pt-ease) forwards}',
 'html.pt-fx-level-off body .pt-streak-banner{display:none}',
 '@media (max-width:640px){html body #pt-difficulty-prompt{left:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px))}html body #pt-difficulty-picker{right:10px;bottom:calc(78px + env(safe-area-inset-bottom,0px))}html body #pt-float-pills{right:10px;bottom:calc(70px + env(safe-area-inset-bottom,0px));gap:6px;max-width:calc(100vw - 20px)}html body #pt-float-pills-left{left:max(10px, env(safe-area-inset-left,0px));bottom:max(10px, env(safe-area-inset-bottom,0px));gap:6px;max-width:calc(100vw - 156px)}html body #pt-float-pills button.pt-float-pill,html body #pt-float-pills-left button.pt-float-pill{padding:6px 10px;font-size:12px}html body #pt-float-pills #pt-next-unanswered,html body #pt-float-pills-left #pt-next-unanswered{padding:6px 10px;font-size:12px;max-width:100%;overflow:hidden;text-overflow:ellipsis}html body .pt-streak-banner{top:70px;font-size:.76rem;max-width:calc(100vw - 24px);white-space:normal;text-align:center}}',
 '@media (max-width:560px){html body #pt-nav-drawer{top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));left:10px;right:10px;width:auto;max-height:70vh}html body #pt-mix-banner{top:auto;bottom:calc(76px + env(safe-area-inset-bottom,0px));border-radius:14px;flex-wrap:wrap;justify-content:center}html body .pt-note-entry{grid-template-columns:minmax(0,1fr)}html body .pt-study-modal-head{padding:14px}}'
].join('\n');
document.head.appendChild(ptStudyExtrasStyle);

/* Phone safe-area + top-bar clearance. Loaded last so older fixed offsets
   cannot win; --pt-safe-* stay overridable for headless device simulation. */
var ptSafeAreaStyle=document.createElement('style');
ptSafeAreaStyle.id='pt-safe-area-style';
ptSafeAreaStyle.textContent=[
 ':root{--pt-safe-top:env(safe-area-inset-top,0px);--pt-safe-bottom:env(safe-area-inset-bottom,0px);--pt-top-offset:calc(64px + env(safe-area-inset-top,0px))}',
 'html:root{scroll-padding-top:calc(var(--pt-top-offset,64px) + 16px)}',
 'html:root .qcard,html:root .card,html:root h1,html:root h2,html:root h3,html:root section,html:root header,html:root [data-pt-question]{scroll-margin-top:calc(var(--pt-top-offset,64px) + 16px)}',
 'html:root body.pt-topbar-visible main,html:root body.pt-topbar-visible #app{padding-top:calc(var(--pt-top-offset,64px) + 12px)!important}',
 'html body .pt-topbar-shell{padding-top:calc(var(--pt-safe-top, env(safe-area-inset-top, 0px)) + 6px)}',
  'html body .pt-topbar-shell,html body #pt-auth-bar,html body .pt-topbar-scroll{border-bottom:none!important;box-shadow:none!important}',
  'html body .pt-topbar-shell,html body #pt-auth-bar,html body .pt-topbar-scroll,html body #pt-auth-bar *{scrollbar-width:none!important;-ms-overflow-style:none!important}',
  'html body .pt-topbar-shell::-webkit-scrollbar,html body .pt-topbar-scroll::-webkit-scrollbar,html body #pt-auth-bar::-webkit-scrollbar,html body #pt-auth-bar *::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;background:transparent!important;-webkit-appearance:none!important;appearance:none!important}',
 'html body #pt-settings-modal,html body #pt-updates-modal,html body #pt-stats-modal,html body #pt-study-notes-modal,html body #pt-study-badges-modal,html body .pt-auth-admin-modal,html body #pt-auth-gate,html body #pt-theme-onboard,html body #pt-shortcut-overlay{padding:calc(var(--pt-safe-top, env(safe-area-inset-top, 0px)) + 12px) 12px calc(var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) + 12px)!important}',
 'html body #pt-settings-modal,html body #pt-updates-modal,html body #pt-stats-modal,html body #pt-study-notes-modal,html body #pt-study-badges-modal,html body .pt-auth-admin-modal,html body #pt-theme-onboard{z-index:10000!important}',
 'html body #pt-settings-modal .pt-settings-card,html body #pt-updates-modal .pt-updates-card,html body #pt-stats-modal .pt-stats-modal-card,html body #pt-study-notes-modal .pt-study-modal-card,html body #pt-study-badges-modal .pt-study-modal-card,html body .pt-auth-admin-modal .pt-auth-admin-card,html body #pt-theme-onboard .pt-onboard-card,html body #pt-shortcut-overlay .pt-shortcut-card{max-height:calc(100dvh - var(--pt-safe-top, env(safe-area-inset-top, 0px)) - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) - 24px)!important;overscroll-behavior:contain}',
 'html body #pt-updates-modal .pt-updates-head,html body #pt-stats-modal .pt-stats-modal-head,html body #pt-study-notes-modal .pt-study-modal-head,html body #pt-study-badges-modal .pt-study-modal-head,html body .pt-auth-admin-modal .pt-auth-admin-head,html body #pt-shortcut-overlay .pt-shortcut-head{position:sticky;top:0;z-index:2;background:var(--pt-surface)!important}',
 'html body #pt-settings-modal .pt-settings-head{position:sticky;top:0;z-index:2;padding:6px 0 10px;border-bottom:1px solid var(--pt-border);background:rgba(24,24,27,.8)!important;background:color-mix(in srgb,var(--pt-surface,#18181b) 80%,transparent)!important;background:rgb(from var(--pt-surface,#18181b) r g b / .8)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
 'html body #pt-nav-drawer{z-index:10010!important;top:calc(var(--pt-top-offset,64px) + 12px)!important;max-height:calc(100dvh - var(--pt-top-offset,64px) - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) - 24px)!important}',
 '@media (max-width:560px){html body #pt-nav-drawer{top:calc(var(--pt-top-offset,64px) + 12px)!important;bottom:auto!important;left:10px;right:10px;width:auto;max-height:calc(100dvh - var(--pt-top-offset,64px) - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) - 24px)!important}}',
 'html body #pt-shortcut-overlay{z-index:10020!important}',
 'html body #pt-difficulty-prompt,html body #pt-difficulty-picker{z-index:10015!important;bottom:calc(180px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important;max-height:calc(100dvh - var(--pt-top-offset,64px) - 192px - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)));overflow:auto;overscroll-behavior:contain}',
 '@media (max-height:520px){html body #pt-difficulty-prompt,html body #pt-difficulty-picker{top:calc(var(--pt-top-offset,64px) + 12px)!important;bottom:auto!important;max-height:calc(100dvh - var(--pt-top-offset,64px) - 128px - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}}',
 '@media (max-width:640px) and (max-height:520px){html body #pt-difficulty-prompt,html body #pt-difficulty-picker{max-height:calc(100dvh - var(--pt-top-offset,64px) - 180px - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}}',
 'html body #zo{padding-top:calc(var(--pt-safe-top, env(safe-area-inset-top, 0px)) + 12px)!important;padding-bottom:calc(var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) + 12px)!important}',
 'html body #zo .zbar{top:0;z-index:100001!important}',
 'html body #pt-float-pills{bottom:calc(76px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}',
 '@media (max-width:640px){html body #pt-float-pills{bottom:calc(70px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}html body #pt-float-pills-left{bottom:max(10px, var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}}',
 'html body #pt-float-pills-left{bottom:max(14px, var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important;left:max(14px, var(--pt-safe-left, env(safe-area-inset-left, 0px)))!important}',
 'html body #pt-mix-launch{bottom:calc(18px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}',
 'html body #tb{bottom:calc(14px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important}',
 'html body #tp{bottom:calc(70px + var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)))!important;max-height:calc(100dvh - var(--pt-safe-top, env(safe-area-inset-top, 0px)) - var(--pt-safe-bottom, env(safe-area-inset-bottom, 0px)) - 24px)!important}'
].join('\n');
document.head.appendChild(ptSafeAreaStyle);

window.PTAuth=PTAuth;
window.PTProgress=PTProgress;
window.PTCommunity=PTCommunity;
/* Ask every browser once, independently of the login gate. */
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scheduleOnboardAfterIntro,{once:true});
else scheduleOnboardAfterIntro();
})();
