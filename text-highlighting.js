console.log("text-highlighting.js loaded");

// Global variables for dynamic configuration
let PLACEHOLDERS = [];

// ---------------- CONFIG ---------------------

const TARGET_IFRAME_SELECTOR =
  ".e-contentblocks-preview__iframe.e-contentblocks-preview__iframe-desktop";

// Load highlight configuration from storage
function loadHighlightConfig() {
  chrome.storage.sync.get({
    enableHighlighting: true,
    highlightTerms: {
      "(price)": "rgba(255, 230, 0, 0.40)",
      "(name)": "rgba(0, 180, 255, 0.40)",
      "(LearnLangAll)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_a_ENG)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_ALL)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_l_ALL)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_d_ALL)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_d_l_ALL)": "rgba(120, 255, 120, 0.40)",
      "(Lernsprache_a_FRA)": "rgba(120, 255, 120, 0.40)",
      "(Lernsprache_fem_FRA)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_d_l_ITA)": "rgba(120, 255, 120, 0.40)",
      "(LearnLangAll})": "rgba(120, 255, 120, 0.40)",
      "(learnlang_for_SWE)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_nominative)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_locative)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_genitive)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_adjective)": "rgba(120, 255, 120, 0.40)",
      "(learnlang_locative_po)": "rgba(120, 255, 120, 0.40)"
    }
  }, (settings) => {
    // Update global PLACEHOLDERS
    PLACEHOLDERS = Object.entries(settings.highlightTerms).map(([term, color]) => ({
      termLower: term.toLowerCase(),
      color
    }));

    console.log("[Jimersys] Loaded highlight configuration:", settings.highlightTerms);

    // Initialize highlighting if enabled
    if (settings.enableHighlighting) {
      initializeHighlighting();
    }
  });
}

// Listen for setting changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    let needsReinit = false;

    if (changes.enableHighlighting) {
      if (changes.enableHighlighting.newValue) {
        initializeHighlighting();
      } else {
        disableHighlighting();
      }
      return;
    }

    if (changes.highlightTerms) {
      // Update PLACEHOLDERS and re-highlight if active
      PLACEHOLDERS = Object.entries(changes.highlightTerms.newValue).map(([term, color]) => ({
        termLower: term.toLowerCase(),
        color
      }));
      console.log("[Jimersys] Highlight terms updated, re-highlighting...");

      // Re-highlight existing content
      if (currentIframe) {
        debounce(() => highlightMatchesInIframe(currentIframe));
      }
    }
  }
});

// Load initial configuration
loadHighlightConfig();

// ---------------------------------------------

let overlayContainer = null;
let iframeMutationObserver = null;
let lifecycleObserver = null;
let debounceTimer = null;
let currentIframe = null;

// Simple debounce helper
function debounce(fn, delay = 150) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(fn, delay);
}

// Completely remove overlays (container stays or is recreated as needed)
function clearOverlays() {
  if (overlayContainer) {
    overlayContainer.remove();
    overlayContainer = null;
  }
}

// Ensure we have a single overlay container in the given document
function ensureOverlayContainer(doc) {
  if (
    overlayContainer &&
    overlayContainer.ownerDocument === doc &&
    overlayContainer.isConnected
  ) {
    return overlayContainer;
  }

  overlayContainer = doc.createElement("div");
  overlayContainer.style.position = "absolute";
  overlayContainer.style.left = "0";
  overlayContainer.style.top = "0";
  overlayContainer.style.width = "100%";
  overlayContainer.style.height = "100%";
  overlayContainer.style.pointerEvents = "none";
  overlayContainer.style.zIndex = "999999";

  doc.body.appendChild(overlayContainer);
  return overlayContainer;
}

// MAIN highlight function
function highlightMatchesInIframe(iframe) {
  const doc = iframe.contentDocument;
  if (!doc || !doc.body) return;

  const win = doc.defaultView || iframe.contentWindow;
  if (!win) return;

  const container = ensureOverlayContainer(doc);

  // Clear existing boxes but keep container
  container.innerHTML = "";

  const scrollX = win.scrollX || 0;
  const scrollY = win.scrollY || 0;

  // Walk visible text nodes
  const walker = doc.createTreeWalker(
    doc.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) {
          return NodeFilter.FILTER_REJECT;
        }
        // Never consider text inside our overlay container (defensive)
        if (overlayContainer && overlayContainer.contains(node.parentNode)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  let textNode;
  while ((textNode = walker.nextNode())) {
    const raw = textNode.nodeValue;
    const lower = raw.toLowerCase();

    for (const { termLower, color } of PLACEHOLDERS) {
      const termLen = termLower.length;
      if (!termLen) continue;

      let startIndex = 0;
      while (true) {
        const index = lower.indexOf(termLower, startIndex);
        if (index === -1) break;

        const range = doc.createRange();
        range.setStart(textNode, index);
        range.setEnd(textNode, index + termLen);

        const rects = range.getClientRects();
        for (const rect of rects) {
          if (!rect.width || !rect.height) continue;

          const box = doc.createElement("div");
          box.className = "jimersys-text-highlight";
          Object.assign(box.style, {
            position: "absolute",
            left: rect.left + scrollX + "px",
            top: rect.top + scrollY + "px",
            width: rect.width + "px",
            height: rect.height + "px",
            background: color,
            pointerEvents: "none"
          });

          container.appendChild(box);
        }

        range.detach();
        startIndex = index + termLen;
      }
    }
  }
}

// Observe DOM until iframe appears with a ready document + body
function waitForIframeReady(callback) {
  function tryReady() {
    const iframe = document.querySelector(TARGET_IFRAME_SELECTOR);
    if (!iframe) return false;

    const doc = iframe.contentDocument;
    if (!doc || !doc.body) return false;

    callback(iframe);
    return true;
  }

  if (tryReady()) return;

  const obs = new MutationObserver(() => {
    if (tryReady()) obs.disconnect();
  });

  obs.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}

// Called when iframe is found or re-added
function bindToIframe(iframe) {
  currentIframe = iframe;

  const doc = iframe.contentDocument;
  if (!doc || !doc.body) return;

  // Initial highlight
  debounce(() => highlightMatchesInIframe(iframe));

  // Rehighlight on scroll (throttled via debounce)
  doc.addEventListener(
    "scroll",
    () => debounce(() => highlightMatchesInIframe(iframe)),
    true
  );

  // Rehighlight on DOM changes inside iframe
  if (iframeMutationObserver) {
    iframeMutationObserver.disconnect();
    iframeMutationObserver = null;
  }

  iframeMutationObserver = new MutationObserver((mutations) => {
    // If iframe is no longer current, ignore
    if (iframe !== currentIframe) return;

    // Ignore mutations that are only about our overlay container / highlight boxes
    let onlyOverlayChanges = true;

    for (const m of mutations) {
      const target = m.target;

      const targetIsOverlay =
        overlayContainer &&
        (target === overlayContainer || overlayContainer.contains(target));

      if (!targetIsOverlay) {
        // Check added nodes
        const nonOverlayAdded = Array.from(m.addedNodes).some((node) => {
          if (node.nodeType !== 1) return false;
          const el = node;
          if (el === overlayContainer) return false;
          if (overlayContainer && overlayContainer.contains(el)) return false;
          if (el.classList?.contains("jimersys-text-highlight")) return false;
          return true;
        });

        // Check removed nodes
        const nonOverlayRemoved = Array.from(m.removedNodes).some((node) => {
          if (node.nodeType !== 1) return false;
          const el = node;
          if (el === overlayContainer) return false;
          if (overlayContainer && overlayContainer.contains(el)) return false;
          if (el.classList?.contains("jimersys-text-highlight")) return false;
          return true;
        });

        const isCharData =
          m.type === "characterData" &&
          !(overlayContainer && overlayContainer.contains(target));

        const isNonOverlayAttributes =
          m.type === "attributes" && !targetIsOverlay;

        if (nonOverlayAdded || nonOverlayRemoved || isCharData || isNonOverlayAttributes) {
          onlyOverlayChanges = false;
          break;
        }
      }
    }

    if (onlyOverlayChanges) {
      // All mutations came from our own highlight overlays → ignore
      return;
    }

    // Real change → rehighlight (debounced)
    debounce(() => highlightMatchesInIframe(iframe));
  });

  iframeMutationObserver.observe(doc.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true
  });
}

// Watch the top-level DOM so we detect iframe removal + re-addition
function watchIframeLifecycle() {
  if (lifecycleObserver) {
    lifecycleObserver.disconnect();
    lifecycleObserver = null;
  }

  lifecycleObserver = new MutationObserver(() => {
    const iframe = document.querySelector(TARGET_IFRAME_SELECTOR);

    // Case 1: iframe disappeared
    if (!iframe && currentIframe) {
      currentIframe = null;
      clearOverlays();
      if (iframeMutationObserver) {
        iframeMutationObserver.disconnect();
        iframeMutationObserver = null;
      }
    }

    // Case 2: iframe re-added or changed instance
    if (iframe && iframe !== currentIframe) {
      waitForIframeReady(bindToIframe);
    }
  });

  lifecycleObserver.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
}

// Initialize highlighting functionality
function initializeHighlighting() {
  // Start lifecycle watching + wait for first iframe
  watchIframeLifecycle();
  waitForIframeReady(bindToIframe);
}

// Disable highlighting functionality
function disableHighlighting() {
  // Disconnect observers
  if (lifecycleObserver) {
    lifecycleObserver.disconnect();
    lifecycleObserver = null;
  }
  if (iframeMutationObserver) {
    iframeMutationObserver.disconnect();
    iframeMutationObserver = null;
  }

  // Clear current overlays
  clearOverlays();

  // Reset state
  currentIframe = null;
  clearTimeout(debounceTimer);
  debounceTimer = null;
}
