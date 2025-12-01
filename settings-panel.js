console.log("[Jimersys] settings-panel.js LOADED in frame:", window.location.href);


// ------------------------------------------------------------
// settings-panel.js
// Slide-out settings panel for your Chrome extension UI
// ------------------------------------------------------------

(function () {
  let panelEl = null;
  let isOpen = false;

  // ------------------------------------------------------------
  // Inject styles into page
  // ------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById("jimersys-settings-style")) return;

    const style = document.createElement("style");
    style.id = "jimersys-settings-style";
    style.textContent = `
      #jimersys-settings-panel {
        position: fixed;
        top: 0;
        right: -480px;
        width: 480px;
        height: 100vh;
        background: #ffffff;
        border-left: 1px solid #e1e5e9;
        box-shadow: -4px 0 20px rgba(0,0,0,0.15);
        z-index: 9999999999;
        transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        display: flex;
        flex-direction: column;
        border-radius: 8px 0 0 8px;
      }

      #jimersys-settings-header {
        padding: 20px 24px;
        font-size: 18px;
        font-weight: 700;
        border-bottom: 1px solid #e1e5e9;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 8px 0 0 0;
      }

      #jimersys-settings-body {
        padding: 24px;
        overflow-y: auto;
        flex-grow: 1;
        background: #fafbfc;
      }

      .jimersys-setting {
        margin-bottom: 20px;
        background: white;
        padding: 16px;
        border-radius: 8px;
        border: 1px solid #e1e5e9;
        transition: all 0.2s ease;
      }

      .jimersys-setting:hover {
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        border-color: #667eea;
      }

      .jimersys-setting label {
        display: flex;
        align-items: center;
        margin-bottom: 0;
        font-weight: 600;
        font-size: 14px;
        color: #374151;
        cursor: pointer;
      }

      .jimersys-setting input[type="checkbox"] {
        width: 18px;
        height: 18px;
        margin-right: 12px;
        cursor: pointer;
        accent-color: #667eea;
        border-radius: 4px;
      }

      #jimersys-settings-close {
        position: absolute;
        top: 16px;
        right: 16px;
        font-size: 20px;
        cursor: pointer;
        color: white;
        opacity: 0.8;
        transition: opacity 0.2s ease;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        background: rgba(255,255,255,0.1);
      }

      #jimersys-settings-close:hover {
        opacity: 1;
        background: rgba(255,255,255,0.2);
      }

      .jimersys-setting-section {
        margin-top: 24px;
        background: white;
        border-radius: 12px;
        border: 1px solid #e1e5e9;
        overflow: hidden;
      }

      .jimersys-setting-section h3 {
        margin: 0;
        padding: 16px 20px;
        font-size: 16px;
        font-weight: 700;
        color: #1f2937;
        background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        border-bottom: 1px solid #e1e5e9;
      }

      .jimersys-setting-section > div {
        padding: 20px;
        margin: 0 10px 10px;
      }

      .highlight-term-item {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        padding: 12px 16px;
        background: #f8fafc;
        border: 1px solid #e1e5e9;
        border-radius: 8px;
        transition: all 0.2s ease;
      }

      .highlight-term-item:hover {
        background: #f1f5f9;
        border-color: #667eea;
        box-shadow: 0 2px 4px rgba(102, 126, 234, 0.1);
      }

      .highlight-term-item:last-child {
        margin-bottom: 0;
      }

      .highlight-term-text {
        flex: 1;
        padding: 8px 12px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        font-size: 13px;
        font-family: inherit;
        transition: border-color 0.2s ease;
      }

      .highlight-term-text:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      .highlight-term-color {
        width: 48px;
        height: 36px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        cursor: pointer;
        transition: border-color 0.2s ease;
      }

      .highlight-term-color:hover {
        border-color: #667eea;
      }

      .highlight-term-remove,
      .color-swatch-clear {
        background: #f3f4f6;
        color: #6b7280;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        padding: 6px 10px;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        transition: all 0.2s ease;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }

      .highlight-term-remove:hover,
      .color-swatch-clear:hover {
        background: #e5e7eb;
        border-color: #9ca3af;
        color: #374151;
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }

      .jimersys-add-term {
        display: flex;
        gap: 12px;
        align-items: center;
        margin-top: 16px;
        padding: 16px;
        background: #f8fafc;
        border: 2px dashed #cbd5e1;
        border-radius: 8px;
        transition: all 0.2s ease;
      }

      .jimersys-add-term:hover {
        background: #f1f5f9;
        border-color: #667eea;
      }

      .jimersys-add-term input[type="text"] {
        flex: 1;
        padding: 10px 14px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        font-size: 13px;
        font-family: inherit;
        transition: border-color 0.2s ease;
      }

      .jimersys-add-term input[type="text"]:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      .jimersys-add-term input[type="color"] {
        width: 56px;
        height: 40px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        cursor: pointer;
        transition: border-color 0.2s ease;
      }

      .jimersys-add-term input[type="color"]:hover {
        border-color: #667eea;
      }

      .jimersys-add-term button {
        padding: 10px 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 600;
        transition: all 0.2s ease;
        box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
      }

      .jimersys-add-term button:hover {
        background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4);
      }

      .color-swatch-item {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
        padding: 12px 16px;
        background: #f8fafc;
        border: 1px solid #e1e5e9;
        border-radius: 8px;
        transition: all 0.2s ease;
      }

      .color-swatch-item:hover {
        background: #f1f5f9;
        border-color: #667eea;
        box-shadow: 0 2px 4px rgba(102, 126, 234, 0.1);
      }

      .color-swatch-number {
        font-weight: 600;
        color: #374151;
        min-width: 60px;
      }

      .color-swatch-input {
        flex: 1;
        padding: 8px 12px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        font-size: 13px;
        font-family: inherit;
        transition: border-color 0.2s ease;
      }

      .color-swatch-input:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }

      .color-swatch-color {
        width: 48px;
        height: 36px;
        border: 2px solid #e1e5e9;
        border-radius: 6px;
        cursor: pointer;
        transition: border-color 0.2s ease;
        background: none;
        padding: 0;
        appearance: none;
        -webkit-appearance: none;
        -moz-appearance: none;
      }

      .color-swatch-color:hover {
        border-color: #667eea;
      }

      /* Ensure color input displays as a box on all browsers */
      .color-swatch-color::-webkit-color-swatch-wrapper {
        padding: 0;
      }

      .color-swatch-color::-webkit-color-swatch {
        border: none;
        border-radius: 4px;
      }

      .color-swatch-color::-moz-color-swatch {
        border: none;
        border-radius: 4px;
      }


      .jimersys-info {
        margin-top: 12px;
        padding: 12px;
        background: #f0f9ff;
        border: 1px solid #bae6fd;
        border-radius: 6px;
        color: #0369a1;
      }

      .jimersys-info small {
        font-size: 12px;
        line-height: 1.4;
      }
    `;
    document.head.appendChild(style);
  }

  // ------------------------------------------------------------
  // Create panel structure
  // ------------------------------------------------------------
  function createPanel() {
    if (panelEl) return panelEl;

    injectStyles();

    panelEl = document.createElement("div");
    panelEl.id = "jimersys-settings-panel";
    panelEl.innerHTML = `
      <div id="jimersys-settings-header">
        Extension Settings
        <div id="jimersys-settings-close">✕</div>
      </div>
      <div id="jimersys-settings-body">
        
        <div class="jimersys-setting">
          <label>
            <input type="checkbox" id="opt-enable-highlighting" />
            Enable text highlighting overlays
          </label>
        </div>

        <div class="jimersys-setting">
          <label>
            <input type="checkbox" id="opt-enable-mobile-preview" />
            Enable mobile preview pane by default
          </label>
        </div>

        <div class="jimersys-setting-section">
          <h3>Color Swatch Management</h3>
          <div id="color-swatches-list">
            <!-- Color swatches will be dynamically added here -->
          </div>
          <div class="jimersys-info">
            <small>These colors will appear as the first row in the color picker. Add or remove any color you want (up to 8 total).</small>
          </div>
        </div>

        <div class="jimersys-setting-section">
          <h3>Text Highlighting Configuration</h3>
          <div id="highlight-terms-list">
            <!-- Terms will be dynamically added here -->
          </div>
          <div class="jimersys-add-term">
            <input type="text" id="new-term-text" placeholder="New term to highlight" />
            <input type="color" id="new-term-color" value="#ffff00" />
            <button id="add-term-btn">Add</button>
          </div>
        </div>

      </div>
    `;

    document.body.appendChild(panelEl);

    // Close button
    panelEl.querySelector("#jimersys-settings-close")
      .addEventListener("click", closePanel);

    return panelEl;
  }

  // ------------------------------------------------------------
  // Load settings into UI
  // ------------------------------------------------------------
  function loadSettings() {
    chrome.storage.sync.get(
      {
        enableHighlighting: true,
        enableMobilePreview: true,
        colorSwatches: ["#FE4D01", "", "", "", "", "", "", ""],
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
      },
      (settings) => {
        document.getElementById("opt-enable-highlighting").checked =
          settings.enableHighlighting;

        document.getElementById("opt-enable-mobile-preview").checked =
          settings.enableMobilePreview;

        // Load color swatches
        loadColorSwatches(settings.colorSwatches);

        // Load highlight terms
        loadHighlightTerms(settings.highlightTerms);
      }
    );
  }

  // ------------------------------------------------------------
  // Save settings when toggled
  // ------------------------------------------------------------
  function attachListeners() {
    const ids = [
      "opt-enable-highlighting",
      "opt-enable-mobile-preview"
    ];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      el.addEventListener("change", () => {
        chrome.storage.sync.set({
          enableHighlighting:
            document.getElementById("opt-enable-highlighting").checked,
          enableMobilePreview:
            document.getElementById("opt-enable-mobile-preview").checked
        });
      });
    });

    // Add term button listener
    const addBtn = document.getElementById("add-term-btn");
    if (addBtn) {
      addBtn.addEventListener("click", addNewTerm);
    }
  }

  // Load highlight terms into the UI
  function loadHighlightTerms(terms) {
    const container = document.getElementById("highlight-terms-list");
    if (!container) return;

    container.innerHTML = "";

    Object.entries(terms).forEach(([term, color]) => {
      const termItem = createTermItem(term, color);
      container.appendChild(termItem);
    });
  }

  // Create a term item element
  function createTermItem(term, color) {
    const item = document.createElement("div");
    item.className = "highlight-term-item";

    item.innerHTML = `
      <input type="text" class="highlight-term-text" value="${term}" />
      <input type="color" class="highlight-term-color" value="${rgbaToHex(color)}" />
      <button class="highlight-term-remove">×</button>
    `;

    // Add event listeners
    const textInput = item.querySelector(".highlight-term-text");
    const colorInput = item.querySelector(".highlight-term-color");
    const removeBtn = item.querySelector(".highlight-term-remove");

    const updateTerm = () => {
      const newTerm = textInput.value.trim();
      const newColor = colorInput.value;
      if (newTerm) {
        updateHighlightTerm(term, newTerm, hexToRgba(newColor));
        term = newTerm; // Update the current term reference
      }
    };

    textInput.addEventListener("change", updateTerm);
    colorInput.addEventListener("change", updateTerm);

    removeBtn.addEventListener("click", () => {
      removeHighlightTerm(term);
      item.remove();
    });

    return item;
  }

  // Add a new term
  function addNewTerm() {
    const textInput = document.getElementById("new-term-text");
    const colorInput = document.getElementById("new-term-color");

    if (!textInput || !colorInput) return;

    const newTerm = textInput.value.trim();
    const newColor = hexToRgba(colorInput.value);

    if (newTerm) {
      // Get current terms and add the new one
      chrome.storage.sync.get({ highlightTerms: {} }, (settings) => {
        const updatedTerms = { ...settings.highlightTerms };
        updatedTerms[newTerm] = newColor;

        chrome.storage.sync.set({ highlightTerms: updatedTerms }, () => {
          // Add to UI
          const container = document.getElementById("highlight-terms-list");
          const termItem = createTermItem(newTerm, newColor);
          container.appendChild(termItem);

          // Clear inputs
          textInput.value = "";
        });
      });
    }
  }

  // Update an existing term
  function updateHighlightTerm(oldTerm, newTerm, newColor) {
    chrome.storage.sync.get({ highlightTerms: {} }, (settings) => {
      const updatedTerms = { ...settings.highlightTerms };

      // Remove old term if key changed
      if (oldTerm !== newTerm) {
        delete updatedTerms[oldTerm];
      }

      updatedTerms[newTerm] = newColor;
      chrome.storage.sync.set({ highlightTerms: updatedTerms });
    });
  }

  // Remove a term
  function removeHighlightTerm(term) {
    chrome.storage.sync.get({ highlightTerms: {} }, (settings) => {
      const updatedTerms = { ...settings.highlightTerms };
      delete updatedTerms[term];
      chrome.storage.sync.set({ highlightTerms: updatedTerms });
    });
  }

  // Convert RGBA to hex color
  function rgbaToHex(rgba) {
    const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
    if (!match) return "#ffff00"; // Default yellow

    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);

    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Convert hex to RGBA (keeping alpha at 0.4 for consistency)
  function hexToRgba(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return "rgba(255, 255, 0, 0.40)"; // Default yellow

    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);

    return `rgba(${r}, ${g}, ${b}, 0.40)`;
  }

  // Load color swatches into the UI
  function loadColorSwatches(swatches) {
    const container = document.getElementById("color-swatches-list");
    if (!container) return;

    container.innerHTML = "";

    // Count how many colors are set (non-empty)
    const setColors = swatches.filter(color => color && color.trim() !== "");

    // Show all set colors
    swatches.forEach((color, index) => {
      if (color && color.trim() !== "") {
        const swatchItem = createColorSwatchItem(index + 1, color);
        container.appendChild(swatchItem);
      }
    });

    // Add one blank option if we haven't reached 8 total colors
    if (setColors.length < 8) {
      // Find the next available slot (first empty one)
      const nextIndex = swatches.findIndex(color => !color || color.trim() === "");
      const displayNumber = nextIndex >= 0 ? nextIndex + 1 : setColors.length + 1;
      const blankItem = createColorSwatchItem(displayNumber, "");
      container.appendChild(blankItem);
    }
  }

  // Create a color swatch item
  function createColorSwatchItem(number, color) {
    const item = document.createElement("div");
    item.className = "color-swatch-item";

    item.innerHTML = `
      <div class="color-swatch-number">Color ${number}:</div>
      <input type="text" class="color-swatch-input" value="${color}" placeholder="Enter hex color (e.g. #FF0000)" />
      <input type="color" class="color-swatch-color" value="${color || '#ffffff'}" />
      <button class="color-swatch-clear">×</button>
    `;

    // Add event listeners
    const textInput = item.querySelector(".color-swatch-input");
    const colorInput = item.querySelector(".color-swatch-color");
    const clearBtn = item.querySelector(".color-swatch-clear");

    const updateSwatch = () => {
      const newColor = textInput.value.trim().toUpperCase();
      colorInput.value = newColor || '#ffffff';
      updateColorSwatch(number - 1, newColor);
    };

    // For blank items, also trigger update when user starts typing
    if (!color) {
      textInput.addEventListener("input", () => {
        if (textInput.value.trim()) {
          updateSwatch();
        }
      });
    }

    textInput.addEventListener("input", updateSwatch);
    colorInput.addEventListener("input", () => {
      textInput.value = colorInput.value.toUpperCase();
      updateSwatch();
    });

    clearBtn.addEventListener("click", () => {
      textInput.value = "";
      colorInput.value = "#ffffff";
      updateColorSwatch(number - 1, "");
    });

    return item;
  }

  // Update a color swatch
  function updateColorSwatch(index, color) {
    chrome.storage.sync.get({ colorSwatches: ["#FE4D01", "", "", "", "", "", "", ""] }, (settings) => {
      const updatedSwatches = [...settings.colorSwatches];
      updatedSwatches[index] = color;
      chrome.storage.sync.set({ colorSwatches: updatedSwatches }, () => {
        // Reload the color swatches to update the UI
        loadColorSwatches(updatedSwatches);
      });
    });
  }

  // ------------------------------------------------------------
  // Panel open/close logic
  // ------------------------------------------------------------
  function openPanel() {
    createPanel();
    loadSettings();
    attachListeners();

    requestAnimationFrame(() => {
      panelEl.style.right = "0";
      isOpen = true;
    });
  }

  function closePanel() {
    if (!panelEl) return;
    panelEl.style.right = "-500px";
    isOpen = false;
  }

  // ------------------------------------------------------------
  // Listen for openSettings command from gear icon
  // ------------------------------------------------------------
  chrome.runtime.onMessage.addListener((msg) => {
    console.log("[Jimersys] settings-panel.js: received message:", msg);

    if (msg.action === "openSettings") {
      openPanel();
    }
  });

})();
