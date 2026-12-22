// The Clockmaker's Last Minute - Game Logic
// DomContentLoaded-safe, element-guarded, WebAudio beeps, no external assets
// Fixes: duplicate ids resolved, 0 button added, inventory starts empty, timer 00:00,
// againBtn wired, event delegation for dynamic inventory items

(() => {
  'use strict';

  // ---- DOM references (guarded) ----
  const els = {
    room: document.getElementById('room'),
    title: document.getElementById('title'),
    message: document.getElementById('message'),
    inventory: document.getElementById('inventory'),
    hintBtn: document.getElementById('hintBtn'),
    resetBtn: document.getElementById('resetBtn'),
    timer: document.getElementById('timer'),
    poster: document.getElementById('poster'),
    clockFace: document.getElementById('clockFace'),
    drawer: document.getElementById('drawer'),
    keypadPanel: document.getElementById('keypadPanel'),
    dialPanel: document.getElementById('dialPanel'),
    safe: document.getElementById('safe'),
    door: document.getElementById('door'),
    lever: document.getElementById('lever'),
    lockDots: document.getElementById('lockDots'),
    winScreen: document.getElementById('winScreen'),
    winStats: document.getElementById('winStats'),
    winTime: document.getElementById('winTime'),
    againBtn: document.getElementById('againBtn'),
  };

  // Helpers for missing elements
  const S = (id) => document.getElementById(id);
  const q = (sel) => document.querySelector(sel);
  const qAll = (sel) => document.querySelectorAll(sel);

  // ---- State ----
  let startTime = Date.now();
  let moves = 0;
  let hintsUsed = 0;
  let hintsMax = 5; // progressive limit

  // puzzle state
  let drawerOpen = false;
  let safeOpen = false;
  let gearInstalled = false;
  let keyInstalled = false;
  let doorUnlocked = false;

  // inventory - starts empty, items added by game.js when found
  let inventory = { key: false, gear: false, note: false };

  // keypad state
  let keypadCode = '';

  // dial state
  // data-symbol uses NAMES: sun, moon, star, gear
  // textContent shows corresponding glyphs: ☀, ☾, ★, ⚙
  const nameToGlyph = { sun: '☀', moon: '☾', star: '★', gear: '⚙' };
  const dialSymbols = ['sun', 'moon', 'star', 'gear'];
  // Initialize dials to moon/gear/sun (not the correct sun/star/moon combination)
  let dialValues = { dial1: 'moon', dial2: 'gear', dial3: 'sun' };

  // WebAudio
  let audioCtx = null;
  const beep = (frequency, duration, type = 'square') => {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      gainNode.gain.value = 0.3;
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + duration);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    } catch (e) {
      // silently swallow WebAudio errors
    }
  };

  // ---- Message helper ----
  const setMessage = (text) => {
    if (els.message) els.message.textContent = text;
  };

  // ---- Timer ----
  const startTimer = () => {
    const update = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');
      if (els.timer) els.timer.textContent = `Time: ${m}:${s}`;
    };
    update();
    setInterval(update, 1000);
  };

  // ---- Inventory toggle (event delegation for dynamic items) ----
  const initInventory = () => {
    // Set up event delegation on the inventory div for dynamic items
    if (!els.inventory) return;
    els.inventory.addEventListener('click', (e) => {
      const item = e.target.closest('.inv-item');
      if (!item) return;
      // toggle selected class
      item.classList.toggle('selected', !item.classList.contains('selected'));
      // update state
      const dataItem = item.getAttribute('data-item');
      if (dataItem) {
        inventory[dataItem] = !item.classList.contains('selected');
      }
    });
  };

  // ---- Keypad panel ----
  const initKeypad = () => {
    const kpDisplay = S('keypadDisplay');
    const keypadPanel = els.keypadPanel;
    if (!kpDisplay || !keypadPanel) return;

    const keyBtns = qAll('.key-btn');
    if (!keyBtns) return;

    // append digit
    const appendDigit = (digit) => {
      if (keypadCode.length >= 4) return;
      keypadCode += digit;
      kpDisplay.textContent = keypadCode;
      beep(800, 0.1);
    };

    // clear
    const clearCode = () => {
      keypadCode = '';
      kpDisplay.textContent = '0';
      beep(600, 0.1);
    };

    // enter check
    const checkCode = () => {
      moves++; // move counter
      if (keypadCode === '0325') {
        // open drawer
        if (els.drawer) els.drawer.classList.add('open');
        drawerOpen = true;
        setMessage('Drawer opened! You found a Brass Key.');
        inventory.key = true;
        // add Brass Key to inventory (create dynamic item)
        const existingKey = els.inventory.querySelector('.inv-item[data-item="key"]');
        if (!existingKey) {
          const keyBtn = document.createElement('button');
          keyBtn.className = 'inv-item';
          keyBtn.setAttribute('data-item', 'key');
          keyBtn.textContent = 'Brass Key';
          els.inventory.appendChild(keyBtn);
        }
        // light lock dot 1
        lightLockDot(1);
        beep(523, 0.2); // C5
        keypadPanel.classList.add('hidden');
        keypadPanel.classList.remove('visible');
        keypadCode = ''
        kpDisplay.textContent = '0';
      } else {
        // wrong code: shake and clear
        if (els.keypadPanel) els.keypadPanel.classList.add('shake');
        setMessage('Wrong code. The drawer remains locked.');
        keypadCode = '';
        kpDisplay.textContent = '0';
        setTimeout(() => {
          if (els.keypadPanel) els.keypadPanel.classList.remove('shake');
        }, 500);
        beep(200, 0.1);
      }
    };

    // bind key-btn clicks
    keyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-key');
        if (key === 'clear') {
          clearCode();
        } else if (key === 'enter') {
          checkCode();
        } else {
          appendDigit(key);
        }
      });
    });

    // keyboard support when panel is open
    const handleKeydown = (e) => {
      if (!keypadPanel.classList.contains('hidden') && !keypadPanel.classList.contains('visible')) {
        // panel open
        if (e.key >= '0' && e.key <= '9') {
          appendDigit(e.key);
        } else if (e.key === 'Backspace') {
          clearCode();
        } else if (e.key === 'Escape') {
          keypadPanel.classList.add('hidden');
        keypadPanel.classList.remove('visible');
          keypadCode = '';
          kpDisplay.textContent = '0';
        }
      }
    };
    document.addEventListener('keydown', handleKeydown);

    // click outside to close
    keypadPanel.addEventListener('click', (e) => {
      if (e.target === keypadPanel) {
        keypadPanel.classList.add('hidden');
        keypadPanel.classList.remove('visible');
        keypadCode = ''
        kpDisplay.textContent = '0';
      }
    });
  };

  // ---- Dial panel ----
  const initDialPanel = () => {
    const dialPanel = S('dialPanel');
    const dialCheck = S('dialCheck');
    const dial1 = S('dial1');
    const dial2 = S('dial2');
    const dial3 = S('dial3');
    if (!dialPanel || !dialCheck || !dial1 || !dial2 || !dial3) return;

    // cycle symbol on click
    const cycleSymbol = (dialEl) => {
      const current = dialEl.getAttribute('data-symbol') || 'sun';
      const idx = dialSymbols.indexOf(current);
      const nextIdx = (idx + 1) % dialSymbols.length;
      const next = dialSymbols[nextIdx];
      dialEl.setAttribute('data-symbol', next);
      dialEl.textContent = nameToGlyph[next];
      beep(700, 0.1);
    };

    // bind dial clicks
    [dial1, dial2, dial3].forEach((d) => {
      d.addEventListener('click', () => cycleSymbol(d));
    });

    // dialCheck
    const checkDial = () => {
      moves++; // move counter
      const s1 = dial1.getAttribute('data-symbol') || '';
      const s2 = dial2.getAttribute('data-symbol') || '';
      const s3 = dial3.getAttribute('data-symbol') || '';
      const correct = s1 === 'sun' && s2 === 'star' && s3 === 'moon'; // sun, star, moon
      if (correct) {
        // open safe
        if (els.safe) els.safe.classList.add('open');
        safeOpen = true;
        setMessage('Safe opened! You found an Iron Gear.');
        inventory.gear = true;
        // add Iron Gear to inventory (create dynamic item)
        const existingGear = els.inventory.querySelector('.inv-item[data-item="gear"]');
        if (!existingGear) {
          const gearBtn = document.createElement('button');
          gearBtn.className = 'inv-item';
          gearBtn.setAttribute('data-item', 'gear');
          gearBtn.textContent = 'Iron Gear';
          els.inventory.appendChild(gearBtn);
        }
        // light lock dot 2
        lightLockDot(2);
        beep(587, 0.2); // D5
        dialPanel.classList.add('hidden');
        dialPanel.classList.remove('visible');
      } else {
        setMessage('Wrong combination. The safe remains locked.');
        beep(200, 0.1);
      }
    };

    dialCheck.addEventListener('click', checkDial);

    // keyboard ESC to close
    const handleKeydown = (e) => {
      if (e.key === 'Escape') {
        dialPanel.classList.remove('visible');
        dialPanel.classList.add('hidden');
      }
    };
    document.addEventListener('keydown', handleKeydown);

    // click outside to close
    dialPanel.addEventListener('click', (e) => {
      if (e.target === dialPanel) {
        dialPanel.classList.add('hidden');
        dialPanel.classList.remove('visible');
      }
    });
  };

  // ---- Light lock dot ----
  const lightLockDot = (n) => {
    const dots = qAll('.dot');
    if (!dots) return;
    dots.forEach((dot, i) => {
      if (i < n) {
        dot.classList.add('active', 'pulse');
      } else {
        dot.classList.remove('active', 'pulse');
      }
    });
  };

  // ---- Drawer click (alternative path) ----
  const initDrawerClick = () => {
    if (!els.drawer) return;
    els.drawer.addEventListener('click', () => {
      if (drawerOpen) {
        // already open
        setMessage('The drawer is already open.');
        return;
      }
      // open keypad panel
      if (els.keypadPanel) {
        els.keypadPanel.classList.remove('hidden');
        els.keypadPanel.classList.add('visible');
      }
      setMessage('The drawer is locked. Perhaps a code is needed?');
    });
  };

  // ---- Safe click ----
  const initSafeClick = () => {
    if (!els.safe) return;
    // track if note has been shown
    let noteShown = false;
    els.safe.addEventListener('click', () => {
      if (!noteShown) {
        setMessage('A note reads: "The order is sun, star, moon."');
        noteShown = true;
      }
      // open dial panel
      if (els.dialPanel) {
        els.dialPanel.classList.remove('hidden');
        els.dialPanel.classList.add('visible');
      }
    });
  };

  // ---- Door click ----
  const initDoorClick = () => {
    if (!els.door) return;
    els.door.addEventListener('click', () => {
      if (doorUnlocked) {
        // already unlocked, lever should work
        if (els.lever) {
          els.lever.classList.add('active');
          setMessage('The lever feels loose. Perhaps you should pull it?');
        }
        return;
      }
      // check inventory
      const selectedKey = q('.inv-item.selected[data-item="key"]');
      const selectedGear = q('.inv-item.selected[data-item="gear"]');

      if (gearInstalled && !keyInstalled) {
        // gear is installed but not yet used with key
        if (selectedKey) {
          // key is selected but gear already installed - this means try to unlock
          unlockDoor();
        } else {
          setMessage('The gear is installed in the slot. You need a key to unlock the door.');
        }
      } else if (!gearInstalled) {
        if (selectedGear) {
          // install gear
          installGear();
        } else {
          setMessage('Examine the gear slot. A gear seems needed.');
        }
      } else if (gearInstalled && keyInstalled) {
        unlockDoor();
      } else {
        setMessage('The door is locked. A gear and a key are needed.');
      }
    });
  };

  const installGear = () => {
    if (!els.door) return;
    gearInstalled = true;
    // remove gear from inventory (toggle selected off)
    const selectedGear = q('.inv-item.selected[data-item="gear"]');
    if (selectedGear) selectedGear.classList.remove('selected');
    setMessage('The gear has been installed in the door slot.');
    beep(440, 0.1); // A4
  };

  const unlockDoor = () => {
    if (doorUnlocked) return;
    doorUnlocked = true;
    keyInstalled = true;
    // remove key from inventory (toggle selected off)
    const selectedKey = q('.inv-item.selected[data-item="key"]');
    if (selectedKey) selectedKey.classList.remove('selected');
    inventory.key = false;
    // light lock dot 3
    lightLockDot(3);
    setMessage('The door is unlocked! The lever feels active.');
    beep(523, 0.2);
    if (els.door) els.door.classList.add('unlocked');
  };

  // ---- Lever click ----
  const initLeverClick = () => {
    if (!els.lever) return;
    els.lever.addEventListener('click', () => {
      if (!doorUnlocked) {
        setMessage('The lever is fixed in place. The door must be unlocked first.');
        beep(200, 0.1);
        return;
      }
      // show win screen
      showWinScreen();
    });
  };

  const showWinScreen = () => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    if (els.winTime) els.winTime.textContent = `${m}:${s}`;
    if (els.winStats) els.winStats.textContent = `Escaped in ${m}:${s} with ${moves} moves and ${hintsUsed} hints!`;
    if (els.winScreen) {
      els.winScreen.classList.remove('hidden');
      els.winScreen.classList.add('visible');
    }
    beep(880, 0.3); // high triumph
    setMessage('You escaped! Congratulations!');
  };

  // ---- Hint button ----
  const initHintBtn = () => {
    if (!els.hintBtn) return;
    els.hintBtn.addEventListener('click', () => {
      if (hintsUsed >= hintsMax) {
        setMessage('No more hints available.');
        beep(200, 0.1);
        return;
      }
      hintsUsed++;
      // progressive hints based on state
      switch (hintsUsed) {
        case 1:
          setMessage('Hint: The poster shows the time 3:25. Perhaps this is the code?');
          break;
        case 2:
          setMessage('Hint: The drawer holds a secret. A code of 4 digits is needed.');
          break;
        case 3:
          setMessage('Hint: The safe combination follows the note: sun, star, moon.');
          break;
        case 4:
          setMessage('Hint: Install the gear in the door, then use the key.');
          break;
        case 5:
          setMessage('Hint: The lever opens the door when it is unlocked.');
          break;
      }
      beep(600, 0.1);
    });
  };

  // ---- Reset button ----
  const initResetBtn = () => {
    if (!els.resetBtn) return;
    els.resetBtn.addEventListener('click', () => {
      location.reload();
    });
  };

  // ---- Again button (win screen) ----
  const initAgainBtn = () => {
    if (!els.againBtn) return;
    els.againBtn.addEventListener('click', () => {
      location.reload();
    });
  };

  // ---- Initialize everything ----
  const init = () => {
    startTimer();
    initInventory();
    initKeypad();
    initDialPanel();
    initDrawerClick();
    initSafeClick();
    initDoorClick();
    initLeverClick();
    initHintBtn();
    initResetBtn();
    initAgainBtn();

    // poster / clockFace hint
    const showPosterHint = () => {
      setMessage('The poster reads: "THE LAST TRAIN LEAVES 3:25". Perhaps this is a clue?');
      beep(600, 0.1);
    };
    if (els.poster) els.poster.addEventListener('click', showPosterHint);
    if (els.clockFace) els.clockFace.addEventListener('click', showPosterHint);
  };

  // DOMContentLoaded or fallback
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();