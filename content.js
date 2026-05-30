const TARGETS = {
  youtube: [
    'ytd-guide-entry-renderer:has(a[title="Shorts"])', // Sidebar button
    'ytd-rich-shelf-renderer[is-shorts]',              // Homepage shelf
    'ytd-reel-shelf-renderer',                         // Search results shelf
    '[title="Shorts"]'                                 // Generic loose buttons
  ],
  instagram: [
    'a[href^="/reels/"]',                              
    'a[href^="/reel/"]',
    'svg[aria-label="Reels"]'
  ]
};

function removeDistractions() {
  const hostname = window.location.hostname;

  if (hostname.includes('youtube.com')) {
    // Note: We REMOVED 'a[href^="/shorts/"]' from the targets list so direct links can still be clicked!
    TARGETS.youtube.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => el.remove());
    });
    
    // Fire our new scroll-killer logic
    disableShortsScrolling();
  } 
  
  if (hostname.includes('instagram.com')) {
    TARGETS.instagram.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => el.remove());
    });
  }
}

/* ==========================================================================
   🚫 ANTI-SCROLL ENGINE (FOR DIRECTLY LINKED SHORTS)
   ========================================================================== */

function preventScrollBehavior(e) {
  // Prevent default browser reactions for wheel and touch actions
  e.preventDefault();
  e.stopPropagation();
}

function preventKeyboardNavigation(e) {
  // Block Arrow Down, Arrow Up, Page Down, Page Up, and Spacebar inside the shorts player
  const keysToBlock = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '];
  if (keysToBlock.includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
  }
}

function disableShortsScrolling() {
  // Only activate if the user is explicitly viewing a short
  if (!window.location.pathname.startsWith('/shorts/')) return;

  // YouTube's main Shorts container element where videos are stacked
  const shortsContainer = document.querySelector('#shorts-container') || document.querySelector('ytd-shorts');

  if (shortsContainer) {
    // 1. Lock down mouse wheel scrolling
    shortsContainer.addEventListener('wheel', preventScrollBehavior, { passive: false });
    shortsContainer.addEventListener('mousewheel', preventScrollBehavior, { passive: false });

    // 2. Lock down trackpad and mobile touch swiping gestures
    shortsContainer.addEventListener('touchmove', preventScrollBehavior, { passive: false });

    // 3. Lock down keyboard scrolling inputs
    window.addEventListener('keydown', preventKeyboardNavigation, { capture: true });
  }
}

/* ==========================================================================
   🕒 TIME TRACKING HEARTBEAT (YOUTUBE ONLY)
   ========================================================================== */

function getTodayDateString() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function isVideoPlaying() {
  if (document.hidden) return false;

  const videos = document.querySelectorAll('video');
  for (let video of videos) {
    if (!video.paused && !video.ended && video.currentTime > 0) {
      return true;
    }
  }
  return false;
}

async function pulseWatchTime() {
  if (!window.location.hostname.includes('youtube.com') || !isVideoPlaying()) return;

  const todayKey = getTodayDateString();
  const api = typeof browser !== 'undefined' ? browser : chrome;

  try {
    const data = await api.storage.local.get(todayKey);
    const dayData = data[todayKey] || { youtubeSeconds: 0 };

    dayData.youtubeSeconds += 5;

    const update = {};
    update[todayKey] = dayData;
    await api.storage.local.set(update);
  } catch (err) {
    console.error("Nopamine universal storage error:", err);
  }
}

/* ==========================================================================
   🚀 INITIALIZATION
   ========================================================================== */

function initNopamine() {
  if (document.body) {
    removeDistractions();

    const observer = new MutationObserver(removeDistractions);
    observer.observe(document.body, { childList: true, subtree: true });

    setInterval(pulseWatchTime, 5000);
  } else {
    setTimeout(initNopamine, 10);
  }
}

initNopamine();