    (() => {
      "use strict";

      /* =========================================================
         1. KONFIGURASI AUTH LOKAL & TABEL PUIL
         ========================================================= */
      const AUTH_CONFIG = { sessionKey: "ews_v4_auth" };

      const CABLE_MAX_AMP = {
        "1.5": 16,
        "2.5": 20,
        "4": 25,
        "6": 32,
        "10": 50,
        "16": 63,
        "25": 80,
        "35": 100,
        "50": 125,
        "70": 160
      };

      const CABLE_BENDING_PRESETS = {
        "1.5": { label: "1.5-2.5 mm2 / NYA-NYM", targetRadius: 12, diameter: "3-10 mm", factor: "2-3x D" },
        "2.5": { label: "1.5-2.5 mm2 / NYA-NYM", targetRadius: 12, diameter: "3-10 mm", factor: "2-3x D" },
        "4": { label: "4-6 mm2 / NYM-NYY", targetRadius: 18, diameter: "11-15 mm", factor: "4x D" },
        "6": { label: "4-6 mm2 / NYM-NYY", targetRadius: 20, diameter: "11-15 mm", factor: "4x D" },
        "10": { label: "10-16 mm2 / NYY", targetRadius: 24, diameter: "16-22 mm", factor: "4-6x D" },
        "16": { label: "10-16 mm2 / NYY", targetRadius: 28, diameter: "16-22 mm", factor: "4-6x D" },
        "25": { label: "25 mm2+ / SWA", targetRadius: 34, diameter: ">25 mm", factor: "6x D" },
        "35": { label: "25 mm2+ / SWA", targetRadius: 36, diameter: ">25 mm", factor: "6x D" },
        "50": { label: "25 mm2+ / SWA", targetRadius: 36, diameter: ">25 mm", factor: "6x D" },
        "70": { label: "25 mm2+ / SWA", targetRadius: 36, diameter: ">25 mm", factor: "6x D" }
      };

      const PHASE_COLORS = { R: "#111827", S: "#92400e", T: "#64748b", "3P": "#2563eb" };
      const TRANSFORMER_KVA_PRESETS = [50, 63, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000];

      const SVG_NS = "http://www.w3.org/2000/svg";

      /* =========================================================
         2. DEFINISI KOMPONEN
         ========================================================= */
      const COMP_DEFS = {
        mcb1p: {
          label: "MCB 1P (Acti9)", width: 40, height: 110,
          dinMount: true, isBreaker: true, poles: 1,
          terminals: [{ id: "in", x: 20, y: 10 }, { id: "out", x: 20, y: 100 }]
        },
        mcb2p: {
          label: "MCB 2P (Domae)", width: 70, height: 110,
          dinMount: true, isBreaker: true, poles: 2,
          terminals: [
            { id: "in1", x: 20, y: 10 }, { id: "in2", x: 50, y: 10 },
            { id: "out1", x: 20, y: 100 }, { id: "out2", x: 50, y: 100 }
          ]
        },
        mcb3p: {
          label: "MCB 3P (Domae)", width: 100, height: 110,
          dinMount: true, isBreaker: true, poles: 3,
          terminals: [
            { id: "in1", x: 20, y: 10 }, { id: "in2", x: 50, y: 10 }, { id: "in3", x: 80, y: 10 },
            { id: "out1", x: 20, y: 100 }, { id: "out2", x: 50, y: 100 }, { id: "out3", x: 80, y: 100 }
          ]
        },
        mccb: {
          label: "MCCB 3P", width: 110, height: 140,
          dinMount: false, isBreaker: true, poles: 3,
          terminals: [
            { id: "in1", x: 25, y: 12 }, { id: "in2", x: 55, y: 12 }, { id: "in3", x: 85, y: 12 },
            { id: "out1", x: 25, y: 128 }, { id: "out2", x: 55, y: 128 }, { id: "out3", x: 85, y: 128 }
          ]
        },
        transformer3p: {
          label: "Trafo Daya 3 Phasa", width: 240, height: 140,
          dinMount: false, isTransformer: true, poles: 3,
          terminals: [
            { id: "L1", x: 20, y: 130 }, { id: "L2", x: 70, y: 130 },
            { id: "L3", x: 120, y: 130 }, { id: "N", x: 170, y: 130 },
            { id: "PE", x: 220, y: 130 }
          ]
        },
        pln_1p: {
          label: "Meter PLN 1P+N", width: 90, height: 130,
          dinMount: false, isSource: true, isPlnMeter: true, phases: 1, pins: ["L1", "N"],
          terminals: [
            { id: "L1", x: 25, y: 118 }, { id: "N", x: 65, y: 118 }
          ]
        },
        pln_3p: {
          label: "Meter PLN 3P+N+PE", width: 150, height: 130,
          dinMount: false, isSource: true, isPlnMeter: true, phases: 3, pins: ["L1", "L2", "L3", "N", "PE"],
          terminals: [
            { id: "L1", x: 20, y: 118 }, { id: "L2", x: 50, y: 118 }, { id: "L3", x: 80, y: 118 },
            { id: "N", x: 110, y: 118 }, { id: "PE", x: 140, y: 118 }
          ]
        },
        rccb2p: {
          label: "RCCB 2P (Acti9 iID)", width: 70, height: 110,
          dinMount: true, hasRcd: true, poles: 2,
          terminals: [
            { id: "N_in", x: 20, y: 10 }, { id: "L_in", x: 50, y: 10 },
            { id: "N_out", x: 20, y: 100 }, { id: "L_out", x: 50, y: 100 }
          ]
        },
        rcbo2p: {
          label: "RCBO 2P (MCB+RCD)", width: 70, height: 110,
          dinMount: true, isBreaker: true, hasRcd: true, poles: 2,
          terminals: [
            { id: "N_in", x: 20, y: 10 }, { id: "L_in", x: 50, y: 10 },
            { id: "N_out", x: 20, y: 100 }, { id: "L_out", x: 50, y: 100 }
          ]
        },
        spd1p: {
          label: "SPD 1P+N (TOMZN TOV1-C)", width: 70, height: 110,
          dinMount: true, isSpd: true, poles: 2,
          terminals: [
            { id: "L", x: 20, y: 10 },
            { id: "PE", x: 50, y: 10 },
            { id: "N", x: 50, y: 100 }
          ]
        },
        elcb4p: {
          label: "ELCB 4P (3P+N)", width: 120, height: 110,
          dinMount: true, hasRcd: true, poles: 4,
          terminals: [
            { id: "in1", x: 18, y: 10 }, { id: "in2", x: 46, y: 10 }, { id: "in3", x: 74, y: 10 }, { id: "inN", x: 102, y: 10 },
            { id: "out1", x: 18, y: 100 }, { id: "out2", x: 46, y: 100 }, { id: "out3", x: 74, y: 100 }, { id: "outN", x: 102, y: 100 }
          ]
        },
        din_socket: {
          label: "Stop Kontak DIN", width: 80, height: 110,
          dinMount: true, isSocket: true, poles: 1,
          terminals: [
            { id: "PE", x: 40, y: 10 },
            { id: "L", x: 25, y: 100 }, { id: "N", x: 55, y: 100 }
          ]
        },
        busbar: {
          label: "Busbar Netral (N)", width: 32, height: 180,
          dinMount: false,
          terminals: Array.from({ length: 8 }, (_, i) => ({ id: "n" + (i + 1), x: 16, y: 16 + i * 20 }))
        },
        busbar_pe: {
          label: "Busbar Grounding (PE)", width: 32, height: 180,
          dinMount: false, isGround: true, isGroundBusbar: true,
          terminals: Array.from({ length: 8 }, (_, i) => ({ id: "pe" + (i + 1), x: 16, y: 16 + i * 20 }))
        },
        busbar_n_pe: {
          label: "Busbar Gabungan N+PE", width: 112, height: 190,
          dinMount: false, isGround: true, isCombinedBusbar: true,
          terminals: [
            { id: "N_IN", x: 28, y: 18 },
            ...Array.from({ length: 6 }, (_, i) => ({ id: "N" + (i + 1), x: 28, y: 38 + i * 20 })),
            { id: "PE_IN", x: 84, y: 18 },
            ...Array.from({ length: 6 }, (_, i) => ({ id: "PE" + (i + 1), x: 84, y: 38 + i * 20 }))
          ]
        },
        ground: {
          label: "Grounding (PE)", width: 56, height: 64,
          dinMount: false, isGround: true,
          terminals: [{ id: "pe", x: 28, y: 10 }]
        },
        timer_panasonic: {
          label: "Timer Panasonic", width: 100, height: 120,
          dinMount: true, isTimer: true, poles: 1,
          terminals: [
            { id: "S1", x: 20, y: 110 }, { id: "S2", x: 40, y: 110 },
            { id: "L2", x: 60, y: 110 }, { id: "L1", x: 80, y: 110 }
          ]
        },
        lamp: {
          label: "Lampu Beban", width: 80, height: 100,
          dinMount: false, isLamp: true, poles: 1,
          terminals: [
            { id: "L", x: 25, y: 90 },
            { id: "N", x: 55, y: 90 }
          ]
        },
        variac1p: {
          label: "Variac 1P+N+PE", width: 180, height: 150,
          dinMount: false, isVariac: true, poles: 1,
          terminals: [
            { id: "L_in", x: 25, y: 12 }, { id: "N_in", x: 90, y: 12 }, { id: "PE_in", x: 155, y: 12 },
            { id: "L_out", x: 25, y: 138 }, { id: "N_out", x: 90, y: 138 }, { id: "PE_out", x: 155, y: 138 }
          ]
        },
        terminal_block: {
          label: "Terminal Block 8P", width: 180, height: 60,
          dinMount: false, isTerminalStrip: true,
          terminals: [
            { id: "t1", x: 20, y: 10 }, { id: "t2", x: 40, y: 10 }, { id: "t3", x: 60, y: 10 }, { id: "t4", x: 80, y: 10 },
            { id: "t5", x: 100, y: 10 }, { id: "t6", x: 120, y: 10 }, { id: "t7", x: 140, y: 10 }, { id: "t8", x: 160, y: 10 },
            { id: "b1", x: 20, y: 50 }, { id: "b2", x: 40, y: 50 }, { id: "b3", x: 60, y: 50 }, { id: "b4", x: 80, y: 50 },
            { id: "b5", x: 100, y: 50 }, { id: "b6", x: 120, y: 50 }, { id: "b7", x: 140, y: 50 }, { id: "b8", x: 160, y: 50 }
          ]
        },
        watt_meter: {
          label: "Watt Meter DIN (TOMZN)", width: 80, height: 120,
          dinMount: true, isMeter: true, poles: 1,
          terminals: [
            { id: "L_in", x: 20, y: 110 }, { id: "N", x: 40, y: 110 }, { id: "L_out", x: 60, y: 110 }
          ]
        },
        fuse_holder: {
          label: "Fuse Holder RT18-32X", width: 40, height: 110,
          dinMount: true, isBreaker: true, isFuse: true, poles: 1,
          terminals: [{ id: "in", x: 20, y: 10 }, { id: "out", x: 20, y: 100 }]
        },
        label: {
          label: "Label Jalur", width: 100, height: 32,
          dinMount: false, isLabel: true,
          terminals: [{ id: "p", x: 100, y: 16 }]
        }
      };

      /* =========================================================
         3. STATE APLIKASI
         ========================================================= */
      const state = {
        mode: "select", // select | wire | delete
        darkCanvas: false,
        dinSnap: true,
        wireColor: "#111827",
        wireWidth: 3,
        wireSection: "2.5",
        wireTargetRadius: 12,
        zoom: 1,
        panX: 0,
        panY: 0,
        selected: null, // { kind: 'comp'|'wire'|'din'|'panel', id }
        multiSelection: [],
        hovered: null, // { kind: 'comp'|'wire', id } | null
        components: [],
        wires: [],
        dinRails: [],
        panelBoxes: [],
        drawingWire: null, // { points: [{x,y}], color, width, code }
        dragAction: null,
        history: [],
        redoHistory: [],
        sheets: [],
        activeSheetId: null,
        nextSheetId: 1,
        clipboard: null,
        pasteCount: 0,
        connectionIssues: [],
        autosaveTimer: null,
        autosaveErrorShown: false,
        isExporting: false,
        nextId: 1,
        wireSeq: 1,
        puilResult: {
          issues: [], byComp: {}, phaseW: { R: 0, S: 0, T: 0 },
          phaseVA: { R: 0, S: 0, T: 0 }, totalVA: 0, totalW: 0, imbalance: 0,
          hasThreePhaseSource: false
        },
        titleBlock: {
          useEtiket: true,
          paperSize: "A4",
          company: "",
          address: "",
          project: "",
          client: "",
          title: "Diagram Panel Listrik",
          subtitle: "",
          drawnBy: "",
          checkedBy: "",
          approvedBy: "",
          dwgNo: "",
          status: "PRELIMINARY",
          page: "01 / 01",
          rev: "00"
        }
      };

      /* =========================================================
         4. REFERENSI DOM & UTILITY SVG
         ========================================================= */
      const svg = document.getElementById("wiringSvg");
      const worldGroup = document.getElementById("worldGroup");
      const panelBoxLayer = document.getElementById("panelBoxLayer");
      const dinRailLayer = document.getElementById("dinRailLayer");
      const wireLayer = document.getElementById("wireLayer");
      const componentLayer = document.getElementById("componentLayer");
      const previewLayer = document.getElementById("previewLayer");
      const propsPanel = document.getElementById("propsPanel");
      const issuesDrawer = document.getElementById("issuesDrawer");
      const minimapSvg = document.getElementById("minimapSvg");
      const minimapContent = document.getElementById("minimapContent");
      const minimapViewport = document.getElementById("minimapViewport");
      const minimapPanel = document.getElementById("canvasMinimap");
      let minimapLayout = null;
      propsPanel.addEventListener("input", scheduleAutosave);
      propsPanel.addEventListener("change", scheduleAutosave);

      function el(tag, attrs = {}, parent = null) {
        const node = document.createElementNS(SVG_NS, tag);
        for (const [k, v] of Object.entries(attrs)) {
          if (v !== undefined && v !== null) node.setAttribute(k, String(v));
        }
        if (parent) parent.appendChild(node);
        return node;
      }

      function snap(val, step = 10) {
        return Math.round(val / step) * step;
      }

      let toastTimer = null;
      function showToast(msg) {
        const t = document.getElementById("toast");
        t.textContent = msg;
        t.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
      }

      function clientToSvgViewBox(clientX, clientY) {
        const ctm = svg.getScreenCTM();
        if (ctm) {
          const pt = svg.createSVGPoint();
          pt.x = clientX;
          pt.y = clientY;
          const res = pt.matrixTransform(ctm.inverse());
          return { x: res.x, y: res.y };
        }
        const rect = svg.getBoundingClientRect();
        const vb = svg.viewBox.baseVal;
        return {
          x: ((clientX - rect.left) / rect.width) * vb.width,
          y: ((clientY - rect.top) / rect.height) * vb.height
        };
      }

      function clientToWorld(clientX, clientY) {
        const p = clientToSvgViewBox(clientX, clientY);
        return {
          x: (p.x - state.panX) / state.zoom,
          y: (p.y - state.panY) / state.zoom
        };
      }

      /* =========================================================
         TUGAS 1 — HELPER KOORDINAT TERPUSAT & HIT TOLERANCE
         ========================================================= */
      // Hit tolerance dalam unit layar (px), selalu 8–10 px terlepas zoom level.
      const HIT_TOLERANCE_SCREEN_PX = 9;

      function getHitToleranceWorld() {
        const z = Math.max(0.15, state.zoom);
        return HIT_TOLERANCE_SCREEN_PX / z;
      }

      // Konversi layar -> world menggunakan satu jalur yang konsisten.
      // Digunakan oleh semua event pointer (down/move/click/hover).
      function toWorld(clientX, clientY) {
        return clientToWorld(clientX, clientY);
      }

      // Konversi layar -> SVG viewBox (sebelum pan/zoom).
      function toSvgViewBox(clientX, clientY) {
        return clientToSvgViewBox(clientX, clientY);
      }

      function applyViewTransform() {
        worldGroup.setAttribute("transform", `translate(${state.panX}, ${state.panY}) scale(${state.zoom})`);
        document.getElementById("btnZoomReset").textContent = Math.round(state.zoom * 100) + "%";
        updateMinimapViewport();
      }

      function renderMinimap() {
        if (minimapPanel.hidden) return;
        const bounds = worldGroup.getBBox();
        const worldBounds = bounds.width > 0 && bounds.height > 0
          ? bounds
          : { x: 0, y: 0, width: 1160, height: 740 };
        const width = 220;
        const height = 140;
        const padding = 12;
        const scale = Math.min(
          (width - padding * 2) / worldBounds.width,
          (height - padding * 2) / worldBounds.height
        );
        const offsetX = (width - worldBounds.width * scale) / 2 - worldBounds.x * scale;
        const offsetY = (height - worldBounds.height * scale) / 2 - worldBounds.y * scale;
        minimapLayout = { bounds: worldBounds, scale, offsetX, offsetY };

        const clone = worldGroup.cloneNode(true);
        clone.removeAttribute("id");
        clone.removeAttribute("transform");
        clone.setAttribute("transform", `translate(${offsetX}, ${offsetY}) scale(${scale})`);
        clone.setAttribute("pointer-events", "none");
        clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
        clone.querySelectorAll(".wire-hit, .terminal-hit, .resize-handle, .selection-box, .wire-vertex-handle, title")
          .forEach((node) => node.remove());
        minimapContent.innerHTML = "";
        minimapContent.appendChild(clone);
        updateMinimapViewport();
      }

      function updateMinimapViewport() {
        if (minimapPanel.hidden || !minimapLayout) return;
        const view = svg.viewBox.baseVal;
        const { bounds, scale, offsetX, offsetY } = minimapLayout;
        minimapViewport.setAttribute("x", String(offsetX + (-state.panX / state.zoom - bounds.x) * scale));
        minimapViewport.setAttribute("y", String(offsetY + (-state.panY / state.zoom - bounds.y) * scale));
        minimapViewport.setAttribute("width", String(view.width / state.zoom * scale));
        minimapViewport.setAttribute("height", String(view.height / state.zoom * scale));
      }

      function panToMinimapPoint(event) {
        if (!minimapLayout) return;
        const ctm = minimapSvg.getScreenCTM();
        if (!ctm) return;
        const point = minimapSvg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        const local = point.matrixTransform(ctm.inverse());
        const worldX = (local.x - minimapLayout.offsetX) / minimapLayout.scale;
        const worldY = (local.y - minimapLayout.offsetY) / minimapLayout.scale;
        const view = svg.viewBox.baseVal;
        state.panX = view.width / 2 - worldX * state.zoom;
        state.panY = view.height / 2 - worldY * state.zoom;
        applyViewTransform();
      }

      let minimapDragging = false;
      minimapSvg.addEventListener("pointerdown", (event) => {
        minimapDragging = true;
        minimapSvg.setPointerCapture(event.pointerId);
        panToMinimapPoint(event);
        event.preventDefault();
      });
      minimapSvg.addEventListener("pointermove", (event) => {
        if (minimapDragging) panToMinimapPoint(event);
      });
      minimapSvg.addEventListener("pointerup", () => { minimapDragging = false; });
      minimapSvg.addEventListener("pointercancel", () => { minimapDragging = false; });

      function zoomAtSvgPoint(factor, svgX, svgY) {
        const newZoom = Math.min(3.0, Math.max(0.15, state.zoom * factor));
        const scaleRatio = newZoom / state.zoom;
        state.panX = svgX - (svgX - state.panX) * scaleRatio;
        state.panY = svgY - (svgY - state.panY) * scaleRatio;
        state.zoom = newZoom;
        applyViewTransform();
      }

      /* =========================================================
         5. AUTHENTICATION LOKAL
         ========================================================= */
      const loginOverlay = document.getElementById("loginOverlay");
      const loginUserInput = document.getElementById("loginUser");
      const loginPassInput = document.getElementById("loginPass");
      const loginBtn = document.getElementById("loginBtn");

      // Aktifkan tombol login hanya jika username dan password sudah diisi
      function updateLoginBtnState() {
        const hasUser = loginUserInput.value.trim().length > 0;
        const hasPass = loginPassInput.value.length > 0;
        loginBtn.disabled = !(hasUser && hasPass);
      }

      loginUserInput.addEventListener("input", () => {
        document.getElementById("loginErr").textContent = "";
        updateLoginBtnState();
      });
      loginPassInput.addEventListener("input", () => {
        document.getElementById("loginErr").textContent = "";
        updateLoginBtnState();
      });

      function initAuth() {
        resetLoginFields();
        loginOverlay.classList.add("hidden");
        setTimeout(() => {
          if (document.activeElement !== loginUserInput) loginUserInput.value = "";
          if (document.activeElement !== loginPassInput) loginPassInput.value = "";
          updateLoginBtnState();
        }, 120);

        if (sessionStorage.getItem(AUTH_CONFIG.sessionKey) === "1") {
          loginOverlay.classList.add("hidden");
        }
      }

      function resetLoginFields() {
        loginUserInput.value = "";
        loginPassInput.value = "";
        loginUserInput.setAttribute("readonly", "readonly");
        loginPassInput.setAttribute("readonly", "readonly");
        document.getElementById("loginErr").textContent = "";
        updateLoginBtnState();
      }

      document.getElementById("loginForm").addEventListener("submit", (e) => {
        e.preventDefault();
        loginOverlay.classList.add("hidden");
        sessionStorage.setItem(AUTH_CONFIG.sessionKey, "1");
        showToast("Lembar kerja siap digunakan.");
      });
      document.getElementById("btnLogout").addEventListener("click", () => {
        sessionStorage.removeItem(AUTH_CONFIG.sessionKey);
        resetLoginFields();
        loginOverlay.classList.remove("hidden");
      });

      /* =========================================================
         6. HISTORY (UNDO)
         ========================================================= */
      const MAX_HISTORY = 40;

      function getActiveSheet() {
        return state.sheets.find((sheet) => sheet.id === state.activeSheetId) || null;
      }

      function syncActiveSheetData() {
        const sheet = getActiveSheet();
        if (!sheet) return;
        sheet.components = state.components;
        sheet.wires = state.wires;
        sheet.dinRails = state.dinRails;
        sheet.panelBoxes = state.panelBoxes;
        sheet.nextId = state.nextId;
        sheet.wireSeq = state.wireSeq;
        sheet.history = state.history;
        sheet.redoHistory = state.redoHistory;
      }

      function activateSheetData(sheet) {
        state.components = sheet.components;
        state.wires = sheet.wires;
        state.dinRails = sheet.dinRails;
        state.panelBoxes = sheet.panelBoxes;
        state.nextId = sheet.nextId || 1;
        state.wireSeq = sheet.wireSeq || 1;
        state.history = sheet.history || [];
        state.redoHistory = sheet.redoHistory || [];
        state.selected = null;
        state.multiSelection = [];
        state.drawingWire = null;
      }

      function updateSheetControls() {
        const select = document.getElementById("sheetSelect");
        select.innerHTML = "";
        state.sheets.forEach((sheet) => {
          select.add(new Option(sheet.name, sheet.id));
        });
        select.value = state.activeSheetId || "";
        document.getElementById("btnDeleteSheet").disabled = state.sheets.length <= 1;
      }

      function initializeSheets() {
        const sheet = {
          id: "sheet_1",
          name: "Lembar 1",
          components: state.components,
          wires: state.wires,
          dinRails: state.dinRails,
          panelBoxes: state.panelBoxes,
          nextId: state.nextId,
          wireSeq: state.wireSeq,
          history: [],
          redoHistory: []
        };
        state.sheets = [sheet];
        state.activeSheetId = sheet.id;
        state.nextSheetId = 2;
        updateSheetControls();
      }

      function switchSheet(sheetId) {
        if (sheetId === state.activeSheetId) return;
        const target = state.sheets.find((sheet) => sheet.id === sheetId);
        if (!target) return;
        syncActiveSheetData();
        state.activeSheetId = target.id;
        activateSheetData(target);
        updateSheetControls();
        renderAll();
      }

      function addSheet() {
        syncActiveSheetData();
        const sheetNumber = state.nextSheetId++;
        const sheet = {
          id: "sheet_" + sheetNumber,
          name: "Lembar " + sheetNumber,
          components: [],
          wires: [],
          dinRails: [],
          panelBoxes: [],
          nextId: 1,
          wireSeq: 1,
          history: [],
          redoHistory: []
        };
        state.sheets.push(sheet);
        state.activeSheetId = sheet.id;
        activateSheetData(sheet);
        updateSheetControls();
        renderAll();
        showToast(sheet.name + " ditambahkan");
      }

      function renameSheet() {
        const sheet = getActiveSheet();
        if (!sheet) return;
        const name = window.prompt("Masukkan nama lembar:", sheet.name);
        if (name === null) return;
        const trimmedName = name.trim();
        if (!trimmedName) {
          showToast("Nama lembar tidak boleh kosong");
          return;
        }
        sheet.name = trimmedName;
        updateSheetControls();
        scheduleAutosave();
      }

      function deleteSheet() {
        if (state.sheets.length <= 1) {
          showToast("Proyek harus memiliki setidaknya satu lembar");
          return;
        }
        const sheet = getActiveSheet();
        if (!sheet || !window.confirm(`Hapus "${sheet.name}"?`)) return;
        state.sheets = state.sheets.filter((item) => item.id !== sheet.id);
        const nextSheet = state.sheets[0];
        state.activeSheetId = nextSheet.id;
        activateSheetData(nextSheet);
        updateSheetControls();
        renderAll();
        showToast(sheet.name + " dihapus");
      }

      function pushHistory() {
        const snapshot = JSON.stringify({
          components: state.components,
          wires: state.wires,
          dinRails: state.dinRails,
          panelBoxes: state.panelBoxes,
          nextId: state.nextId,
          wireSeq: state.wireSeq
        });
        state.history.push(snapshot);
        if (state.history.length > MAX_HISTORY) state.history.shift();
        state.redoHistory = [];
        syncActiveSheetData();
      }

      function restoreHistorySnapshot(snapshot) {
        const restored = JSON.parse(snapshot);
        state.components = restored.components;
        state.wires = restored.wires;
        state.dinRails = restored.dinRails;
        state.panelBoxes = restored.panelBoxes;
        state.nextId = restored.nextId;
        state.wireSeq = restored.wireSeq;
        state.selected = null;
        state.multiSelection = [];
        syncActiveSheetData();
        renderAll();
      }

      /* =========================================================
         TUGAS 1 — RE-HYDRASI SETELAH RESTORE DRAFT
         Memastikan bounding box, terminal, dan segmen hit-test
         kabel di-recalculate sebelum frame pertama di-render.
         ========================================================= */
      function rehydrateState() {
        // Pastikan semua komponen memiliki koordinat valid
        for (const comp of state.components) {
          if (!Number.isFinite(comp.x)) comp.x = 0;
          if (!Number.isFinite(comp.y)) comp.y = 0;
          if (!Number.isFinite(comp.rotation)) comp.rotation = 0;
        }
        // Pastikan semua kabel memiliki minimal 2 titik valid
        for (const wire of state.wires) {
          if (!wire.points || wire.points.length < 2) {
            wire.points = [{ x: 0, y: 0 }, { x: 40, y: 40 }];
          }
          for (const p of wire.points) {
            if (!Number.isFinite(p.x)) p.x = 0;
            if (!Number.isFinite(p.y)) p.y = 0;
          }
        }
        // Reset selection & hover setelah restore
        state.selected = null;
        state.multiSelection = [];
        state.hovered = null;
        state.drawingWire = null;
        // Paksa render ulang penuh sehingga semua elemen SVG
        // (termasuk wire-hit, terminal-hit, data-comp-id) ter-buat ulang.
        renderAll();
      }

      function undo() {
        if (state.history.length === 0) {
          showToast("Tidak ada riwayat untuk di-Undo");
          return;
        }
        state.redoHistory.push(JSON.stringify({
          components: state.components,
          wires: state.wires,
          dinRails: state.dinRails,
          panelBoxes: state.panelBoxes,
          nextId: state.nextId,
          wireSeq: state.wireSeq
        }));
        if (state.redoHistory.length > MAX_HISTORY) state.redoHistory.shift();
        restoreHistorySnapshot(state.history.pop());
        showToast("Perubahan dibatalkan (Undo)");
      }

      function redo() {
        if (state.redoHistory.length === 0) {
          showToast("Tidak ada riwayat untuk di-Redo");
          return;
        }
        state.history.push(JSON.stringify({
          components: state.components,
          wires: state.wires,
          dinRails: state.dinRails,
          panelBoxes: state.panelBoxes,
          nextId: state.nextId,
          wireSeq: state.wireSeq
        }));
        if (state.history.length > MAX_HISTORY) state.history.shift();
        restoreHistorySnapshot(state.redoHistory.pop());
        showToast("Perubahan diulangi (Redo)");
      }

      /* =========================================================
         7. GEOMETRI KOMPONEN, ROTASI & MAGNET DIN SNAP
         ========================================================= */
      function getDef(type) {
        return COMP_DEFS[type] || COMP_DEFS.mcb1p;
      }

      function getLabelWidth(text, fontSize = 12) {
        const lines = String(text || "").split(/\r?\n/);
        const longestLine = Math.max(...lines.map((line) => line.length), 0);
        return Math.max(80, snap(longestLine * 7.5 * (fontSize / 12) + 32, 10));
      }

      function getLabelHeight(text, fontSize = 12) {
        return Math.max(32, String(text || "").split(/\r?\n/).length * fontSize * 1.35 + 14);
      }

      function getCompSize(comp) {
        const def = getDef(comp.type);
        if (comp.type === "label") {
          const fontSize = Number(comp.labelFontSize) || 12;
          return {
            width: getLabelWidth(comp.label, fontSize),
            height: getLabelHeight(comp.label, fontSize)
          };
        }
        return { width: def.width, height: def.height };
      }

      function getComponentBounds(comp, padding = 0) {
        const size = getCompSize(comp);
        const rotation = ((comp.rotation || 0) % 360 + 360) % 360;
        const sideways = rotation === 90 || rotation === 270;
        const width = sideways ? size.height : size.width;
        const height = sideways ? size.width : size.height;
        return {
          x: comp.x + (size.width - width) / 2 - padding,
          y: comp.y + (size.height - height) / 2 - padding,
          width: width + padding * 2,
          height: height + padding * 2
        };
      }

      /* =========================================================
         TUGAS 2 — FUNGSI BANTU OBSTACLE DENGAN AREA LABEL
         ========================================================= */
      function getComponentBoundsWithLabel(comp, padding = 8) {
        const baseBounds = getComponentBounds(comp, padding);
        const labelHeight = getLabelHeight(comp.label, Number(comp.labelFontSize) || 12);
        const labelBounds = {
          x: baseBounds.x,
          y: baseBounds.y + baseBounds.height,
          width: baseBounds.width,
          height: labelHeight + 16
        };
        return {
          body: baseBounds,
          label: labelBounds,
          combined: {
            x: baseBounds.x,
            y: baseBounds.y,
            width: baseBounds.width,
            height: baseBounds.height + labelHeight + 16
          }
        };
      }

      function getNameTagPosition(comp) {
        const bounds = getComponentBounds(comp);
        const { width } = getCompSize(comp);
        const tagWidth = Math.max(bounds.width, comp.label.length * 5.8 + 12);
        return {
          x: comp.nameTagX != null && Number.isFinite(Number(comp.nameTagX))
            ? Number(comp.nameTagX)
            : width / 2 - tagWidth / 2,
          y: comp.nameTagY != null && Number.isFinite(Number(comp.nameTagY))
            ? Number(comp.nameTagY)
            : bounds.y - comp.y + bounds.height + 4,
          width: tagWidth
        };
      }

      function getRotatedTerminalPos(comp, term) {
        const { width, height } = getCompSize(comp);
        const rot = ((comp.rotation || 0) % 360 + 360) % 360;
        let lx = term.x;
        let ly = term.y;
        if (comp.type === "label" && term.id === "p") {
          lx = width;
          ly = height / 2;
        }
        const cx = width / 2;
        const cy = height / 2;
        const dx = lx - cx;
        const dy = ly - cy;
        let rx = dx, ry = dy;
        if (rot === 90) { rx = -dy; ry = dx; }
        else if (rot === 180) { rx = -dx; ry = -dy; }
        else if (rot === 270) { rx = dy; ry = -dx; }
        return {
          x: Math.round(comp.x + cx + rx),
          y: Math.round(comp.y + cy + ry)
        };
      }

      function getAllTerminalPoints() {
        const list = [];
        for (const comp of state.components) {
          const def = getDef(comp.type);
          for (const t of def.terminals) {
            const pt = getRotatedTerminalPos(comp, t);
            list.push({ compId: comp.id, termId: t.id, x: pt.x, y: pt.y });
          }
        }
        return list;
      }

      function getConnectedTerminalIds(comp) {
        const terminals = getComponentTerminalPositions(comp);
        const allTerminals = getAllTerminalPoints();
        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const endpoints = (wire) => [wire.points[0], wire.points[wire.points.length - 1]];
        const connected = new Set();

        function pointToSegmentDistance(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        }

        for (const terminal of terminals) {
          const queue = wires.filter((wire) =>
            endpoints(wire).some((point) => Math.hypot(point.x - terminal.x, point.y - terminal.y) <= 14)
          );
          const visited = new Set();
          let reachesAnotherComponent = false;

          while (queue.length && !reachesAnotherComponent) {
            const wire = queue.shift();
            if (visited.has(wire.id)) continue;
            visited.add(wire.id);

            for (const endpoint of endpoints(wire)) {
              if (allTerminals.some((other) =>
                other.compId !== comp.id && Math.hypot(endpoint.x - other.x, endpoint.y - other.y) <= 14
              )) {
                reachesAnotherComponent = true;
                break;
              }

              for (const otherWire of wires) {
                if (otherWire.id === wire.id || visited.has(otherWire.id)) continue;
                const touchesOther = endpoints(otherWire).some((otherEndpoint) =>
                  Math.hypot(endpoint.x - otherEndpoint.x, endpoint.y - otherEndpoint.y) <= 8
                );
                const joinsSegment = otherWire.points.slice(1).some((point, index) =>
                  pointToSegmentDistance(endpoint, otherWire.points[index], point) <= 4
                );
                if (touchesOther || joinsSegment) queue.push(otherWire);
              }
            }
          }

          if (reachesAnotherComponent) connected.add(terminal.id);
        }

        return connected;
      }

      function getTransformerConnection(comp) {
        const connectedTerminals = getConnectedTerminalIds(comp);
        const phases = ["L1", "L2", "L3"].filter((phase) => connectedTerminals.has(phase));
        if (phases.length === 3) return { mode: "threePhase", phases, neutralConnected: connectedTerminals.has("N") };
        if (phases.length === 1 && connectedTerminals.has("N")) {
          return { mode: "singlePhase", phases, phase: phases[0], neutralConnected: true };
        }
        if (phases.length === 0 && !connectedTerminals.has("N")) {
          return { mode: "unconnected", phases, neutralConnected: false };
        }
        return { mode: "incomplete", phases, neutralConnected: connectedTerminals.has("N") };
      }

      function getLabelMode(comp) {
        if (comp.labelMode) return comp.labelMode;
        return Number(comp.loadAmp) > 0 || Number(comp.loadWatt) > 0 || Number(comp.protectionA) > 0
          ? "active"
          : "annotation";
      }

      function getLabelOperatingVoltage(comp) {
        if (!comp.loadVoltageAuto && Number(comp.loadVoltage) > 0) return Number(comp.loadVoltage);
        return getLabelPhase(comp) === "3P" ? 400 : 230;
      }

      function getLabelPhase(comp) {
        const breakers = getConnectedBreakersForLabel(comp);
        const linkedPhase = breakers.length === 1
          ? breakers[0].phase || (getDef(breakers[0].type).poles >= 3 ? "3P" : "R")
          : null;
        if (comp.phaseManual) return comp.phase || "R";
        if (comp.phase && comp.phase !== "R") return comp.phase;
        if (linkedPhase && linkedPhase !== "R") return linkedPhase;
        return comp.phase || linkedPhase || "R";
      }

      function getLabelPowerFactor(comp) {
        return Math.max(0.1, Math.min(1, Number(comp.powerFactor) || 0.85));
      }

      function getLabelLoadEntryMode(comp) {
        return comp.loadEntryMode || (Number(comp.loadAmp) > 0 ? "current" : "power");
      }

      function getLabelLoadCurrent(comp) {
        const watt = Number(comp.loadWatt) || 0;
        const enteredAmp = Number(comp.loadAmp) || 0;
        if (getLabelLoadEntryMode(comp) === "current" && enteredAmp > 0) return enteredAmp;
        const phaseFactor = getLabelPhase(comp) === "3P" ? Math.sqrt(3) : 1;
        if (watt > 0) return watt / (phaseFactor * getLabelOperatingVoltage(comp) * getLabelPowerFactor(comp));
        if (enteredAmp > 0) return enteredAmp;
        return watt / (phaseFactor * getLabelOperatingVoltage(comp) * getLabelPowerFactor(comp));
      }

      function getLabelLoadWatt(comp) {
        const enteredWatt = Number(comp.loadWatt) || 0;
        const phaseFactor = getLabelPhase(comp) === "3P" ? Math.sqrt(3) : 1;
        if (getLabelLoadEntryMode(comp) === "power" && enteredWatt > 0) return enteredWatt;
        if (getLabelLoadEntryMode(comp) === "power" && Number(comp.loadAmp) > 0) {
          return phaseFactor * getLabelOperatingVoltage(comp) * getLabelLoadCurrent(comp) * getLabelPowerFactor(comp);
        }
        return phaseFactor * getLabelOperatingVoltage(comp) * getLabelLoadCurrent(comp) * getLabelPowerFactor(comp);
      }

      function getConnectedBreakersForLabel(label) {
        const labelTerminal = getAllTerminalPoints().find((point) =>
          point.compId === label.id && point.termId === "p"
        );
        if (!labelTerminal) return [];

        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const endpoints = (wire) => [wire.points[0], wire.points[wire.points.length - 1]];
        const startWires = wires.filter((wire) =>
          endpoints(wire).some((point) => Math.hypot(point.x - labelTerminal.x, point.y - labelTerminal.y) <= 14)
        );
        const queue = startWires.slice();
        const visited = new Set();
        const connectedBreakers = new Map();
        const componentTerminals = getAllTerminalPoints();

        function pointToSegmentDistance(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        }

        while (queue.length) {
          const wire = queue.shift();
          if (visited.has(wire.id)) continue;
          visited.add(wire.id);

          for (const endpoint of endpoints(wire)) {
            for (const terminal of componentTerminals) {
              if (terminal.compId === label.id || !/out/i.test(terminal.termId) ||
                Math.hypot(endpoint.x - terminal.x, endpoint.y - terminal.y) > 14) continue;
              const component = state.components.find((item) => item.id === terminal.compId);
              if (component && getDef(component.type).isBreaker) connectedBreakers.set(component.id, component);
            }

            for (const otherWire of wires) {
              if (otherWire.id === wire.id || visited.has(otherWire.id)) continue;
              const touchesOther = endpoints(otherWire).some((otherEndpoint) =>
                Math.hypot(endpoint.x - otherEndpoint.x, endpoint.y - otherEndpoint.y) <= 8
              );
              const joinsSegment = otherWire.points.slice(1).some((point, index) =>
                pointToSegmentDistance(endpoint, otherWire.points[index], point) <= 4
              );
              if (touchesOther || joinsSegment) queue.push(otherWire);
            }
          }
          enqueueCombinedBusbarWires(wire, wires, queue, visited);
        }

        return Array.from(connectedBreakers.values());
      }

      function getActiveLabelsByBreaker() {
        const byBreaker = new Map();
        for (const label of state.components) {
          if (!getDef(label.type).isLabel || getLabelMode(label) !== "active") continue;
          const breakers = getConnectedBreakersForLabel(label);
          if (breakers.length !== 1) continue;
          const breakerId = breakers[0].id;
          if (!byBreaker.has(breakerId)) byBreaker.set(breakerId, []);
          byBreaker.get(breakerId).push(label);
        }
        return byBreaker;
      }

      function getLabelProtectionRating(label) {
        const breakers = getConnectedBreakersForLabel(label);
        return breakers.length === 1
          ? Number(breakers[0].ratingA) || 0
          : Number(label.protectionA) || 0;
      }

      function getBreakerLoadCurrent(breaker, labels) {
        if (!labels || labels.length === 0) return calcLoadCurrent(breaker);
        if (!isThreePhaseBreaker(breaker)) {
          return labels.reduce((sum, label) => sum + getLabelLoadCurrent(label), 0);
        }
        const phaseCurrent = { R: 0, S: 0, T: 0 };
        for (const label of labels) {
          const current = getLabelLoadCurrent(label);
          const phase = getLabelPhase(label);
          if (phase === "3P") {
            phaseCurrent.R += current;
            phaseCurrent.S += current;
            phaseCurrent.T += current;
          } else if (phaseCurrent[phase] !== undefined) {
            phaseCurrent[phase] += current;
          } else {
            phaseCurrent.R += current;
          }
        }
        return Math.max(phaseCurrent.R, phaseCurrent.S, phaseCurrent.T);
      }

      function isMcbAutoTrip(comp) {
        return ["mcb1p", "mcb2p", "mcb3p", "rcbo2p"].includes(comp.type);
      }

      function isThreePhaseBreaker(comp) {
        const poles = getDef(comp.type).poles;
        return comp.phase === "3P" || (poles >= 3 && (comp.phase == null || !isMcbAutoTrip(comp)));
      }

      function getMcbCapacity(comp) {
        const ratingA = Number(comp.ratingA) || 16;
        const threePhase = isThreePhaseBreaker(comp);
        const voltage = threePhase ? 400 : 230;
        const phaseFactor = threePhase ? Math.sqrt(3) : 1;
        return {
          ratingA,
          threePhase,
          maximumWatt: phaseFactor * voltage * ratingA * 0.85,
          maximumVA: phaseFactor * voltage * ratingA
        };
      }

      function getMcbTripStatus(comp) {
        if (comp.tripped === true && comp.tripReason === "OVERLOAD") return "TRIP OVERLOAD";
        if (comp.tripped === true && comp.tripReason === "PHASE_TO_PHASE") return "TRIP HUBUNG SINGKAT ANTAR-FASA";
        if (comp.tripped === true && /^OVERLOAD_FASA_[RST]$/.test(comp.tripReason || "")) {
          return `TRIP OVERLOAD FASA ${(comp.tripReason || "").slice(-1)}`;
        }
        if (comp.isOn === false) return "OFF Manual";
        return comp.isEnergized === false ? "ON — Tidak bertegangan" : "ON";
      }

      function getMcbLoadDetails(comp, linkedLabels) {
        const labels = linkedLabels || getActiveLabelsByBreaker().get(comp.id) || [];
        let timerLoadA = 0;
        let lampLoadA = 0;
        let lampLoadWatt = 0;
        let variacLoadA = 0;
        let variacLoadWatt = 0;
        if (["mcb1p", "mcb2p", "rcbo2p"].includes(comp.type)) {
          for (const timer of state.components.filter((item) => item.type === "timer_panasonic")) {
            const connections = [
              ...getTimerConnectedComponents(timer, "S1"),
              ...getTimerConnectedComponents(timer, "L1")
            ];
            const upstreamConnected = connections.some(({ component }) => component.id === comp.id);
            if (upstreamConnected) {
              const status = getTimerContactStatus(timer);
              if (status.outputEnergized) timerLoadA += getTimerEffectiveCurrent(timer);
            }
          }
          for (const lamp of state.components.filter((item) => item.type === "lamp")) {
            const status = getLampStatus(lamp);
            if (!status.isLit) continue;
            const lConnections = getLampConnectedComponents(lamp, "L");
            let lampUpstreamConnected = lConnections.some(({ component }) =>
              component.id === comp.id
            );
            if (lampUpstreamConnected) {
              lampLoadA += status.currentA;
              lampLoadWatt += status.watt;
            }
          }
          for (const variac of state.components.filter((item) => item.type === "variac1p")) {
            const upstreamConnected = getVariacTerminalConnections(variac, "L_in").some(({ component }) =>
              component.id === comp.id
            );
            if (upstreamConnected) {
              const status = getVariacStatus(variac);
              variacLoadA += status.inputCurrent;
              variacLoadWatt += status.outputPower;
            }
          }
        }
        const labelLoadA = getBreakerLoadCurrent(comp, labels);
        const totalLoadA = labelLoadA + timerLoadA + lampLoadA + variacLoadA;
        const labelWatt = labels.length
          ? labels.reduce((sum, label) => sum + getLabelLoadWatt(label), 0)
          : Number(comp.loadWatt) || 0;
        return {
          linkedLabels: labels,
          loadA: totalLoadA,
          loadWatt: labelWatt + lampLoadWatt + variacLoadWatt
        };
      }

      function updateMcbProperties(comp, linkedLabels, loadA, loadWatt) {
        if (!state.selected || state.selected.kind !== "comp" || state.selected.id !== comp.id) return;

        const currentOutput = document.getElementById("mcbLoadCurrent");
        const statusOutput = document.getElementById("mcbStatusText");
        const powerOutput = document.getElementById("mcbPowerCapacity");
        const bar = document.getElementById("mcbLoadBar");
        const wattInput = document.getElementById("pCompWatt");
        const capacity = getMcbCapacity(comp);
        const { ratingA } = capacity;
        if (currentOutput) currentOutput.textContent = `${loadA.toFixed(2)} A / ${ratingA} A`;
        if (powerOutput) {
          powerOutput.textContent = `${Math.round(loadWatt).toLocaleString("id-ID")} W / ${Math.round(capacity.maximumWatt).toLocaleString("id-ID")} W`;
          powerOutput.style.color = loadWatt > capacity.maximumWatt ? "#ef4444" : "#22c55e";
        }
        if (statusOutput) {
          statusOutput.textContent = getMcbTripStatus(comp);
          statusOutput.style.color = comp.tripped ? "#ef4444"
            : comp.isOn === false || comp.isEnergized === false ? "#94a3b8" : "#22c55e";
        }
        if (bar) {
          bar.style.width = `${Math.min(100, Math.round((loadA / ratingA) * 100))}%`;
          bar.style.background = loadA > ratingA ? "#ef4444" : loadA > ratingA * 0.8 ? "#f59e0b" : "#22c55e";
        }
        if (wattInput && linkedLabels.length) wattInput.value = String(Math.round(loadWatt));
      }

      function toggleComponentPower(comp) {
        const turningOn = comp.isOn === false;
        if (isMcbAutoTrip(comp) && turningOn) {
          const linkedLabels = getActiveLabelsByBreaker().get(comp.id) || [];
          const { loadA } = getMcbLoadDetails(comp, linkedLabels);
          const { ratingA } = getMcbCapacity(comp);

          if (["mcb1p", "rcbo2p"].includes(comp.type) && loadA > ratingA) {
            if (!(comp.tripped === true && comp.tripReason === "OVERLOAD")) pushHistory();
            comp.isOn = false;
            comp.tripped = true;
            comp.tripReason = "OVERLOAD";
            runPuilAnalysis();
            renderAll();
            showToast(`MCB 1P gagal ON — arus beban (${loadA.toFixed(2)} A) melebihi rating (${ratingA} A).`);
            return;
          }

          if (["mcb3p", "mccb"].includes(comp.type)) {
            const hierarchy = buildBreakerHierarchy();
            const phaseLoads = getCascadedPhaseLoads(hierarchy).get(comp.id) || { R: 0, S: 0, T: 0 };
            const peakPhase = ["R", "S", "T"].reduce((peak, phase) =>
              phaseLoads[phase] > phaseLoads[peak] ? phase : peak, "R");
            const peakCurrent = phaseLoads[peakPhase];
            if (peakCurrent > ratingA) {
              if (!(comp.tripped === true && comp.tripReason === `OVERLOAD_FASA_${peakPhase}`)) pushHistory();
              comp.isOn = false;
              comp.tripped = true;
              comp.tripReason = `OVERLOAD_FASA_${peakPhase}`;
              runPuilAnalysis();
              renderAll();
              showToast(`MCB 3P gagal ON — Akumulasi Fasa ${peakPhase} (${peakCurrent.toFixed(2)} A) melebihi rating (${ratingA} A). Matikan sebagian MCB 1P terlebih dahulu.`);
              return;
            }
          }

          if (loadA > ratingA) {
            const alreadyTripped = comp.tripped === true &&
              comp.tripReason === "OVERLOAD" && comp.isOn === false;
            if (!alreadyTripped) pushHistory();
            comp.isOn = false;
            comp.tripped = true;
            comp.tripReason = "OVERLOAD";
            runPuilAnalysis();
            renderAll();
            showToast(`MCB gagal ON — Arus beban (${loadA.toFixed(2)} A) melebihi rating MCB (${ratingA} A). Kurangi beban atau naikkan kapasitas MCB.`);
            return;
          }
        }

        pushHistory();
        comp.isOn = turningOn;
        if (isMcbAutoTrip(comp)) {
          comp.tripped = false;
          comp.tripReason = null;
        }
        state.multiSelection = [comp.id];
        state.selected = { kind: "comp", id: comp.id };
        renderAll();
        showToast(`${comp.label || getDef(comp.type).label}: ${comp.isOn ? "ON" : "OFF"}`);
      }

      function getIncomingSourceCurrent(sourceVoltage, phaseVA, totalVA) {
        return sourceVoltage >= 300
          ? Math.max(phaseVA.R, phaseVA.S, phaseVA.T) / (sourceVoltage / Math.sqrt(3))
          : totalVA / sourceVoltage;
      }

      function getPlnPresets(comp) {
        return comp.type === "pln_1p"
          ? [
              { va: 450, a: 2 }, { va: 900, a: 4 }, { va: 1300, a: 6 },
              { va: 2200, a: 10 }, { va: 3500, a: 16 }, { va: 4400, a: 20 },
              { va: 5500, a: 25 }, { va: 7700, a: 35 }
            ]
          : [
              { va: 6600, a: 10 }, { va: 10600, a: 16 }, { va: 13200, a: 20 },
              { va: 16500, a: 25 }, { va: 23000, a: 35 }, { va: 33000, a: 50 },
              { va: 41500, a: 63 }
            ];
      }

      function getPlnPreset(comp) {
        const presets = getPlnPresets(comp);
        const va = Number(comp.connectedVA) || (comp.type === "pln_1p" ? 1300 : 10600);
        return presets.find((item) => item.va === va) || presets[comp.type === "pln_1p" ? 2 : 1];
      }

      function getReachableComponentsFromTerminal(comp, terminalId) {
        const start = getAllTerminalPoints().find((point) =>
          point.compId === comp.id && point.termId === terminalId
        );
        if (!start) return [];

        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const allTerminals = getAllTerminalPoints();
        const queue = wires.filter((wire) =>
          wire.points.some((point) => Math.hypot(point.x - start.x, point.y - start.y) <= 14)
        );
        const visited = new Set();
        const reached = new Map();

        while (queue.length) {
          const wire = queue.shift();
          if (visited.has(wire.id)) continue;
          visited.add(wire.id);
          for (const point of wire.points) {
            for (const terminal of allTerminals) {
              if (terminal.compId === comp.id ||
                Math.hypot(point.x - terminal.x, point.y - terminal.y) > 14) continue;
              const component = state.components.find((item) => item.id === terminal.compId);
              if (component) reached.set(`${component.id}:${terminal.termId}`, { component, terminal });
            }
          }
          for (const other of wires) {
            if (other.id === wire.id || visited.has(other.id)) continue;
            const joins = other.points.some((point) =>
              wire.points.some((wirePoint) => Math.hypot(point.x - wirePoint.x, point.y - wirePoint.y) <= 8)
            );
            if (joins) queue.push(other);
          }
          enqueueCombinedBusbarWires(wire, wires, queue, visited);
        }
        return Array.from(reached.values());
      }

      function getPlnStatus(comp) {
        const preset = getPlnPreset(comp);
        const relayCutoff = comp.relayCutoff === true;
        const active = comp.isOn !== false && comp.tripped !== true && !relayCutoff;
        const voltage = Math.max(180, Math.min(240, Number(comp.voltageV) || 220));
        const phaseLoads = { R: 0, S: 0, T: 0 };

        if (active && comp.type === "pln_1p") {
          for (const breaker of state.components.filter((item) =>
            ["mcb1p", "rcbo2p", "mcb2p"].includes(item.type))) {
            const reached = getReachableComponentsFromTerminal(comp, "L1");
            if (reached.some(({ component }) => component.id === breaker.id) &&
              isBreakerPoweredFromPlnOrSource(breaker)) {
              const linked = getActiveLabelsByBreaker().get(breaker.id) || [];
              phaseLoads.R += getMcbLoadDetails(breaker, linked).loadA;
            }
          }
        } else if (active) {
          const hierarchy = buildBreakerHierarchy();
          const cascadedLoads = getCascadedPhaseLoads(hierarchy);
          const cascadedBreakers = new Set();
          for (const entry of hierarchy.values()) {
            for (const phase of ["R", "S", "T"]) {
              for (const breaker of entry.branches[phase].values()) cascadedBreakers.add(breaker.id);
            }
          }
          const meterFeedPhases = new Map();
          for (const [terminalId, phase] of [["L1", "R"], ["L2", "S"], ["L3", "T"]]) {
            for (const { component, terminal } of getReachableComponentsFromTerminal(comp, terminalId)) {
              if (["mcb1p", "mcb2p", "rcbo2p"].includes(component.type) &&
                /^(?:in(?:[123]|N)?|[LN]_in)$/i.test(terminal.termId)) {
                meterFeedPhases.set(`${component.id}:${terminal.termId}`, phase);
              }
            }
          }
          for (const [upstreamId, entry] of hierarchy.entries()) {
            const upstreamReached = ["L1", "L2", "L3"].some((terminalId) =>
              getReachableComponentsFromTerminal(comp, terminalId).some(({ component }) => component.id === upstreamId)
            );
            if (!upstreamReached) continue;
            const loads = cascadedLoads.get(upstreamId) || { R: 0, S: 0, T: 0 };
            phaseLoads.R += loads.R;
            phaseLoads.S += loads.S;
            phaseLoads.T += loads.T;
          }
          for (const breaker of state.components.filter((item) =>
            ["mcb1p", "mcb2p", "rcbo2p"].includes(item.type) &&
            !cascadedBreakers.has(item.id) &&
            isBreakerPoweredFromPlnOrSource(item))) {
            const phases = new Set();
            const inputTerminals = getDef(breaker.type).terminals.filter((terminal) =>
              /^(?:in(?:[123]|N)?|[LN]_in)$/i.test(terminal.id)
            );
            for (const { id } of inputTerminals) {
              const meterPhase = meterFeedPhases.get(`${breaker.id}:${id}`);
              if (!meterPhase) continue;
              for (const [phase, source] of getTerminalSourceSignals(breaker, id)) {
                if (phase === meterPhase && source.startsWith("Meter PLN 3P")) {
                  phases.add(phase);
                }
              }
            }
            if (phases.size !== 1) continue;
            const phase = phases.values().next().value;
            const linked = getActiveLabelsByBreaker().get(breaker.id) || [];
            phaseLoads[phase] += getMcbLoadDetails(breaker, linked).loadA;
          }
        }

        const peakPhase = ["R", "S", "T"].reduce((peak, phase) =>
          phaseLoads[phase] > phaseLoads[peak] ? phase : peak, "R");
        const peakCurrent = comp.type === "pln_1p" ? phaseLoads.R : phaseLoads[peakPhase];
        const overload = active && peakCurrent > preset.a;
        const imbalance = Math.max(phaseLoads.R, phaseLoads.S, phaseLoads.T) > 0
          ? Math.round((Math.max(phaseLoads.R, phaseLoads.S, phaseLoads.T) -
              Math.min(phaseLoads.R, phaseLoads.S, phaseLoads.T)) /
              (phaseLoads.R + phaseLoads.S + phaseLoads.T) * 300)
          : 0;

        comp.phaseLoadA = comp.type === "pln_3p" ? { ...phaseLoads } : { R: peakCurrent, S: 0, T: 0 };
        return {
          active,
          preset,
          voltage,
          phaseLoads,
          peakPhase,
          peakCurrent,
          overload,
          imbalance,
          relayCutoff
        };
      }

      function findNearestTerminal(x, y, maxDist = 14) {
        let best = null;
        let minD = maxDist;
        for (const pt of getAllTerminalPoints()) {
          const d = Math.hypot(pt.x - x, pt.y - y);
          if (d <= minD) {
            minD = d;
            best = pt;
          }
        }
        return best;
      }

      function getInternalBusbarPeerTerminalIds(comp, terminalId) {
        if (!comp) return [];
        if (comp.type === "busbar") {
          return getDef(comp.type).terminals
            .filter((terminal) => terminal.id !== terminalId && /^n\d+$/i.test(terminal.id))
            .map((terminal) => terminal.id);
        }
        if (comp.type === "busbar_pe") {
          return getDef(comp.type).terminals
            .filter((terminal) => terminal.id !== terminalId && /^pe\d+$/i.test(terminal.id))
            .map((terminal) => terminal.id);
        }
        if (comp.type !== "busbar_n_pe") return [];
        const isNeutral = /^N(?:_|$|\d)/i.test(terminalId);
        const isGround = /^PE(?:_|$|\d)/i.test(terminalId);
        if (!isNeutral && !isGround) return [];
        return getDef(comp.type).terminals
          .filter((terminal) => terminal.id !== terminalId &&
            (isNeutral ? /^N(?:_|$|\d)/i.test(terminal.id) : /^PE(?:_|$|\d)/i.test(terminal.id)))
          .map((terminal) => terminal.id);
      }

      function getTerminalWireRole(terminal) {
        const comp = terminal && state.components.find((item) => item.id === terminal.compId);
        if (!comp) return null;
        const terminalId = String(terminal.termId || "").toUpperCase();
        if (comp.type === "busbar_pe" || terminalId === "PE" || /^PE(?:_|$|\d)/.test(terminalId)) return "PE";
        if (comp.type === "busbar" || /^N(?:_|$|\d)/.test(terminalId) || /^(?:IN|OUT)N$/.test(terminalId)) return "N";
        if (comp.type === "timer_panasonic" && terminalId === "L2") return "N";
        return null;
      }

      function applyTerminalWireColor(terminal, wire = null) {
        const role = getTerminalWireRole(terminal);
        if (!role) return;
        const color = role === "N" ? "#2563eb" : "PE";

        state.wireColor = color;
        if (wire) wire.color = color;
        document.querySelectorAll("#wireColorPalette .color-btn").forEach((button) => {
          button.classList.toggle("active", button.getAttribute("data-color") === color);
        });
      }

      function enqueueCombinedBusbarWires(currentWire, wires, queue, visited) {
        const endpoints = (wire) => [wire.points[0], wire.points[wire.points.length - 1]];
        for (const comp of state.components.filter((item) => item.type === "busbar_n_pe")) {
          const terminals = getDef(comp.type).terminals;
          for (const terminal of terminals) {
            const point = getRotatedTerminalPos(comp, terminal);
            if (!currentWire.points.some((wirePoint) => Math.hypot(wirePoint.x - point.x, wirePoint.y - point.y) <= 14)) continue;
            for (const peerId of getInternalBusbarPeerTerminalIds(comp, terminal.id)) {
              const peer = terminals.find((item) => item.id === peerId);
              if (!peer) continue;
              const peerPoint = getRotatedTerminalPos(comp, peer);
              for (const otherWire of wires) {
                if (otherWire.id === currentWire.id || visited.has(otherWire.id)) continue;
                if (endpoints(otherWire).some((endpoint) =>
                  Math.hypot(endpoint.x - peerPoint.x, endpoint.y - peerPoint.y) <= 14
                )) queue.push(otherWire);
              }
            }
          }
        }
      }

      function areTerminalsWireConnected(startTerminal, targetTerminal) {
        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const endpoints = (wire) => [wire.points[0], wire.points[wire.points.length - 1]];
        const queue = wires.filter((wire) => endpoints(wire).some((point) =>
          Math.hypot(point.x - startTerminal.x, point.y - startTerminal.y) <= 14
        ));
        const visited = new Set();
        const pointToSegmentDistance = (point, start, end) => {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (!lengthSquared) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        };

        while (queue.length) {
          const wire = queue.shift();
          if (visited.has(wire.id)) continue;
          visited.add(wire.id);
          if (endpoints(wire).some((point) =>
            Math.hypot(point.x - targetTerminal.x, point.y - targetTerminal.y) <= 14
          )) return true;
          for (const other of wires) {
            if (other.id === wire.id || visited.has(other.id)) continue;
            const joins = endpoints(wire).some((endpoint) =>
              endpoints(other).some((otherEndpoint) => Math.hypot(endpoint.x - otherEndpoint.x, endpoint.y - otherEndpoint.y) <= 8) ||
              other.points.slice(1).some((point, index) => pointToSegmentDistance(endpoint, other.points[index], point) <= 4)
            );
            if (joins) queue.push(other);
          }
        }
        return false;
      }

      function areCombinedBusbarNodesBonded(comp) {
        const neutralTerminals = getDef(comp.type).terminals.filter((terminal) => /^N(?:_|$|\d)/i.test(terminal.id));
        const groundTerminals = getDef(comp.type).terminals.filter((terminal) => /^PE(?:_|$|\d)/i.test(terminal.id));
        return neutralTerminals.some((neutral) => groundTerminals.some((ground) =>
          areTerminalsWireConnected(getRotatedTerminalPos(comp, neutral), getRotatedTerminalPos(comp, ground))
        ));
      }

      function getTerminalStubDirection(point) {
        const terminal = findNearestTerminal(point.x, point.y, 16);
        if (!terminal) return null;
        const comp = state.components.find((item) => item.id === terminal.compId);
        if (!comp) return null;
        if (comp.type === "busbar_n_pe" || comp.type === "busbar" || comp.type === "busbar_pe") {
          const localX = comp.type === "busbar_n_pe"
            ? (/^PE/i.test(terminal.termId) ? 1 : -1)
            : 1;
          const rotation = ((comp.rotation || 0) % 360 + 360) % 360;
          if (rotation === 90) return { x: 0, y: localX };
          if (rotation === 180) return { x: -localX, y: 0 };
          if (rotation === 270) return { x: 0, y: -localX };
          return { x: localX, y: 0 };
        }
        const cx = comp.x + getCompSize(comp).width / 2;
        const cy = comp.y + getCompSize(comp).height / 2;
        const dx = terminal.x - cx;
        const dy = terminal.y - cy;
        if (Math.abs(dx) >= Math.abs(dy)) {
          return { x: dx >= 0 ? 1 : -1, y: 0 };
        }
        return { x: 0, y: dy >= 0 ? 1 : -1 };
      }

      function buildNaturalWirePath(points, targetRadiusPx = 14) {
        if (!points || points.length < 2) return { d: "", minRatio: 1 };

        const visualPoints = points.map((point) => ({ x: point.x, y: point.y }));
        if (points.length >= 2) {
          const startDirection = getTerminalStubDirection(points[0]);
          const endDirection = getTerminalStubDirection(points[points.length - 1]);
          if (startDirection) {
            const stub = {
              x: points[0].x + startDirection.x * 14,
              y: points[0].y + startDirection.y * 14
            };
            visualPoints.splice(1, 0, stub);
            const next = visualPoints[2];
            if (next && stub.x !== next.x && stub.y !== next.y) {
              const elbow = startDirection.x !== 0
                ? { x: next.x, y: stub.y }
                : { x: stub.x, y: next.y };
              visualPoints.splice(2, 0, elbow);
            }
          }
          if (endDirection) {
            const endpoint = points[points.length - 1];
            const stub = {
              x: endpoint.x + endDirection.x * 14,
              y: endpoint.y + endDirection.y * 14
            };
            visualPoints.splice(visualPoints.length - 1, 0, stub);
            const previous = visualPoints[visualPoints.length - 3];
            if (previous && previous.x !== stub.x && previous.y !== stub.y) {
              const elbow = endDirection.x !== 0
                ? { x: previous.x, y: stub.y }
                : { x: stub.x, y: previous.y };
              visualPoints.splice(visualPoints.length - 2, 0, elbow);
            }
          }
        }

        if (visualPoints.length === 2) {
          return {
            d: `M ${visualPoints[0].x.toFixed(1)} ${visualPoints[0].y.toFixed(1)} L ${visualPoints[1].x.toFixed(1)} ${visualPoints[1].y.toFixed(1)}`,
            minRatio: 1
          };
        }

        let d = `M ${visualPoints[0].x.toFixed(1)} ${visualPoints[0].y.toFixed(1)}`;
        let minRatio = 1;

        for (let i = 1; i < visualPoints.length - 1; i++) {
          const prev = visualPoints[i - 1];
          const curr = visualPoints[i];
          const next = visualPoints[i + 1];
          const v1x = curr.x - prev.x;
          const v1y = curr.y - prev.y;
          const v2x = next.x - curr.x;
          const v2y = next.y - curr.y;
          const len1 = Math.hypot(v1x, v1y);
          const len2 = Math.hypot(v2x, v2y);
          if (len1 < 1 || len2 < 1) continue;

          const r = Math.min(targetRadiusPx, len1 * 0.45, len2 * 0.45);
          if (targetRadiusPx > 0) minRatio = Math.min(minRatio, r / targetRadiusPx);
          const startX = curr.x - (v1x / len1) * r;
          const startY = curr.y - (v1y / len1) * r;
          const endX = curr.x + (v2x / len2) * r;
          const endY = curr.y + (v2y / len2) * r;

          d += ` L ${startX.toFixed(1)} ${startY.toFixed(1)}`;
          d += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
        }

        const last = visualPoints[visualPoints.length - 1];
        d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
        return { d, minRatio };
      }

      function getOrthogonalRoute(anchor, target, targetCompId = null) {
        const sourceTerminal = findNearestTerminal(anchor.x, anchor.y, 14);
        const ignoredCompIds = new Set([sourceTerminal && sourceTerminal.compId, targetCompId].filter(Boolean));
        const labeledObstacles = state.components
          .filter((comp) => !ignoredCompIds.has(comp.id))
          .map((comp) => getComponentBoundsWithLabel(comp, 8));
        const routeBounds = {
          left: Math.min(anchor.x, target.x),
          right: Math.max(anchor.x, target.x),
          top: Math.min(anchor.y, target.y),
          bottom: Math.max(anchor.y, target.y)
        };
        const relevantObstacles = labeledObstacles.filter(({ body, label }) =>
          bounds.x <= routeBounds.right && bounds.x + bounds.width >= routeBounds.left &&
          bounds.y <= routeBounds.bottom && bounds.y + bounds.height >= routeBounds.top
        );
        const dx = Math.abs(target.x - anchor.x);
        const dy = Math.abs(target.y - anchor.y);
        const candidates = [];

        if (anchor.x === target.x || anchor.y === target.y) {
          candidates.push([{ x: target.x, y: target.y }]);
        } else {
          const horizontalFirst = [{ x: target.x, y: anchor.y }, { x: target.x, y: target.y }];
          const verticalFirst = [{ x: anchor.x, y: target.y }, { x: target.x, y: target.y }];
          if (dx >= dy) candidates.push(horizontalFirst, verticalFirst);
          else candidates.push(verticalFirst, horizontalFirst);
        }

        for (const { bounds } of relevantObstacles) {
          const left = Math.round(bounds.x - 4);
          const right = Math.round(bounds.x + bounds.width + 4);
          const top = Math.round(bounds.y - 4);
          const bottom = Math.round(bounds.y + bounds.height + 4);
          candidates.push(
            [{ x: anchor.x, y: top }, { x: target.x, y: top }, { x: target.x, y: target.y }],
            [{ x: anchor.x, y: bottom }, { x: target.x, y: bottom }, { x: target.x, y: target.y }],
            [{ x: left, y: anchor.y }, { x: left, y: target.y }, { x: target.x, y: target.y }],
            [{ x: right, y: anchor.y }, { x: right, y: target.y }, { x: target.x, y: target.y }]
          );
        }

        function segmentIntersectsBounds(start, end, bounds) {
          const right = bounds.x + bounds.width;
          const bottom = bounds.y + bounds.height;
          if (start.x === end.x) {
            return start.x >= bounds.x && start.x <= right &&
              Math.max(Math.min(start.y, end.y), bounds.y) < Math.min(Math.max(start.y, end.y), bottom);
          }
          if (start.y === end.y) {
            return start.y >= bounds.y && start.y <= bottom &&
              Math.max(Math.min(start.x, end.x), bounds.x) < Math.min(Math.max(start.x, end.x), right);
          }
          return false;
        }

        function scoreRoute(points) {
          const blockedBy = new Set();
          let length = 0;
          let previous = anchor;
          for (const point of points) {
            length += Math.abs(point.x - previous.x) + Math.abs(point.y - previous.y);
            for (const obstacle of obstacles) {
              if (segmentIntersectsBounds(previous, point, obstacle.bounds)) {
                blockedBy.add(obstacle.id);
              }
            }
            previous = point;
          }
          return { points, blockedCount: blockedBy.size, length };
        }

        const best = candidates
          .map(scoreRoute)
          .sort((a, b) => a.blockedCount - b.blockedCount || a.length - b.length)[0];
        return best ? best.points : [{ x: target.x, y: target.y }];
      }

      function simplifyOrthogonalPoints(points) {
        const simplified = [];
        for (const point of points) {
          if (simplified.length) {
            const last = simplified[simplified.length - 1];
            if (last.x === point.x && last.y === point.y) continue;
          }
          while (simplified.length >= 2) {
            const a = simplified[simplified.length - 2];
            const b = simplified[simplified.length - 1];
            if ((a.x === b.x && b.x === point.x) || (a.y === b.y && b.y === point.y)) {
              simplified.pop();
            } else break;
          }
          const last = simplified[simplified.length - 1];
          if (!last || last.x !== point.x || last.y !== point.y) simplified.push({ x: point.x, y: point.y });
        }
        return simplified;
      }

      function getJunctionClearancePoint(point) {
        const minSpacing = 20;
        const segments = [];
        const junctions = [...wireLayer.querySelectorAll(".wire-junction-marker")].map((marker) => ({
          x: Number(marker.getAttribute("cx")),
          y: Number(marker.getAttribute("cy"))
        }));

        for (const backbone of state.wires) {
          if (!backbone.points || backbone.points.length < 2) continue;
          for (let i = 0; i < backbone.points.length - 1; i++) {
            const start = backbone.points[i];
            const end = backbone.points[i + 1];
            const horizontal = start.y === end.y;
            const vertical = start.x === end.x;
            if (!horizontal && !vertical) continue;

            const min = horizontal ? Math.min(start.x, end.x) : Math.min(start.y, end.y);
            const max = horizontal ? Math.max(start.x, end.x) : Math.max(start.y, end.y);
            const axisDistance = horizontal ? Math.abs(point.y - start.y) : Math.abs(point.x - start.x);
            const rawPosition = horizontal ? point.x : point.y;
            if (axisDistance > 4 || rawPosition < min - 4 || rawPosition > max + 4) continue;

            segments.push({ start, end, horizontal, min, max });
          }
        }

        if (!segments.length) return point;

        const candidates = [];
        for (const segment of segments) {
          const { start, horizontal, min, max } = segment;
          const position = horizontal
            ? Math.max(min, Math.min(max, point.x))
            : Math.max(min, Math.min(max, point.y));
          candidates.push(horizontal
            ? { x: position, y: start.y }
            : { x: start.x, y: position });

          for (const junction of junctions) {
            const liesOnSegment = horizontal
              ? Math.abs(junction.y - start.y) <= 4 && junction.x >= min && junction.x <= max
              : Math.abs(junction.x - start.x) <= 4 && junction.y >= min && junction.y <= max;
            if (!liesOnSegment) continue;
            const junctionPosition = horizontal ? junction.x : junction.y;
            for (const offset of [-minSpacing, minSpacing]) {
              const candidatePosition = junctionPosition + offset;
              if (candidatePosition < min || candidatePosition > max) continue;
              candidates.push(horizontal
                ? { x: candidatePosition, y: start.y }
                : { x: start.x, y: candidatePosition });
            }
          }
        }

        const available = candidates
          .filter((candidate) => junctions.every((junction) =>
            Math.hypot(candidate.x - junction.x, candidate.y - junction.y) >= minSpacing
          ))
          .sort((a, b) =>
            Math.hypot(a.x - point.x, a.y - point.y) -
            Math.hypot(b.x - point.x, b.y - point.y)
          );
        return available[0] || point;
      }

      function createWireDetourPoints(wire, preferredPoint = null) {
        let segmentIndex = -1;
        let segmentScore = preferredPoint ? Infinity : 60;
        let detourPoint = null;
        for (let i = 0; i < wire.points.length - 1; i++) {
          const start = wire.points[i];
          const end = wire.points[i + 1];
          const horizontal = start.y === end.y;
          const vertical = start.x === end.x;
          if (!horizontal && !vertical) continue;
          const length = horizontal ? Math.abs(end.x - start.x) : Math.abs(end.y - start.y);
          if (length < 60) continue;

          let projection;
          if (!preferredPoint) {
            projection = horizontal
              ? { x: (start.x + end.x) / 2, y: start.y }
              : { x: start.x, y: (start.y + end.y) / 2 };
          } else if (horizontal) {
            projection = {
              x: Math.max(Math.min(start.x, end.x), Math.min(Math.max(start.x, end.x), preferredPoint.x)),
              y: start.y
            };
          } else {
            projection = {
              x: start.x,
              y: Math.max(Math.min(start.y, end.y), Math.min(Math.max(start.y, end.y), preferredPoint.y))
            };
          }
          const score = preferredPoint
            ? Math.hypot(projection.x - preferredPoint.x, projection.y - preferredPoint.y)
            : length;
          if ((preferredPoint && score < segmentScore) || (!preferredPoint && score > segmentScore)) {
            segmentScore = score;
            segmentIndex = i;
            detourPoint = projection;
          }
        }
        if (segmentIndex < 0 || !detourPoint) return null;

        const start = wire.points[segmentIndex];
        const end = wire.points[segmentIndex + 1];
        const horizontal = start.y === end.y;
        const axisValue = horizontal ? detourPoint.x : detourPoint.y;
        const low = horizontal ? Math.min(start.x, end.x) : Math.min(start.y, end.y);
        const high = horizontal ? Math.max(start.x, end.x) : Math.max(start.y, end.y);
        const center = Math.max(low + 20, Math.min(high - 20, snap(axisValue, 5)));
        const first = center - 15;
        const second = center + 15;
        const side = horizontal
          ? (!preferredPoint || Math.abs(preferredPoint.y - start.y) < 10 || preferredPoint.y >= start.y ? 1 : -1)
          : (!preferredPoint || Math.abs(preferredPoint.x - start.x) < 10 || preferredPoint.x >= start.x ? 1 : -1);
        const offset = side * 30;
        let detour;
        if (horizontal) {
          const xs = end.x >= start.x ? [first, second] : [second, first];
          detour = [
            start,
            { x: xs[0], y: start.y },
            { x: xs[0], y: start.y + offset },
            { x: xs[1], y: start.y + offset },
            { x: xs[1], y: start.y },
            end
          ];
        } else {
          const ys = end.y >= start.y ? [first, second] : [second, first];
          detour = [
            start,
            { x: start.x, y: ys[0] },
            { x: start.x + offset, y: ys[0] },
            { x: start.x + offset, y: ys[1] },
            { x: start.x, y: ys[1] },
            end
          ];
        }
        return simplifyOrthogonalPoints([
          ...wire.points.slice(0, segmentIndex),
          ...detour,
          ...wire.points.slice(segmentIndex + 2)
        ]);
      }

      function createWireBendRemovalPoints(wire) {
        const index = wire.points.length - 2;
        if (index < 1) return null;
        const start = wire.points[index - 1];
        const end = wire.points[index + 1];
        const targetTerminal = findNearestTerminal(end.x, end.y, 14);
        const route = getOrthogonalRoute(start, end, targetTerminal && targetTerminal.compId);
        return simplifyOrthogonalPoints([
          ...wire.points.slice(0, index - 1),
          start,
          ...route,
          ...wire.points.slice(index + 2)
        ]);
      }

      function createMovedWireBendPoints(originalPoints, index, point) {
        if (index < 1 || index >= originalPoints.length - 1) return null;
        const start = originalPoints[index - 1];
        const end = originalPoints[index + 1];
        return simplifyOrthogonalPoints([
          ...originalPoints.slice(0, index - 1),
          start,
          { x: point.x, y: start.y },
          point,
          { x: end.x, y: point.y },
          end,
          ...originalPoints.slice(index + 2)
        ]);
      }

      function analyzeWireConnections() {
        const terminals = getAllTerminalPoints();
        const issues = [];
        const segmentGrid = new Map();
        const gridSize = 64;

        function distanceToSegment(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
        }

        for (const wire of state.wires) {
          if (!wire.points || wire.points.length < 2) continue;
          for (let i = 1; i < wire.points.length; i++) {
            const start = wire.points[i - 1];
            const end = wire.points[i];
            const segment = { wireId: wire.id, start, end };
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (gridSize / 2)));
            const indexedCells = new Set();
            for (let step = 0; step <= steps; step++) {
              const progress = step / steps;
              const centerX = Math.floor((start.x + dx * progress) / gridSize);
              const centerY = Math.floor((start.y + dy * progress) / gridSize);
              for (let offsetX = -1; offsetX <= 1; offsetX++) {
                for (let offsetY = -1; offsetY <= 1; offsetY++) {
                  const key = `${centerX + offsetX},${centerY + offsetY}`;
                  if (indexedCells.has(key)) continue;
                  indexedCells.add(key);
                  if (!segmentGrid.has(key)) segmentGrid.set(key, []);
                  segmentGrid.get(key).push(segment);
                }
              }
            }
          }
        }

        function isEndpointConnected(point, wireId) {
          if (terminals.some((terminal) => Math.hypot(point.x - terminal.x, point.y - terminal.y) <= 14)) return true;
          const candidates = segmentGrid.get(`${Math.floor(point.x / gridSize)},${Math.floor(point.y / gridSize)}`) || [];
          return candidates.some((segment) => segment.wireId !== wireId && distanceToSegment(point, segment.start, segment.end) <= 4);
        }

        for (const wire of state.wires) {
          if (!wire.points || wire.points.length < 2) continue;
          const looseEnds = [wire.points[0], wire.points[wire.points.length - 1]]
            .filter((point) => !isEndpointConnected(point, wire.id)).length;
          if (looseEnds > 0) {
            issues.push({
              level: "warn",
              wireId: wire.id,
              title: `${wire.code || "Jalur kabel"}: ${looseEnds} ujung perlu ditinjau`,
              desc: "Ujung kabel tidak terdeteksi dekat terminal komponen atau jalur kabel lain. Periksa sambungan secara visual; hasil ini hanya indikasi."
            });
          }
        }
        return issues;
      }

      function updateAttachedWires(compId, oldTerminals) {
        const comp = state.components.find((c) => c.id === compId);
        if (!comp) return;
        const def = getDef(comp.type);
        const newMap = {};
        for (const t of def.terminals) {
          newMap[t.id] = getRotatedTerminalPos(comp, t);
        }
        for (const w of state.wires) {
          if (!w.points || w.points.length < 2) continue;
          const first = w.points[0];
          const last = w.points[w.points.length - 1];

          let startTermId = w.startCompId === compId ? w.startTermId : null;
          let endTermId = w.endCompId === compId ? w.endTermId : null;

          // Jika kabel lama belum punya ID terminal, cari terminal terdekat dalam radius 14px
          if (!startTermId) {
            let bestDist = 14;
            for (const oldT of oldTerminals) {
              const d = Math.hypot(first.x - oldT.x, first.y - oldT.y);
              if (d <= bestDist) { bestDist = d; startTermId = oldT.id; }
            }
          }
          if (!endTermId) {
            let bestDist = 14;
            for (const oldT of oldTerminals) {
              const d = Math.hypot(last.x - oldT.x, last.y - oldT.y);
              if (d <= bestDist) { bestDist = d; endTermId = oldT.id; }
            }
          }

          if (startTermId && newMap[startTermId]) {
            const np = newMap[startTermId];
            w.startCompId = compId;
            w.startTermId = startTermId;
            if (w.points.length === 2) {
              const route = getOrthogonalRoute(np, last, w.endCompId || null);
              w.points = simplifyOrthogonalPoints([{ x: np.x, y: np.y }, ...route]);
            } else {
              const oldFirst = { x: first.x, y: first.y };
              w.points[0] = { x: np.x, y: np.y };
              if (Math.abs(w.points[1].x - oldFirst.x) <= 4) w.points[1].x = np.x;
              else if (Math.abs(w.points[1].y - oldFirst.y) <= 4) w.points[1].y = np.y;
              w.points = simplifyOrthogonalPoints(w.points);
            }
          }

          if (endTermId && newMap[endTermId]) {
            const np = newMap[endTermId];
            const currentFirst = w.points[0];
            w.endCompId = compId;
            w.endTermId = endTermId;
            if (w.points.length === 2) {
              const route = getOrthogonalRoute(currentFirst, np, compId);
              w.points = simplifyOrthogonalPoints([currentFirst, ...route]);
            } else {
              const prevIdx = w.points.length - 2;
              const oldLast = { x: last.x, y: last.y };
              w.points[w.points.length - 1] = { x: np.x, y: np.y };
              if (Math.abs(w.points[prevIdx].x - oldLast.x) <= 4) w.points[prevIdx].x = np.x;
              else if (Math.abs(w.points[prevIdx].y - oldLast.y) <= 4) w.points[prevIdx].y = np.y;
              w.points = simplifyOrthogonalPoints(w.points);
            }
          }
        }
      }

      function getComponentTerminalPositions(comp) {
        return getDef(comp.type).terminals.map((terminal) => ({
          id: terminal.id,
          ...getRotatedTerminalPos(comp, terminal)
        }));
      }

      function getMultiSelectedComponents() {
        return state.components.filter((comp) => state.multiSelection.includes(comp.id));
      }

      function alignMultiSelection(alignment) {
        const components = getMultiSelectedComponents();
        if (components.length < 2) {
          showToast("Pilih minimal dua komponen dengan Ctrl+klik.");
          return;
        }
        if (alignment === "distribute" && components.length < 3) {
          showToast("Pilih minimal tiga komponen untuk meratakan jarak.");
          return;
        }

        const terminalPositions = new Map(components.map((comp) => [comp.id, getComponentTerminalPositions(comp)]));
        const bounds = components.map((comp) => ({ comp, ...getComponentBounds(comp) }));
        pushHistory();

        if (alignment === "left" || alignment === "top") {
          const target = Math.min(...bounds.map((item) => item[alignment === "left" ? "x" : "y"]));
          for (const item of bounds) {
            const current = item[alignment === "left" ? "x" : "y"];
            if (alignment === "left") item.comp.x += target - current;
            else item.comp.y += target - current;
          }
        } else {
          const ordered = [...bounds].sort((a, b) => a.x - b.x);
          const totalWidth = ordered.reduce((sum, item) => sum + item.width, 0);
          const firstX = ordered[0].x;
          const lastRight = ordered[ordered.length - 1].x + ordered[ordered.length - 1].width;
          const gap = Math.max(0, (lastRight - firstX - totalWidth) / (ordered.length - 1));
          let cursor = firstX;
          for (const item of ordered) {
            item.comp.x += cursor - item.x;
            cursor += item.width + gap;
          }
        }

        for (const comp of components) updateAttachedWires(comp.id, terminalPositions.get(comp.id));
        renderAll();
        showToast(alignment === "distribute" ? "Jarak komponen diratakan." : "Komponen disejajarkan.");
      }

      function snapToDinRail(comp) {
        const def = getDef(comp.type);
        if (!state.dinSnap || !def.dinMount) return;
        const { width, height } = getCompSize(comp);
        const cx = comp.x + width / 2;
        const cy = comp.y + height / 2;

        for (const rail of state.dinRails) {
          const isVert = rail.orientation === "vertical";
          if (!isVert) {
            const railCenterY = rail.y + 16;
            if (cx >= rail.x - 10 && cx <= rail.x + rail.length + 10 && Math.abs(cy - railCenterY) <= 26) {
              comp.y = snap(railCenterY - height / 2, 10);
              return;
            }
          } else {
            const railCenterX = rail.x + 16;
            if (cy >= rail.y - 10 && cy <= rail.y + rail.length + 10 && Math.abs(cx - railCenterX) <= 26) {
              comp.x = snap(railCenterX - width / 2, 10);
              return;
            }
          }
        }
      }

      function placeComponentInFreeSpace(comp, preferredX, preferredY) {
        const gap = 18;
        const size = getCompSize(comp);
        const stepX = snap(Math.max(size.width + gap, 80), 10);
        const stepY = snap(Math.max(size.height + gap, 80), 10);
        const viewBox = svg.viewBox.baseVal;
        const minX = -state.panX / state.zoom + gap;
        const minY = -state.panY / state.zoom + gap;
        const maxX = (viewBox.width - state.panX) / state.zoom - gap;
        const maxY = (viewBox.height - state.panY) / state.zoom - gap;

        for (let ring = 0; ring <= 18; ring++) {
          const offsets = ring === 0 ? [{ dx: 0, dy: 0 }] : [
            { dx: ring, dy: 0 },
            { dx: -ring, dy: 0 },
            { dx: 0, dy: ring },
            { dx: 0, dy: -ring }
          ];
          const seen = new Set(offsets.map(({ dx, dy }) => `${dx},${dy}`));
          for (let dy = -ring; dy <= ring; dy++) {
            for (let dx = -ring; dx <= ring; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
              const key = `${dx},${dy}`;
              if (!seen.has(key)) {
                offsets.push({ dx, dy });
                seen.add(key);
              }
            }
          }

          for (const { dx, dy } of offsets) {
            const candidate = {
              ...comp,
              x: snap(preferredX + dx * stepX, 10),
              y: snap(preferredY + dy * stepY, 10)
            };
            snapToDinRail(candidate);
            const bounds = getComponentBounds(candidate);
            if (bounds.x < minX || bounds.y < minY ||
              bounds.x + bounds.width > maxX || bounds.y + bounds.height > maxY) continue;

            const overlaps = state.components.some((existing) => {
              const other = getComponentBounds(existing);
              return bounds.x < other.x + other.width + gap &&
                bounds.x + bounds.width + gap > other.x &&
                bounds.y < other.y + other.height + gap &&
                bounds.y + bounds.height + gap > other.y;
            });
            if (!overlaps) {
              comp.x = candidate.x;
              comp.y = candidate.y;
              return true;
            }
          }
        }
        return false;
      }

      /* =========================================================
         8. MESIN PERHITUNGAN & VALIDASI PUIL REAL-TIME
         ========================================================= */
      function calcLoadCurrent(comp) {
        const watt = Number(comp.loadWatt) || 0;
        if (watt <= 0) return 0;
        const threePhase = isThreePhaseBreaker(comp);
        const voltage = Number(comp.loadVoltage) || (threePhase ? 400 : 230);
        const cosPhi = getLabelPowerFactor(comp);
        return watt / ((threePhase ? Math.sqrt(3) : 1) * voltage * cosPhi);
      }

      function getTimerConnectedComponents(comp, terminalId) {
        const startTerminal = getAllTerminalPoints().find((point) =>
          point.compId === comp.id && point.termId === terminalId
        );
        if (!startTerminal) return [];

        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const allTerminals = getAllTerminalPoints();
        const wireQueue = wires.filter((wire) =>
          wire.points.some((point) => Math.hypot(point.x - startTerminal.x, point.y - startTerminal.y) <= 14)
        );
        const visitedWires = new Set();
        const connected = new Map();

        function pointToSegmentDistance(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        }

        while (wireQueue.length) {
          const wire = wireQueue.shift();
          if (visitedWires.has(wire.id)) continue;
          visitedWires.add(wire.id);

          for (const wirePoint of wire.points) {
            for (const terminal of allTerminals) {
              if (terminal.compId === comp.id ||
                Math.hypot(wirePoint.x - terminal.x, wirePoint.y - terminal.y) > 14) continue;
              const component = state.components.find((item) => item.id === terminal.compId);
              if (component) connected.set(`${component.id}:${terminal.termId}`, { component, terminal });
            }
          }

          for (const other of wires) {
            if (other.id === wire.id || visitedWires.has(other.id)) continue;
            const joins = other.points.some((point) =>
              wire.points.some((wirePoint) => Math.hypot(point.x - wirePoint.x, point.y - wirePoint.y) <= 8)
            ) || wire.points.slice(1).some((point, index) =>
              pointToSegmentDistance(point, other.points[0], other.points[other.points.length - 1]) <= 4
            );
            if (joins) wireQueue.push(other);
          }
          enqueueCombinedBusbarWires(wire, wires, wireQueue, visitedWires);
        }
        return Array.from(connected.values());
      }

      function getTimerPowerStatus(timer) {
        const s1Signals = getConnectedTerminalSourceSignals(timer, "S1");
        const s2Signals = getConnectedTerminalSourceSignals(timer, "S2");
        const s1Active = ["R", "S", "T"].some((phase) => s1Signals.has(phase));
        const s1Neutral = s1Signals.has("N");
        const s2Active = ["R", "S", "T"].some((phase) => s2Signals.has(phase));
        const s2Neutral = s2Signals.has("N");

        return {
          powerOk: s1Active && s2Neutral,
          reversed: s2Active && s1Neutral,
          s1Active,
          s1Neutral,
          s2Active,
          s2Neutral
        };
      }

      function getTimerConnectedLabels(timer) {
        const labels = new Map();
        for (const terminalId of ["L1", "L2"]) {
          const visitedLabels = getTimerConnectedComponents(timer, terminalId);
          for (const { component } of visitedLabels) {
            if (getDef(component.type).isLabel && getLabelMode(component) === "active") {
              labels.set(component.id, component);
            }
          }
        }
        return Array.from(labels.values());
      }

      function getTimerEffectiveCurrent(timer) {
        const manualAmp = Number(timer.loadAmpManual) || 0;
        const labels = getTimerConnectedLabels(timer);
        const labelAmp = labels.reduce((sum, label) => sum + getLabelLoadCurrent(label), 0);
        let lampAmp = 0;
        for (const lamp of state.components.filter((item) => item.type === "lamp")) {
          const lampStatus = getLampStatus(lamp);
          if (!lampStatus.isLit) continue;
          const lConnections = getLampConnectedComponents(lamp, "L");
          if (lConnections.some(({ component }) => component.id === timer.id)) lampAmp += lampStatus.currentA;
        }
        return manualAmp > 0 ? manualAmp + lampAmp : labelAmp + lampAmp;
      }

      function getTimerContactStatus(timer) {
        const mode = timer.timerMode || "AUTO";
        const power = getTimerPowerStatus(timer);
        if (!power.powerOk || mode === "OFF") return { ...power, contactClosed: false, outputEnergized: false };
        if (mode === "ON") return { ...power, contactClosed: true, outputEnergized: true };
        const duration = Math.max(30, Number(timer.timerDuration) || 30);
        const elapsed = Math.max(0, Number(timer.timerElapsed) || 0);
        const contactClosed = timer.timerRunning === true && elapsed < duration;
        return { ...power, contactClosed, outputEnergized: contactClosed };
      }

      function formatTimerElapsed(seconds) {
        const total = Math.max(0, Math.floor(seconds));
        const minutes = Math.floor(total / 60);
        const secs = total % 60;
        return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      }

      function getLampConnectedComponents(lamp, terminalId) {
        const startTerminal = getAllTerminalPoints().find((point) =>
          point.compId === lamp.id && point.termId === terminalId
        );
        if (!startTerminal) return [];

        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const allTerminals = getAllTerminalPoints();
        const wireQueue = wires.filter((wire) =>
          wire.points.some((point) => Math.hypot(point.x - startTerminal.x, point.y - startTerminal.y) <= 14)
        );
        const visitedWires = new Set();
        const connected = new Map();

        function pointToSegmentDistance(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        }

        while (wireQueue.length) {
          const wire = wireQueue.shift();
          if (visitedWires.has(wire.id)) continue;
          visitedWires.add(wire.id);

          for (const wirePoint of wire.points) {
            for (const terminal of allTerminals) {
              if (terminal.compId === lamp.id ||
                Math.hypot(wirePoint.x - terminal.x, wirePoint.y - terminal.y) > 14) continue;
              const component = state.components.find((item) => item.id === terminal.compId);
              if (component) connected.set(`${component.id}:${terminal.termId}`, { component, terminal });
            }
          }

          for (const other of wires) {
            if (other.id === wire.id || visitedWires.has(other.id)) continue;
            const joins = other.points.some((point) =>
              wire.points.some((wirePoint) => Math.hypot(point.x - wirePoint.x, point.y - wirePoint.y) <= 8)
            ) || wire.points.slice(1).some((point, index) =>
              pointToSegmentDistance(point, other.points[0], other.points[other.points.length - 1]) <= 4
            );
            if (joins) wireQueue.push(other);
          }
          enqueueCombinedBusbarWires(wire, wires, wireQueue, visitedWires);
        }
        return Array.from(connected.values());
      }

      function getBreakerInputTerminal(comp, terminalId) {
        if (comp.type === "mcb1p" && terminalId === "out") return "in";
        if (["mcb2p", "mcb3p", "mccb"].includes(comp.type)) {
          const pole = /^out([123])$/.exec(terminalId);
          return pole ? `in${pole[1]}` : null;
        }
        if (["rcbo2p", "rccb2p"].includes(comp.type)) {
          return { L_out: "L_in", N_out: "N_in" }[terminalId] || null;
        }
        if (comp.type === "fuse_holder" && terminalId === "out") return "in";
        if (comp.type === "elcb4p") {
          if (terminalId === "outN") return "inN";
          const pole = /^out([123])$/.exec(terminalId);
          return pole ? `in${pole[1]}` : null;
        }
        return null;
      }

      function getTerminalSourceSignals(comp, terminalId, visited = new Set()) {
        if (!comp || !terminalId) return new Map();
        const key = `${comp.id}:${terminalId}`;
        if (visited.has(key)) return new Map();
        const nextVisited = new Set(visited);
        nextVisited.add(key);

        const signals = new Map();
        const addSignals = (sourceSignals) => {
          for (const [signal, source] of sourceSignals) {
            if (!signals.has(signal)) signals.set(signal, source);
          }
        };
        const activeSource = comp.isOn !== false && comp.tripped !== true && comp.relayCutoff !== true;
        const phaseForTerminal = { L1: "R", L2: "S", L3: "T" }[terminalId];

        if (activeSource && comp.type === "pln_1p") {
          if (terminalId === "L1") signals.set("R", "Meter PLN 1P+N");
          if (terminalId === "N") signals.set("N", "Meter PLN 1P+N");
        } else if (activeSource && comp.type === "pln_3p") {
          if (phaseForTerminal) signals.set(phaseForTerminal, `Meter PLN 3P ${phaseForTerminal}`);
          if (terminalId === "N") signals.set("N", "Meter PLN 3P+N");
          if (terminalId === "PE") signals.set("PE", "Meter PLN PE");
        } else if (activeSource && comp.type === "transformer3p") {
          if (phaseForTerminal) signals.set(phaseForTerminal, `Trafo ${terminalId} (Fasa ${phaseForTerminal})`);
          if (terminalId === "N") signals.set("N", "Trafo N");
          if (terminalId === "PE") signals.set("PE", "Trafo PE");
        } else if (comp.type === "ground" && terminalId.toLowerCase() === "pe") {
          signals.set("PE", "Grounding PE");
        } else if (comp.type === "timer_panasonic" && terminalId === "L1" &&
          getTimerContactStatus(comp).outputEnergized) {
          signals.set("R", "Timer Panasonic L1");
        } else if (comp.type === "timer_panasonic" && terminalId === "L2" &&
          getTimerPowerStatus(comp).s2Neutral) {
          signals.set("N", "Timer L2 (S2–Netral)");
        } else if (comp.type === "variac1p" && terminalId === "L_out") {
          const status = getVariacStatus(comp);
          if (status.outputVoltage > 0) signals.set("R", `Variac L_out (${status.outputVoltage.toFixed(1)} V)`);
        } else if (comp.type === "variac1p" && terminalId === "N_out" &&
          getVariacStatus(comp).neutralOk) {
          signals.set("N", "Variac N_out");
        }

        const inputTerminal = getBreakerInputTerminal(comp, terminalId);
        if (inputTerminal && activeSource) {
          addSignals(getTerminalSourceSignals(comp, inputTerminal, nextVisited));
        }
        if (comp.type === "terminal_block") {
          const pairedTerminal = /^t([1-8])$/.exec(terminalId)
            ? `b${terminalId.slice(1)}`
            : /^b([1-8])$/.test(terminalId) ? `t${terminalId.slice(1)}` : null;
          if (pairedTerminal) addSignals(getTerminalSourceSignals(comp, pairedTerminal, nextVisited));
        }
        for (const peerTerminalId of getInternalBusbarPeerTerminalIds(comp, terminalId)) {
          addSignals(getTerminalSourceSignals(comp, peerTerminalId, nextVisited));
        }
        for (const { component, terminal } of getReachableComponentsFromTerminal(comp, terminalId)) {
          addSignals(getTerminalSourceSignals(component, terminal.termId, nextVisited));
        }
        return signals;
      }

      function isBreakerPoweredFromPlnOrSource(breaker) {
        if (!breaker || breaker.isOn === false || breaker.tripped === true || breaker.relayCutoff === true) return false;
        const inputTerminals = getDef(breaker.type).terminals.filter((terminal) =>
          /^(?:in(?:[123]|N)?|[LN]_in)$/i.test(terminal.id)
        );
        return inputTerminals.some(({ id }) =>
          ["R", "S", "T"].some((phase) => getTerminalSourceSignals(breaker, id).has(phase))
        );
      }

      function getConnectedTerminalSourceSignals(component, terminalId) {
        const signals = new Map();
        for (const { component: connectedComponent, terminal } of getLampConnectedComponents(component, terminalId)) {
          for (const [signal, source] of getTerminalSourceSignals(connectedComponent, terminal.termId)) {
            if (!signals.has(signal)) signals.set(signal, source);
          }
        }
        return signals;
      }

      function hasClosedLoadCircuit(component) {
        const lSignals = getConnectedTerminalSourceSignals(component, "L");
        const nSignals = getConnectedTerminalSourceSignals(component, "N");
        const phaseSignals = new Set(
          [...lSignals.keys(), ...nSignals.keys()].filter((signal) => ["R", "S", "T"].includes(signal))
        );
        return phaseSignals.size === 1 && (lSignals.has("N") || nSignals.has("N"));
      }

      function getLampStatus(lamp) {
        const lSignals = getConnectedTerminalSourceSignals(lamp, "L");
        const nSignals = getConnectedTerminalSourceSignals(lamp, "N");
        const phaseSources = new Map(
          [...lSignals, ...nSignals].filter(([signal]) => ["R", "S", "T"].includes(signal))
        );
        const phaseActive = phaseSources.size > 0;
        const reversed = lSignals.has("N") && ["R", "S", "T"].some((phase) => nSignals.has(phase));
        const neutralConnected = nSignals.has("N") || reversed;
        const phaseToPhase = phaseSources.size > 1;
        const upstreamPhase = ["R", "S", "T"].find((phase) => lSignals.has(phase)) ||
          ["R", "S", "T"].find((phase) => nSignals.has(phase)) || null;
        const phaseSource = upstreamPhase
          ? lSignals.get(upstreamPhase) || nSignals.get(upstreamPhase)
          : "Belum terdeteksi";
        const neutralSource = nSignals.get("N") || (reversed ? lSignals.get("N") : null) || "Belum terhubung";
        const isLit = !phaseToPhase && phaseActive && neutralConnected;
        let effectiveLampCurrent = Math.max(0, Number(lamp.currentA) || 1);
        let effectiveLampWatt = effectiveLampCurrent * (Number(lamp.voltageV) || 230);
        for (const variac of state.components.filter((item) => item.type === "variac1p")) {
          const outputConnections = getLampConnectedComponents(lamp, "L");
          if (outputConnections.some(({ component, terminal }) =>
            component.id === variac.id && terminal.termId === "L_out")) {
            const variacStatus = getVariacStatus(variac);
            const nominalVoltage = Math.max(1, Number(lamp.voltageV) || 230);
            const nominalCurrent = Math.max(0, Number(lamp.currentA) || 1);
            const resistance = nominalVoltage / nominalCurrent;
            effectiveLampCurrent = resistance > 0 ? variacStatus.outputVoltage / resistance : 0;
            effectiveLampWatt = variacStatus.outputVoltage * effectiveLampCurrent;
          }
        }
        lamp.isLit = isLit;
        lamp.lampFault = phaseToPhase ? "PHASE_TO_PHASE" : null;
        return {
          isLit,
          reversed,
          phaseToPhase,
          phaseActive,
          neutralConnected,
          phaseSource,
          neutralSource,
          upstreamPhase,
          currentA: isLit ? effectiveLampCurrent : 0,
          watt: isLit ? effectiveLampWatt : 0
        };
      }

      function getVariacTerminalConnections(variac, terminalId) {
        const startTerminal = getAllTerminalPoints().find((point) =>
          point.compId === variac.id && point.termId === terminalId
        );
        if (!startTerminal) return [];

        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);
        const allTerminals = getAllTerminalPoints();
        const queue = wires.filter((wire) =>
          wire.points.some((point) => Math.hypot(point.x - startTerminal.x, point.y - startTerminal.y) <= 14)
        );
        const visited = new Set();
        const connected = new Map();

        while (queue.length) {
          const wire = queue.shift();
          if (visited.has(wire.id)) continue;
          visited.add(wire.id);

          for (const point of wire.points) {
            for (const terminal of allTerminals) {
              if (terminal.compId === variac.id ||
                Math.hypot(point.x - terminal.x, point.y - terminal.y) > 14) continue;
              const component = state.components.find((item) => item.id === terminal.compId);
              if (component) connected.set(`${component.id}:${terminal.termId}`, { component, terminal });
            }
          }

          for (const other of wires) {
            if (other.id === wire.id || visited.has(other.id)) continue;
            const joins = other.points.some((point) =>
              wire.points.some((wirePoint) => Math.hypot(point.x - wirePoint.x, point.y - wirePoint.y) <= 8)
            );
            if (joins) queue.push(other);
          }
        }
        return Array.from(connected.values());
      }

      function getVariacStatus(variac) {
        const lConnections = getVariacTerminalConnections(variac, "L_in");
        const lSignals = getConnectedTerminalSourceSignals(variac, "L_in");
        const nSignals = getConnectedTerminalSourceSignals(variac, "N_in");
        const peSignals = getConnectedTerminalSourceSignals(variac, "PE_in");
        const phaseOk = ["R", "S", "T"].some((phase) => lSignals.has(phase));
        const neutralOk = nSignals.has("N");
        const reversed = ["R", "S", "T"].some((phase) => nSignals.has(phase));
        const peOk = peSignals.has("PE");
        let inputVoltage = 230;

        for (const { component, terminal } of lConnections) {
          if (["pln_1p", "pln_3p"].includes(component.type) &&
            ["R", "S", "T"].some((phase) => getTerminalSourceSignals(component, terminal.termId).has(phase))) {
            inputVoltage = Math.max(180, Math.min(240, Number(component.voltageV) || 220));
          }
        }

        const inputPowerOk = !reversed && phaseOk && neutralOk && variac.isOn !== false;
        const targetVoltage = Math.max(0, Math.min(250, Number(variac.targetVoltage) ?? 230));
        const outputVoltage = inputPowerOk
          ? Math.max(0, Math.min(250, targetVoltage * inputVoltage / 230))
          : 0;

        let outputCurrent = 0;
        let outputPower = 0;
        for (const lamp of state.components.filter((item) => item.type === "lamp")) {
          const lampConnections = getLampConnectedComponents(lamp, "L");
          if (!lampConnections.some(({ component, terminal }) =>
            component.id === variac.id && terminal.termId === "L_out")) continue;
          const nominalVoltage = Math.max(1, Number(lamp.voltageV) || 230);
          const nominalCurrent = Math.max(0, Number(lamp.currentA) || 1);
          const lampResistance = nominalVoltage / nominalCurrent;
          const lampCurrent = lampResistance > 0 ? outputVoltage / lampResistance : 0;
          outputCurrent += lampCurrent;
          outputPower += outputVoltage * lampCurrent;
        }

        const capacityVA = [500, 1000, 2000, 3000, 5000].includes(Number(variac.capacityVA))
          ? Number(variac.capacityVA) : 1000;
        const maxCurrent = capacityVA / 250;
        const inputCurrent = inputVoltage > 0 ? outputPower / inputVoltage : 0;
        const overload = Math.max(outputCurrent, inputCurrent) > maxCurrent;
        const fuseThreshold = maxCurrent * 1.25;

        if (variac.fuseInternal && Math.max(outputCurrent, inputCurrent) > fuseThreshold && variac.isOn !== false) {
          variac.isOn = false;
          variac.fuseTripped = true;
        }

        return {
          inputPowerOk,
          reversed,
          peOk,
          inputVoltage,
          targetVoltage,
          outputVoltage,
          outputCurrent,
          outputPower,
          inputCurrent,
          capacityVA,
          maxCurrent,
          overload: variac.fuseInternal && variac.fuseTripped
            ? true
            : overload
        };
      }

      function buildBreakerHierarchy() {
        const hierarchy = new Map();
        const allTerminals = getAllTerminalPoints();
        const wires = state.wires.filter((wire) => wire.points && wire.points.length >= 2);

        function distanceToSegment(point, start, end) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const lengthSquared = dx * dx + dy * dy;
          if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
          const progress = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
          return Math.hypot(point.x - (start.x + progress * dx), point.y - (start.y + progress * dy));
        }

        function wireTouchesPoint(wire, point, tolerance) {
          if (!wire.points || wire.points.length < 2) return false;
          if (wire.points.some((p) => Math.hypot(p.x - point.x, p.y - point.y) <= tolerance)) return true;
          for (let i = 1; i < wire.points.length; i++) {
            if (distanceToSegment(point, wire.points[i - 1], wire.points[i]) <= tolerance) return true;
          }
          return false;
        }

        function wiresFromTerminal(terminal) {
          return wires.filter((wire) => wireTouchesPoint(wire, terminal, 14));
        }

        function wiresJoiningWire(wire) {
          return wires.filter((other) => {
            if (other.id === wire.id) return false;
            return other.points.some((point) =>
              wire.points.some((wirePoint) => Math.hypot(point.x - wirePoint.x, point.y - wirePoint.y) <= 8)
            );
          });
        }

        for (const upstream of state.components) {
          if (!["mcb3p", "mccb"].includes(upstream.type)) continue;
          const branches = { R: new Map(), S: new Map(), T: new Map() };
          const crossPhase = new Map();

          for (const [terminalId, phase] of Object.entries({ out1: "R", out2: "S", out3: "T" })) {
            const startTerminal = allTerminals.find((point) =>
              point.compId === upstream.id && point.termId === terminalId
            );
            if (!startTerminal) continue;

            const wireQueue = wiresFromTerminal(startTerminal).slice();
            const visitedWires = new Set();

            while (wireQueue.length) {
              const wire = wireQueue.shift();
              if (visitedWires.has(wire.id)) continue;
              visitedWires.add(wire.id);

              for (const wirePoint of wire.points) {
                for (const terminal of allTerminals) {
                  if (terminal.compId === upstream.id ||
                    Math.hypot(wirePoint.x - terminal.x, wirePoint.y - terminal.y) > 14) continue;

                  const component = state.components.find((item) => item.id === terminal.compId);
                  if (!component) continue;

                  if (component.type === "mcb1p" && terminal.termId === "in") {
                    branches[phase].set(component.id, component);
                    if (!crossPhase.has(component.id)) crossPhase.set(component.id, new Set());
                    crossPhase.get(component.id).add(phase);
                    continue;
                  }
                  if (component.type === "rcbo2p" && terminal.termId === "L_in") {
                    branches[phase].set(component.id, component);
                    if (!crossPhase.has(component.id)) crossPhase.set(component.id, new Set());
                    crossPhase.get(component.id).add(phase);
                    continue;
                  }
                  if (component.type === "terminal_block" && /^t[1-8]$/.test(terminal.termId)) {
                    const pairedId = terminal.termId.replace("t", "b");
                    const pairedTerminal = allTerminals.find((point) =>
                      point.compId === component.id && point.termId === pairedId
                    );
                    if (pairedTerminal) {
                      for (const nextWire of wiresFromTerminal(pairedTerminal)) {
                        if (!visitedWires.has(nextWire.id)) wireQueue.push(nextWire);
                      }
                    }
                    continue;
                  }
                  if (component.type === "elcb4p" && /^in[123]$/.test(terminal.termId) && component.isOn !== false) {
                    const pairedId = terminal.termId.replace("in", "out");
                    const pairedTerminal = allTerminals.find((point) =>
                      point.compId === component.id && point.termId === pairedId
                    );
                    if (pairedTerminal) {
                      for (const nextWire of wiresFromTerminal(pairedTerminal)) {
                        if (!visitedWires.has(nextWire.id)) wireQueue.push(nextWire);
                      }
                    }
                    continue;
                  }
                  if (component.type === "rccb2p" && terminal.termId === "L_in" && component.isOn !== false) {
                    const pairedTerminal = allTerminals.find((point) =>
                      point.compId === component.id && point.termId === "L_out"
                    );
                    if (pairedTerminal) {
                      for (const nextWire of wiresFromTerminal(pairedTerminal)) {
                        if (!visitedWires.has(nextWire.id)) wireQueue.push(nextWire);
                      }
                    }
                  }
                }
              }

              for (const nextWire of wiresJoiningWire(wire)) {
                if (!visitedWires.has(nextWire.id)) wireQueue.push(nextWire);
              }
            }
          }

          hierarchy.set(upstream.id, { upstream, branches, crossPhase });
        }
        return hierarchy;
      }

      function getCascadedPhaseLoads(hierarchy) {
        const result = new Map();
        for (const [upstreamId, entry] of hierarchy.entries()) {
          const phaseLoads = { R: 0, S: 0, T: 0 };
          for (const phase of ["R", "S", "T"]) {
            for (const downstream of entry.branches[phase].values()) {
              if (!isBreakerPoweredFromPlnOrSource(downstream)) continue;
              const linkedLabels = getActiveLabelsByBreaker().get(downstream.id) || [];
              phaseLoads[phase] += getMcbLoadDetails(downstream, linkedLabels).loadA;
            }
          }

          const upstreamLabels = getActiveLabelsByBreaker().get(upstreamId) || [];
          if (upstreamLabels.length === 0 && isBreakerPoweredFromPlnOrSource(entry.upstream)) {
            const directCurrent = calcLoadCurrent(entry.upstream);
            if (directCurrent > 0) {
              phaseLoads.R += directCurrent / 3;
              phaseLoads.S += directCurrent / 3;
              phaseLoads.T += directCurrent / 3;
            }
          }
          result.set(upstreamId, phaseLoads);
        }
        return result;
      }

      function runCascadedTripSimulation() {
        const hierarchy = buildBreakerHierarchy();
        const crossPhaseIssues = [];
        const timerIssues = [];

        for (const variac of state.components.filter((item) => item.type === "variac1p")) {
          const status = getVariacStatus(variac);
          const overloaded = status.overload;
          const changed = overloaded && variac.prevOverload !== true;
          variac.prevOverload = overloaded;
          if (changed) {
            showToast(`PERINGATAN VARIAC: Arus melampaui kapasitas sikat karbon (${Math.max(status.outputCurrent, status.inputCurrent).toFixed(2)} A / ${status.maxCurrent.toFixed(2)} A)!`);
          }
          if (status.reversed) {
            timerIssues.push({
              level: "err", compId: variac.id,
              title: "Polaritas Variac terbalik",
              desc: "Polaritas Variac terbalik — N_out bertegangan meski knop di 0 V."
            });
          }
          if (!status.peOk) {
            timerIssues.push({
              level: "warn", compId: variac.id,
              title: "Sasis Variac belum dibumikan",
              desc: "PE_in Variac belum terhubung ke Busbar PE."
            });
          }
          if (overloaded) {
            timerIssues.push({
              level: "err", compId: variac.id,
              title: `Variac: OVERLOAD SIKAT KARBON (${Math.max(status.outputCurrent, status.inputCurrent).toFixed(2)} A / ${status.maxCurrent.toFixed(2)} A)`,
              desc: "Arus melampaui kapasitas sikat karbon Variac. Kurangi beban atau naikkan kapasitas."
            });
          }
        }

        for (const timer of state.components.filter((item) => item.type === "timer_panasonic")) {
          const power = getTimerPowerStatus(timer);
          const status = getTimerContactStatus(timer);
          const loadA = getTimerEffectiveCurrent(timer);
          const limitA = Math.max(0.5, Number(timer.contactRatingA) || 20);
          const overloaded = status.outputEnergized && loadA > limitA;
          const changedToOverload = overloaded && timer.prevContactOverload !== true;
          timer.prevContactOverload = overloaded;

          if (changedToOverload) {
            showToast(`PERINGATAN TIMER: Arus beban (${loadA.toFixed(1)} A) melampaui ambang batas rating kontak Timer (${limitA.toFixed(1)} A)! Risiko kontak rusak/terbakar — gunakan Kontaktor Magnetik.`);
          }
          if (overloaded) {
            timerIssues.push({
              level: "err",
              compId: timer.id,
              title: `Timer: OVERLOAD KONTAK (${loadA.toFixed(1)} A / ${limitA.toFixed(1)} A)`,
              desc: "Arus beban melampaui rating kontak Timer. Gunakan Kontaktor Magnetik untuk beban ini."
            });
          }
          if (power.reversed) {
            timerIssues.push({
              level: "warn",
              compId: timer.id,
              title: "Polaritas Timer terbalik",
              desc: "Polaritas Timer terbalik! Fasa di S2 langsung tembus ke L2 tanpa melewati sakelar pemutus."
            });
          }
        }

        for (const downstream of state.components) {
          if (!["mcb1p", "rcbo2p"].includes(downstream.type) ||
            !isBreakerPoweredFromPlnOrSource(downstream)) continue;
          const linkedLabels = getActiveLabelsByBreaker().get(downstream.id) || [];
          const loadA = getMcbLoadDetails(downstream, linkedLabels).loadA;
          const ratingA = Number(downstream.ratingA) || 16;
          if (loadA > ratingA) {
            downstream.isOn = false;
            downstream.tripped = true;
            downstream.tripReason = "OVERLOAD";
          }
        }

        const phaseLoads = getCascadedPhaseLoads(hierarchy);
        for (const [upstreamId, entry] of hierarchy.entries()) {
          const loads = phaseLoads.get(upstreamId) || { R: 0, S: 0, T: 0 };
          entry.upstream.phaseLoadA = { ...loads };
          for (const [downstreamId, phases] of entry.crossPhase.entries()) {
            if (phases.size > 1) {
              entry.upstream.isOn = false;
              entry.upstream.tripped = true;
              entry.upstream.tripReason = "PHASE_TO_PHASE";
              const downstream = state.components.find((item) => item.id === downstreamId);
              crossPhaseIssues.push({
                level: "err",
                compId: entry.upstream.id,
                title: "Deteksi Salah Sambung Antar-Fasa",
                desc: `${downstream ? (downstream.label || getDef(downstream.type).label) : "MCB 1P"} terhubung ke lebih dari satu kutub MCB 3P/MCCB. MCB hulu dipaksa OFF untuk mencegah hubung singkat antar-fasa.`
              });
            }
          }

          if (entry.upstream.isOn === false) continue;
          const peakPhase = ["R", "S", "T"].reduce((peak, phase) =>
            loads[phase] > loads[peak] ? phase : peak, "R");
          const peakCurrent = loads[peakPhase];
          const ratingA = Number(entry.upstream.ratingA) || 32;
          if (peakCurrent > ratingA) {
            entry.upstream.isOn = false;
            entry.upstream.tripped = true;
            entry.upstream.tripReason = `OVERLOAD_FASA_${peakPhase}`;
          }
        }

        for (const [upstreamId, entry] of hierarchy.entries()) {
          const upstreamOn = entry.upstream.isOn !== false;
          for (const phase of ["R", "S", "T"]) {
            for (const downstream of entry.branches[phase].values()) {
              downstream.isEnergized = upstreamOn && downstream.isOn !== false;
            }
          }
        }

        for (const meter of state.components.filter((item) => item.type === "pln_1p" || item.type === "pln_3p")) {
          if (meter.relayCutoff === true) {
            meter.isOn = false;
            meter.tripped = true;
          }
          const status = getPlnStatus(meter);
          for (const breaker of state.components.filter((item) => ["mcb1p", "mcb2p", "mcb3p", "rcbo2p"].includes(item.type))) {
            if (Number(breaker.ratingA) > status.preset.a) {
              timerIssues.push({
                level: "warn",
                compId: breaker.id,
                title: "Selektivitas MCB utama vs PLN",
                desc: `Rating MCB dalam panel (${breaker.ratingA} A) lebih besar dari MCB Pembatas PLN (${status.preset.a} A).`
              });
            }
          }
          if (!status.overload) continue;
          const changed = meter.tripped !== true;
          meter.isOn = false;
          meter.tripped = true;
          meter.tripReason = meter.type === "pln_1p" ? "PLN_OVERLOAD_L1" : `PLN_OVERLOAD_FASA_${status.peakPhase}`;
          if (changed) {
            showToast("MCB Pembatas PLN Jeglek! Beban melebihi batas daya tersambung.");
            timerIssues.push({
              level: "err",
              compId: meter.id,
              title: "MCB Pembatas PLN Jeglek",
              desc: `Arus ${status.peakCurrent.toFixed(2)} A melebihi batas daya tersambung ${status.preset.a} A.`
            });
          }
        }

        for (const breaker of state.components.filter((item) => getDef(item.type).isBreaker)) {
          breaker.isEnergized = isBreakerPoweredFromPlnOrSource(breaker);
        }

        return { hierarchy, phaseLoads, crossPhaseIssues, timerIssues };
      }

      function getTransformerRatedValues(comp, connection) {
        const capacityKva = Math.max(50, Math.min(2000, Number(comp.capacityKva) || 50));
        const ukPercent = Math.max(1, Math.min(20, Number(comp.ukPercent) || 6));
        const singlePhase = connection.mode === "singlePhase";
        const nominalCurrentA = singlePhase
          ? capacityKva * 1000 / (3 * 230)
          : capacityKva * 1000 / (Math.sqrt(3) * 400);
        return {
          capacityKva,
          ukPercent,
          availableSinglePhaseKva: capacityKva / 3,
          nominalCurrentA,
          shortCircuitCurrentKa: nominalCurrentA * 100 / ukPercent / 1000
        };
      }

      function getTransformerNeutralCurrent(connection, phaseCurrent) {
        if (connection.mode === "singlePhase") {
          const phase = { L1: "R", L2: "S", L3: "T" }[connection.phase];
          return phaseCurrent[phase] || 0;
        }
        if (connection.mode !== "threePhase") return null;
        const { R, S, T } = phaseCurrent;
        return Math.sqrt(Math.max(0, R * R + S * S + T * T - R * S - S * T - T * R));
      }

      function getCombinedBusbarRcds(comp) {
        const reachable = ["N_IN", "PE_IN"].flatMap((terminalId) =>
          getReachableComponentsFromTerminal(comp, terminalId)
        );
        const connected = new Map();
        for (const { component, terminal } of reachable) {
          if (!getDef(component.type).hasRcd || !/out/i.test(terminal.termId)) continue;
          connected.set(component.id, component);
        }
        return Array.from(connected.values());
      }

      function isNeutralConductorTerminal(component, terminalId) {
        if (["pln_1p", "pln_3p", "transformer3p", "lamp", "din_socket"].includes(component.type)) {
          return terminalId === "N";
        }
        if (component.type === "busbar") return /^n\d+$/i.test(terminalId);
        if (component.type === "busbar_n_pe") return /^N/i.test(terminalId);
        if (["rccb2p", "rcbo2p"].includes(component.type)) return /^N_(?:in|out)$/i.test(terminalId);
        if (component.type === "elcb4p") return /^(?:inN|outN)$/i.test(terminalId);
        if (component.type === "timer_panasonic") return terminalId === "L2";
        if (component.type === "variac1p") return /^N_(?:in|out)$/i.test(terminalId);
        return false;
      }

      function getCombinedBusbarPeReturn(comp) {
        const reachable = getReachableComponentsFromTerminal(comp, "PE_IN");
        let currentA = 0;
        let neutralReturnConnected = false;
        for (const { component, terminal } of reachable) {
          if (!isNeutralConductorTerminal(component, terminal.termId)) continue;
          neutralReturnConnected = true;
          if (getDef(component.type).isLabel && getLabelMode(component) === "active") {
            currentA += getLabelLoadCurrent(component);
          } else if (getDef(component.type).isLamp && terminal.termId === "N") {
            const status = getLampStatus(component);
            if (status.phaseActive) currentA += Math.max(0, Number(component.currentA) || 0);
          } else if (getDef(component.type).isSocket && terminal.termId === "N") {
            currentA += Math.max(0, Number(component.loadWatt) || 0) / (230 * getLabelPowerFactor(component));
          }
        }
        return { currentA, neutralReturnConnected };
      }

      function getCombinedBusbarNeutralCurrent(comp) {
        const reachableFromNeutral = getReachableComponentsFromTerminal(comp, "N_IN");
        const rcds = getCombinedBusbarRcds(comp);
        const activeLabelsByBreaker = getActiveLabelsByBreaker();
        const loadLabels = new Map();
        const directLoads = new Map();
        for (const { component, terminal } of reachableFromNeutral) {
          if (!getDef(component.type).isLamp || terminal.termId !== "N") continue;
          const status = getLampStatus(component);
          if (status.isLit) {
            directLoads.set(component.id, {
              current: status.currentA,
              phase: status.upstreamPhase || "R"
            });
          }
        }
        const addReachableLoads = (startComp, phaseTerminal) => {
          for (const { component, terminal } of getReachableComponentsFromTerminal(startComp, phaseTerminal)) {
            if (getDef(component.type).isLabel && getLabelMode(component) === "active") {
              loadLabels.set(component.id, component);
            } else if (["mcb1p", "mcb2p", "mcb3p", "mccb", "rcbo2p"].includes(component.type) &&
              /^(?:in|L_in)$/i.test(terminal.termId)) {
              for (const label of activeLabelsByBreaker.get(component.id) || []) {
                loadLabels.set(label.id, label);
              }
            }
          }
        };

        if (rcds.length) {
          for (const rcd of rcds) {
            for (const terminal of getDef(rcd.type).terminals.filter((item) =>
              /^(?:L_out|out[123]?)$/i.test(item.id)
            )) {
              addReachableLoads(rcd, terminal.id);
            }
          }
        } else {
          const sources = new Map(reachableFromNeutral
            .filter(({ component }) => ["pln_1p", "pln_3p", "transformer3p"].includes(component.type))
            .map(({ component }) => [component.id, component]));
          for (const source of sources.values()) {
            for (const terminal of getDef(source.type).terminals.filter((item) => /^L[123]$/i.test(item.id))) {
              addReachableLoads(source, terminal.id);
            }
          }
          if (sources.size === 0) {
            for (const { component } of reachableFromNeutral) {
              if (getDef(component.type).isLabel && getLabelMode(component) === "active") {
                loadLabels.set(component.id, component);
              }
            }
          }
        }

        const phaseCurrent = { R: 0, S: 0, T: 0 };
        for (const label of loadLabels.values()) {
          const labelSignals = getConnectedTerminalSourceSignals(label, "p");
          const connectedBreakers = getConnectedBreakersForLabel(label);
          const powered = ["R", "S", "T"].some((phase) => labelSignals.has(phase)) &&
            (connectedBreakers.length === 0 ||
              connectedBreakers.some((breaker) => isBreakerPoweredFromPlnOrSource(breaker)));
          if (!powered) continue;
          const current = getLabelLoadCurrent(label);
          const phase = getLabelPhase(label);
          if (phase === "3P") {
            phaseCurrent.R += current;
            phaseCurrent.S += current;
            phaseCurrent.T += current;
          } else if (phaseCurrent[phase] !== undefined) {
            phaseCurrent[phase] += current;
          }
        }
        for (const { current, phase } of directLoads.values()) {
          if (phase === "3P") {
            phaseCurrent.R += current;
            phaseCurrent.S += current;
            phaseCurrent.T += current;
          } else if (phaseCurrent[phase] !== undefined) {
            phaseCurrent[phase] += current;
          }
        }
        return getTransformerNeutralCurrent({ mode: "threePhase" }, phaseCurrent);
      }

      function getBusbarNeutralCurrent(comp) {
        if (comp.type === "busbar_n_pe") return getCombinedBusbarNeutralCurrent(comp);
        const phaseCurrent = { R: 0, S: 0, T: 0 };
        const directLoads = new Map();
        const loadLabels = new Map();
        const terminals = getDef(comp.type).terminals;
        for (const terminal of terminals) {
          for (const { component, terminal: connectedTerminal } of
            getReachableComponentsFromTerminal(comp, terminal.id)) {
            if (getDef(component.type).isLamp && connectedTerminal.termId === "N") {
              const status = getLampStatus(component);
              if (status.isLit) {
                directLoads.set(component.id, {
                  current: status.currentA,
                  phase: status.upstreamPhase || "R"
                });
              }
            } else if (getDef(component.type).isLabel && getLabelMode(component) === "active") {
              loadLabels.set(component.id, component);
            }
          }
        }
        for (const label of loadLabels.values()) {
          const connectedBreakers = getConnectedBreakersForLabel(label);
          if (!connectedBreakers.some((breaker) => isBreakerPoweredFromPlnOrSource(breaker))) continue;
          const phase = getLabelPhase(label);
          const current = getLabelLoadCurrent(label);
          if (phase === "3P") {
            phaseCurrent.R += current;
            phaseCurrent.S += current;
            phaseCurrent.T += current;
          } else if (phaseCurrent[phase] !== undefined) {
            phaseCurrent[phase] += current;
          }
        }
        for (const { current, phase } of directLoads.values()) {
          if (phase === "3P") {
            phaseCurrent.R += current;
            phaseCurrent.S += current;
            phaseCurrent.T += current;
          } else if (phaseCurrent[phase] !== undefined) {
            phaseCurrent[phase] += current;
          }
        }
        return getTransformerNeutralCurrent({ mode: "threePhase" }, phaseCurrent);
      }

      function runPuilAnalysis() {
        const issues = [];
        const byComp = {};
        const cascadeResult = runCascadedTripSimulation();
        issues.push(...cascadeResult.crossPhaseIssues);
        issues.push(...cascadeResult.timerIssues);
        const hasThreePhaseSource = state.components.some((comp) =>
          comp.type === "pln_3p" ||
          (comp.type === "transformer3p" && getTransformerConnection(comp).mode === "threePhase")
        );
        const phaseW = { R: 0, S: 0, T: 0 };
        const phaseVA = { R: 0, S: 0, T: 0 };
        let totalVA = 0;
        const activeLabelsByBreaker = getActiveLabelsByBreaker();
        const activeLabels = state.components.filter((comp) =>
          getDef(comp.type).isLabel && getLabelMode(comp) === "active"
        );
        const incomingLabels = state.components.filter((comp) =>
          getDef(comp.type).isLabel && getLabelMode(comp) === "incoming"
        );
        let hasRcdProtection = false;
        let hasGround = false;
        let loadCircuitCount = 0;

        for (const comp of state.components) {
          const def = getDef(comp.type);
          if (def.hasRcd) hasRcdProtection = true;
          if (def.isGround) hasGround = true;
          
          if (def.isGroundBusbar) {
            const earthOhm = Number(comp.earthResistanceOhm ?? 2.5);
            const hasSpdInPanel = state.components.some((c) => getDef(c.type).isSpd);
            const maxAllowedOhm = hasSpdInPanel ? 2.0 : 5.0;
            const name = comp.label || def.label;

            if (isNaN(earthOhm) || earthOhm <= 0) {
              issues.push({
                level: "err", compId: comp.id,
                title: `${name}: Nilai Tahanan Pembumian Tidak Valid`,
                desc: "Masukkan nilai tahanan pembumian lebih besar dari 0 Ω."
              });
              byComp[comp.id] = "err";
            } else if (earthOhm > 5.0) {
              issues.push({
                level: "err", compId: comp.id,
                title: `${name}: Tahanan Pembumian Terlalu Tinggi (${earthOhm.toFixed(2)} Ω)`,
                desc: `Nilai ${earthOhm.toFixed(2)} Ω melampaui batas maksimum PUIL 2020 (maks. 5,0 Ω). Perbaiki elektroda arde!`
              });
              byComp[comp.id] = "err";
            } else if (hasSpdInPanel && earthOhm > 2.0) {
              issues.push({
                level: "warn", compId: comp.id,
                title: `${name}: Tahanan Pembumian > 2,0 Ω dengan SPD (${earthOhm.toFixed(2)} Ω)`,
                desc: `Karena panel menggunakan SPD/Arrester, PUIL menyarankan tahanan pembumian ≤ 2,0 Ω (terukur ${earthOhm.toFixed(2)} Ω).`
              });
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            }
          }

          if (def.isTransformer) {
            const connection = getTransformerConnection(comp);
            if (connection.mode === "incomplete") {
              issues.push({
                level: "warn", compId: comp.id,
                title: `${comp.label || def.label}: Sambungan fasa belum lengkap`,
                desc: "Hubungkan L1, L2, L3 untuk mode 3 fasa, atau tepat satu fasa bersama N untuk mode 1 fasa 230 V."
              });
              byComp[comp.id] = "warn";
            }
          }

          if (def.isLabel && getLabelMode(comp) !== "active") continue;
          const linkedLabels = activeLabelsByBreaker.get(comp.id) || [];
          const breakerPowered = def.isBreaker && isBreakerPoweredFromPlnOrSource(comp);
          const lampStatus = def.isLamp ? getLampStatus(comp) : null;
          const variacStatus = def.isVariac ? getVariacStatus(comp) : null;
          const labelPowered = def.isLabel && getConnectedBreakersForLabel(comp)
            .some((breaker) => isBreakerPoweredFromPlnOrSource(breaker));
          const socketPowered = def.isSocket && hasClosedLoadCircuit(comp);
          const loadPowered = def.isBreaker
            ? breakerPowered
            : def.isLamp
              ? lampStatus.isLit
              : def.isLabel
                ? labelPowered
                : def.isSocket
                  ? socketPowered
                : def.isVariac
                  ? variacStatus.outputVoltage > 0
                  : false;
          const watt = !loadPowered || def.isSpd
            ? 0
            : def.isLabel
              ? getLabelLoadWatt(comp)
              : def.isLamp
                ? lampStatus.watt
                : def.isVariac
                  ? variacStatus.outputPower
                : def.isBreaker && linkedLabels.length
                  ? 0
                  : Number(comp.loadWatt) || 0;
          if (watt > 0) {
            const phase = def.isLamp
              ? lampStatus.upstreamPhase || "R"
              : def.isLabel ? getLabelPhase(comp) : comp.phase || "R";
            const apparentVA = watt / getLabelPowerFactor(comp);
            totalVA += apparentVA;
            if (phase === "3P" || (!def.isLabel && def.poles >= 3 && !isMcbAutoTrip(comp))) {
              const perPhase = watt / 3;
              const perPhaseVA = apparentVA / 3;
              phaseW.R += perPhase;
              phaseW.S += perPhase;
              phaseW.T += perPhase;
              phaseVA.R += perPhaseVA;
              phaseVA.S += perPhaseVA;
              phaseVA.T += perPhaseVA;
            } else if (phase === "S") {
              phaseW.S += watt;
              phaseVA.S += apparentVA;
            } else if (phase === "T") {
              phaseW.T += watt;
              phaseVA.T += apparentVA;
            } else {
              phaseW.R += watt;
              phaseVA.R += apparentVA;
            }
          }

          if (def.isBreaker && comp.type !== "mccb") {
            loadCircuitCount++;
            const ratingA = Number(comp.ratingA) || 16;
            const wireMm2 = String(comp.wireSizeMm2 || "2.5");
            const maxCableA = CABLE_MAX_AMP[wireMm2] || 20;
            const loadDetails = breakerPowered
              ? getMcbLoadDetails(comp, linkedLabels)
              : { loadA: 0, loadWatt: 0 };
            const loadA = loadDetails.loadA;
            const circuitWatt = linkedLabels.length
              ? linkedLabels.reduce((sum, label) => sum + getLabelLoadWatt(label), 0)
              : loadDetails.loadWatt;
            const name = comp.label || def.label;

            if (isMcbAutoTrip(comp) && !["mcb3p", "mccb"].includes(comp.type) && loadA > ratingA) {
              const alreadyTripped = comp.tripped === true &&
                comp.tripReason === "OVERLOAD" && comp.isOn === false;
              comp.isOn = false;
              comp.tripped = true;
              comp.tripReason = "OVERLOAD";
              if (!alreadyTripped) {
                showToast(`${name}: TRIP OVERLOAD — arus beban ${loadA.toFixed(2)} A melebihi rating ${ratingA} A.`);
              }
            }

            if (ratingA > maxCableA) {
              const msg = `Rating ${ratingA}A melebihi KHA kabel ${wireMm2} mm² (maks ${maxCableA}A) — risiko kabel panas!`;
              issues.push({ level: "err", compId: comp.id, title: `${name}: Kabel Kekecilan vs MCB`, desc: msg });
              byComp[comp.id] = "err";
            } else if (loadA > ratingA) {
              const msg = `Arus beban ${loadA.toFixed(2)}A (${Math.round(circuitWatt)}W) melebihi kapasitas ${ratingA}A.`;
              issues.push({ level: "err", compId: comp.id, title: `${name}: Beban Overload`, desc: msg });
              byComp[comp.id] = "err";
            } else if (loadA > ratingA * 0.8) {
              const msg = `Arus beban ${loadA.toFixed(2)}A sudah >80% dari kapasitas ${ratingA}A.`;
              issues.push({ level: "warn", compId: comp.id, title: `${name}: Beban Mendekati Batas`, desc: msg });
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            }
            if (isMcbAutoTrip(comp)) updateMcbProperties(comp, linkedLabels, loadA, circuitWatt);
          }

          if (def.isSocket && watt > 3520) {
            issues.push({
              level: "err", compId: comp.id,
              title: `${comp.label || "Stop Kontak"}: Melebihi 16A`,
              desc: `Beban ${watt}W melebihi kapasitas maksimal stop kontak 16A (3.520W).`
            });
            byComp[comp.id] = "err";
          }



          if (def.isLamp) {
            const lampStatus = getLampStatus(comp);
            if (lampStatus.phaseToPhase) {
              issues.push({
                level: "err", compId: comp.id,
                title: "Lampu: Salah Sambung Antar-Fasa (400 V)",
                desc: "Pin L dan N lampu terhubung ke dua fasa berbeda. Lampu dipadamkan untuk simulasi overvoltage 400 V."
              });
              byComp[comp.id] = "err";
            } else if (lampStatus.reversed) {
              issues.push({
                level: "warn", compId: comp.id,
                title: "Polaritas L/N Lampu terbalik",
                desc: "Fasa dan Netral lampu terpasang terbalik. Lampu tetap menyala hanya sebagai simulasi peringatan pemasangan."
              });
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            } else if (!lampStatus.isLit) {
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            }
          }

          if (def.isLabel) {
            const loadAmp = getLabelLoadCurrent(comp);
            const protectionA = getLabelProtectionRating(comp);
            const connectedBreakers = getConnectedBreakersForLabel(comp);
            if (connectedBreakers.length > 1) {
              issues.push({
                level: "warn", compId: comp.id,
                title: `${comp.label || "Beban"}: Proteksi Hulu Tidak Tunggal`,
                desc: "Label tersambung ke lebih dari satu pemutus. Periksa topologi kabel dan tentukan proteksi yang benar sebelum menggunakan hasil ini."
              });
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            }
            if (protectionA > 0 && loadAmp > protectionA) {
              issues.push({
                level: "err", compId: comp.id,
                title: `${comp.label || "Unit Beban"}: Over Kapasitas Proteksi`,
                desc: `Arus unit ${loadAmp.toFixed(2)}A melebihi rating proteksi ${protectionA}A pada tegangan ${Number(comp.loadVoltage) || Number(comp.supplyVoltage) || 230}V.`
              });
              byComp[comp.id] = "err";
            } else if (protectionA > 0 && loadAmp > protectionA * 0.8) {
              issues.push({
                level: "warn", compId: comp.id,
                title: `${comp.label || "Unit Beban"}: Mendekati Batas Proteksi`,
                desc: `Arus unit ${loadAmp.toFixed(2)}A sudah lebih dari 80% rating proteksi ${protectionA}A.`
              });
              if (!byComp[comp.id]) byComp[comp.id] = "warn";
            }
          }
        }

        const totalW = phaseW.R + phaseW.S + phaseW.T;
        for (const incoming of incomingLabels) {
          const sourceVoltage = Number(incoming.sourceVoltage) || 230;
          const sourceLimitA = Number(incoming.sourceLimitA) || 0;
          const estimatedSourceA = getIncomingSourceCurrent(sourceVoltage, phaseVA, totalVA);
          if (sourceLimitA > 0 && estimatedSourceA > sourceLimitA) {
            issues.push({
              level: "err", compId: incoming.id,
              title: `${incoming.label || "Incoming"}: Kapasitas Sumber Terlampaui`,
              desc: `Estimasi arus panel ${estimatedSourceA.toFixed(2)}A melebihi batas sumber ${sourceLimitA}A (${sourceVoltage}V).`
            });
            byComp[incoming.id] = "err";
          } else if (sourceLimitA > 0 && estimatedSourceA > sourceLimitA * 0.8) {
            issues.push({
              level: "warn", compId: incoming.id,
              title: `${incoming.label || "Incoming"}: Mendekati Batas Sumber`,
              desc: `Estimasi arus panel ${estimatedSourceA.toFixed(2)}A sudah lebih dari 80% batas sumber ${sourceLimitA}A.`
            });
            if (!byComp[incoming.id]) byComp[incoming.id] = "warn";
          }
        }

        let imbalance = 0;
        if (totalW > 0 && hasThreePhaseSource) {
          const avg = totalW / 3;
          const maxDev = Math.max(Math.abs(phaseW.R - avg), Math.abs(phaseW.S - avg), Math.abs(phaseW.T - avg));
          imbalance = Math.round((maxDev / avg) * 100);
          if (imbalance > 20) {
            issues.push({
              level: "warn", compId: null,
              title: `Ketidakseimbangan Fasa R-S-T (${imbalance}%)`,
              desc: `Selisih beban antar fasa melebihi 20% (R: ${Math.round(phaseW.R)}W, S: ${Math.round(phaseW.S)}W, T: ${Math.round(phaseW.T)}W).`
            });
          }
        }

        if (loadCircuitCount > 0 && !hasRcdProtection) {
          issues.push({
            level: "info", compId: null,
            title: "Rekomendasi Proteksi Arus Bocor (RCCB / RCBO 30mA)",
            desc: "Sesuai PUIL, sirkit stop kontak & area lembap sangat disarankan dilengkapi RCCB atau RCBO 30mA."
          });
        }
        if (state.components.length > 0 && !hasGround) {
          issues.push({
            level: "info", compId: null,
            title: "Terminal Grounding (PE) Belum Terpasang",
            desc: "Tambahkan komponen Grounding (PE) untuk sistem pembumian panel."
          });
        }
        const phaseCurrent = {
          R: phaseVA.R / 230,
          S: phaseVA.S / 230,
          T: phaseVA.T / 230
        };
        const combinedBusbars = {};
        for (const comp of state.components.filter((item) => item.type === "busbar_n_pe")) {
          const nominalA = Math.max(1, Number(comp.busbarRatingA) || 63);
          const neutralResistance = Math.max(0, Number(comp.neutralResistanceOhm) || 0.15);
          const earthResistance = Number(comp.earthResistanceOhm ?? 2.5);
          const faultCurrent = Math.max(0, Number(comp.faultCurrentA) || 0);
          const neutralCurrent = getCombinedBusbarNeutralCurrent(comp);
          const peReturn = getCombinedBusbarPeReturn(comp);
          const rcds = getCombinedBusbarRcds(comp);
          const rcdDownstream = rcds.length > 0;
          const crossBonded = areCombinedBusbarNodesBonded(comp);
          const penLinked = comp.linkPen === true;
          const simulatedPeReturnCurrent = Math.max(
            peReturn.currentA,
            crossBonded || (penLinked && rcdDownstream) ? neutralCurrent : 0
          );
          const residualCurrent = Math.max(faultCurrent, simulatedPeReturnCurrent);
          const neutralVoltage = neutralCurrent * neutralResistance;
          const touchVoltage = residualCurrent * Math.max(0, earthResistance || 0);
          const invalidEarth = !Number.isFinite(earthResistance) || earthResistance <= 0;

          combinedBusbars[comp.id] = {
            neutralCurrent,
            nominalA,
            neutralResistance,
            neutralVoltage,
            earthResistance,
            faultCurrent,
            peReturnCurrent: simulatedPeReturnCurrent,
            touchVoltage,
            crossBonded,
            peReturnCurrent: peReturn.currentA,
            neutralReturnThroughPe: peReturn.neutralReturnConnected,
            penLinked,
            rcdDownstream,
            rcdIds: rcds.map((item) => item.id)
          };

          if (neutralCurrent > nominalA) {
            issues.push({
              level: "warn", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Arus Netral Melebihi Rating`,
              desc: `Estimasi arus netral ${neutralCurrent.toFixed(2)} A melebihi rating busbar ${nominalA} A.`
            });
            if (!byComp[comp.id]) byComp[comp.id] = "warn";
          }
          if (neutralVoltage > 5) {
            issues.push({
              level: "warn", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Tegangan Netral Tinggi`,
              desc: `Estimasi jatuh tegangan netral ${neutralVoltage.toFixed(2)} V melebihi 5 V. Periksa panjang dan sambungan konduktor netral.`
            });
            if (!byComp[comp.id]) byComp[comp.id] = "warn";
          }
          if (invalidEarth || earthResistance > 5) {
            issues.push({
              level: "err", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Tahanan Arde Tidak Memenuhi`,
              desc: invalidEarth
                ? "Masukkan nilai tahanan arde yang lebih besar dari 0 Ω."
                : `Tahanan arde ${earthResistance.toFixed(2)} Ω melampaui batas acuan instalasi umum 5,0 Ω.`
            });
            byComp[comp.id] = "err";
          } else if (state.components.some((item) => getDef(item.type).isSpd) && earthResistance > 2) {
            issues.push({
              level: "warn", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Tahanan Arde di Atas Acuan SPD`,
              desc: `Tahanan arde ${earthResistance.toFixed(2)} Ω berada di atas acuan 2,0 Ω yang digunakan aplikasi untuk instalasi dengan SPD.`
            });
            if (!byComp[comp.id]) byComp[comp.id] = "warn";
          }
          if (residualCurrent > 0 && touchVoltage > 50) {
            issues.push({
              level: "err", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Bahaya Tegangan Sentuh`,
              desc: `Estimasi tegangan sentuh ${touchVoltage.toFixed(1)} V melebihi acuan 50 V AC pada arus gangguan/residual simulasi ${residualCurrent.toFixed(2)} A.`
            });
            byComp[comp.id] = "err";
          }
          if (crossBonded || peReturn.neutralReturnConnected || (penLinked && rcdDownstream)) {
            issues.push({
              level: "err", compId: comp.id,
              title: `${comp.label || "Busbar N+PE"}: Pelanggaran Isolasi N–PE`,
              desc: crossBonded
                ? "Terdeteksi jalur kabel yang menghubungkan kolom N dan PE. Kolom busbar harus tetap terisolasi."
                : peReturn.neutralReturnConnected
                  ? `Terdeteksi jalur netral atau beban kembali melalui busbar PE${peReturn.currentA > 0 ? ` (estimasi ${peReturn.currentA.toFixed(2)} A)` : ""}.`
                  : "Link PEN diaktifkan pada busbar yang terhubung ke sisi keluaran RCCB/RCBO. PEN hanya boleh dipisah sebelum proteksi arus bocor."
            });
            byComp[comp.id] = "err";
          }

          if (crossBonded || peReturn.neutralReturnConnected || (penLinked && rcdDownstream)) {
            for (const rcd of rcds) {
              const thresholdMa = Math.max(10, Number(rcd.rcdMa) || 30);
              if (residualCurrent * 1000 < thresholdMa) continue;
              if (rcd.tripReason !== "N_PE_CROSS_BOND") {
                pushHistory();
                showToast(`${getDef(rcd.type).label}: TRIP — arus gangguan N–PE melewati sensitivitas ${thresholdMa} mA.`);
              }
              rcd.isOn = false;
              rcd.tripped = true;
              rcd.tripReason = "N_PE_CROSS_BOND";
            }
          }
        }
        state.puilResult = {
          issues, byComp, phaseW, phaseVA, phaseCurrent, combinedBusbars,
          totalVA, totalW, imbalance, hasThreePhaseSource
        };
        state.connectionIssues = analyzeWireConnections();

        for (const wire of state.wires) {
          const section = Number(wire.section || "2.5");
          if (section < 6) continue;
          const preset = CABLE_BENDING_PRESETS[String(wire.section || "2.5")] || CABLE_BENDING_PRESETS["6"];
          const targetRadius = Number(wire.targetRadius) || preset.targetRadius;
          const naturalPath = buildNaturalWirePath(wire.points, targetRadius);
          if (naturalPath.minRatio < 0.6) {
            const wireLabel = wire.code
              || (wire.color === "PE" ? "PE" : wire.color === "#2563eb" ? "N" : wire.color === "#111827" ? "R" : wire.color === "#92400e" ? "S" : wire.color === "#64748b" ? "T" : "Jalur Kabel");
            issues.push({
              level: "warn",
              title: `Tekukan kabel terlalu tajam pada jalur ${wireLabel}`,
              desc: "Tekukan kabel terlalu tajam pada jalur [Kode/Warna Kabel] (di bawah standar minimum bending radius). Peringatan ini bersifat edukatif dan tidak memutus aliran listrik."
            });
          }
        }
        state.puilResult = {
          issues, byComp, phaseW, phaseVA, phaseCurrent, combinedBusbars,
          totalVA, totalW, imbalance, hasThreePhaseSource
        };

        // Update Top Checks Strip
        const nErr = issues.filter((i) => i.level === "err").length;
        const nWarn = issues.filter((i) => i.level === "warn").length;
        const nInfo = issues.filter((i) => i.level === "info").length;

        const bErr = document.getElementById("badgeErr");
        const bWarn = document.getElementById("badgeWarn");
        const bInfo = document.getElementById("badgeInfo");
        const bOk = document.getElementById("badgeOk");
        const bConnections = document.getElementById("badgeConnections");

        bErr.textContent = `⛔ ${nErr} Bahaya`;
        bWarn.textContent = `⚠️ ${nWarn} Peringatan`;
        bInfo.textContent = `ℹ️ ${nInfo} Info`;
        bErr.style.display = nErr > 0 ? "inline-flex" : "none";
        bWarn.style.display = nWarn > 0 ? "inline-flex" : "none";
        bInfo.style.display = nInfo > 0 ? "inline-flex" : "none";
        bOk.style.display = issues.length === 0 ? "inline-flex" : "none";
        bOk.textContent = "✅ Tidak ada isu terdeteksi";
        const nConnectionIssues = state.connectionIssues.length;
        bConnections.textContent = state.wires.length === 0
          ? "🔌 Cek koneksi: belum ada kabel"
          : nConnectionIssues > 0
            ? `🔌 ${nConnectionIssues} jalur perlu ditinjau`
            : "🔌 Tidak terdeteksi kabel lepas";
        bConnections.classList.toggle("warn", nConnectionIssues > 0);
        bConnections.classList.toggle("info", nConnectionIssues === 0);

        document.getElementById("topR").textContent = Math.round(phaseW.R) + "W";
        document.getElementById("topS").textContent = Math.round(phaseW.S) + "W";
        document.getElementById("topT").textContent = Math.round(phaseW.T) + "W";
        document.getElementById("topTotal").textContent = (totalW / 1000).toFixed(2) + " kW";
        const imbEl = document.getElementById("topImb");
        document.getElementById("topImbLabel").textContent = hasThreePhaseSource ? "Imbalance:" : "Sistem:";
        imbEl.textContent = hasThreePhaseSource ? `${imbalance}%` : "Sistem 1 Fasa (N/A)";
        imbEl.style.color = hasThreePhaseSource ? (imbalance > 20 ? "#fbbf24" : "#86efac") : "#94a3b8";

        renderIssuesDrawer();
      }

      function renderIssuesDrawer() {
        const { issues } = state.puilResult;
        const puilItems = issues.length
          ? issues.map((it) => `
            <div class="issue-item ${it.level}" data-focus-comp="${it.compId || ""}">
              <div class="issue-title">${it.level === "err" ? "⛔" : it.level === "warn" ? "⚠️" : "ℹ️"} ${escapeXml(it.title)}</div>
              <div class="issue-desc">${escapeXml(it.desc)}</div>
            </div>
          `).join("")
          : `<div class="issue-item info"><div class="issue-title">✅ Tidak ada isu terdeteksi pada pemeriksaan ini.</div></div>`;
        const connectionItems = state.connectionIssues.length
          ? state.connectionIssues.map((it) => `
            <div class="issue-item ${it.level}" data-focus-wire="${escapeXml(it.wireId)}">
              <div class="issue-title">⚠️ ${escapeXml(it.title)}</div>
              <div class="issue-desc">${escapeXml(it.desc)}</div>
            </div>
          `).join("")
          : `<div class="issue-item info"><div class="issue-title">${state.wires.length ? "Tidak terdeteksi ujung kabel yang lepas." : "Belum ada kabel untuk diperiksa."}</div></div>`;
        issuesDrawer.innerHTML = `
          <div class="issue-section-heading">Pemeriksaan PUIL</div>
          <div class="issue-disclaimer">Pemeriksaan otomatis ini terbatas dan bersifat indikatif. Hasilnya bukan sertifikasi atau pengganti pemeriksaan tenaga kompeten dan ketentuan terbaru.</div>
          ${puilItems}
          <div class="issue-section-heading">Pemeriksaan Koneksi Gambar (indikasi)</div>
          ${connectionItems}
        `;

        issuesDrawer.querySelectorAll(".issue-item").forEach((card) => {
          card.addEventListener("click", () => {
            const cid = card.getAttribute("data-focus-comp");
            const wid = card.getAttribute("data-focus-wire");
            if (cid) {
              state.multiSelection = [cid];
              state.selected = { kind: "comp", id: cid };
              issuesDrawer.classList.remove("open");
              renderAll();
            } else if (wid) {
              state.multiSelection = [];
              state.selected = { kind: "wire", id: wid };
              issuesDrawer.classList.remove("open");
              renderAll();
            }
          });
        });
      }

      /* =========================================================
         9. RENDER LAYERS (PANEL BOX, DIN RAIL, WIRES, COMPONENTS)
         ========================================================= */
      function renderPanelBoxes() {
        panelBoxLayer.innerHTML = "";
        for (const box of state.panelBoxes) {
          const isSel = state.selected && state.selected.kind === "panel" && state.selected.id === box.id;
          const g = el("g", { class: "comp-group", "data-panel-id": box.id }, panelBoxLayer);

          const strokeCol = isSel ? "#3b82f6" : (state.darkCanvas ? "#64748b" : "#475569");
          const fillCol = state.darkCanvas ? "rgba(30,41,59,0.28)" : "rgba(241,245,249,0.48)";

          // Isi kotak tembus klik agar area kerja di dalam panel tetap bebas diklik
          el("rect", {
            x: box.x, y: box.y, width: box.w, height: box.h, rx: 6,
            fill: fillCol, stroke: strokeCol,
            "stroke-width": isSel ? 2.4 : 1.8,
            "stroke-dasharray": "10 6",
            "pointer-events": "none"
          }, g);

          // Garis tepi transparan selebar 14px agar mudah dipilih/digeser dari bingkainya
          el("rect", {
            x: box.x, y: box.y, width: box.w, height: box.h, rx: 6,
            fill: "none", stroke: "transparent", "stroke-width": 14,
            "pointer-events": "stroke"
          }, g);

          // Top Tab Header (untuk geser mudah)
          const cmW = Math.round(box.w / 10);
          const cmH = Math.round(box.h / 10);
          const tabText = `${box.label || "PANEL BOX"} • ${cmW}×${cmH} cm (${cmW * 10}×${cmH * 10} mm)`;
          const tabW = Math.max(190, tabText.length * 6.3 + 20);

          el("rect", {
            x: box.x, y: box.y - 22, width: tabW, height: 22, rx: 4,
            fill: isSel ? "#2563eb" : "#334155"
          }, g);
          const txt = el("text", {
            x: box.x + 9, y: box.y - 7.5,
            fill: "#ffffff", "font-size": 10, "font-weight": 700
          }, g);
          txt.textContent = tabText;

          // 8 Resize Handles (hanya saat terpilih & otomatis hilang saat export)
          if (isSel) {
            const pts = [
              { dir: "nw", hx: box.x, hy: box.y },
              { dir: "n", hx: box.x + box.w / 2, hy: box.y },
              { dir: "ne", hx: box.x + box.w, hy: box.y },
              { dir: "e", hx: box.x + box.w, hy: box.y + box.h / 2 },
              { dir: "se", hx: box.x + box.w, hy: box.y + box.h },
              { dir: "s", hx: box.x + box.w / 2, hy: box.y + box.h },
              { dir: "sw", hx: box.x, hy: box.y + box.h },
              { dir: "w", hx: box.x, hy: box.y + box.h / 2 }
            ];
            for (const p of pts) {
              el("rect", {
                class: "resize-handle panel-handle",
                "data-panel-resize": box.id,
                "data-dir": p.dir,
                x: p.hx - 5, y: p.hy - 5, width: 10, height: 10, rx: 2,
                fill: "#3b82f6", stroke: "#ffffff", "stroke-width": 1.5
              }, g);
            }
          }
        }
      }

      function renderDinRails() {
        dinRailLayer.innerHTML = "";
        for (const rail of state.dinRails) {
          const isSel = state.selected && state.selected.kind === "din" && state.selected.id === rail.id;
          const isVert = rail.orientation === "vertical";
          const rw = isVert ? 32 : rail.length;
          const rh = isVert ? rail.length : 32;

          const g = el("g", { class: "comp-group", "data-din-id": rail.id }, dinRailLayer);

          el("rect", {
            x: rail.x, y: rail.y, width: rw, height: rh, rx: 3,
            fill: isVert ? "url(#dinRailVertGrad)" : "url(#dinRailGrad)",
            stroke: isSel ? "#3b82f6" : "#64748b",
            "stroke-width": isSel ? 2.2 : 1.2
          }, g);

          // Slot Lubang Sekrup DIN Rail
          const count = Math.floor((rail.length - 30) / 36);
          for (let i = 0; i < count; i++) {
            const offset = 20 + i * 36;
            if (!isVert) {
              el("rect", { x: rail.x + offset, y: rail.y + 13, width: 16, height: 6, rx: 3, fill: "#475569", opacity: 0.6 }, g);
            } else {
              el("rect", { x: rail.x + 13, y: rail.y + offset, width: 6, height: 16, rx: 3, fill: "#475569", opacity: 0.6 }, g);
            }
          }

          // Label DIN Rail
          const lbl = el("text", {
            x: rail.x + 6, y: rail.y - 5,
            fill: state.darkCanvas ? "#94a3b8" : "#475569",
            "font-size": 9.5, "font-weight": 700
          }, g);
          lbl.textContent = `${rail.label || "DIN RAIL"} (${Math.round(rail.length / 10)} cm)`;

          // 2 Handle Ujung untuk Memanjangkan / Memendekkan
          if (isSel) {
            const h1 = isVert ? { x: rail.x + 16, y: rail.y } : { x: rail.x, y: rail.y + 16 };
            const h2 = isVert ? { x: rail.x + 16, y: rail.y + rail.length } : { x: rail.x + rail.length, y: rail.y + 16 };
            el("circle", {
              class: "resize-handle", "data-din-resize": rail.id, "data-end": "start",
              cx: h1.x, cy: h1.y, r: 6, fill: "#3b82f6", stroke: "#ffffff", "stroke-width": 1.8
            }, g);
            el("circle", {
              class: "resize-handle", "data-din-resize": rail.id, "data-end": "end",
              cx: h2.x, cy: h2.y, r: 6, fill: "#3b82f6", stroke: "#ffffff", "stroke-width": 1.8
            }, g);
          }
        }
      }

      function renderWires() {
        wireLayer.innerHTML = "";
        for (const w of state.wires) {
          if (!w.points || w.points.length < 2) continue;
          const isSel = state.selected && state.selected.kind === "wire" && state.selected.id === w.id;
          const ptsStr = w.points.map((p) => `${p.x},${p.y}`).join(" ");
          const targetRadius = Number(w.targetRadius) || (CABLE_BENDING_PRESETS[w.section] && CABLE_BENDING_PRESETS[w.section].targetRadius) || 12;
          const naturalPath = buildNaturalWirePath(w.points, targetRadius);
          w._bendStatus = { minRatio: naturalPath.minRatio, targetRadius };
          const g = el("g", { "data-wire-id": w.id }, wireLayer);

          if (isSel) {
            el("path", {
              d: naturalPath.d, fill: "none", stroke: "#3b82f6",
              "stroke-width": (w.width || 3) + 5, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.45
            }, g);
          }

          if (w.color === "PE") {
            el("path", {
              d: naturalPath.d, fill: "none", stroke: "#eab308",
              "stroke-width": w.width || 3, "stroke-linecap": "round", "stroke-linejoin": "round"
            }, g);
            el("path", {
              d: naturalPath.d, fill: "none", stroke: "#16a34a",
              "stroke-width": w.width || 3, "stroke-dasharray": "8 8",
              "stroke-linecap": "round", "stroke-linejoin": "round"
            }, g);
          } else {
            el("path", {
              d: naturalPath.d, fill: "none", stroke: w.color || "#111827",
              "stroke-width": w.width || 3, "stroke-linecap": "round", "stroke-linejoin": "round"
            }, g);
          }

          el("path", {
            d: naturalPath.d, fill: "none", stroke: "rgba(255,255,255,0.22)",
            "stroke-width": Math.max(0.8, (w.width || 3) * 0.28),
            "stroke-linecap": "round", "stroke-linejoin": "round",
            "pointer-events": "none"
          }, g);

          // Hit Area (otomatis dihapus saat export)
          // TUGAS 1 — stroke-width dibagi zoom agar selalu ~9 px di layar
          const isEnergized = w.points.some((pt, i) => i > 0 && state.components.some(c => c.id === pt.compId && c.isOn !== false));
          const wireClass = isEnergized ? "wire-energized" : "";
          el("path", {
            class: `wire-hit ${wireClass}`.trim(), "data-wire-hit": w.id,
            d: naturalPath.d, fill: "none", stroke: "transparent",
            "stroke-width": getHitToleranceWorld(),
            "pointer-events": "all"
          }, g);

          // Badge Nomor Kabel (jika diisi, misal W1)
          if (w.code) {
            const midIdx = Math.floor((w.points.length - 1) / 2);
            const p1 = w.points[midIdx];
            const p2 = w.points[midIdx + 1] || p1;
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            const bw = Math.max(24, w.code.length * 6.5 + 8);
            el("rect", {
              x: mx - bw / 2, y: my - 8, width: bw, height: 15, rx: 4,
              fill: "#fef08a", stroke: "#ca8a04", "stroke-width": 1
            }, g);
            const t = el("text", {
              x: mx, y: my + 3, "text-anchor": "middle",
              fill: "#713f12", "font-size": 8.5, "font-weight": 800,
              "font-family": "'JetBrains Mono', monospace"
            }, g);
            t.textContent = w.code;
          }
        }
        renderWireIntersectionMarkers();

        const selectedWire = state.selected && state.selected.kind === "wire"
          ? state.wires.find((wire) => wire.id === state.selected.id)
          : null;
        if (selectedWire && selectedWire.points.length > 2) {
          const handleLayer = el("g", { class: "wire-edit-handles" }, wireLayer);
          for (let i = 1; i < selectedWire.points.length - 1; i++) {
            const point = selectedWire.points[i];
            const handle = el("circle", {
              class: "wire-vertex-handle",
              "data-wire-vertex": selectedWire.id,
              "data-wire-index": i,
              cx: point.x,
              cy: point.y,
              r: 6.5,
              fill: "#ffffff",
              stroke: "#2563eb",
              "stroke-width": 2,
              "pointer-events": "all"
            }, handleLayer);
            const title = el("title", {}, handle);
            title.textContent = "Seret untuk mengubah siku kabel";
          }
        }
      }

      function renderWireIntersectionMarkers() {
        const markers = new Map();
        const wires = state.wires.filter((wire) => wire.points && wire.points.length > 1);
        const endpoints = (wire) => [wire.points[0], wire.points[wire.points.length - 1]];

        function pointNearSegment(point, start, end) {
          if (start.y === end.y) {
            const x = Math.max(Math.min(start.x, end.x), Math.min(Math.max(start.x, end.x), point.x));
            return Math.abs(point.y - start.y) <= 4 ? { x, y: start.y } : null;
          }
          if (start.x === end.x) {
            const y = Math.max(Math.min(start.y, end.y), Math.min(Math.max(start.y, end.y), point.y));
            return Math.abs(point.x - start.x) <= 4 ? { x: start.x, y } : null;
          }
          return null;
        }

        function addMarker(point, kind, color) {
          const x = Math.round(point.x);
          const y = Math.round(point.y);
          const key = `${x},${y}`;
          const current = markers.get(key);
          if (!current || kind === "junction") markers.set(key, { x, y, kind, color });
        }

        for (let i = 0; i < wires.length; i++) {
          for (let j = i + 1; j < wires.length; j++) {
            const first = wires[i];
            const second = wires[j];
            for (const endpoint of endpoints(first)) {
              for (let k = 0; k < second.points.length - 1; k++) {
                const point = pointNearSegment(endpoint, second.points[k], second.points[k + 1]);
                if (point) addMarker(point, "junction", first.color);
              }
            }
            for (const endpoint of endpoints(second)) {
              for (let k = 0; k < first.points.length - 1; k++) {
                const point = pointNearSegment(endpoint, first.points[k], first.points[k + 1]);
                if (point) addMarker(point, "junction", second.color);
              }
            }

            for (let a = 0; a < first.points.length - 1; a++) {
              const a1 = first.points[a], a2 = first.points[a + 1];
              for (let b = 0; b < second.points.length - 1; b++) {
                const b1 = second.points[b], b2 = second.points[b + 1];
                const aHorizontal = a1.y === a2.y;
                const bHorizontal = b1.y === b2.y;
                if (aHorizontal === bHorizontal) continue;
                const horizontalStart = aHorizontal ? a1 : b1;
                const horizontalEnd = aHorizontal ? a2 : b2;
                const verticalStart = aHorizontal ? b1 : a1;
                const verticalEnd = aHorizontal ? b2 : a2;
                const x = verticalStart.x;
                const y = horizontalStart.y;
                if (x < Math.min(horizontalStart.x, horizontalEnd.x) ||
                  x > Math.max(horizontalStart.x, horizontalEnd.x) ||
                  y < Math.min(verticalStart.y, verticalEnd.y) ||
                  y > Math.max(verticalStart.y, verticalEnd.y)) continue;

                const connected = endpoints(first).concat(endpoints(second))
                  .some((point) => Math.hypot(point.x - x, point.y - y) <= 4);
                const horizontalWire = aHorizontal ? first : second;
                const sameNet = first.color === second.color;
                addMarker({ x, y }, connected || sameNet ? "junction" : "crossing", horizontalWire.color);
              }
            }
          }
        }

        const markerLayer = el("g", { class: "wire-intersection-markers", "pointer-events": "none" }, wireLayer);
        const background = state.darkCanvas ? "#0f172a" : "#f8fafc";
        for (const marker of markers.values()) {
          if (marker.kind === "junction") {
            const circle = el("circle", {
              class: "wire-junction-marker",
              cx: marker.x, cy: marker.y, r: 4.5,
              fill: marker.color === "PE" ? "#16a34a" : marker.color || "#111827",
              stroke: background, "stroke-width": 2
            }, markerLayer);
            const title = el("title", {}, circle);
            title.textContent = "Sambungan kabel";
          } else {
            const halo = el("circle", {
              cx: marker.x, cy: marker.y, r: 7, fill: background
            }, markerLayer);
            const title = el("title", {}, halo);
            title.textContent = "Persilangan tanpa sambungan";
            el("path", {
              d: `M ${marker.x - 7} ${marker.y} Q ${marker.x} ${marker.y - 8} ${marker.x + 7} ${marker.y}`,
              fill: "none",
              stroke: marker.color === "PE" ? "#16a34a" : marker.color || "#111827",
              "stroke-width": 3,
              "stroke-linecap": "round"
            }, markerLayer);
          }
        }
      }

      function drawMetallicScrew(parent, cx, cy, r = 5.5) {
        el("circle", { cx, cy, r: r + 1.4, fill: "#cbd5e1", stroke: "#94a3b8", "stroke-width": 0.8 }, parent);
        el("circle", { cx, cy, r, fill: "url(#actiScrewGrad)", stroke: "#475569", "stroke-width": 0.8 }, parent);
        el("line", { x1: cx - r * 0.65, y1: cy, x2: cx + r * 0.65, y2: cy, stroke: "#334155", "stroke-width": 1.3 }, parent);
        el("line", { x1: cx, y1: cy - r * 0.65, x2: cx, y2: cy + r * 0.65, stroke: "#334155", "stroke-width": 1.3 }, parent);
      }

      function renderComponents() {
        componentLayer.innerHTML = "";

        for (const comp of state.components) {
          const def = getDef(comp.type);
          const { width, height } = getCompSize(comp);
          const rot = ((comp.rotation || 0) % 360 + 360) % 360;
          const isSel = (state.selected && state.selected.kind === "comp" && state.selected.id === comp.id)
            || state.multiSelection.includes(comp.id);
          const issueLevel = state.puilResult.byComp[comp.id];

          const outerG = el("g", {
            class: "comp-group",
            "data-comp-id": comp.id,
            transform: `translate(${comp.x}, ${comp.y})`
          }, componentLayer);

          const bodyG = el("g", {
            transform: rot !== 0 ? `rotate(${rot}, ${width / 2}, ${height / 2})` : null
          }, outerG);

          // 1. MCB 1P (Schneider Electric Acti9 iC60N)
          if (comp.type === "mcb1p") {
            const isOn = comp.isOn !== false;
            el("rect", { x: 13, y: 0, width: 14, height: 5, rx: 1.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": 0.7 }, bodyG);
            el("rect", { x: 13, y: 105, width: 14, height: 5, rx: 1.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": 0.7 }, bodyG);
            el("rect", { x: 2, y: 4, width: 36, height: 102, rx: 3, fill: "url(#actiBodyGrad)", stroke: "#94a3b8", "stroke-width": 1.3 }, bodyG);
            drawMetallicScrew(bodyG, 20, 14, 5);
            drawMetallicScrew(bodyG, 20, 96, 5);

            // Faceplate Schneider Acti9
            el("rect", { x: 3, y: 24, width: 34, height: 34, fill: "#ffffff", stroke: "#e2e8f0", "stroke-width": 0.8 }, bodyG);
            const s1 = el("text", { x: 20, y: 32.5, "text-anchor": "middle", fill: "#009530", "font-size": 6.2, "font-weight": 800 }, bodyG);
            s1.textContent = "Schneider";
            const s2 = el("text", { x: 20, y: 38.5, "text-anchor": "middle", fill: "#009530", "font-size": 4.8, "font-weight": 700 }, bodyG);
            s2.textContent = "Electric";

            const a1 = el("text", { x: 12, y: 46, "text-anchor": "middle", fill: "#475569", "font-size": 5, "font-weight": 800 }, bodyG);
            a1.textContent = "Acti9";
            const a2 = el("text", { x: 12, y: 52.5, "text-anchor": "middle", fill: "#0f172a", "font-size": 5.5, "font-weight": 800 }, bodyG);
            a2.textContent = `${comp.curve || "C"}${comp.ratingA || 16}`;

            // Mini QR Code dekoratif
            el("rect", { x: 23, y: 41.5, width: 10, height: 10, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 0.5 }, bodyG);
            el("rect", { x: 24.5, y: 43, width: 2.5, height: 2.5, fill: "#1e293b" }, bodyG);
            el("rect", { x: 29, y: 43, width: 2.5, height: 2.5, fill: "#1e293b" }, bodyG);
            el("rect", { x: 24.5, y: 47.5, width: 2.5, height: 2.5, fill: "#1e293b" }, bodyG);
            el("rect", { x: 28, y: 46.5, width: 3.5, height: 3.5, fill: "#1e293b" }, bodyG);

            // Tuas Interaktif ON/OFF
            const leverG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 7, y: 61, width: 26, height: 24, rx: 3, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 0.9 }, leverG);
            if (isOn) {
              el("rect", { x: 6, y: 63, width: 28, height: 10, rx: 2, fill: "#334155", stroke: "#0f172a", "stroke-width": 0.8 }, leverG);
              el("rect", { x: 9, y: 75, width: 22, height: 8, rx: 1.5, fill: "#dc2626" }, leverG);
              const wt = el("text", { x: 20, y: 81, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.4, "font-weight": 800 }, leverG);
              wt.textContent = "I-ON";
            } else {
              el("rect", { x: 9, y: 63, width: 22, height: 8, rx: 1.5, fill: "#16a34a" }, leverG);
              const wt = el("text", { x: 20, y: 69, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.2, "font-weight": 800 }, leverG);
              wt.textContent = "O-OFF";
              el("rect", { x: 6, y: 73, width: 28, height: 10, rx: 2, fill: "#334155", stroke: "#0f172a", "stroke-width": 0.8 }, leverG);
            }
          }

          // 2. MCB 2P & MCB 3P (Schneider Domae Baru — Tuas Oranye)
          else if (comp.type === "mcb2p" || comp.type === "mcb3p") {
            const isOn = comp.isOn !== false;
            const poles = comp.type === "mcb2p" ? 2 : 3;
            el("rect", { x: 2, y: 4, width: width - 4, height: 102, rx: 4, fill: "url(#actiBodyGrad)", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            for (let p = 0; p < poles; p++) {
              const bx = 20 + p * 30;
              drawMetallicScrew(bodyG, bx, 14, 5.2);
              drawMetallicScrew(bodyG, bx, 96, 5.2);
            }

            el("rect", { x: 3, y: 24, width: width - 6, height: 34, fill: "#ffffff", stroke: "#e2e8f0", "stroke-width": 0.8 }, bodyG);
            const s1 = el("text", { x: 24, y: 33, "text-anchor": "middle", fill: "#009530", "font-size": 6.8, "font-weight": 800 }, bodyG);
            s1.textContent = "Schneider";
            const s2 = el("text", { x: 24, y: 39, "text-anchor": "middle", fill: "#009530", "font-size": 5, "font-weight": 700 }, bodyG);
            s2.textContent = "Electric";
            el("rect", { x: 46, y: 29, width: width - 54, height: 3, rx: 1, fill: "#009530" }, bodyG);

            const d1 = el("text", { x: 18, y: 47.5, "text-anchor": "middle", fill: "#475569", "font-size": 5.5, "font-weight": 800 }, bodyG);
            d1.textContent = "Domae";
            const d2 = el("text", { x: 18, y: 54.5, "text-anchor": "middle", fill: "#0f172a", "font-size": 6, "font-weight": 800 }, bodyG);
            d2.textContent = `${comp.curve || "C"}${comp.ratingA || (poles === 2 ? 16 : 32)}`;

            // Ikon Rumah Hijau Domae
            el("rect", { x: 34, y: 43, width: 12, height: 12, rx: 2, fill: "#009530" }, bodyG);
            el("polyline", { points: "36.5,49 40,45.5 43.5,49", fill: "none", stroke: "#ffffff", "stroke-width": 1.2 }, bodyG);
            el("rect", { x: 37.5, y: 49, width: 5, height: 4, fill: "none", stroke: "#ffffff", "stroke-width": 1.1 }, bodyG);

            // Tuas Oranye Domae
            const leverG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 7, y: 61, width: width - 14, height: 24, rx: 3, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 0.9 }, leverG);
            if (isOn) {
              el("rect", { x: 6, y: 63, width: width - 12, height: 10.5, rx: 2.5, fill: "url(#domaeOrangeGrad)", stroke: "#c2410c", "stroke-width": 0.8 }, leverG);
              el("rect", { x: 12, y: 75, width: width - 24, height: 7.5, rx: 1.5, fill: "#dc2626" }, leverG);
              const wt = el("text", { x: width / 2, y: 80.8, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.5, "font-weight": 800 }, leverG);
              wt.textContent = "I — ON";
            } else {
              el("rect", { x: 12, y: 63, width: width - 24, height: 7.5, rx: 1.5, fill: "#16a34a" }, leverG);
              const wt = el("text", { x: width / 2, y: 68.8, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.5, "font-weight": 800 }, leverG);
              wt.textContent = "O — OFF";
              el("rect", { x: 6, y: 72.5, width: width - 12, height: 10.5, rx: 2.5, fill: "url(#domaeOrangeGrad)", stroke: "#c2410c", "stroke-width": 0.8 }, leverG);
            }
          }

          // 3. MCCB 3P (Main Breaker)
          else if (comp.type === "mccb") {
            const isOn = comp.isOn !== false;
            el("rect", { x: 2, y: 2, width: 106, height: 136, rx: 6, fill: "#334155", stroke: "#1e293b", "stroke-width": 1.6 }, bodyG);
            el("rect", { x: 10, y: 24, width: 90, height: 92, rx: 4, fill: "#1e293b", stroke: "#475569", "stroke-width": 1 }, bodyG);
            [25, 55, 85].forEach((bx) => {
              drawMetallicScrew(bodyG, bx, 13, 5.5);
              drawMetallicScrew(bodyG, bx, 127, 5.5);
            });
            const t1 = el("text", { x: 55, y: 41, "text-anchor": "middle", fill: "#f8fafc", "font-size": 10, "font-weight": 800 }, bodyG);
            t1.textContent = `MCCB ${comp.ratingA || 100}A`;

            const leverG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 42, y: 54, width: 26, height: 38, rx: 3, fill: "#0f172a", stroke: "#64748b", "stroke-width": 1.2 }, leverG);
            if (isOn) {
              el("rect", { x: 46, y: 58, width: 18, height: 14, rx: 2, fill: "#ef4444" }, leverG);
              const wt = el("text", { x: 55, y: 106, "text-anchor": "middle", fill: "#fca5a5", "font-size": 8.5, "font-weight": 800 }, leverG);
              wt.textContent = "ON";
            } else {
              el("rect", { x: 46, y: 74, width: 18, height: 14, rx: 2, fill: "#22c55e" }, leverG);
              const wt = el("text", { x: 55, y: 106, "text-anchor": "middle", fill: "#86efac", "font-size": 8.5, "font-weight": 800 }, leverG);
              wt.textContent = "OFF";
            }
          }

          // 4. RCCB 2P (Acti9 iID) & RCBO 2P
          else if (comp.type === "rccb2p" || comp.type === "rcbo2p") {
            const isOn = comp.isOn !== false;
            const isRcbo = comp.type === "rcbo2p";
            el("rect", { x: 28, y: 0, width: 14, height: 5, rx: 1.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": 0.7 }, bodyG);
            el("rect", { x: 2, y: 4, width: 66, height: 102, rx: 3.5, fill: "url(#actiBodyGrad)", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            drawMetallicScrew(bodyG, 20, 14, 5.2);
            drawMetallicScrew(bodyG, 50, 14, 5.2);
            drawMetallicScrew(bodyG, 20, 96, 5.2);
            drawMetallicScrew(bodyG, 50, 96, 5.2);

            const nTop = el("text", { x: 9, y: 16, fill: "#2563eb", "font-size": 7.5, "font-weight": 800 }, bodyG);
            nTop.textContent = "N";
            const nBot = el("text", { x: 9, y: 99, fill: "#2563eb", "font-size": 7.5, "font-weight": 800 }, bodyG);
            nBot.textContent = "N";

            el("rect", { x: 3, y: 24, width: 64, height: 34, fill: "#ffffff", stroke: "#e2e8f0", "stroke-width": 0.8 }, bodyG);
            const s1 = el("text", { x: 47, y: 33, "text-anchor": "middle", fill: "#009530", "font-size": 6.5, "font-weight": 800 }, bodyG);
            s1.textContent = "Schneider";
            const s2 = el("text", { x: 47, y: 39, "text-anchor": "middle", fill: "#009530", "font-size": 4.8, "font-weight": 700 }, bodyG);
            s2.textContent = "Electric";

            // Tombol Test (T) Interaktif
            const testBtn = el("g", { class: "interactive-part", "data-test-rcd": comp.id }, bodyG);
            el("rect", {
              x: 9, y: 34, width: 17, height: 12, rx: 2,
              fill: isRcbo ? "#dbeafe" : "#f1f5f9",
              stroke: isRcbo ? "#2563eb" : "#64748b", "stroke-width": 1
            }, testBtn);
            const tt = el("text", { x: 17.5, y: 42.5, "text-anchor": "middle", fill: "#1e293b", "font-size": 7.5, "font-weight": 800 }, testBtn);
            tt.textContent = "T";

            const modLbl = el("text", { x: 47, y: 48, "text-anchor": "middle", fill: "#0f172a", "font-size": 5.6, "font-weight": 800 }, bodyG);
            modLbl.textContent = isRcbo ? `RCBO ${comp.curve || "C"}${comp.ratingA || 16}` : `iID ${comp.ratingA || 40}A`;
            const maLbl = el("text", { x: 47, y: 55, "text-anchor": "middle", fill: "#2563eb", "font-size": 5.3, "font-weight": 800 }, bodyG);
            maLbl.textContent = `${comp.rcdMa || 30}mA`;

            // Tuas Interaktif
            const leverG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 10, y: 61, width: 50, height: 24, rx: 3, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 0.9 }, leverG);
            if (isOn) {
              el("rect", { x: 9, y: 63, width: 52, height: 10, rx: 2, fill: "#334155", stroke: "#0f172a", "stroke-width": 0.8 }, leverG);
              el("rect", { x: 15, y: 75, width: 40, height: 8, rx: 1.5, fill: "#dc2626" }, leverG);
              const wt = el("text", { x: 35, y: 81, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.5, "font-weight": 800 }, leverG);
              wt.textContent = "I — ON";
            } else {
              el("rect", { x: 15, y: 63, width: 40, height: 8, rx: 1.5, fill: "#16a34a" }, leverG);
              const wt = el("text", { x: 35, y: 69, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.5, "font-weight": 800 }, leverG);
              wt.textContent = "O — OFF";
              el("rect", { x: 9, y: 73, width: 52, height: 10, rx: 2, fill: "#334155", stroke: "#0f172a", "stroke-width": 0.8 }, leverG);
            }
          }

          // 4B. SPD 1P+N (TOMZN TOV1-C Surge Protective Device)
          else if (comp.type === "spd1p") {
            const isHealthy = comp.spdHealthy !== false;
            el("rect", { x: 28, y: 0, width: 14, height: 5, rx: 1.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": 0.7 }, bodyG);
            el("rect", { x: 2, y: 4, width: 66, height: 102, rx: 3.5, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);

            // Sekrup Terminal Atas (L & PE) dan Bawah (N)
            drawMetallicScrew(bodyG, 20, 13, 5);
            drawMetallicScrew(bodyG, 50, 13, 5);
            drawMetallicScrew(bodyG, 50, 97, 5);

            // Label Pin L, Simbol Ground PE, dan Pin N
            const lPin = el("text", { x: 10, y: 17, fill: "#0f172a", "font-size": 7.5, "font-weight": 800 }, bodyG);
            lPin.textContent = "L";

            el("circle", { cx: 61, cy: 13.5, r: 4.5, fill: "none", stroke: "#15803d", "stroke-width": 0.9 }, bodyG);
            el("line", { x1: 61, y1: 10.5, x2: 61, y2: 13.5, stroke: "#15803d", "stroke-width": 0.9 }, bodyG);
            el("line", { x1: 58.5, y1: 13.5, x2: 63.5, y2: 13.5, stroke: "#15803d", "stroke-width": 0.9 }, bodyG);
            el("line", { x1: 59.3, y1: 15, x2: 62.7, y2: 15, stroke: "#15803d", "stroke-width": 0.9 }, bodyG);
            el("line", { x1: 60.2, y1: 16.5, x2: 61.8, y2: 16.5, stroke: "#15803d", "stroke-width": 0.9 }, bodyG);

            const nPin = el("text", { x: 38, y: 100, fill: "#2563eb", "font-size": 7.5, "font-weight": 800 }, bodyG);
            nPin.textContent = "N";

            // Modul Kiri (Putih - Proteksi L)
            el("rect", { x: 4, y: 22, width: 30, height: 66, rx: 2, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 0.9 }, bodyG);
            el("rect", { x: 8, y: 25, width: 22, height: 6.5, rx: 1, fill: "none", stroke: "#1e3a8a", "stroke-width": 0.8 }, bodyG);
            const brandL = el("text", { x: 19, y: 29.8, "text-anchor": "middle", fill: "#1e3a8a", "font-size": 4.8, "font-weight": 900 }, bodyG);
            brandL.textContent = "TOMZN";
            const repTxt = el("text", { x: 19, y: 36, "text-anchor": "middle", fill: "#475569", "font-size": 3.5, "font-weight": 700 }, bodyG);
            repTxt.textContent = "Red=Replace";

            // Jendela Status Cartridge Interaktif (Hijau = OK, Merah = Rusak)
            const statusWin = el("g", { class: "interactive-part", "data-toggle-spd": comp.id }, bodyG);
            el("rect", {
              x: 11, y: 39, width: 16, height: 7.5, rx: 1.5,
              fill: isHealthy ? "#16a34a" : "#ef4444",
              stroke: "#334155", "stroke-width": 0.8
            }, statusWin);

            const mL1 = el("text", { x: 19, y: 54, "text-anchor": "middle", fill: "#0f172a", "font-size": 5.2, "font-weight": 800 }, bodyG);
            mL1.textContent = "TOV1-C";
            const mL2 = el("text", { x: 19, y: 61, "text-anchor": "middle", fill: "#334155", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mL2.textContent = "Uc: 275V~";
            const mL3 = el("text", { x: 19, y: 67, "text-anchor": "middle", fill: "#334155", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mL3.textContent = `Imax: ${comp.imaxKa || 40}kA`;
            const mL4 = el("text", { x: 19, y: 73, "text-anchor": "middle", fill: "#334155", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mL4.textContent = `In: ${comp.inKa || 20}kA`;
            const mL5 = el("text", { x: 19, y: 79, "text-anchor": "middle", fill: "#475569", "font-size": 3.9, "font-weight": 700 }, bodyG);
            mL5.textContent = "Up: ≤1.5kV";

            // Modul Kanan (Biru - Modul N-PE)
            el("rect", { x: 36, y: 22, width: 30, height: 66, rx: 2, fill: "#2563eb", stroke: "#1d4ed8", "stroke-width": 0.9 }, bodyG);
            el("rect", { x: 40, y: 25, width: 22, height: 6.5, rx: 1, fill: "none", stroke: "#ffffff", "stroke-width": 0.8 }, bodyG);
            const brandR = el("text", { x: 51, y: 29.8, "text-anchor": "middle", fill: "#ffffff", "font-size": 4.8, "font-weight": 900 }, bodyG);
            brandR.textContent = "TOMZN";

            el("rect", { x: 41, y: 39, width: 20, height: 7.5, rx: 1.5, fill: "#ffffff" }, bodyG);
            const npeTxt = el("text", { x: 51, y: 44.5, "text-anchor": "middle", fill: "#0f172a", "font-size": 5, "font-weight": 900 }, bodyG);
            npeTxt.textContent = "N-PE";

            const mR1 = el("text", { x: 51, y: 54, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.2, "font-weight": 800 }, bodyG);
            mR1.textContent = "TOV1-C";
            const mR2 = el("text", { x: 51, y: 61, "text-anchor": "middle", fill: "#dbeafe", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mR2.textContent = "255VAC";
            const mR3 = el("text", { x: 51, y: 67, "text-anchor": "middle", fill: "#dbeafe", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mR3.textContent = `Imax: ${comp.imaxKa || 40}kA`;
            const mR4 = el("text", { x: 51, y: 73, "text-anchor": "middle", fill: "#dbeafe", "font-size": 4.2, "font-weight": 700 }, bodyG);
            mR4.textContent = "T1 T2";
            const mR5 = el("text", { x: 51, y: 79, "text-anchor": "middle", fill: "#dbeafe", "font-size": 3.9, "font-weight": 700 }, bodyG);
            mR5.textContent = "Up: ≤1.2kV";
          }

          // 5. ELCB 4P (3P + N)
          else if (comp.type === "elcb4p") {
            const isOn = comp.isOn !== false;
            el("rect", { x: 2, y: 4, width: 116, height: 102, rx: 4, fill: "url(#actiBodyGrad)", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            [18, 46, 74, 102].forEach((bx) => {
              drawMetallicScrew(bodyG, bx, 14, 5);
              drawMetallicScrew(bodyG, bx, 96, 5);
            });
            el("rect", { x: 3, y: 24, width: 114, height: 34, fill: "#ffffff", stroke: "#e2e8f0", "stroke-width": 0.8 }, bodyG);

            const testBtn = el("g", { class: "interactive-part", "data-test-rcd": comp.id }, bodyG);
            el("rect", { x: 10, y: 31, width: 20, height: 15, rx: 2.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": 1 }, testBtn);
            const tt = el("text", { x: 20, y: 41.5, "text-anchor": "middle", fill: "#1e293b", "font-size": 8, "font-weight": 800 }, testBtn);
            tt.textContent = "T";

            const t1 = el("text", { x: 72, y: 37, "text-anchor": "middle", fill: "#009530", "font-size": 7.5, "font-weight": 800 }, bodyG);
            t1.textContent = `ELCB 4P • ${comp.ratingA || 40}A`;
            const t2 = el("text", { x: 72, y: 49, "text-anchor": "middle", fill: "#2563eb", "font-size": 6.8, "font-weight": 800 }, bodyG);
            t2.textContent = `Sensitivitas ${comp.rcdMa || 30}mA`;

            const leverG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 10, y: 61, width: 100, height: 24, rx: 3, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 0.9 }, leverG);
            if (isOn) {
              el("rect", { x: 9, y: 63, width: 102, height: 10, rx: 2, fill: "#334155" }, leverG);
              el("rect", { x: 24, y: 75, width: 72, height: 8, rx: 1.5, fill: "#dc2626" }, leverG);
              const wt = el("text", { x: 60, y: 81, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.8, "font-weight": 800 }, leverG);
              wt.textContent = "I — ON";
            } else {
              el("rect", { x: 24, y: 63, width: 72, height: 8, rx: 1.5, fill: "#16a34a" }, leverG);
              const wt = el("text", { x: 60, y: 69, "text-anchor": "middle", fill: "#ffffff", "font-size": 5.8, "font-weight": 800 }, leverG);
              wt.textContent = "O — OFF";
              el("rect", { x: 9, y: 73, width: 102, height: 10, rx: 2, fill: "#334155" }, leverG);
            }
          }

          // 6. Stop Kontak DIN Rail (Schneider A9A15310 16A 250V~)
          else if (comp.type === "din_socket") {
            el("rect", { x: 2, y: 3, width: 76, height: 104, rx: 4, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            drawMetallicScrew(bodyG, 40, 12, 4.8);
            drawMetallicScrew(bodyG, 25, 98, 4.8);
            drawMetallicScrew(bodyG, 55, 98, 4.8);
            const peLbl = el("text", { x: 24, y: 15, fill: "#16a34a", "font-size": 6.5, "font-weight": 800 }, bodyG);
            peLbl.textContent = "PE";
            const lLbl = el("text", { x: 14, y: 100, fill: "#0f172a", "font-size": 6.5, "font-weight": 800 }, bodyG);
            lLbl.textContent = "L";
            const nLbl = el("text", { x: 66, y: 100, fill: "#2563eb", "font-size": 6.5, "font-weight": 800 }, bodyG);
            nLbl.textContent = "N";

            // Lingkaran Soket Schuko
            el("circle", { cx: 40, cy: 55, r: 27, fill: "#e2e8f0", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            el("circle", { cx: 40, cy: 55, r: 23, fill: "#f1f5f9", stroke: "#cbd5e1", "stroke-width": 1 }, bodyG);
            el("rect", { x: 37.5, y: 31, width: 5, height: 6, rx: 1, fill: "#64748b" }, bodyG);
            el("rect", { x: 37.5, y: 73, width: 5, height: 6, rx: 1, fill: "#64748b" }, bodyG);
            el("circle", { cx: 29, cy: 55, r: 4.2, fill: "#1e293b" }, bodyG);
            el("circle", { cx: 51, cy: 55, r: 4.2, fill: "#1e293b" }, bodyG);
            const st1 = el("text", { x: 40, y: 66, "text-anchor": "middle", fill: "#475569", "font-size": 5.2, "font-weight": 800 }, bodyG);
            st1.textContent = "Schneider";
            const st2 = el("text", { x: 40, y: 71.5, "text-anchor": "middle", fill: "#64748b", "font-size": 4.5, "font-weight": 700 }, bodyG);
            st2.textContent = "16A 250V~";
          }

          // 7. Busbar Netral (N)
          else if (comp.type === "busbar") {
            el("rect", { x: 3, y: 3, width: 26, height: 174, rx: 6, fill: "#eff6ff", stroke: "#2563eb", "stroke-width": 1.8 }, bodyG);
            for (let i = 0; i < 8; i++) {
              el("circle", { cx: 16, cy: 16 + i * 20, r: 4.5, fill: "#bfdbfe", stroke: "#2563eb", "stroke-width": 1.2 }, bodyG);
            }
            const nt = el("text", { x: 16, y: 174, "text-anchor": "middle", fill: "#1d4ed8", "font-size": 7.5, "font-weight": 800 }, bodyG);
            nt.textContent = "N";
            const neutralCurrent = getBusbarNeutralCurrent(comp);
            const neutralRating = Number(comp.busbarRatingA) || 63;
            const neutralColor = neutralCurrent >= neutralRating ? "#dc2626"
              : neutralCurrent >= neutralRating * 0.8 ? "#ca8a04" : "#2563eb";
            const rotBounds = getComponentBounds(comp);
            const relTop = rotBounds.y - comp.y;
            const relBottom = relTop + rotBounds.height;
            const badgeY = rot === 270 ? relBottom + 3 : relTop - 17;
            const badgeW = 48;
            el("rect", {
              x: width / 2 - badgeW / 2, y: badgeY, width: badgeW, height: 14, rx: 4,
              fill: "#eff6ff", stroke: neutralColor, "stroke-width": 1
            }, outerG);
            const neutralText = el("text", {
              x: width / 2, y: badgeY + 9.5, "text-anchor": "middle",
              fill: neutralColor, "font-size": 7, "font-weight": 800,
              "font-family": "'JetBrains Mono', monospace"
            }, outerG);
            neutralText.textContent = `IN ${neutralCurrent.toFixed(1)}A`;
          }

          // 7B. Busbar Grounding (PE) Kuning-Hijau + Indikator Ohm
          else if (comp.type === "busbar_pe") {
            const ohmVal = Number(comp.earthResistanceOhm ?? 2.5);
            const ohmOk = ohmVal > 0 && ohmVal <= 5;
            el("rect", { x: 3, y: 3, width: 26, height: 174, rx: 6, fill: "#f0fdf4", stroke: "#16a34a", "stroke-width": 1.8 }, bodyG);
            el("rect", { x: 4, y: 4, width: 7, height: 172, rx: 3, fill: "#facc15" }, bodyG);
            for (let i = 0; i < 8; i++) {
              el("circle", { cx: 16, cy: 16 + i * 20, r: 4.5, fill: "#bbf7d0", stroke: "#15803d", "stroke-width": 1.2 }, bodyG);
            }
            const pt = el("text", { x: 16, y: 174, "text-anchor": "middle", fill: "#15803d", "font-size": 7.2, "font-weight": 800 }, bodyG);
            pt.textContent = "PE";

          // Badge Nilai Tahanan Pembumian (Ω) di atas Busbar PE
       
          const rotBoundsPe = getComponentBounds(comp);
          const relTopPe = rotBoundsPe.y - comp.y;
          const relBottomPe = relTopPe + rotBoundsPe.height;
          const badgeY = rot === 270 ? relBottomPe + 3 : relTopPe - 17;
          const badgeW = 46;
            el("rect", {
            x: width / 2 - badgeW / 2, y: badgeY, width: badgeW, height: 14, rx: 4,
              fill: ohmOk ? "#dcfce7" : "#fee2e2",
              stroke: ohmOk ? "#16a34a" : "#dc2626", "stroke-width": 1
            }, outerG);
            const ohmTxt = el("text", {
              x: width / 2, y: badgeY + 9.5, "text-anchor": "middle",
              fill: ohmOk ? "#15803d" : "#b91c1c",
              "font-size": 7.5, "font-weight": 800, "font-family": "'JetBrains Mono', monospace"
            }, outerG);
            ohmTxt.textContent = `${ohmVal.toFixed(1)} Ω`;
          }

          else if (comp.type === "busbar_n_pe") {
            const earthOhm = Number(comp.earthResistanceOhm ?? 2.5);
            const earthColor = !Number.isFinite(earthOhm) || earthOhm <= 0 || earthOhm > 5
              ? "#dc2626" : earthOhm <= 2 ? "#16a34a" : "#ca8a04";
            const metrics = state.puilResult.combinedBusbars && state.puilResult.combinedBusbars[comp.id];
            const neutralCurrent = metrics ? metrics.neutralCurrent : 0;
            const neutralRating = metrics ? metrics.nominalA : Number(comp.busbarRatingA) || 63;
            const neutralColor = neutralCurrent >= neutralRating ? "#dc2626"
              : neutralCurrent >= neutralRating * 0.8 ? "#ca8a04" : "#2563eb";
            el("rect", { x: 5, y: 4, width: 102, height: 146, rx: 7, fill: "#f8fafc", stroke: "#64748b", "stroke-width": 1.6 }, bodyG);
            el("rect", { x: 8, y: 7, width: 44, height: 140, rx: 5, fill: "#eff6ff", stroke: "#2563eb", "stroke-width": 1.2 }, bodyG);
            el("rect", { x: 60, y: 7, width: 44, height: 140, rx: 5, fill: "#f0fdf4", stroke: "#16a34a", "stroke-width": 1.2 }, bodyG);
            el("line", { x1: 56, y1: 6, x2: 56, y2: 148, stroke: "#94a3b8", "stroke-width": 2, "stroke-dasharray": "3 3" }, bodyG);
            el("text", {
              x: 30, y: 12, "text-anchor": "middle", fill: "#1d4ed8",
              "font-size": 6.5, "font-weight": 900,
              transform: rot ? `rotate(${-rot}, 30, 12)` : null
            }, bodyG).textContent = "NEUTRAL";
            el("text", {
              x: 82, y: 12, "text-anchor": "middle", fill: "#15803d",
              "font-size": 6.5, "font-weight": 900,
              transform: rot ? `rotate(${-rot}, 82, 12)` : null
            }, bodyG).textContent = "EARTH";
            el("rect", { x: 9, y: 18, width: 5, height: 126, rx: 2, fill: "#2563eb" }, bodyG);
            el("rect", { x: 61, y: 18, width: 5, height: 126, rx: 2, fill: "#facc15" }, bodyG);
            for (let i = 0; i < 7; i++) {
              const y = 18 + i * 20;
              el("circle", { cx: 28, cy: y, r: 4.5, fill: "#bfdbfe", stroke: "#2563eb", "stroke-width": 1.2 }, bodyG);
              el("circle", { cx: 84, cy: y, r: 4.5, fill: "#bbf7d0", stroke: "#15803d", "stroke-width": 1.2 }, bodyG);
            }
            el("text", {
              x: 28, y: 160, "text-anchor": "middle", fill: "#1d4ed8",
              "font-size": 8, "font-weight": 900,
              transform: rot ? `rotate(${-rot}, 28, 160)` : null
            }, bodyG).textContent = "N";
            el("text", {
              x: 84, y: 160, "text-anchor": "middle", fill: "#15803d",
              "font-size": 8, "font-weight": 900,
              transform: rot ? `rotate(${-rot}, 84, 160)` : null
            }, bodyG).textContent = "PE";
            const neutralBadge = el("g", {
              transform: rot ? `rotate(${-rot}, 31, 176)` : null
            }, bodyG);
            el("rect", { x: 8, y: 169, width: 46, height: 14, rx: 4, fill: "#eff6ff", stroke: neutralColor, "stroke-width": 1 }, neutralBadge);
            el("text", {
              x: 31, y: 178.5, "text-anchor": "middle", fill: neutralColor,
              "font-size": 6.2, "font-weight": 800,
              "font-family": "'JetBrains Mono', monospace"
            }, neutralBadge).textContent = `IN ${neutralCurrent.toFixed(1)}A`;
            const earthBadge = el("g", {
              transform: rot ? `rotate(${-rot}, 81, 176)` : null
            }, bodyG);
            el("rect", { x: 58, y: 169, width: 46, height: 14, rx: 4, fill: earthColor === "#dc2626" ? "#fee2e2" : "#dcfce7", stroke: earthColor, "stroke-width": 1 }, earthBadge);
            el("text", {
              x: 81, y: 178.5, "text-anchor": "middle", fill: earthColor,
              "font-size": 6.2, "font-weight": 800,
              "font-family": "'JetBrains Mono', monospace"
            }, earthBadge).textContent = `RPE ${earthOhm.toFixed(1)}Ω`;
          }

          // 8. Grounding (PE)
          else if (comp.type === "ground") {
            el("rect", { x: 2, y: 2, width: 52, height: 60, rx: 8, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.4 }, bodyG);
            el("line", { x1: 28, y1: 12, x2: 28, y2: 30, stroke: "#16a34a", "stroke-width": 3 }, bodyG);
            el("line", { x1: 11, y1: 30, x2: 45, y2: 30, stroke: "#eab308", "stroke-width": 3, "stroke-linecap": "round" }, bodyG);
            el("line", { x1: 17, y1: 38, x2: 39, y2: 38, stroke: "#16a34a", "stroke-width": 3, "stroke-linecap": "round" }, bodyG);
            el("line", { x1: 23, y1: 46, x2: 33, y2: 46, stroke: "#eab308", "stroke-width": 3, "stroke-linecap": "round" }, bodyG);
            const pt = el("text", { x: 28, y: 58, "text-anchor": "middle", fill: "#15803d", "font-size": 8.5, "font-weight": 800 }, bodyG);
            pt.textContent = "PE";
          }

          // 9. Timer DIN Rail Panasonic (TB 38809NE7)
          else if (comp.type === "timer_panasonic") {
            const tMode = comp.timerMode || "AUTO";
            const timerPower = getTimerPowerStatus(comp);
            const timerStatus = getTimerContactStatus(comp);
            const timerLoadA = getTimerEffectiveCurrent(comp);
            const timerLimitA = Math.max(0.5, Number(comp.contactRatingA) || 20);
            const timerOverload = timerStatus.outputEnergized && timerLoadA > timerLimitA;
            const timerDuration = Math.max(30, Number(comp.timerDuration) || 30);
            const timerElapsed = Math.max(0, Number(comp.timerElapsed) || 0);
            const angle = ((timerElapsed % timerDuration) / timerDuration) * 360;
            const hourAngle = (angle * 0.5 - 90) * Math.PI / 180;
            const minuteAngle = (angle - 90) * Math.PI / 180;
            el("polygon", { points: "40,10 50,2 60,10", fill: "#cbd5e1", stroke: "#64748b", "stroke-width": 1.2 }, bodyG);
            el("rect", { x: 4, y: 10, width: 92, height: 106, rx: 6, fill: "#e2e8f0", stroke: "#64748b", "stroke-width": 1.5 }, bodyG);
            el("rect", { x: 10, y: 15, width: 80, height: 82, rx: 5, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": 1 }, bodyG);

            // Cincin Dial Biru 24 Jam
            el("circle", { cx: 50, cy: 47, r: 27, fill: "#1d4ed8", stroke: "#1e3a8a", "stroke-width": 1.2 }, bodyG);
            el("circle", { cx: 50, cy: 47, r: 21, fill: "#ffffff", stroke: "#93c5fd", "stroke-width": 0.8 }, bodyG);
            for (let a = 0; a < 12; a++) {
              const rad = (a * 30 * Math.PI) / 180;
              el("line", {
                x1: 50 + Math.cos(rad) * 17, y1: 47 + Math.sin(rad) * 17,
                x2: 50 + Math.cos(rad) * 20.5, y2: 47 + Math.sin(rad) * 20.5,
                stroke: "#334155", "stroke-width": 1
              }, bodyG);
            }
            el("line", { x1: 50, y1: 47, x2: 50 + Math.cos(hourAngle) * 12, y2: 47 + Math.sin(hourAngle) * 12, stroke: "#0f172a", "stroke-width": 2.2, "stroke-linecap": "round" }, bodyG);
            el("line", { x1: 50, y1: 47, x2: 50 + Math.cos(minuteAngle) * 18, y2: 47 + Math.sin(minuteAngle) * 18, stroke: "#2563eb", "stroke-width": 1.6, "stroke-linecap": "round" }, bodyG);
            el("circle", { cx: 50, cy: 47, r: 4, fill: "#94a3b8", stroke: "#475569", "stroke-width": 0.8 }, bodyG);

            // LED Power
            const ledOn = timerPower.powerOk;
            el("circle", { cx: 36, cy: 84, r: 3, fill: ledOn ? "#22c55e" : "#64748b", filter: ledOn ? "url(#lampGlow)" : null }, bodyG);
            const pwrT = el("text", { x: 22, y: 86, fill: "#475569", "font-size": 5.5, "font-weight": 800 }, bodyG);
            pwrT.textContent = "POWER";

            // Sakelar Geser OFF / AUTO / ON Interaktif
            const swG = el("g", { class: "interactive-part", "data-cycle-timer": comp.id, "data-timer-toggle": comp.id }, bodyG);
            el("rect", { x: 68, y: 74, width: 16, height: 19, rx: 2, fill: "#cbd5e1", stroke: "#64748b", "stroke-width": 0.9 }, swG);
            const knobY = tMode === "OFF" ? 76 : tMode === "AUTO" ? 81 : 87;
            el("rect", { x: 70, y: knobY, width: 12, height: 5, rx: 1, fill: "#2563eb" }, swG);
            const mLbl = el("text", { x: 56, y: 86, "text-anchor": "middle", fill: "#0f172a", "font-size": 5.5, "font-weight": 800 }, swG);
            mLbl.textContent = tMode;

            // Terminal Bawah S1, S2, L2, L1
            const brandT = el("text", { x: 50, y: 108, "text-anchor": "middle", fill: "#334155", "font-size": 7.2, "font-weight": 800 }, bodyG);
            brandT.textContent = "Panasonic TB38809";
            const tNames = ["S1", "S2", "L2", "L1"];
            tNames.forEach((tn, idx) => {
              const tx = 20 + idx * 20;
              const tt = el("text", { x: tx, y: 101, "text-anchor": "middle", fill: "#1e293b", "font-size": 5.8, "font-weight": 800 }, bodyG);
              tt.textContent = tn;
            });
            if (timerOverload) {
              el("circle", { cx: 88, cy: 18, r: 7, fill: "#ef4444", stroke: "#7f1d1d", "stroke-width": 1.2 }, bodyG);
              const badge = el("text", { x: 88, y: 21.5, "text-anchor": "middle", fill: "#ffffff", "font-size": 9, "font-weight": 900 }, bodyG);
              badge.textContent = "!";
            }
          }

          // 10. Variac 1P+N+PE
          else if (comp.type === "variac1p") {
            const status = getVariacStatus(comp);
            const target = Math.max(0, Math.min(250, Number(comp.targetVoltage) ?? 230));
            const loadPct = status.maxCurrent > 0
              ? Math.min(100, Math.round((Math.max(status.outputCurrent, status.inputCurrent) / status.maxCurrent) * 100))
              : 0;
            const knobAngle = target / 250 * 270;
            const knobRad = (knobAngle - 135) * Math.PI / 180;
            el("rect", { x: 4, y: 8, width: 172, height: 134, rx: 8, fill: "#334155", stroke: "#1e293b", "stroke-width": 2 }, bodyG);
            el("rect", { x: 12, y: 18, width: 156, height: 88, rx: 5, fill: "#0f172a", stroke: "#64748b", "stroke-width": 1.2 }, bodyG);
            el("rect", { x: 20, y: 26, width: 88, height: 38, rx: 4, fill: "#020617", stroke: "#334155", "stroke-width": 1 }, bodyG);
            const displayColor = status.overload ? "#ef4444" : target > 245 ? "#f59e0b" : status.outputVoltage > 0 ? (loadPct > 80 ? "#f59e0b" : "#22d3ee") : "#94a3b8";
            const display = el("text", { x: 64, y: 41, "text-anchor": "middle", fill: displayColor, "font-size": 9.5, "font-weight": 900, "font-family": "monospace" }, bodyG);
            display.textContent = `${status.outputVoltage.toFixed(1)} V`;
            const currentText = el("text", { x: 64, y: 55, "text-anchor": "middle", fill: displayColor, "font-size": 7, "font-weight": 800, "font-family": "monospace" }, bodyG);
            currentText.textContent = `${status.outputCurrent.toFixed(2)}A  ${status.outputPower.toFixed(0)}W  ${loadPct}%`;

            el("circle", { cx: 126, cy: 45, r: 19, fill: "#475569", stroke: "#94a3b8", "stroke-width": 1.5 }, bodyG);
            el("line", {
              x1: 126, y1: 45,
              x2: 126 + Math.cos(knobRad) * 14,
              y2: 45 + Math.sin(knobRad) * 14,
              stroke: "#22d3ee", "stroke-width": 3, "stroke-linecap": "round"
            }, bodyG);
            el("circle", { cx: 126, cy: 45, r: 4, fill: "#0f172a", stroke: "#22d3ee", "stroke-width": 1 }, bodyG);

            const ledY = 70;
            el("circle", { cx: 24, cy: ledY, r: 4, fill: status.inputPowerOk ? "#22c55e" : "#64748b", filter: status.inputPowerOk ? "url(#lampGlow)" : null }, bodyG);
            el("text", { x: 24, y: 82, "text-anchor": "middle", fill: "#cbd5e1", "font-size": 6, "font-weight": 800 }, bodyG).textContent = "PWR";
            el("circle", { cx: 52, cy: ledY, r: 4, fill: status.peOk ? "#22c55e" : status.peOk ? "#22c55e" : "#ef4444" }, bodyG);
            el("text", { x: 52, y: 82, "text-anchor": "middle", fill: "#cbd5e1", "font-size": 6, "font-weight": 800 }, bodyG).textContent = "PE";
            el("circle", { cx: 80, cy: ledY, r: 4, fill: status.overload ? "#ef4444" : "#64748b", filter: status.overload ? "url(#lampGlow)" : null }, bodyG);
            el("text", { x: 80, y: 82, "text-anchor": "middle", fill: "#cbd5e1", "font-size": 6, "font-weight": 800 }, bodyG).textContent = "OVL";

            const minus = el("g", { class: "interactive-part", "data-variac-step": "-10" }, bodyG);
            el("rect", { x: 98, y: 66, width: 30, height: 14, rx: 3, fill: "#475569", stroke: "#94a3b8", "stroke-width": 0.8 }, minus);
            el("text", { x: 113, y: 76, "text-anchor": "middle", fill: "#e2e8f0", "font-size": 7, "font-weight": 900 }, minus).textContent = "[-V]";
            const plus = el("g", { class: "interactive-part", "data-variac-step": "10" }, bodyG);
            el("rect", { x: 132, y: 66, width: 30, height: 14, rx: 3, fill: "#475569", stroke: "#94a3b8", "stroke-width": 0.8 }, plus);
            el("text", { x: 147, y: 76, "text-anchor": "middle", fill: "#e2e8f0", "font-size": 7, "font-weight": 900 }, plus).textContent = "[+V]";

            const toggle = el("g", { class: "interactive-part", "data-variac-toggle": comp.id }, bodyG);
            el("rect", { x: 20, y: 88, width: 142, height: 12, rx: 3, fill: "#cbd5e1", stroke: "#64748b", "stroke-width": 0.8 }, toggle);
            el("rect", { x: comp.isOn !== false ? 132 : 26, y: 90, width: 24, height: 8, rx: 2, fill: comp.isOn !== false ? "#22c55e" : "#ef4444" }, toggle);
            el("text", { x: 90, y: 96, "text-anchor": "middle", fill: "#0f172a", "font-size": 6.5, "font-weight": 900 }, toggle).textContent = comp.isOn !== false ? "I-ON" : "O-OFF";

            const terminalNames = [
              ["L_in", 25, 12], ["N_in", 90, 12], ["PE_in", 155, 12],
              ["L_out", 25, 138], ["N_out", 90, 138], ["PE_out", 155, 138]
            ];
            terminalNames.forEach(([name, x, y]) => {
              el("circle", { cx: x, cy: y, r: 5, fill: name.includes("PE") ? "#16a34a" : name.includes("N") ? "#2563eb" : "#ef4444", stroke: "#0f172a", "stroke-width": 1 }, bodyG);
              el("text", { x, y: y < 50 ? 25 : 130, "text-anchor": "middle", fill: "#e2e8f0", "font-size": 6.5, "font-weight": 800 }, bodyG).textContent = name;
            });
            if (status.overload) {
              el("circle", { cx: 158, cy: 14, r: 8, fill: "#ef4444", stroke: "#7f1d1d", "stroke-width": 1.2 }, bodyG);
              el("text", { x: 158, y: 18, "text-anchor": "middle", fill: "#fff", "font-size": 10, "font-weight": 900 }, bodyG).textContent = "!";
            }
          }

          // 11. Lampu Beban / Indikator P+N
          else if (comp.type === "lamp") {
            const lampStatus = getLampStatus(comp);
            const isLit = lampStatus.isLit;
            let lampVoltage = 230;
            for (const variac of state.components.filter((item) => item.type === "variac1p")) {
              const outputConnections = getLampConnectedComponents(comp, "L");
              if (outputConnections.some(({ component, terminal }) =>
                component.id === variac.id && terminal.termId === "L_out")) {
                lampVoltage = getVariacStatus(variac).outputVoltage;
              }
            }
            const lampGlass = lampVoltage <= 0 ? "#64748b"
              : lampVoltage < 200 ? "#fdba74"
                : lampVoltage <= 242 ? "#fef08a"
                  : "#fff1a8";
            el("defs", {}, bodyG);
            el("circle", {
              cx: 40, cy: 36, r: 29,
              fill: isLit ? "#facc15" : "#94a3b8",
              opacity: isLit ? "0.18" : "0",
              filter: isLit ? "url(#lampGlow)" : null
            }, bodyG);
            el("circle", {
              cx: 40, cy: 36, r: 22,
              fill: isLit ? lampGlass : "#64748b",
              stroke: lampStatus.phaseToPhase ? "#ef4444" : "#475569",
              "stroke-width": 1.8
            }, bodyG);
            el("path", {
              d: "M31 38 Q40 27 49 38 M31 38 Q40 49 49 38",
              fill: "none",
              stroke: isLit ? "#fff7c2" : "#334155",
              "stroke-width": 2.4,
              "stroke-linecap": "round"
            }, bodyG);
            el("circle", { cx: 40, cy: 38, r: 3.2, fill: isLit ? "#ffffff" : "#475569" }, bodyG);
            el("rect", { x: 28, y: 57, width: 24, height: 20, rx: 4, fill: "#94a3b8", stroke: "#475569", "stroke-width": 1.4 }, bodyG);
            for (let i = 0; i < 4; i++) {
              el("line", { x1: 31, y1: 61 + i * 4, x2: 49, y2: 61 + i * 4, stroke: "#64748b", "stroke-width": 1 }, bodyG);
            }
            const pLabel = el("text", { x: 25, y: 94, "text-anchor": "middle", fill: "#b45309", "font-size": 7, "font-weight": 900 }, bodyG);
            pLabel.textContent = "L";
            const nLabel = el("text", { x: 55, y: 94, "text-anchor": "middle", fill: "#2563eb", "font-size": 7, "font-weight": 900 }, bodyG);
            nLabel.textContent = "N";
            if (lampStatus.phaseToPhase) {
              el("circle", { cx: 64, cy: 16, r: 8, fill: "#ef4444", stroke: "#7f1d1d", "stroke-width": 1.2 }, bodyG);
              const badge = el("text", { x: 64, y: 20, "text-anchor": "middle", fill: "#ffffff", "font-size": 10, "font-weight": 900 }, bodyG);
              badge.textContent = "!";
            } else if (lampVoltage > 242) {
              el("circle", { cx: 64, cy: 16, r: 8, fill: "#f59e0b", stroke: "#78350f", "stroke-width": 1.2 }, bodyG);
              el("text", { x: 64, y: 20, "text-anchor": "middle", fill: "#ffffff", "font-size": 10, "font-weight": 900 }, bodyG).textContent = "!";
            }
          }

          // 11. Terminal Block Strip (8-Way)
          else if (comp.type === "terminal_block") {
            el("rect", { x: 2, y: 4, width: 176, height: 52, rx: 4, fill: "#18181b", stroke: "#52525b", "stroke-width": 1.6 }, bodyG);
            el("rect", { x: 10, y: 23, width: 160, height: 14, rx: 1.5, fill: "#f8fafc" }, bodyG);
            const stripLabels = comp.stripLabels || ["C1", "N1", "C2", "N2", "C3", "N3", "C4", "N4"];

            for (let i = 0; i < 8; i++) {
              const bx = 20 + i * 20;
              if (i > 0) {
                el("line", { x1: bx - 10, y1: 4, x2: bx - 10, y2: 56, stroke: "#09090b", "stroke-width": 2.4 }, bodyG);
              }
              drawMetallicScrew(bodyG, bx, 13, 4.3);
              drawMetallicScrew(bodyG, bx, 47, 4.3);
              const st = el("text", {
                x: bx, y: 32.5, "text-anchor": "middle", fill: "#0f172a",
                "font-size": 5.5, "font-weight": 800, "font-family": "'JetBrains Mono', monospace"
              }, bodyG);
              st.textContent = (stripLabels[i] || "").slice(0, 4);
            }
          }

          // 11A. Meter PLN 1P+N / 3P+N+PE
          else if (comp.type === "pln_1p" || comp.type === "pln_3p") {
            const is3P = comp.type === "pln_3p";
            const status = getPlnStatus(comp);
            const preset = status.preset;
            const widthM = is3P ? 150 : 90;
            const active = status.active;
            const lcdColor = !active ? "#64748b" : status.overload ? "#ef4444" : status.peakCurrent / preset.a > 0.8 ? "#f59e0b" : "#22d3ee";

            el("rect", { x: 3, y: 4, width: widthM - 6, height: 122, rx: 7, fill: "#e8eef5", stroke: "#64748b", "stroke-width": 1.8 }, bodyG);
            el("rect", { x: 10, y: 14, width: widthM - 20, height: 34, rx: 4, fill: "#071827", stroke: lcdColor, "stroke-width": 1 }, bodyG);

            if (is3P) {
              const rTxt = el("text", { x: widthM / 2, y: 27, "text-anchor": "middle", fill: lcdColor, "font-size": 8, "font-weight": 900, "font-family": "monospace" }, bodyG);
              rTxt.textContent = `R ${status.phaseLoads.R.toFixed(1)}A`;
              const sTxt = el("text", { x: widthM / 2 - 45, y: 40, "text-anchor": "middle", fill: lcdColor, "font-size": 6.5, "font-weight": 800, "font-family": "monospace" }, bodyG);
              sTxt.textContent = `S ${status.phaseLoads.S.toFixed(1)}A`;
              const tTxt = el("text", { x: widthM / 2 + 45, y: 40, "text-anchor": "middle", fill: lcdColor, "font-size": 6.5, "font-weight": 800, "font-family": "monospace" }, bodyG);
              tTxt.textContent = `T ${status.phaseLoads.T.toFixed(1)}A`;
              const kvaTxt = el("text", { x: widthM / 2, y: 40, "text-anchor": "middle", fill: lcdColor, "font-size": 6.5, "font-weight": 800, "font-family": "monospace" }, bodyG);
              kvaTxt.textContent = `${(preset.va / 1000).toFixed(1)} kVA`;
            } else {
              const vTxt = el("text", { x: widthM / 2, y: 27, "text-anchor": "middle", fill: lcdColor, "font-size": 8, "font-weight": 900, "font-family": "monospace" }, bodyG);
              vTxt.textContent = `${status.voltage.toFixed(0)} V`;
              const aTxt = el("text", { x: widthM / 2, y: 40, "text-anchor": "middle", fill: lcdColor, "font-size": 7, "font-weight": 800, "font-family": "monospace" }, bodyG);
              aTxt.textContent = `${status.peakCurrent.toFixed(2)} A / ${preset.va} VA`;
            }

            const pulseOn = active && status.peakCurrent > 0;
            el("circle", { cx: 24, cy: 62, r: 4, fill: active ? "#22c55e" : "#64748b", filter: active ? "url(#lampGlow)" : null }, bodyG);
            el("circle", { cx: widthM / 2, cy: 62, r: 4, fill: pulseOn ? "#38bdf8" : "#64748b", opacity: pulseOn ? "1" : "0.55" }, bodyG);
            el("circle", { cx: widthM - 24, cy: 62, r: 4, fill: comp.tripped ? "#ef4444" : "#64748b", filter: comp.tripped ? "url(#lampGlow)" : null }, bodyG);
            el("text", { x: 24, y: 74, "text-anchor": "middle", fill: "#475569", "font-size": 5.8, "font-weight": 800 }, bodyG).textContent = "PWR";
            el("text", { x: widthM / 2, y: 74, "text-anchor": "middle", fill: "#475569", "font-size": 5.8, "font-weight": 800 }, bodyG).textContent = "PULSE";
            el("text", { x: widthM - 24, y: 74, "text-anchor": "middle", fill: "#475569", "font-size": 5.8, "font-weight": 800 }, bodyG).textContent = "TRIP";

            const toggle = el("g", { class: "interactive-part", "data-pln-toggle": comp.id }, bodyG);
            el("rect", { x: 16, y: 84, width: widthM - 32, height: 18, rx: 3, fill: "#cbd5e1", stroke: "#64748b", "stroke-width": 0.9 }, toggle);
            el("rect", { x: active ? widthM - 34 : 22, y: 87, width: 22, height: 12, rx: 2, fill: active ? "#16a34a" : "#334155" }, toggle);
            el("text", { x: widthM / 2, y: 96, "text-anchor": "middle", fill: "#0f172a", "font-size": 6.2, "font-weight": 900 }, toggle).textContent = active ? "I-ON" : "O-OFF";

            if (is3P) {
              [["L1","R",20],["L2","S",50],["L3","T",80],["N","N",110],["PE","PE",140]].forEach(([terminalId,label,x]) => {
                el("circle", { cx: x, cy: 118, r: 5, fill: terminalId === "PE" ? "#16a34a" : terminalId === "N" ? "#2563eb" : "#ef4444", stroke: "#0f172a", "stroke-width": 1 }, bodyG);
                el("text", { x, y: 108, "text-anchor": "middle", fill: "#334155", "font-size": 6.5, "font-weight": 800 }, bodyG).textContent = label;
              });
            } else {
              el("circle", { cx: 25, cy: 118, r: 5, fill: "#ef4444", stroke: "#0f172a", "stroke-width": 1 }, bodyG);
              el("text", { x: 25, y: 108, "text-anchor": "middle", fill: "#334155", "font-size": 6.5, "font-weight": 800 }, bodyG).textContent = "L";
              el("circle", { cx: 65, cy: 118, r: 5, fill: "#2563eb", stroke: "#0f172a", "stroke-width": 1 }, bodyG);
              el("text", { x: 65, y: 108, "text-anchor": "middle", fill: "#334155", "font-size": 6.5, "font-weight": 800 }, bodyG).textContent = "N";
            }
          }

          // 11B. Watt Meter DIN Rail (TOMZN)
          else if (comp.type === "watt_meter") {
            el("rect", { x: 3, y: 3, width: 74, height: 114, rx: 5, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 1.5 }, bodyG);
            const clrG = el("g", { class: "interactive-part", "data-reset-meter": comp.id }, bodyG);
            const clrT = el("text", { x: 40, y: 14, "text-anchor": "middle", fill: "#334155", "font-size": 6.5, "font-weight": 800 }, clrG);
            clrT.textContent = "CLR";
            el("circle", { cx: 40, cy: 20, r: 3, fill: "#334155" }, clrG);

            // Layar LED 4 Warna
            el("rect", { x: 11, y: 26, width: 58, height: 58, rx: 3, fill: "#090c12", stroke: "#64748b", "stroke-width": 1.2 }, bodyG);
            const vVal = comp.meterVolt || "220";
            const aVal = comp.meterAmp || "0.91";
            const wVal = comp.meterWatt || "202";
            const kwhVal = comp.meterKwh || "00.01";

            const l1 = el("text", { x: 64, y: 38, "text-anchor": "end", fill: "#ef4444", "font-size": 9.5, "font-weight": 800, "font-family": "'JetBrains Mono', monospace" }, bodyG);
            l1.textContent = `${vVal} V`;
            const l2 = el("text", { x: 64, y: 51, "text-anchor": "end", fill: "#22c55e", "font-size": 9.5, "font-weight": 800, "font-family": "'JetBrains Mono', monospace" }, bodyG);
            l2.textContent = `${aVal} A`;
            const l3 = el("text", { x: 64, y: 64, "text-anchor": "end", fill: "#3b82f6", "font-size": 9.5, "font-weight": 800, "font-family": "'JetBrains Mono', monospace" }, bodyG);
            l3.textContent = `${wVal} W`;
            const l4 = el("text", { x: 64, y: 78, "text-anchor": "end", fill: "#f8fafc", "font-size": 8.5, "font-weight": 700, "font-family": "'JetBrains Mono', monospace" }, bodyG);
            l4.textContent = `${kwhVal} kWh`;

            const bT = el("text", { x: 40, y: 93, "text-anchor": "middle", fill: "#1d4ed8", "font-size": 6.5, "font-weight": 800 }, bodyG);
            bT.textContent = "TOMZN";
            const mMarks = ["L↑", "N", "L↓"];
            mMarks.forEach((mk, idx) => {
              const mx = 20 + idx * 20;
              const mt = el("text", { x: mx, y: 102, "text-anchor": "middle", fill: "#0f172a", "font-size": 6.5, "font-weight": 800 }, bodyG);
              mt.textContent = mk;
              drawMetallicScrew(bodyG, mx, 110, 4.5);
            });
          }

          // 12. Fuse Holder DIN Rail (FORT RT18-32X)
          else if (comp.type === "fuse_holder") {
            const isOn = comp.isOn !== false;
            el("rect", { x: 4, y: 3, width: 32, height: 104, rx: 3.5, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 1.4 }, bodyG);
            drawMetallicScrew(bodyG, 20, 13, 4.8);
            drawMetallicScrew(bodyG, 20, 97, 4.8);

            el("rect", { x: 5, y: 24, width: 30, height: 26, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 0.9 }, bodyG);
            const f1 = el("text", { x: 20, y: 34, "text-anchor": "middle", fill: "#0f172a", "font-size": 7.5, "font-weight": 900 }, bodyG);
            f1.textContent = "FORT";
            const f2 = el("text", { x: 20, y: 41.5, "text-anchor": "middle", fill: "#334155", "font-size": 4.8, "font-weight": 800 }, bodyG);
            f2.textContent = "RT18-32X";
            const f3 = el("text", { x: 20, y: 47.5, "text-anchor": "middle", fill: "#475569", "font-size": 4.5, "font-weight": 700 }, bodyG);
            f3.textContent = `${comp.ratingA || 32}A`;

            // Laci Sekring & Indikator Merah Interaktif
            const fuseG = el("g", { class: "interactive-part", "data-toggle-comp": comp.id }, bodyG);
            el("rect", { x: 7, y: 54, width: 26, height: 32, rx: 2, fill: isOn ? "#f1f5f9" : "#fee2e2", stroke: "#94a3b8", "stroke-width": 0.9 }, fuseG);
            el("rect", { x: 10, y: 59, width: 20, height: 9, rx: 1.5, fill: isOn ? "#b91c1c" : "#ef4444" }, fuseG);
            const fSt = el("text", { x: 20, y: 79, "text-anchor": "middle", fill: isOn ? "#334155" : "#b91c1c", "font-size": 5.2, "font-weight": 800 }, fuseG);
            fSt.textContent = isOn ? "10×38" : "OPEN";
          }

          else if (comp.type === "transformer3p") {
            const connection = getTransformerConnection(comp);
            const modeText = connection.mode === "threePhase" ? "3P"
              : connection.mode === "singlePhase" ? "1P" : "AUTO";
            el("rect", { x: 2, y: 3, width: 236, height: 114, rx: 8, fill: "#e2e8f0", stroke: "#64748b", "stroke-width": 1.6 }, bodyG);
            el("rect", { x: 8, y: 9, width: 224, height: 102, rx: 5, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": 0.9 }, bodyG);
            const title = el("text", { x: 120, y: 25, "text-anchor": "middle", fill: "#0f172a", "font-size": 9, "font-weight": 900 }, bodyG);
            title.textContent = "TRAFO DAYA 3 PHASA";
            const capacity = el("text", { x: 120, y: 39, "text-anchor": "middle", fill: "#1d4ed8", "font-size": 10, "font-weight": 800, "font-family": "'JetBrains Mono', monospace" }, bodyG);
            capacity.textContent = `${Number(comp.capacityKva) || 50} kVA  •  400/230 V`;
            el("rect", { x: 195, y: 13, width: 26, height: 15, rx: 4, fill: modeText === "AUTO" ? "#64748b" : "#2563eb" }, bodyG);
            const modeBadge = el("text", { x: 208, y: 23.5, "text-anchor": "middle", fill: "#ffffff", "font-size": 7, "font-weight": 800 }, bodyG);
            modeBadge.textContent = modeText;
            [76, 120, 164].forEach((cx) => {
              el("circle", { cx, cy: 68, r: 13, fill: "#dbeafe", stroke: "#2563eb", "stroke-width": 1.6 }, bodyG);
              el("circle", { cx, cy: 68, r: 6, fill: "#f8fafc", stroke: "#60a5fa", "stroke-width": 1 }, bodyG);
            });
            el("line", { x1: 56, y1: 90, x2: 184, y2: 90, stroke: "#64748b", "stroke-width": 2 }, bodyG);
            ["L1", "L2", "L3", "N", "PE"].forEach((pin, index) => {
              const x = 20 + index * 50;
              const label = el("text", { x, y: 124, "text-anchor": "middle", fill: pin === "PE" ? "#15803d" : pin === "N" ? "#2563eb" : "#334155", "font-size": 7, "font-weight": 800 }, bodyG);
              label.textContent = pin;
              drawMetallicScrew(bodyG, x, 130, 4.5);
            });
          }

          // 13. Label Teks Jalur
          else if (comp.type === "label") {
            el("rect", {
              x: 0, y: 0, width: width, height: height, rx: 6,
              fill: state.darkCanvas ? "#1e293b" : "#ffffff",
              stroke: isSel ? "#3b82f6" : "#64748b", "stroke-width": isSel ? 2 : 1.5
            }, bodyG);
            const textG = el("g", {
              transform: rot === 180 ? `rotate(180, ${width / 2}, ${height / 2})` : null
            }, bodyG);
            const labelLines = String(comp.label || "LINE R").split(/\r?\n/);
            const fontSize = Number(comp.labelFontSize) || 12;
            const lineHeight = fontSize * 1.35;
            const firstLineY = height / 2 - ((labelLines.length - 1) * lineHeight) / 2 + fontSize * 0.35;
            const lt = el("text", {
              x: width / 2, "text-anchor": "middle",
              fill: comp.labelColor || (state.darkCanvas ? "#f8fafc" : "#0f172a"),
              "font-size": fontSize, "font-weight": 800
            }, textG);
            labelLines.forEach((line, index) => {
              const tspan = el("tspan", { x: width / 2, y: firstLineY + index * lineHeight }, lt);
              tspan.textContent = line;
            });
          }

          // Hitung batas komponen aktual setelah diputar (agar tag & badge selalu menempel rapi)
       const rotBounds = getComponentBounds(comp);
       const relLeft = rotBounds.x - comp.x;
       const relTop = rotBounds.y - comp.y;
       const relRight = relLeft + rotBounds.width;
       const relBottom = relTop + rotBounds.height;

       // Badge Fasa Kecil (R / S / T / 3P) di Pojok Kanan Atas Breaker
       if (def.isBreaker && comp.type !== "mccb") {
         const ph = comp.phase || (def.poles >= 3 ? "3P" : "R");
         const pCol = PHASE_COLORS[ph] || "#111827";
         el("circle", { cx: relRight - 4, cy: relTop + 10, r: 6.5, fill: "#ffffff", stroke: pCol, "stroke-width": 1.3 }, outerG);
         const pt = el("text", {
           x: relRight - 4, y: relTop + 12.5, "text-anchor": "middle",
           fill: pCol, "font-size": 6.5, "font-weight": 800
         }, outerG);
         pt.textContent = ph;
       }

       // Badge Peringatan PUIL (!) Merah / Kuning
       if (issueLevel) {
         el("circle", {
           cx: relRight - 2, cy: relTop - 2, r: 8,
           fill: issueLevel === "err" ? "#ef4444" : "#f59e0b",
           stroke: "#ffffff", "stroke-width": 1.5
         }, outerG);
         const bang = el("text", {
           x: relRight - 2, y: relTop + 1.5, "text-anchor": "middle",
           fill: "#ffffff", "font-size": 10, "font-weight": 900
         }, outerG);
         bang.textContent = "!";
       }

       // Selection Outline
       if (isSel) {
         el("rect", {
           class: "selection-box",
           x: relLeft - 4, y: relTop - 4, width: rotBounds.width + 8, height: rotBounds.height + 8, rx: 6,
           fill: "none", stroke: "#3b82f6", "stroke-width": 1.8, "stroke-dasharray": "4 3"
         }, outerG);
       }

          // Render Lubang Terminal
          for (const t of def.terminals) {
            const pt = getRotatedTerminalPos(comp, t);
            el("circle", {
              class: "terminal-dot",
              cx: pt.x - comp.x, cy: pt.y - comp.y, r: 4.2,
              fill: "#e2e8f0", stroke: "#334155", "stroke-width": 1.4
            }, outerG);
            el("circle", {
              class: "terminal-hit",
              "data-term-comp": comp.id,
              "data-term-id": t.id,
              cx: pt.x - comp.x, cy: pt.y - comp.y, r: 10,
              fill: "transparent"
            }, outerG);
          }
        }

        for (const comp of state.components) {
          if (comp.type === "label" || !comp.label) continue;
          const tag = getNameTagPosition(comp);
          const nameTagG = el("g", {
            class: "component-name-tag",
            "data-name-tag": comp.id,
            transform: `translate(${comp.x + tag.x}, ${comp.y + tag.y})`
          }, componentLayer);
          el("rect", {
            x: 0, y: 0, width: tag.width, height: 15, rx: 3.5,
            fill: "#ffffff", stroke: "#94a3b8", "stroke-width": 0.9
          }, nameTagG);
          const gl = el("text", {
            x: tag.width / 2, y: 10.5, "text-anchor": "middle",
            fill: "#0f172a", "font-size": 8.5, "font-weight": 700
          }, nameTagG);
          gl.textContent = comp.label;
          const title = el("title", {}, nameTagG);
          title.textContent = "Seret untuk memindahkan nama komponen";
        }
      }

      function renderWirePreview() {
        previewLayer.innerHTML = "";
        if (!state.drawingWire || state.drawingWire.points.length === 0) return;
        const targetRadius = state.drawingWire.targetRadius || state.wireTargetRadius || 12;
        const naturalPath = buildNaturalWirePath(state.drawingWire.points, targetRadius);
        el("path", {
          d: naturalPath.d, fill: "none",
          stroke: state.drawingWire.color === "PE" ? "#16a34a" : state.drawingWire.color,
          "stroke-width": state.drawingWire.width, "stroke-dasharray": "6 4",
          "stroke-linecap": "round", "stroke-linejoin": "round",
          "pointer-events": "none"
        }, previewLayer);
      }

      /* =========================================================
         10. PANEL PROPERTI KANAN (INSPECTOR)
         ========================================================= */
      function renderPropertiesPanel() {
        // Jika tidak ada item terpilih -> tampilkan Ringkasan Panel & Keseimbangan Fasa R-S-T
        if (!state.selected) {
          const { phaseW, totalW, imbalance, hasThreePhaseSource } = state.puilResult;
          const maxP = Math.max(phaseW.R, phaseW.S, phaseW.T, 1);
          propsPanel.innerHTML = `
            <div class="prop-header">
              <span class="prop-title">📊 Ringkasan Panel</span>
              <span style="font-size:10px;color:#60a5fa;font-weight:700;">PUIL</span>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">${hasThreePhaseSource ? "Keseimbangan Beban 3 Fasa" : "Distribusi Beban (Sistem 1 Fasa)"}</div>
              <div class="calc-box">
                <div class="calc-row"><span>Fasa R (L1)</span><strong>${Math.round(phaseW.R)} W</strong></div>
                <div class="bar-track"><div class="bar-fill" style="width:${(phaseW.R / maxP) * 100}%;background:#94a3b8;"></div></div>
                <div class="calc-row" style="margin-top:4px;"><span>Fasa S (L2)</span><strong>${Math.round(phaseW.S)} W</strong></div>
                <div class="bar-track"><div class="bar-fill" style="width:${(phaseW.S / maxP) * 100}%;background:#b45309;"></div></div>
                <div class="calc-row" style="margin-top:4px;"><span>Fasa T (L3)</span><strong>${Math.round(phaseW.T)} W</strong></div>
                <div class="bar-track"><div class="bar-fill" style="width:${(phaseW.T / maxP) * 100}%;background:#64748b;"></div></div>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Total Daya Terpasang</span><strong>${(totalW / 1000).toFixed(2)} kW</strong></div>
                <div class="calc-row"><span>Ketidakseimbangan</span><strong style="color:${!hasThreePhaseSource ? "#94a3b8" : imbalance > 20 ? "#fbbf24" : "#86efac"};">${hasThreePhaseSource ? `${imbalance}%` : "N/A (1 fasa)"}</strong></div>
                <div class="calc-row"><span>Jumlah Komponen</span><strong>${state.components.length} item</strong></div>
                <div class="calc-row"><span>Jumlah Jalur Kabel</span><strong>${state.wires.length} jalur</strong></div>
              </div>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Aksi Cepat Lembar Kerja</div>
              <button id="propQuickDin" class="btn" style="background:#1e293b;border-color:#334155;justify-content:flex-start;">➕ Tambah Batang DIN Rail</button>
              <button id="propQuickBox" class="btn" style="background:#1e293b;border-color:#334155;justify-content:flex-start;">⬜ Tambah Garis Batas Panel</button>
              <button id="propQuickExport" class="btn success" style="justify-content:flex-start;">⬇️ Export PDF / SVG / PNG</button>
              <button id="propQuickGuide" class="btn" style="justify-content:flex-start;">📖 Buka Buku Panduan</button>
            </div>
            <div style="font-size:10.5px;color:#64748b;line-height:1.4;">
              Klik komponen, kabel, DIN Rail, atau garis batas panel di kanvas untuk mengedit propertinya di sini.
            </div>
          `;
          document.getElementById("propQuickDin").addEventListener("click", addNewDinRail);
          document.getElementById("propQuickBox").addEventListener("click", addNewPanelBox);
          document.getElementById("propQuickExport").addEventListener("click", openExportModal);
          document.getElementById("propQuickGuide").addEventListener("click", (e) => {
            e.preventDefault();
            openPanduan();
          });
          return;
        }

        // 1. Jika PANEL BOX terpilih
        if (state.selected.kind === "panel") {
          const box = state.panelBoxes.find((b) => b.id === state.selected.id);
          if (!box) { state.selected = null; renderPropertiesPanel(); return; }
          const cmW = Math.round(box.w / 10);
          const cmH = Math.round(box.h / 10);
          propsPanel.innerHTML = `
            <div class="prop-header">
              <span class="prop-title">⬜ Batas Box Panel</span>
              <button id="propDelItem" class="btn danger" style="height:24px;padding:0 7px;">Hapus</button>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Dimensi Dunia Nyata (10px = 1 cm)</div>
              <div class="prop-field">
                <label class="prop-label">Nama / Kode Box Panel</label>
                <input id="pBoxLabel" class="prop-input" type="text" value="${escapeXml(box.label || "PANEL SDP")}" />
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Lebar (cm)</label>
                  <input id="pBoxW" class="prop-input" type="number" min="15" max="300" value="${cmW}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Tinggi (cm)</label>
                  <input id="pBoxH" class="prop-input" type="number" min="15" max="300" value="${cmH}" />
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">Ukuran Standar Box Panel</label>
                <select id="pBoxPreset" class="prop-select">
                  <option value="">-- Pilih Ukuran Standar --</option>
                  <option value="30x40">30 × 40 cm (300×400 mm)</option>
                  <option value="40x60">40 × 60 cm (400×600 mm)</option>
                  <option value="50x70">50 × 70 cm (500×700 mm)</option>
                  <option value="60x80">60 × 80 cm (600×800 mm)</option>
                  <option value="80x60">80 × 60 cm (800×600 mm)</option>
                  <option value="100x70">100 × 70 cm (1000×700 mm)</option>
                </select>
              </div>
              <button id="pBoxSwap" class="btn" style="background:#1e293b;border-color:#334155;">↻ Tukar Lebar &amp; Tinggi (R)</button>
            </div>
          `;
          document.getElementById("pBoxLabel").addEventListener("input", (e) => { box.label = e.target.value; renderPanelBoxes(); });
          document.getElementById("pBoxW").addEventListener("change", (e) => {
            pushHistory();
            box.w = Math.max(150, Math.min(3000, (Number(e.target.value) || 40) * 10));
            renderAll();
          });
          document.getElementById("pBoxH").addEventListener("change", (e) => {
            pushHistory();
            box.h = Math.max(150, Math.min(3000, (Number(e.target.value) || 50) * 10));
            renderAll();
          });
          document.getElementById("pBoxPreset").addEventListener("change", (e) => {
            if (!e.target.value) return;
            const [cw, ch] = e.target.value.split("x").map(Number);
            pushHistory();
            box.w = cw * 10;
            box.h = ch * 10;
            renderAll();
          });
          document.getElementById("pBoxSwap").addEventListener("click", rotateSelected);
          document.getElementById("propDelItem").addEventListener("click", deleteSelected);
          return;
        }

        // 2. Jika DIN RAIL terpilih
        if (state.selected.kind === "din") {
          const rail = state.dinRails.find((r) => r.id === state.selected.id);
          if (!rail) { state.selected = null; renderPropertiesPanel(); return; }
          propsPanel.innerHTML = `
            <div class="prop-header">
              <span class="prop-title">📏 DIN Rail 35mm</span>
              <button id="propDelItem" class="btn danger" style="height:24px;padding:0 7px;">Hapus</button>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Pengaturan Rel</div>
              <div class="prop-field">
                <label class="prop-label">Label DIN Rail</label>
                <input id="pDinLabel" class="prop-input" type="text" value="${escapeXml(rail.label || "DIN RAIL")}" />
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Panjang (cm)</label>
                  <input id="pDinLen" class="prop-input" type="number" min="8" max="150" value="${Math.round(rail.length / 10)}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Orientasi</label>
                  <select id="pDinOrient" class="prop-select">
                    <option value="horizontal" ${rail.orientation !== "vertical" ? "selected" : ""}>Horizontal</option>
                    <option value="vertical" ${rail.orientation === "vertical" ? "selected" : ""}>Vertikal</option>
                  </select>
                </div>
              </div>
              <button id="pDinRot" class="btn" style="background:#1e293b;border-color:#334155;">↻ Putar Horizontal / Vertikal (R)</button>
            </div>
          `;
          document.getElementById("pDinLabel").addEventListener("input", (e) => { rail.label = e.target.value; renderDinRails(); });
          document.getElementById("pDinLen").addEventListener("change", (e) => {
            pushHistory();
            rail.length = Math.max(80, Math.min(1500, (Number(e.target.value) || 30) * 10));
            renderAll();
          });
          document.getElementById("pDinOrient").addEventListener("change", (e) => {
            pushHistory();
            rail.orientation = e.target.value;
            renderAll();
          });
          document.getElementById("pDinRot").addEventListener("click", rotateSelected);
          document.getElementById("propDelItem").addEventListener("click", deleteSelected);
          return;
        }

        // 3. Jika KABEL terpilih
        if (state.selected.kind === "wire") {
          const w = state.wires.find((x) => x.id === state.selected.id);
          if (!w) { state.selected = null; renderPropertiesPanel(); return; }
          const wireNeedsReview = state.connectionIssues.some((issue) => issue.wireId === w.id);
          const selectedSection = w.section || "2.5";
          const selectedPreset = CABLE_BENDING_PRESETS[selectedSection] || CABLE_BENDING_PRESETS["2.5"];
          const selectedRadius = Number(w.targetRadius) || selectedPreset.targetRadius;
          const selectedBend = buildNaturalWirePath(w.points, selectedRadius);
          const bendTooSharp = selectedBend.minRatio < 0.6;
          propsPanel.innerHTML = `
            <div class="prop-header">
              <span class="prop-title">〰️ Properti Kabel</span>
              <button id="propDelItem" class="btn danger" style="height:24px;padding:0 7px;">Hapus</button>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Identitas &amp; Warna PUIL</div>
              <div class="prop-field">
                <label class="prop-label">Nomor / Kode Kabel (misal: W1, R1)</label>
                <input id="pWireCode" class="prop-input" type="text" placeholder="Kosongkan jika tanpa tag" value="${escapeXml(w.code || "")}" />
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Warna / Jalur</label>
                  <select id="pWireColor" class="prop-select">
                    <option value="#111827" ${w.color === "#111827" ? "selected" : ""}>Fasa R (Hitam)</option>
                    <option value="#92400e" ${w.color === "#92400e" ? "selected" : ""}>Fasa S (Cokelat)</option>
                    <option value="#64748b" ${w.color === "#64748b" ? "selected" : ""}>Fasa T (Abu-abu)</option>
                    <option value="#2563eb" ${w.color === "#2563eb" ? "selected" : ""}>Netral N (Biru)</option>
                    <option value="PE" ${w.color === "PE" ? "selected" : ""}>Ground PE (Kuning-Hijau)</option>
                    <option value="#dc2626" ${w.color === "#dc2626" ? "selected" : ""}>Kontrol (Merah)</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Ketebalan</label>
                  <select id="pWireWidth" class="prop-select">
                    <option value="2" ${w.width == 2 ? "selected" : ""}>2 px</option>
                    <option value="3" ${w.width == 3 ? "selected" : ""}>3 px</option>
                    <option value="4" ${w.width == 4 ? "selected" : ""}>4 px</option>
                    <option value="5" ${w.width == 5 ? "selected" : ""}>5 px</option>
                  </select>
                </div>
              </div>
              <div class="prop-field" style="margin-top:8px;">
                <label class="prop-label">Penampang / Standar Tekuk</label>
                <select id="pWireSection" class="prop-select">
                  ${Object.keys(CABLE_BENDING_PRESETS).filter((value, index, values) => values.indexOf(value) === index).map((value) => `
                    <option value="${value}" ${selectedSection == value ? "selected" : ""}>${value} mm2 - ${CABLE_BENDING_PRESETS[value].label}</option>
                  `).join("")}
                </select>
              </div>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Routing &amp; Sambungan</div>
              <div class="calc-row"><span>Status ujung kabel</span><strong style="color:${wireNeedsReview ? "#fbbf24" : "#86efac"};">${wireNeedsReview ? "Perlu ditinjau" : "Tidak ada ujung lepas"}</strong></div>
              <div class="calc-row"><span>Radius tekuk</span><strong style="color:${bendTooSharp ? "#fbbf24" : "#86efac"};">${bendTooSharp ? "Tekukan terlalu tajam" : "Radius tekuk: OK"}</strong></div>
              <div class="issue-desc">Seret titik siku biru pada jalur untuk mengubah bentuknya. Tambah detour untuk memberi ruang menghindari objek.</div>
              <div class="prop-grid-2">
                <button id="btnWireAddDetour" class="btn" type="button" title="Tambahkan detour siku pada segmen terpanjang">↪ Tambah detour</button>
                <button id="btnWireRemoveBend" class="btn" type="button" title="Hapus siku terakhir dan sambungkan ulang segmen" ${w.points.length <= 2 ? "disabled" : ""}>− Hapus siku</button>
              </div>
            </div>
          `;
          document.getElementById("pWireCode").addEventListener("input", (e) => { w.code = e.target.value; renderWires(); });
          document.getElementById("pWireColor").addEventListener("change", (e) => { pushHistory(); w.color = e.target.value; renderWires(); });
          document.getElementById("pWireWidth").addEventListener("change", (e) => { pushHistory(); w.width = Number(e.target.value); renderWires(); });
          document.getElementById("pWireSection").addEventListener("change", (e) => {
            pushHistory();
            w.section = e.target.value;
            w.targetRadius = CABLE_BENDING_PRESETS[w.section].targetRadius;
            renderAll();
          });
          document.getElementById("btnWireAddDetour").addEventListener("click", () => {
            const points = createWireDetourPoints(w);
            if (!points) {
              showToast("Tidak ada segmen cukup panjang untuk menambahkan detour.");
              return;
            }
            pushHistory();
            w.points = points;
            renderAll();
            showToast("Detour ditambahkan; seret titik biru untuk menyesuaikan rute.");
          });
          document.getElementById("btnWireRemoveBend").addEventListener("click", () => {
            const points = createWireBendRemovalPoints(w);
            if (!points) return;
            pushHistory();
            w.points = points;
            renderAll();
            showToast("Siku terakhir dihapus dan jalur disambungkan ulang.");
          });
          document.getElementById("propDelItem").addEventListener("click", deleteSelected);
          return;
        }

        // 4. Jika KOMPONEN terpilih
        const comp = state.components.find((c) => c.id === state.selected.id);
        if (!comp) { state.selected = null; renderPropertiesPanel(); return; }
        const def = getDef(comp.type);
        const multiCount = getMultiSelectedComponents().length;
        const multiActionsHtml = multiCount > 1 ? `
          <div class="prop-section">
            <div class="prop-section-title">Pilihan Grup (${multiCount} komponen)</div>
            <div class="issue-desc">Ctrl+klik untuk tambah/hapus pilihan. Seret salah satu komponen terpilih untuk memindahkan grup.</div>
            <div class="prop-grid-2">
              <button id="btnAlignMultiLeft" class="btn" type="button" title="Sejajarkan tepi kiri komponen">Rata kiri</button>
              <button id="btnAlignMultiTop" class="btn" type="button" title="Sejajarkan tepi atas komponen">Rata atas</button>
              <button id="btnDistributeMulti" class="btn" type="button" title="Beri jarak horizontal yang sama">Ratakan jarak</button>
              <button id="btnClearMulti" class="btn" type="button">Lepas grup</button>
            </div>
          </div>
        ` : "";

        let extraHtml = "";
        if (def.isTransformer) {
          const connection = getTransformerConnection(comp);
          const values = getTransformerRatedValues(comp, connection);
          const phaseCurrent = state.puilResult.phaseCurrent || { R: 0, S: 0, T: 0 };
          const neutralCurrent = getTransformerNeutralCurrent(connection, phaseCurrent);
          const modeText = connection.mode === "threePhase"
            ? "Mode 3 fasa — L1, L2, L3 terhubung"
            : connection.mode === "singlePhase"
              ? `Mode 1 fasa 230 V — ${connection.phase} + N terhubung`
              : connection.mode === "incomplete"
                ? `Sambungan belum lengkap — ${connection.phases.length} pin fasa terdeteksi`
                : "Mode otomatis menunggu sambungan ke panel";
          const phaseCurrentText = connection.mode === "singlePhase"
            ? `${connection.phase === "L1" ? "R" : connection.phase === "L2" ? "S" : "T"}: ${phaseCurrent[{ L1: "R", L2: "S", L3: "T" }[connection.phase]].toFixed(2)} A`
            : connection.mode === "threePhase"
              ? `R: ${phaseCurrent.R.toFixed(2)} A · S: ${phaseCurrent.S.toFixed(2)} A · T: ${phaseCurrent.T.toFixed(2)} A`
              : "—";
          const neutralText = neutralCurrent === null
            ? "Menunggu sambungan fasa"
            : `${neutralCurrent.toFixed(2)} A`;
          const capacityOptions = TRANSFORMER_KVA_PRESETS.map((kva) =>
            `<option value="${kva}" ${values.capacityKva === kva ? "selected" : ""}>${kva.toLocaleString("id-ID")} kVA</option>`
          ).join("");

          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Kapasitas &amp; Impedansi Trafo</div>
              <div class="prop-field">
                <label class="prop-label">Kapasitas Nominal 3 Fasa</label>
                <select id="pTransformerKva" class="prop-select">${capacityOptions}</select>
              </div>
              <div class="prop-field">
                <label class="prop-label">Impedansi Hubung Singkat (Uk%)</label>
                <input id="pTransformerUk" class="prop-input" type="number" min="1" max="20" step="0.1" value="${values.ukPercent}" />
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Deteksi sambungan</span><strong>${modeText}</strong></div>
                ${connection.mode === "singlePhase" ? `<div class="calc-row"><span>Kapasitas fasa tunggal (1/3)</span><strong>${values.availableSinglePhaseKva.toFixed(1)} kVA</strong></div>` : ""}
                <div class="calc-row"><span>Arus nominal trafo (In)</span><strong>${values.nominalCurrentA.toFixed(2)} A</strong></div>
                <div class="calc-row"><span>Arus hubung singkat (Isc)</span><strong>${values.shortCircuitCurrentKa.toFixed(2)} kA</strong></div>
                <div class="calc-row"><span>Arus fasa terhitung</span><strong>${phaseCurrentText}</strong></div>
                <div class="calc-row"><span>Arus netral (I_N)</span><strong>${neutralText}</strong></div>
              </div>
              <div class="issue-desc">Isc (kA) = In (A) × 100 / Uk% / 1000. Nilai awal Uk 6%—sesuaikan dengan nameplate. Estimasi di terminal sekunder; impedansi kabel dan jaringan diabaikan. Untuk mode 1 fasa, kapasitas memakai 1/3 rating trafo 3 fasa.</div>
            </div>
          `;
        }
        if (def.isPlnMeter) {
          const status = getPlnStatus(comp);
          const preset = status.preset;
          const presets = getPlnPresets(comp);
          const phaseBar = status.phaseLoads;
          const loadPct = Math.min(100, Math.round((status.peakCurrent / preset.a) * 100));
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Konfigurasi Sambungan PLN</div>
              <div class="prop-field">
                <label class="prop-label">Nama Komponen</label>
                <input id="pCompName" class="prop-input" value="${escapeXml(comp.label || def.label)}" />
              </div>
              <div class="prop-field">
                <label class="prop-label">Golongan Daya Tersambung</label>
                <select id="pPlnVA" class="prop-select">
                  ${presets.map((item) => `<option value="${item.va}" ${preset.va === item.va ? "selected" : ""}>${item.va.toLocaleString("id-ID")} VA (${item.a} A)</option>`).join("")}
                </select>
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Tegangan PLN (V)</label>
                  <input id="pPlnVoltage" class="prop-input" type="number" min="180" max="240" step="1" value="${status.voltage}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Slider Tegangan</label>
                  <input id="pPlnVoltageSlider" class="prop-input" type="range" min="180" max="240" step="1" value="${status.voltage}" />
                </div>
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Mode Meteran</label>
                  <select id="pPlnMode" class="prop-select">
                    <option value="Pascabayar" ${comp.meterMode !== "Prabayar" ? "selected" : ""}>Pascabayar</option>
                    <option value="Prabayar" ${comp.meterMode === "Prabayar" ? "selected" : ""}>Prabayar (Token)</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Sisa kWh</label>
                  <input id="pPlnKwh" class="prop-input" type="number" min="0" step="1" value="${Number(comp.kwhBalance) || 0}" />
                </div>
              </div>
              <button id="pPlnAddKwh" class="btn" type="button">+ Isi 20 kWh</button>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Monitoring Beban &amp; MCB Pembatas</div>
              <button id="pPlnToggle" class="btn" type="button">${comp.isOn === false || comp.tripped ? "Nyalakan / Reset MCB PLN" : "Matikan MCB PLN"}</button>
              <div class="bar-track" style="margin-top:8px;"><div class="bar-fill" style="width:${loadPct}%;background:${status.overload ? "#ef4444" : loadPct > 80 ? "#f59e0b" : "#22c55e"};"></div></div>
              <div class="calc-row"><span>Beban terhadap In PLN</span><strong>${status.peakCurrent.toFixed(2)} A / ${preset.a} A (${loadPct}%)</strong></div>
              ${def.phases === 3 ? `
                <div class="calc-row"><span>Arus R / S / T</span><strong>${phaseBar.R.toFixed(2)} A / ${phaseBar.S.toFixed(2)} A / ${phaseBar.T.toFixed(2)} A</strong></div>
                <div class="calc-row"><span>Ketidakseimbangan</span><strong>${status.imbalance}%</strong></div>
              ` : ""}
              ${status.overload ? `<div style="margin-top:8px;padding:10px;border:1px solid #ef4444;background:#7f1d1d;color:#fee2e2;border-radius:6px;font-weight:800;">⚠️ MCB PEMBATAS PLN JEGLEK (${status.peakCurrent.toFixed(2)} A / ${preset.a} A)</div>` : ""}
            </div>
          `;
        }

        if (def.isVariac) {
          const status = getVariacStatus(comp);
          const targetVoltage = Math.max(0, Math.min(250, Number(comp.targetVoltage) ?? 230));
          const loadPct = status.maxCurrent > 0
            ? Math.min(100, Math.round((Math.max(status.outputCurrent, status.inputCurrent) / status.maxCurrent) * 100))
            : 0;
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Identitas &amp; Kontrol Utama</div>
              <div class="prop-field">
                <label class="prop-label">Nama Komponen</label>
                <input id="pCompName" class="prop-input" value="${escapeXml(comp.label || "Variac 1P+N+PE")}" />
              </div>
              <button id="pVariacToggle" class="btn" type="button">${comp.isOn !== false ? "POWER: ON" : "POWER: OFF"}</button>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Pengaturan Tegangan Output</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Slider Tegangan</label>
                  <input id="pVariacSlider" class="prop-input" type="range" min="0" max="250" step="1" value="${targetVoltage}" style="padding:4px;" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Target Tegangan Output (V)</label>
                  <input id="pVariacTarget" class="prop-input" type="number" min="0" max="250" step="1" value="${targetVoltage}" />
                </div>
              </div>
              <div class="prop-grid-2">
                <button class="btn" id="pVariacMinus10" type="button">[-10 V]</button>
                <button class="btn" id="pVariacMinus1" type="button">[-1 V]</button>
                <button class="btn" id="pVariacPlus1" type="button">[+1 V]</button>
                <button class="btn" id="pVariacPlus10" type="button">[+10 V]</button>
              </div>
              <div class="prop-grid-2" style="margin-top:6px;">
                <button class="btn" data-variac-preset="0" type="button">0 V</button>
                <button class="btn" data-variac-preset="110" type="button">110 V</button>
                <button class="btn" data-variac-preset="220" type="button">220 V</button>
                <button class="btn" data-variac-preset="230" type="button">230 V</button>
                <button class="btn" data-variac-preset="250" type="button">250 V</button>
              </div>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Monitoring Dinamis &amp; Sikat Karbon</div>
              <div class="prop-field">
                <label class="prop-label">Kapasitas Variac</label>
                <select id="pVariacCapacity" class="prop-select">
                  ${[500,1000,2000,3000,5000].map((va) => `<option value="${va}" ${status.capacityVA === va ? "selected" : ""}>${va} VA (${(va / 250).toFixed(0)} A)</option>`).join("")}
                </select>
              </div>
              <label class="prop-label" style="display:flex;align-items:center;gap:6px;margin:6px 0;">
                <input id="pVariacFuse" type="checkbox" ${comp.fuseInternal ? "checked" : ""} style="accent-color:#ef4444;" />
                Proteksi Fuse Internal (Auto-OFF &gt; 125% Imax)
              </label>
              <div class="calc-box">
                <div class="calc-row"><span>Tegangan Input</span><strong>${status.inputVoltage.toFixed(1)} V</strong></div>
                <div class="calc-row"><span>Arus ke MCB Hulu</span><strong>${status.inputCurrent.toFixed(2)} A</strong></div>
                <div class="calc-row"><span>Tegangan Output</span><strong>${status.outputVoltage.toFixed(1)} V</strong></div>
                <div class="calc-row"><span>Arus Beban Output</span><strong>${status.outputCurrent.toFixed(2)} A</strong></div>
                <div class="calc-row"><span>Daya Keluaran</span><strong>${status.outputPower.toFixed(1)} W</strong></div>
                <div class="calc-row"><span>Status PE</span><strong style="color:${status.peOk ? "#22c55e" : "#ef4444"};">${status.peOk ? "PE Terhubung" : "Sasis belum dibumikan"}</strong></div>
              </div>
              <div class="bar-track" style="margin-top:7px;"><div class="bar-fill" style="width:${loadPct}%;background:${status.overload ? "#ef4444" : loadPct > 80 ? "#f59e0b" : "#22c55e"};"></div></div>
              <div class="calc-row"><span>Beban Sikat Karbon</span><strong>${loadPct}% (${Math.max(status.outputCurrent, status.inputCurrent).toFixed(2)} / ${status.maxCurrent.toFixed(2)} A)</strong></div>
              ${status.overload ? `<div style="margin-top:8px;padding:10px;border:1px solid #ef4444;background:#7f1d1d;color:#fee2e2;border-radius:6px;font-weight:800;">⚠️ OVERLOAD SIKAT KARBON (${Math.max(status.outputCurrent, status.inputCurrent).toFixed(2)} A / ${status.maxCurrent.toFixed(2)} A)</div>` : ""}
            </div>
          `;
        }
        if (def.isLamp) {
          const lampStatus = getLampStatus(comp);
          const currentA = Math.max(0, Number(comp.currentA) || 1);
          const voltageV = Math.max(0, Number(comp.voltageV) || 230);
          const watt = voltageV * currentA;
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">SPESIFIKASI BEBAN LAMPU</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Arus Manual (A)</label>
                  <input id="pLampCurrent" class="prop-input" type="number" min="0" step="0.1" value="${currentA}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Volt (V)</label>
                  <input id="pLampVoltage" class="prop-input" type="number" min="0" step="1" value="${voltageV}" />
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">Watt Otomatis (W)</label>
                <input id="pLampWatt" class="prop-input" type="number" value="${watt}" readonly />
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Status Lampu</span><strong style="color:${lampStatus.isLit ? "#22c55e" : lampStatus.phaseToPhase ? "#ef4444" : "#94a3b8"};">${lampStatus.phaseToPhase ? "● GANGGUAN ANTAR-FASA" : lampStatus.isLit ? "● MENYALA (ON)" : "○ PADAM (OFF)"}</strong></div>
                <div class="calc-row"><span>Jalur Fasa (P / L)</span><strong>${lampStatus.phaseActive ? `Aktif — ${lampStatus.phaseSource}` : "Terputus / Hulu OFF"}</strong></div>
                <div class="calc-row"><span>Jalur Netral (N)</span><strong>${lampStatus.neutralConnected ? `Terhubung — ${lampStatus.neutralSource}` : "Belum Terhubung"}</strong></div>
                <div class="calc-row"><span>Arus Aktual</span><strong>${lampStatus.currentA.toFixed(1)} A</strong></div>
              </div>
              ${lampStatus.reversed ? `<div style="margin-top:8px;padding:8px;border:1px solid #f59e0b;background:#78350f;color:#fde68a;border-radius:6px;font-weight:700;">Polaritas L/N Lampu terbalik</div>` : ""}
              ${lampStatus.phaseToPhase ? `<div style="margin-top:8px;padding:8px;border:1px solid #ef4444;background:#7f1d1d;color:#fee2e2;border-radius:6px;font-weight:800;">⚠️ OVERVOLTAGE ANTAR-FASA 400 V</div>` : ""}
            </div>
          `;
        }

        if (def.isBreaker) {
          const linkedLabels = isMcbAutoTrip(comp)
            ? getActiveLabelsByBreaker().get(comp.id) || []
            : [];
          const mcbLoad = isMcbAutoTrip(comp) ? getMcbLoadDetails(comp, linkedLabels) : null;
          const breakerPowered = isBreakerPoweredFromPlnOrSource(comp);
          const loadA = mcbLoad
            ? (breakerPowered ? mcbLoad.loadA : 0)
            : breakerPowered ? calcLoadCurrent(comp) : 0;
          const ratingA = Number(comp.ratingA) || 16;
          const pct = Math.min(100, Math.round((loadA / ratingA) * 100));
          const barCol = loadA > ratingA ? "#ef4444" : loadA > ratingA * 0.8 ? "#f59e0b" : "#22c55e";
          const loadWatt = mcbLoad
            ? (breakerPowered ? mcbLoad.loadWatt : 0)
            : breakerPowered ? Number(comp.loadWatt) || 0 : 0;
          const mcbCapacity = isMcbAutoTrip(comp) ? getMcbCapacity(comp) : null;
          const cascadeHierarchy = buildBreakerHierarchy();
          const cascadeLoads = getCascadedPhaseLoads(cascadeHierarchy);
          let upstreamInfo = "";
          let cascadeSummary = "";
          if (["mcb3p", "mccb"].includes(comp.type)) {
            const hierarchyEntry = cascadeHierarchy.get(comp.id);
            const loads = cascadeLoads.get(comp.id) || comp.phaseLoadA || { R: 0, S: 0, T: 0 };
            const branchCount = hierarchyEntry
              ? ["R", "S", "T"].reduce((sum, phase) => sum + hierarchyEntry.branches[phase].size, 0)
              : 0;
            cascadeSummary = `
              <div class="calc-row"><span>Arus terukur R / S / T</span><strong>${loads.R.toFixed(2)} A / ${loads.S.toFixed(2)} A / ${loads.T.toFixed(2)} A</strong></div>
              <div class="calc-row"><span>Jumlah cabang MCB 1P / RCBO</span><strong>${branchCount} cabang</strong></div>
            `;
          }
          if (["mcb1p", "rcbo2p"].includes(comp.type)) {
            let upstream = null;
            let upstreamPhase = "";
            for (const [upstreamId, entry] of cascadeHierarchy.entries()) {
              for (const phase of ["R", "S", "T"]) {
                if (entry.branches[phase].has(comp.id)) {
                  upstream = entry.upstream;
                  upstreamPhase = phase;
                  break;
                }
              }
              if (upstream) break;
            }
            const supplyStatus = comp.tripped === true
              ? getMcbTripStatus(comp)
              : comp.isEnergized === false
                ? "Padam — Hulu OFF"
                : comp.isOn === false
                  ? "OFF Manual"
                  : "Bertegangan / ON";
            upstreamInfo = upstream
              ? `<div class="calc-row"><span>Hulu MCB 3P/MCCB</span><strong>${escapeXml(upstream.label || getDef(upstream.type).label)} — Fasa ${escapeXml(upstreamPhase)}</strong></div>`
              : `<div class="calc-row"><span>Hulu MCB 3P/MCCB</span><strong>Belum terdeteksi</strong></div>`;
            upstreamInfo += `<div class="calc-row"><span>Status suplai</span><strong>${supplyStatus}</strong></div>`;
          }
          const curve = ["B", "C", "D"].includes(comp.curve) ? comp.curve : "C";
          const tripMultipliers = { B: [3, 5], C: [5, 10], D: [10, 20] }[curve];
          const curveDescription = {
            B: "Beban resistif, lampu, atau kabel panjang.",
            C: "Instalasi umum, stop kontak, atau beban induktif ringan.",
            D: "Motor, trafo, atau beban dengan arus start tinggi."
          }[curve];
          const ampOpts = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160]
            .map((a) => `<option value="${a}" ${ratingA === a ? "selected" : ""}>${a} A</option>`).join("");
          const cableOpts = Object.keys(CABLE_MAX_AMP)
            .map((mm) => `<option value="${mm}" ${(comp.wireSizeMm2 || "2.5") === mm ? "selected" : ""}>${mm} mm² (maks ${CABLE_MAX_AMP[mm]}A)</option>`).join("");

          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Spesifikasi Proteksi &amp; Beban PUIL</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Rating Ampere</label>
                  <select id="pCompAmp" class="prop-select">${ampOpts}</select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Kurva Trip</label>
                  <select id="pCompCurve" class="prop-select">
                    <option value="B" ${comp.curve === "B" ? "selected" : ""}>Kurva B</option>
                    <option value="C" ${(comp.curve || "C") === "C" ? "selected" : ""}>Kurva C</option>
                    <option value="D" ${comp.curve === "D" ? "selected" : ""}>Kurva D</option>
                  </select>
                </div>
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Fasa Sumber</label>
                  <select id="pCompPhase" class="prop-select">
                    <option value="R" ${(comp.phase || "R") === "R" ? "selected" : ""}>Fasa R (L1)</option>
                    <option value="S" ${comp.phase === "S" ? "selected" : ""}>Fasa S (L2)</option>
                    <option value="T" ${comp.phase === "T" ? "selected" : ""}>Fasa T (L3)</option>
                    <option value="3P" ${comp.phase === "3P" ? "selected" : ""}>3 Fasa (R-S-T)</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Daya Beban (Watt)${mcbLoad && mcbLoad.linkedLabels.length ? " — otomatis" : ""}</label>
                  <input id="pCompWatt" class="prop-input" type="number" min="0" step="50" value="${mcbLoad ? Math.round(loadWatt) : comp.loadWatt || 0}" ${mcbLoad && mcbLoad.linkedLabels.length ? "readonly title=\"Total daya dari beban aktif yang terhubung\"" : ""} />
                </div>
              </div>
              <div class="prop-field">
                <label class="prop-label">Penampang Kabel Keluaran</label>
                <select id="pCompCable" class="prop-select">${cableOpts}</select>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Estimasi Arus Beban</span><strong ${isMcbAutoTrip(comp) ? 'id="mcbLoadCurrent"' : ""}>${loadA.toFixed(2)} A / ${ratingA} A</strong></div>
                <div class="bar-track"><div class="bar-fill" ${isMcbAutoTrip(comp) ? 'id="mcbLoadBar"' : ""} style="width:${pct}%;background:${barCol};"></div></div>
                ${mcbCapacity ? `
                  <div class="calc-row"><span>Status MCB</span><strong id="mcbStatusText" style="color:${comp.tripped ? "#ef4444" : comp.isOn === false || comp.isEnergized === false ? "#94a3b8" : "#22c55e"};">${getMcbTripStatus(comp)}</strong></div>
                  ${cascadeSummary}
                  ${upstreamInfo}
                  <div class="calc-row"><span>Kapasitas maksimum</span><strong>${Math.round(mcbCapacity.maximumWatt).toLocaleString("id-ID")} W / ${Math.round(mcbCapacity.maximumVA).toLocaleString("id-ID")} VA</strong></div>
                  <div class="calc-row"><span>Daya beban / batas</span><strong id="mcbPowerCapacity" style="color:${loadWatt > mcbCapacity.maximumWatt ? "#ef4444" : "#22c55e"};">${Math.round(loadWatt).toLocaleString("id-ID")} W / ${Math.round(mcbCapacity.maximumWatt).toLocaleString("id-ID")} W</strong></div>
                  <div class="calc-row"><span>Trip magnetik Kurva ${curve}</span><strong>${tripMultipliers[0]}–${tripMultipliers[1]} × In (${(tripMultipliers[0] * ratingA).toFixed(0)}–${(tripMultipliers[1] * ratingA).toFixed(0)} A)</strong></div>
                  <div class="calc-row"><span>Batas thermal IEC 60898-1</span><strong>Non-trip ≤ 1.13 × In (${(ratingA * 1.13).toFixed(2)} A) · Trip pasti ≥ 1.45 × In (${(ratingA * 1.45).toFixed(2)} A)</strong></div>
                ` : ""}
              </div>
              ${mcbCapacity ? `<div class="issue-desc">${curveDescription} Simulasi beban lebih memutus saat arus melebihi In. Ambang thermal dan trip magnetik ditampilkan sebagai referensi; waktu trip aktual bergantung pada kurva dan perangkat MCB.</div>` : ""}
            </div>
          `;
        }

        if (def.hasRcd) {
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Sensitivitas Arus Bocor (RCD)</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Arus Nominal</label>
                  <select id="pRcdAmp" class="prop-select">
                    ${[25, 40, 63, 80, 100].map((a) => `<option value="${a}" ${(comp.ratingA || 40) == a ? "selected" : ""}>${a} A</option>`).join("")}
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Sensitivitas</label>
                  <select id="pRcdMa" class="prop-select">
                    ${[10, 30, 100, 300].map((m) => `<option value="${m}" ${(comp.rcdMa || 30) == m ? "selected" : ""}>${m} mA</option>`).join("")}
                  </select>
                </div>
              </div>
            </div>
          `;
        }
        
        if (def.isSpd) {
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Spesifikasi Surge Arrester (SPD)</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Arus Maks (Imax)</label>
                  <select id="pSpdImax" class="prop-select">
                    <option value="20" ${(comp.imaxKa || 40) == 20 ? "selected" : ""}>20 kA (T2)</option>
                    <option value="40" ${(comp.imaxKa || 40) == 40 ? "selected" : ""}>40 kA (T2)</option>
                    <option value="65" ${(comp.imaxKa || 40) == 65 ? "selected" : ""}>65 kA (T1+T2)</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Status Cartridge</label>
                  <select id="pSpdStatus" class="prop-select">
                    <option value="ok" ${comp.spdHealthy !== false ? "selected" : ""}>Hijau (Normal)</option>
                    <option value="replace" ${comp.spdHealthy === false ? "selected" : ""}>Merah (Rusak / Replace)</option>
                  </select>
                </div>
              </div>
              <div class="issue-desc">Pasang SPD secara paralel setelah Main MCB dan pastikan terminal PE terhubung ke Grounding.</div>
            </div>
          `;
        }

        if (def.isCombinedBusbar) {
          const metrics = state.puilResult.combinedBusbars && state.puilResult.combinedBusbars[comp.id] || {
            neutralCurrent: 0, nominalA: Number(comp.busbarRatingA) || 63,
            neutralResistance: Number(comp.neutralResistanceOhm) || 0.15,
            neutralVoltage: 0, earthResistance: Number(comp.earthResistanceOhm ?? 2.5),
            faultCurrent: Number(comp.faultCurrentA) || 0, touchVoltage: 0, peReturnCurrent: 0,
            crossBonded: false, neutralReturnThroughPe: false, rcdDownstream: false
          };
          const earthStatus = metrics.earthResistance > 0 && metrics.earthResistance <= 2
            ? { label: "LULUS OPTIMAL", color: "#22c55e" }
            : metrics.earthResistance > 2 && metrics.earthResistance <= 5
              ? { label: "LULUS UMUM", color: "#f59e0b" }
              : { label: "TIDAK MEMENUHI / GAGAL", color: "#ef4444" };
          const neutralPct = metrics.nominalA > 0 ? Math.min(100, metrics.neutralCurrent / metrics.nominalA * 100) : 0;
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Identitas &amp; Isolasi N–PE</div>
              <label class="toggle-row" style="margin-top:8px;">
                <span>Link PEN (TN-C-S)</span>
                <input id="pCombinedPen" type="checkbox" ${comp.linkPen === true ? "checked" : ""} />
              </label>
              ${comp.linkPen === true && metrics.rcdDownstream
                ? '<div class="issue-desc" style="color:#fbbf24;">Peringatan: Link PEN berada di sisi keluaran RCCB/RCBO.</div>'
                : '<div class="issue-desc">Kolom N dan PE tetap terisolasi kecuali opsi Link PEN diaktifkan.</div>'}
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Parameter &amp; Monitoring Netral (N)</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Rating Arus Busbar</label>
                  <select id="pCombinedRating" class="prop-select">
                    ${[40, 63, 100, 125].map((amp) => `<option value="${amp}" ${metrics.nominalA === amp ? "selected" : ""}>${amp} A</option>`).join("")}
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">R Jalur Netral (Ω)</label>
                  <input id="pCombinedNeutralR" class="prop-input" type="number" min="0" step="0.01" value="${metrics.neutralResistance.toFixed(2)}" />
                </div>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Estimasi arus netral I<sub>N</sub></span><strong>${metrics.neutralCurrent.toFixed(2)} A</strong></div>
                <div class="calc-row"><span>Beban / rating</span><strong style="color:${neutralPct >= 100 ? "#ef4444" : neutralPct >= 80 ? "#f59e0b" : "#22c55e"};">${neutralPct.toFixed(0)}% · ${metrics.nominalA} A</strong></div>
                <div class="bar-track"><div class="bar-fill" style="width:${neutralPct}%;background:${neutralPct >= 100 ? "#ef4444" : neutralPct >= 80 ? "#f59e0b" : "#22c55e"};"></div></div>
                <div class="calc-row"><span>Estimasi V<sub>N-PE</sub></span><strong>${metrics.neutralVoltage.toFixed(2)} V</strong></div>
              </div>
              <div class="issue-desc">Estimasi arus netral dihitung dari beban pada feeder yang terhubung ke sumber atau proteksi di jalur busbar ini.</div>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">Pembumian &amp; Tegangan Sentuh (PE)</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Tahanan Arde R<sub>PE</sub> (Ω)</label>
                  <input id="pCombinedEarthR" class="prop-input" type="number" min="0.01" max="500" step="0.1" value="${metrics.earthResistance}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Arus Gangguan Simulasi (A)</label>
                  <input id="pCombinedFault" class="prop-input" type="number" min="0" step="0.01" value="${metrics.faultCurrent}" />
                </div>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Status acuan PUIL 2020</span><strong style="color:${earthStatus.color};">${earthStatus.label}</strong></div>
                <div class="calc-row"><span>U<sub>sentuh</sub> (estimasi)</span><strong style="color:${metrics.touchVoltage > 50 ? "#ef4444" : "#22c55e"};">${metrics.touchVoltage.toFixed(1)} V / 50 V</strong></div>
                <div class="calc-row"><span>Arus kembali melalui PE</span><strong style="color:${metrics.peReturnCurrent > 0 ? "#ef4444" : "#22c55e"};">${metrics.peReturnCurrent.toFixed(2)} A</strong></div>
              </div>
              <div class="issue-desc">Nilai PUIL di sini hanya acuan pemeriksaan aplikasi, bukan sertifikasi atau pengukuran lapangan.</div>
            </div>
          `;
        }

        if (def.isGroundBusbar) {
          const ohmVal = Number(comp.earthResistanceOhm ?? 2.5);
          const statusColor = ohmVal <= 2.0 ? "#22c55e" : ohmVal <= 5.0 ? "#f59e0b" : "#ef4444";
          const statusLabel = ohmVal <= 2.0
            ? "Sangat Baik (≤ 2,0 Ω • Aman untuk SPD)"
            : ohmVal <= 5.0
              ? "Memenuhi PUIL Umum (≤ 5,0 Ω)"
              : "Bahaya — Melampaui Batas PUIL (> 5,0 Ω)";

          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Pengukuran Tahanan Pembumian (PE)</div>
              <div class="prop-field">
                <label class="prop-label">Nilai Tahanan Arde (Ohm / Ω)</label>
                <input id="pGroundOhm" class="prop-input" type="number" min="0.01" max="500" step="0.1" value="${ohmVal}" />
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Terukur</span><strong>${ohmVal.toFixed(2)} Ω</strong></div>
                <div class="calc-row"><span>Status PUIL 2020</span><strong style="color:${statusColor};">${ohmVal <= 5 ? "LULUS" : "GAGAL"}</strong></div>
              </div>
              <div class="issue-desc" style="color:${statusColor};">${statusLabel}</div>
              <div class="issue-desc">Standar PUIL 2020: Maksimum 5,0 Ω untuk pembumian instalasi umum dan ≤ 2,0 Ω jika dilengkapi SPD/penangkal petir.</div>
            </div>
          `;
        }

        if (def.isSocket) {
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Beban Stop Kontak DIN</div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Fasa</label>
                  <select id="pSockPhase" class="prop-select">
                    <option value="R" ${(comp.phase || "R") === "R" ? "selected" : ""}>Fasa R</option>
                    <option value="S" ${comp.phase === "S" ? "selected" : ""}>Fasa S</option>
                    <option value="T" ${comp.phase === "T" ? "selected" : ""}>Fasa T</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Beban (Watt)</label>
                  <input id="pSockWatt" class="prop-input" type="number" min="0" step="50" value="${comp.loadWatt || 0}" />
                </div>
              </div>
            </div>
          `;
        }

        if (def.isTimer) {
          const timerPower = getTimerPowerStatus(comp);
          const timerStatus = getTimerContactStatus(comp);
          const timerLoadA = getTimerEffectiveCurrent(comp);
          const timerLimitA = Math.max(0.5, Number(comp.contactRatingA) || 20);
          const timerOverload = timerStatus.outputEnergized && timerLoadA > timerLimitA;
          const timerDuration = Math.max(30, Number(comp.timerDuration) || 30);
          const timerElapsed = Math.min(timerDuration, Math.max(0, Number(comp.timerElapsed) || 0));
          const timerPct = Math.min(100, Math.round((timerLoadA / timerLimitA) * 100));
          const timerLoadType = comp.timerLoadType || "resistive";
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Pengaturan Timer Panasonic</div>
              <div class="prop-field">
                <label class="prop-label">Mode Sakelar</label>
                <select id="pTimerMode" class="prop-select">
                  <option value="AUTO" ${(comp.timerMode || "AUTO") === "AUTO" ? "selected" : ""}>AUTO (Sesuai Jadwal)</option>
                  <option value="ON" ${comp.timerMode === "ON" ? "selected" : ""}>ON (Nyala Terus)</option>
                  <option value="OFF" ${comp.timerMode === "OFF" ? "selected" : ""}>OFF (Mati)</option>
                </select>
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Durasi Timer (detik)</label>
                  <input id="pTimerDuration" class="prop-input" type="number" min="30" step="30" value="${timerDuration}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Waktu Berjalan</label>
                  <div class="calc-row"><strong id="pTimerClock">${formatTimerElapsed(timerElapsed)} / ${formatTimerElapsed(timerDuration)}</strong></div>
                </div>
              </div>
              <div class="prop-grid-2">
                <button id="pTimerRun" class="btn" type="button">${comp.timerRunning ? "⏸ Jeda" : "▶ Mulai / Lanjut"}</button>
                <button id="pTimerReset" class="btn" type="button">↺ Reset</button>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Suplai S1/S2</span><strong>${timerPower.powerOk ? "OK — Bertegangan" : "Padam / Tidak Lengkap"}</strong></div>
                <div class="calc-row"><span>Status Kontak</span><strong>${timerStatus.outputEnergized ? "OUTPUT ON" : "OUTPUT OFF"}</strong></div>
              </div>
            </div>
            <div class="prop-section">
              <div class="prop-section-title">PARAMETER RATING ARUS &amp; KAPASITAS KONTAK</div>
              <div class="prop-field">
                <label class="prop-label">Jenis Beban</label>
                <select id="pTimerLoadType" class="prop-select">
                  <option value="resistive" ${timerLoadType === "resistive" ? "selected" : ""}>Resistif (cos φ = 1) — 20 A</option>
                  <option value="inductive" ${timerLoadType === "inductive" ? "selected" : ""}>Induktif (cos φ ≥ 0,6) — 12 A</option>
                  <option value="lighting" ${timerLoadType === "lighting" ? "selected" : ""}>Lampu Pijar / Penerangan — 10 A</option>
                  <option value="motor" ${timerLoadType === "motor" ? "selected" : ""}>Motor 1 Fasa 220–240 V — 1500 W (≈11,4 A)</option>
                  <option value="contactor" ${timerLoadType === "contactor" ? "selected" : ""}>Koil Kontaktor Magnetik — 2 A</option>
                </select>
              </div>
              <div class="prop-grid-2">
                <div class="prop-field">
                  <label class="prop-label">Batas Rating Kontak (A)</label>
                  <input id="pTimerContactRating" class="prop-input" type="number" min="0.5" step="0.5" value="${timerLimitA}" />
                </div>
                <div class="prop-field">
                  <label class="prop-label">Arus Beban Manual (A)</label>
                  <input id="pTimerLoadAmp" class="prop-input" type="number" min="0" step="0.5" value="${Number(comp.loadAmpManual) || 0}" />
                </div>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Arus Melintas / Batas</span><strong>${timerLoadA.toFixed(1)} A / ${timerLimitA.toFixed(1)} A</strong></div>
                <div class="bar-track"><div class="bar-fill" id="pTimerLoadBar" style="width:${timerPct}%;background:${timerOverload ? "#ef4444" : timerLoadA > timerLimitA * 0.8 ? "#f59e0b" : "#22c55e"};"></div></div>
                <div class="calc-row"><span>Status</span><strong id="pTimerLoadStatus" style="color:${timerOverload ? "#ef4444" : "#22c55e"};">${timerOverload ? `OVERLOAD KONTAK (${timerLoadA.toFixed(1)} A / ${timerLimitA.toFixed(1)} A)` : "AMAN"}</strong></div>
              </div>
              ${timerOverload ? `
                <div style="margin-top:8px;padding:10px;border:1px solid #ef4444;background:#7f1d1d;color:#fee2e2;border-radius:6px;font-weight:800;">
                  ⚠️ OVERLOAD KONTAK (${timerLoadA.toFixed(1)} A / ${timerLimitA.toFixed(1)} A)<br/>
                  Risiko kontak rusak/terbakar — gunakan Kontaktor Magnetik.
                </div>
              ` : ""}
            </div>
          `;
        }

        if (def.isMeter) {
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Tampilan Digital TOMZN</div>
              <div class="prop-grid-2">
                <div class="prop-field"><label class="prop-label">Volt (V)</label><input id="pMetV" class="prop-input" value="${escapeXml(comp.meterVolt || "220")}" /></div>
                <div class="prop-field"><label class="prop-label">Ampere (A)</label><input id="pMetA" class="prop-input" value="${escapeXml(comp.meterAmp || "0.91")}" /></div>
                <div class="prop-field"><label class="prop-label">Watt (W)</label><input id="pMetW" class="prop-input" value="${escapeXml(comp.meterWatt || "202")}" /></div>
                <div class="prop-field"><label class="prop-label">Energi (kWh)</label><input id="pMetK" class="prop-input" value="${escapeXml(comp.meterKwh || "00.01")}" /></div>
              </div>
            </div>
          `;
        }

        if (def.isTerminalStrip) {
          const sl = comp.stripLabels || ["C1", "N1", "C2", "N2", "C3", "N3", "C4", "N4"];
          extraHtml += `
            <div class="prop-section">
              <div class="prop-section-title">Label 8 Jalur Terminal</div>
              <div class="prop-grid-2">
                ${sl.map((val, i) => `
                  <div class="prop-field">
                    <label class="prop-label">Pin ${i + 1}</label>
                    <input class="prop-input p-strip-in" data-idx="${i}" maxlength="4" value="${escapeXml(val)}" />
                  </div>
                `).join("")}
              </div>
            </div>
          `;
        }

        let labelModeHtml = "";
        let labelMode = "annotation";
        if (def.isLabel) {
          labelMode = getLabelMode(comp);
          const modeTabs = `
            <div class="prop-mode-tabs" role="group" aria-label="Mode label">
              <button class="prop-mode-tab ${labelMode === "incoming" ? "active" : ""}" type="button" data-label-mode="incoming" aria-pressed="${labelMode === "incoming"}">Incoming</button>
              <button class="prop-mode-tab ${labelMode === "annotation" ? "active" : ""}" type="button" data-label-mode="annotation" aria-pressed="${labelMode === "annotation"}">Label Saja</button>
              <button class="prop-mode-tab ${labelMode === "active" ? "active" : ""}" type="button" data-label-mode="active" aria-pressed="${labelMode === "active"}">Beban Aktif</button>
            </div>
          `;

          if (labelMode === "incoming") {
            const sourceVoltage = Number(comp.sourceVoltage) || 230;
            labelModeHtml = `
              ${modeTabs}
              <div class="prop-section">
                <div class="prop-section-title">Identitas Sumber</div>
                <div class="prop-field">
                  <label class="prop-label">Nama Sumber</label>
                  <input id="pCompLabel" class="prop-input" type="text" value="${escapeXml(comp.label || "Incoming PLN")}" />
                </div>
              </div>
              <div class="prop-section">
                <div class="prop-section-title">Konfigurasi Suplai</div>
                <div class="prop-field">
                  <label class="prop-label">Sistem / Tegangan PLN</label>
                  <select id="pLabelSupplyV" class="prop-select">
                    <option value="230" ${sourceVoltage === 230 ? "selected" : ""}>1 Fasa — 230 V</option>
                    <option value="400" ${sourceVoltage === 400 ? "selected" : ""}>3 Fasa — 400 V (3P+N+PE)</option>
                    <option value="220" ${sourceVoltage === 220 ? "selected" : ""}>1 Fasa — 220 V (kompatibel)</option>
                    <option value="380" ${sourceVoltage === 380 ? "selected" : ""}>3 Fasa — 380 V (kompatibel)</option>
                    <option value="415" ${sourceVoltage === 415 ? "selected" : ""}>3 Fasa — 415 V</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Limit Arus Suplai (A)</label>
                  <input id="pLabelSupplyLimit" class="prop-input" type="number" min="0" max="10000" step="1" value="${Number(comp.sourceLimitA) || 35}" />
                </div>
              </div>
              <div class="calc-box">
                <div class="calc-row"><span>Sumber daya utama</span><strong id="pLabelCapacityStatus">Kapasitas sesuai batas suplai</strong></div>
              </div>
            `;
          } else if (labelMode === "annotation") {
            labelModeHtml = `
              ${modeTabs}
              <div class="prop-section">
                <div class="prop-section-title">Teks Anotasi</div>
                <textarea id="pLabelText" class="prop-textarea" aria-label="Teks anotasi">${escapeXml(comp.label || "LABEL BARU")}</textarea>
              </div>
              <div class="prop-section">
                <div class="prop-section-title">Styling Visual</div>
                <div class="prop-field">
                  <label class="prop-label">Ukuran Font</label>
                  <select id="pLabelFontSize" class="prop-select">
                    <option value="10" ${Number(comp.labelFontSize || 12) === 10 ? "selected" : ""}>Kecil</option>
                    <option value="12" ${Number(comp.labelFontSize || 12) === 12 ? "selected" : ""}>Sedang</option>
                    <option value="15" ${Number(comp.labelFontSize || 12) === 15 ? "selected" : ""}>Besar</option>
                  </select>
                </div>
                <div class="prop-field">
                  <label class="prop-label">Warna / Aksen</label>
                  <select id="pLabelColor" class="prop-select">
                    <option value="#0f172a" ${(comp.labelColor || "#0f172a") === "#0f172a" ? "selected" : ""}>Hitam</option>
                    <option value="#1d4ed8" ${comp.labelColor === "#1d4ed8" ? "selected" : ""}>Biru</option>
                    <option value="#15803d" ${comp.labelColor === "#15803d" ? "selected" : ""}>Hijau</option>
                    <option value="#b91c1c" ${comp.labelColor === "#b91c1c" ? "selected" : ""}>Merah</option>
                    <option value="#a16207" ${comp.labelColor === "#a16207" ? "selected" : ""}>Kuning</option>
                    <option value="#f8fafc" ${comp.labelColor === "#f8fafc" ? "selected" : ""}>Putih</option>
                  </select>
                </div>
              </div>
              <div class="issue-desc">Anotasi pasif, tidak masuk perhitungan beban.</div>
            `;
          } else {
            const linkedBreakers = getConnectedBreakersForLabel(comp);
            const linkedBreaker = linkedBreakers.length === 1 ? linkedBreakers[0] : null;
            const connectedRating = linkedBreaker ? Number(linkedBreaker.ratingA) || 0 : 0;
            const linkedBreakerName = linkedBreaker
              ? `${getDef(linkedBreaker.type).label} ${linkedBreaker.curve || "C"}${connectedRating} A`
              : "";
            const protectionA = connectedRating || Number(comp.protectionA) || 0;
            const loadAmp = getLabelLoadCurrent(comp);
            const loadWatt = Math.round(getLabelLoadWatt(comp));
            const phase = getLabelPhase(comp);
            labelModeHtml = `
              ${modeTabs}
              <div class="prop-section">
                <div class="prop-section-title">Identitas Jalur / Beban</div>
                <div class="prop-field">
                  <label class="prop-label">Nama Unit</label>
                  <input id="pCompLabel" class="prop-input" type="text" value="${escapeXml(comp.label || "Beban Baru")}" />
                </div>
                <div class="issue-desc" id="pLabelBreakerLink">${linkedBreaker
                  ? `Koneksi hulu otomatis — Terhubung ke: ${escapeXml(linkedBreakerName)}`
                  : linkedBreakers.length > 1
                    ? "Lebih dari satu pemutus terdeteksi; periksa jalur koneksi."
                    : "Pemutus hulu belum terdeteksi. Rating proteksi dapat diisi manual."}</div>
              </div>
              <div class="prop-section">
                <div class="prop-section-title">Beban Daya Terpasang</div>
                <div class="prop-grid-2">
                  <div class="prop-field">
                    <label class="prop-label">Voltase Kerja (V)</label>
                    <input id="pLabelVolt" class="prop-input" type="number" min="1" max="1000" step="1" value="${getLabelOperatingVoltage(comp)}" />
                  </div>
                  <div class="prop-field">
                    <label class="prop-label">Fasa</label>
                    <select id="pLabelPhase" class="prop-select">
                      <option value="R" ${phase === "R" ? "selected" : ""}>1 Fasa — R</option>
                      <option value="S" ${phase === "S" ? "selected" : ""}>1 Fasa — S</option>
                      <option value="T" ${phase === "T" ? "selected" : ""}>1 Fasa — T</option>
                      <option value="3P" ${phase === "3P" ? "selected" : ""}>3 Fasa</option>
                    </select>
                  </div>
                  <div class="prop-field">
                    <label class="prop-label">Arus (A)</label>
                    <input id="pLabelAmp" class="prop-input" type="number" min="0" max="10000" step="0.01" value="${loadAmp ? Number(loadAmp.toFixed(2)) : ""}" placeholder="Mis. 5" />
                  </div>
                  <div class="prop-field">
                    <label class="prop-label">Daya (Watt)</label>
                    <input id="pLabelWatt" class="prop-input" type="number" min="0" max="10000000" step="1" value="${loadWatt}" />
                  </div>
                  <div class="prop-field">
                    <label class="prop-label">Faktor Daya (cos φ)</label>
                    <input id="pLabelPf" class="prop-input" type="number" min="0.1" max="1" step="0.01" value="${getLabelPowerFactor(comp)}" />
                  </div>
                  <div class="prop-field">
                    <label class="prop-label">Proteksi / Overload (A)</label>
                    <input id="pLabelProtection" class="prop-input" type="number" min="0" max="10000" step="0.5" value="${protectionA || ""}" placeholder="Mis. 16" ${linkedBreaker ? "disabled" : ""} />
                  </div>
                </div>
                <div class="calc-box">
                  <div class="calc-row"><span>Status Kapasitas</span><strong id="pLabelCapacityStatus">Menunggu data beban</strong></div>
                </div>
                <div class="issue-desc">Daya dihitung dari nameplate: 1 fasa P=V×I×cos φ; 3 fasa P=√3×V×I×cos φ. Beban ini menggantikan nilai beban MCB tertaut agar tidak dihitung dua kali.</div>
              </div>
            `;
          }
        }

        propsPanel.innerHTML = `
          <div class="prop-header">
            <span class="prop-title">${escapeXml(def.label)}</span>
            <button id="propDelItem" class="btn danger" style="height:24px;padding:0 7px;">Hapus</button>
          </div>
          ${multiActionsHtml}
          ${def.isLabel ? labelModeHtml : `
            <div class="prop-section">
              <div class="prop-section-title">Identitas &amp; Posisi</div>
              <div class="prop-field">
                <label class="prop-label">Nama Grup / Keterangan</label>
                <input id="pCompLabel" class="prop-input" type="text" value="${escapeXml(comp.label || "")}" />
              </div>
              <div class="prop-grid-2">
                <button id="pCompRot" class="btn" style="background:#1e293b;border-color:#334155;">↻ Putar 90° (R)</button>
                ${comp.isOn !== undefined ? `<button id="pCompToggle" class="btn" style="background:#1e293b;border-color:#334155;">⚡ Toggle ON/OFF</button>` : `<div></div>`}
              </div>
            </div>
          `}
          ${def.isLabel ? `<div class="prop-section"><button id="pCompRot" class="btn" style="background:#1e293b;border-color:#334155;">↻ Putar 90° (R)</button></div>` : ""}
          ${extraHtml}
        `;

        // Bind Listeners
        const labelInput = document.getElementById("pCompLabel") || document.getElementById("pLabelText");
        if (def.isSpd) {
          document.getElementById("pSpdImax").addEventListener("change", (e) => {
            pushHistory();
            comp.imaxKa = Number(e.target.value);
            comp.inKa = Math.round(comp.imaxKa / 2);
            renderAll();
          });
          document.getElementById("pSpdStatus").addEventListener("change", (e) => {
            pushHistory();
            comp.spdHealthy = e.target.value === "ok";
            renderAll();
          });
        }

        if (def.isGroundBusbar) {
          document.getElementById("pGroundOhm").addEventListener("input", (e) => {
            comp.earthResistanceOhm = Math.max(0, Number(e.target.value) || 0);
            runPuilAnalysis();
            renderComponents();
            scheduleAutosave();
          });
          document.getElementById("pGroundOhm").addEventListener("change", () => {
            renderAll();
          });
        }

        if (def.isCombinedBusbar) {
          document.getElementById("pCombinedPen").addEventListener("change", (e) => {
            pushHistory();
            comp.linkPen = e.target.checked;
            renderAll();
          });
          document.getElementById("pCombinedRating").addEventListener("change", (e) => {
            pushHistory();
            comp.busbarRatingA = Number(e.target.value);
            renderAll();
          });
          document.getElementById("pCombinedNeutralR").addEventListener("change", (e) => {
            pushHistory();
            comp.neutralResistanceOhm = Number(e.target.value);
            renderAll();
          });
          document.getElementById("pCombinedEarthR").addEventListener("change", (e) => {
            pushHistory();
            comp.earthResistanceOhm = Number(e.target.value);
            renderAll();
          });
          document.getElementById("pCombinedFault").addEventListener("change", (e) => {
            pushHistory();
            comp.faultCurrentA = Number(e.target.value);
            renderAll();
          });
        }

        if (labelInput) labelInput.addEventListener("input", (e) => {
          const oldTerms = def.terminals.map((t) => ({ id: t.id, ...getRotatedTerminalPos(comp, t) }));
          comp.label = e.target.value;
          if (comp.type === "label") updateAttachedWires(comp.id, oldTerms);
          renderComponents();
          renderWires();
          if (def.isLabel) runPuilAnalysis();
          scheduleAutosave();
        });
        document.getElementById("pCompRot").addEventListener("click", rotateSelected);
        document.getElementById("propDelItem").addEventListener("click", deleteSelected);
        if (multiCount > 1) {
          document.getElementById("btnAlignMultiLeft").addEventListener("click", () => alignMultiSelection("left"));
          document.getElementById("btnAlignMultiTop").addEventListener("click", () => alignMultiSelection("top"));
          document.getElementById("btnDistributeMulti").addEventListener("click", () => alignMultiSelection("distribute"));
          document.getElementById("btnClearMulti").addEventListener("click", () => {
            state.multiSelection = [comp.id];
            renderAll();
          });
        }

        const togBtn = document.getElementById("pCompToggle");
        if (togBtn) {
          togBtn.addEventListener("click", () => {
            if (isMcbAutoTrip(comp)) {
              toggleComponentPower(comp);
              return;
            }
            pushHistory();
            comp.isOn = comp.isOn === false;
            renderAll();
          });
        }

        if (def.isTransformer) {
          document.getElementById("pTransformerKva").addEventListener("change", (e) => {
            pushHistory();
            comp.capacityKva = Number(e.target.value);
            renderAll();
          });
          document.getElementById("pTransformerUk").addEventListener("change", (e) => {
            pushHistory();
            comp.ukPercent = Math.max(1, Math.min(20, Number(e.target.value) || 6));
            renderAll();
          });
        }

        if (def.isBreaker) {
          document.getElementById("pCompAmp").addEventListener("change", (e) => { pushHistory(); comp.ratingA = Number(e.target.value); renderAll(); });
          document.getElementById("pCompCurve").addEventListener("change", (e) => { pushHistory(); comp.curve = e.target.value; renderAll(); });
          document.getElementById("pCompPhase").addEventListener("change", (e) => { pushHistory(); comp.phase = e.target.value; renderAll(); });
          const wattInput = document.getElementById("pCompWatt");
          let wattHistoryPushed = false;
          wattInput.addEventListener("input", (e) => {
            if (!wattHistoryPushed) {
              pushHistory();
              wattHistoryPushed = true;
            }
            comp.loadWatt = Math.max(0, Number(e.target.value) || 0);
            runPuilAnalysis();
            renderComponents();
            scheduleAutosave();
          });
          wattInput.addEventListener("change", () => { wattHistoryPushed = false; });
          document.getElementById("pCompCable").addEventListener("change", (e) => { pushHistory(); comp.wireSizeMm2 = e.target.value; renderAll(); });
        }
        if (def.hasRcd) {
          const rA = document.getElementById("pRcdAmp");
          if (rA) rA.addEventListener("change", (e) => { pushHistory(); comp.ratingA = Number(e.target.value); renderAll(); });
          document.getElementById("pRcdMa").addEventListener("change", (e) => { pushHistory(); comp.rcdMa = Number(e.target.value); renderAll(); });
        }
        if (def.isSocket) {
          document.getElementById("pSockPhase").addEventListener("change", (e) => { pushHistory(); comp.phase = e.target.value; renderAll(); });
          document.getElementById("pSockWatt").addEventListener("input", (e) => { comp.loadWatt = Math.max(0, Number(e.target.value) || 0); runPuilAnalysis(); });
        }
        if (def.isPlnMeter) {
          document.getElementById("pCompName").addEventListener("input", (e) => {
            comp.label = e.target.value;
            renderComponents();
            scheduleAutosave();
          });
          document.getElementById("pPlnVA").addEventListener("change", (e) => {
            pushHistory();
            comp.connectedVA = Number(e.target.value);
            comp.tripped = false;
            comp.isOn = true;
            renderAll();
          });
          const setPlnVoltage = (value) => {
            comp.voltageV = Math.max(180, Math.min(240, Number(value) || 220));
            document.getElementById("pPlnVoltage").value = String(comp.voltageV);
            document.getElementById("pPlnVoltageSlider").value = String(comp.voltageV);
            runPuilAnalysis();
            renderComponents();
            scheduleAutosave();
          };
          document.getElementById("pPlnVoltage").addEventListener("input", (e) => setPlnVoltage(e.target.value));
          document.getElementById("pPlnVoltageSlider").addEventListener("input", (e) => setPlnVoltage(e.target.value));
          document.getElementById("pPlnMode").addEventListener("change", (e) => {
            pushHistory();
            comp.meterMode = e.target.value;
            renderAll();
          });
          document.getElementById("pPlnKwh").addEventListener("input", (e) => {
            comp.kwhBalance = Math.max(0, Number(e.target.value) || 0);
            comp.relayCutoff = comp.meterMode === "Prabayar" && comp.kwhBalance <= 0;
            runPuilAnalysis();
            renderComponents();
          });
          document.getElementById("pPlnAddKwh").addEventListener("click", () => {
            pushHistory();
            comp.kwhBalance = (Number(comp.kwhBalance) || 0) + 20;
            comp.relayCutoff = false;
            if (comp.tripped) comp.tripped = false;
            comp.isOn = true;
            renderAll();
          });
          document.getElementById("pPlnToggle").addEventListener("click", () => {
            pushHistory();
            const status = getPlnStatus(comp);
            if (comp.isOn !== false || comp.tripped) {
              if (status.peakCurrent > status.preset.a) {
                comp.isOn = false;
                comp.tripped = true;
                showToast("MCB Pembatas PLN Jeglek! Beban melebihi batas daya tersambung.");
              } else {
                comp.isOn = false;
                comp.tripped = false;
                comp.tripReason = null;
              }
            } else {
              const resetStatus = getPlnStatus({ ...comp, isOn: true, tripped: false });
              if (resetStatus.peakCurrent > resetStatus.preset.a) {
                comp.isOn = false;
                comp.tripped = true;
                showToast("MCB Pembatas PLN Jeglek! Beban melebihi batas daya tersambung.");
              } else {
                comp.isOn = true;
                comp.tripped = false;
                comp.tripReason = null;
              }
            }
            renderAll();
          });
        }
        if (def.isVariac) {
          const setVariacVoltage = (value) => {
            comp.targetVoltage = Math.max(0, Math.min(250, Number(value) || 0));
            if (comp.targetVoltage > 245) comp.overvoltage = true;
            runPuilAnalysis();
            renderAll();
          };
          document.getElementById("pCompName").addEventListener("input", (e) => {
            comp.label = e.target.value;
            renderComponents();
            scheduleAutosave();
          });
          document.getElementById("pVariacToggle").addEventListener("click", () => {
            pushHistory();
            comp.isOn = comp.isOn === false;
            if (comp.isOn) comp.fuseTripped = false;
            renderAll();
          });
          document.getElementById("pVariacSlider").addEventListener("input", (e) => setVariacVoltage(e.target.value));
          document.getElementById("pVariacTarget").addEventListener("change", (e) => {
            pushHistory();
            setVariacVoltage(e.target.value);
          });
          document.getElementById("pVariacMinus10").addEventListener("click", () => { pushHistory(); setVariacVoltage((Number(comp.targetVoltage) || 230) - 10); });
          document.getElementById("pVariacMinus1").addEventListener("click", () => { pushHistory(); setVariacVoltage((Number(comp.targetVoltage) || 230) - 1); });
          document.getElementById("pVariacPlus1").addEventListener("click", () => { pushHistory(); setVariacVoltage((Number(comp.targetVoltage) || 230) + 1); });
          document.getElementById("pVariacPlus10").addEventListener("click", () => { pushHistory(); setVariacVoltage((Number(comp.targetVoltage) || 230) + 10); });
          propsPanel.querySelectorAll("[data-variac-preset]").forEach((button) => {
            button.addEventListener("click", () => {
              pushHistory();
              setVariacVoltage(button.getAttribute("data-variac-preset"));
            });
          });
          document.getElementById("pVariacCapacity").addEventListener("change", (e) => {
            pushHistory();
            comp.capacityVA = Number(e.target.value);
            renderAll();
          });
          document.getElementById("pVariacFuse").addEventListener("change", (e) => {
            pushHistory();
            comp.fuseInternal = e.target.checked;
            if (!comp.fuseInternal) comp.fuseTripped = false;
            renderAll();
          });
        }
        if (def.isLamp) {
          document.getElementById("pLampCurrent").addEventListener("input", (e) => {
            comp.currentA = Math.max(0, Number(e.target.value) || 0);
            const voltage = Math.max(0, Number(comp.voltageV) || 230);
            document.getElementById("pLampWatt").value = String(Math.round(voltage * comp.currentA));
            runPuilAnalysis();
            renderComponents();
            renderPropertiesPanel();
            scheduleAutosave();
          });
          document.getElementById("pLampVoltage").addEventListener("input", (e) => {
            comp.voltageV = Math.max(0, Number(e.target.value) || 0);
            const current = Math.max(0, Number(comp.currentA) || 1);
            document.getElementById("pLampWatt").value = String(Math.round(comp.voltageV * current));
            runPuilAnalysis();
            renderComponents();
            renderPropertiesPanel();
            scheduleAutosave();
          });
        }
        if (def.isTimer) {
          document.getElementById("pTimerMode").addEventListener("change", (e) => {
            pushHistory();
            comp.timerMode = e.target.value;
            renderAll();
          });
          document.getElementById("pTimerDuration").addEventListener("change", (e) => {
            pushHistory();
            const raw = Math.max(30, Number(e.target.value) || 30);
            comp.timerDuration = Math.max(30, Math.round(raw / 30) * 30);
            comp.timerElapsed = 0;
            comp.timerRunning = false;
            renderAll();
          });
          document.getElementById("pTimerRun").addEventListener("click", () => {
            pushHistory();
            if (comp.timerRunning) {
              comp.timerRunning = false;
            } else {
              if (Number(comp.timerElapsed) >= Math.max(30, Number(comp.timerDuration) || 30)) comp.timerElapsed = 0;
              comp.timerRunning = true;
            }
            renderAll();
          });
          document.getElementById("pTimerReset").addEventListener("click", () => {
            pushHistory();
            comp.timerElapsed = 0;
            comp.timerRunning = false;
            renderAll();
          });
          document.getElementById("pTimerLoadType").addEventListener("change", (e) => {
            pushHistory();
            const defaults = { resistive: 20, inductive: 12, lighting: 10, motor: 11.4, contactor: 2 };
            comp.timerLoadType = e.target.value;
            comp.contactRatingA = defaults[e.target.value];
            renderAll();
          });
          document.getElementById("pTimerContactRating").addEventListener("change", (e) => {
            pushHistory();
            comp.contactRatingA = Math.max(0.5, Number(e.target.value) || 0.5);
            renderAll();
          });
          document.getElementById("pTimerLoadAmp").addEventListener("input", (e) => {
            comp.loadAmpManual = Math.max(0, Number(e.target.value) || 0);
            comp.prevContactOverload = undefined;
            runPuilAnalysis();
            renderComponents();
            renderPropertiesPanel();
            scheduleAutosave();
          });
        }
        if (def.isMeter) {
          document.getElementById("pMetV").addEventListener("input", (e) => { comp.meterVolt = e.target.value; renderComponents(); });
          document.getElementById("pMetA").addEventListener("input", (e) => { comp.meterAmp = e.target.value; renderComponents(); });
          document.getElementById("pMetW").addEventListener("input", (e) => { comp.meterWatt = e.target.value; renderComponents(); });
          document.getElementById("pMetK").addEventListener("input", (e) => { comp.meterKwh = e.target.value; renderComponents(); });
        }
        if (def.isLabel) {
          propsPanel.querySelectorAll("[data-label-mode]").forEach((button) => {
            button.addEventListener("click", () => {
              const nextMode = button.getAttribute("data-label-mode");
              if (nextMode === labelMode) return;
              pushHistory();
              const oldTerms = def.terminals.map((terminal) => ({
                id: terminal.id,
                ...getRotatedTerminalPos(comp, terminal)
              }));
              comp.labelMode = nextMode;
              if (nextMode === "incoming") {
                if (!comp.label || comp.label === "LINE R" || comp.label === "LABEL BARU") comp.label = "Incoming PLN";
                comp.sourceVoltage = Number(comp.sourceVoltage) || 230;
                comp.sourceLimitA = Number(comp.sourceLimitA) || 35;
              } else if (nextMode === "annotation") {
                if (!comp.label || comp.label === "LINE R" || comp.label === "Incoming PLN" || comp.label === "Beban Baru") comp.label = "LABEL BARU";
                comp.labelFontSize = Number(comp.labelFontSize) || 12;
                comp.labelColor = comp.labelColor || "#0f172a";
              } else {
                if (!comp.label || comp.label === "LINE R" || comp.label === "LABEL BARU" || comp.label === "Incoming PLN") comp.label = "Beban Baru";
                if (!Number(comp.loadVoltage)) comp.loadVoltageAuto = true;
                comp.loadAmp = Number(comp.loadAmp) || 0;
                comp.powerFactor = getLabelPowerFactor(comp);
                comp.loadWatt = Number(comp.loadWatt) || 0;
                comp.loadEntryMode = getLabelLoadEntryMode(comp);
              }
              updateAttachedWires(comp.id, oldTerms);
              renderAll();
            });
          });

          const updateLabelCapacityUi = () => {
            const status = document.getElementById("pLabelCapacityStatus");
            if (!status) return;
            const setStatus = (text, color) => {
              status.textContent = text;
              status.style.color = color;
              const box = status.closest(".calc-box");
              if (!box) return;
              box.style.borderColor = color;
              box.style.background = color === "#22c55e"
                ? "rgba(34, 197, 94, 0.08)"
                : color === "#f59e0b"
                  ? "rgba(245, 158, 11, 0.08)"
                  : color === "#ef4444"
                    ? "rgba(239, 68, 68, 0.08)"
                    : "#111827";
            };
            if (labelMode === "incoming") {
              const sourceVoltage = Number(comp.sourceVoltage) || 230;
              const sourceLimitA = Number(comp.sourceLimitA) || 0;
              const estimatedA = getIncomingSourceCurrent(
                sourceVoltage,
                state.puilResult.phaseVA,
                state.puilResult.totalVA
              );
              const ratio = sourceLimitA > 0 ? estimatedA / sourceLimitA : 0;
              const color = sourceLimitA <= 0 ? "#94a3b8" : ratio > 1 ? "#ef4444" : ratio > 0.8 ? "#f59e0b" : "#22c55e";
              const text = sourceLimitA > 0
                ? `Status Kapasitas: ${ratio > 1 ? "Melebihi" : ratio > 0.8 ? "Mendekati" : "Dalam batas aman"} (${estimatedA.toFixed(2)} A / ${sourceLimitA} A; ${(ratio * 100).toFixed(1)}%)`
                : "Isi limit arus suplai untuk melihat status kapasitas";
              setStatus(text, color);
              return;
            }
            if (labelMode !== "active") return;
            const loadAmp = getLabelLoadCurrent(comp);
            const protectionA = getLabelProtectionRating(comp);
            const ratio = protectionA > 0 ? loadAmp / protectionA : 0;
            const color = protectionA <= 0 ? "#94a3b8" : ratio > 1 ? "#ef4444" : ratio > 0.8 ? "#f59e0b" : "#22c55e";
            const linked = getConnectedBreakersForLabel(comp).length === 1;
            const text = protectionA > 0
              ? `Status Kapasitas: ${ratio > 1 ? "OVER KAPASITAS" : ratio > 0.8 ? "Mendekati batas" : "Dalam batas aman"} (${(ratio * 100).toFixed(2)}% dari proteksi ${linked ? "MCB" : "manual"})`
              : "Belum ada rating proteksi terhubung atau manual";
            setStatus(text, color);
          };

          const refreshLabelAnalysis = () => {
            runPuilAnalysis();
            renderComponents();
            updateLabelCapacityUi();
            scheduleAutosave();
          };

          if (labelMode === "incoming") {
            document.getElementById("pLabelSupplyV").addEventListener("change", (e) => {
              pushHistory();
              comp.sourceVoltage = Number(e.target.value);
              refreshLabelAnalysis();
            });
            document.getElementById("pLabelSupplyLimit").addEventListener("input", (e) => {
              comp.sourceLimitA = Math.max(0, Number(e.target.value) || 0);
              refreshLabelAnalysis();
            });
          } else if (labelMode === "annotation") {
            document.getElementById("pLabelFontSize").addEventListener("change", (e) => {
              pushHistory();
              const oldTerms = def.terminals.map((terminal) => ({
                id: terminal.id,
                ...getRotatedTerminalPos(comp, terminal)
              }));
              comp.labelFontSize = Number(e.target.value);
              updateAttachedWires(comp.id, oldTerms);
              renderAll();
            });
            document.getElementById("pLabelColor").addEventListener("change", (e) => {
              pushHistory();
              comp.labelColor = e.target.value;
              renderComponents();
              scheduleAutosave();
            });
          } else {
            const recalculateFromCurrent = () => {
              const phase = document.getElementById("pLabelPhase").value;
              const voltage = Math.max(1, Number(document.getElementById("pLabelVolt").value) || 230);
              let amp = Math.max(0, Number(document.getElementById("pLabelAmp").value) || 0);
              let watt = Math.max(0, Number(document.getElementById("pLabelWatt").value) || 0);
              const pf = Math.max(0.1, Math.min(1, Number(document.getElementById("pLabelPf").value) || 0.85));
              comp.loadVoltage = voltage;
              comp.powerFactor = pf;
              if (getLabelLoadEntryMode(comp) === "power") {
                comp.loadWatt = watt;
                amp = watt / ((phase === "3P" ? Math.sqrt(3) : 1) * voltage * pf);
                comp.loadAmp = amp;
                document.getElementById("pLabelAmp").value = amp ? amp.toFixed(2) : "";
              } else {
                comp.loadAmp = amp;
                watt = Math.round((phase === "3P" ? Math.sqrt(3) : 1) * voltage * amp * pf);
                comp.loadWatt = watt;
                document.getElementById("pLabelWatt").value = watt;
              }
              refreshLabelAnalysis();
            };
            const voltageInput = document.getElementById("pLabelVolt");
            const ampInput = document.getElementById("pLabelAmp");
            const wattInput = document.getElementById("pLabelWatt");
            const phaseInput = document.getElementById("pLabelPhase");
            const pfInput = document.getElementById("pLabelPf");
            let loadInputHistoryPushed = false;
            const recordLoadInputHistory = () => {
              if (loadInputHistoryPushed) return;
              pushHistory();
              loadInputHistoryPushed = true;
            };
            ampInput.addEventListener("input", () => {
              recordLoadInputHistory();
              comp.loadEntryMode = "current";
              recalculateFromCurrent();
            });
            pfInput.addEventListener("input", () => {
              recordLoadInputHistory();
              recalculateFromCurrent();
            });
            phaseInput.addEventListener("change", () => {
              recordLoadInputHistory();
              comp.phase = phaseInput.value;
              comp.phaseManual = true;
              if (comp.loadVoltageAuto) voltageInput.value = getLabelOperatingVoltage(comp);
              recalculateFromCurrent();
              loadInputHistoryPushed = false;
            });
            voltageInput.addEventListener("input", () => {
              recordLoadInputHistory();
              comp.loadVoltageAuto = false;
              recalculateFromCurrent();
            });
            wattInput.addEventListener("input", () => {
              recordLoadInputHistory();
              const phaseFactor = phaseInput.value === "3P" ? Math.sqrt(3) : 1;
              const voltage = Math.max(1, Number(voltageInput.value) || 230);
              const pf = Math.max(0.1, Math.min(1, Number(pfInput.value) || 0.85));
              comp.loadEntryMode = "power";
              comp.loadWatt = Math.max(0, Number(wattInput.value) || 0);
              comp.loadAmp = comp.loadWatt / (phaseFactor * voltage * pf);
              ampInput.value = comp.loadAmp ? comp.loadAmp.toFixed(2) : "";
              refreshLabelAnalysis();
            });
            [ampInput, pfInput, voltageInput, wattInput].forEach((input) => {
              input.addEventListener("change", () => { loadInputHistoryPushed = false; });
            });
            const protectionInput = document.getElementById("pLabelProtection");
            if (protectionInput) protectionInput.addEventListener("change", (e) => {
              pushHistory();
              comp.protectionA = Math.max(0, Number(e.target.value) || 0);
              refreshLabelAnalysis();
            });
          }
          updateLabelCapacityUi();
        }
        if (def.isTerminalStrip) {
          propsPanel.querySelectorAll(".p-strip-in").forEach((inp) => {
            inp.addEventListener("input", (e) => {
              const idx = Number(e.target.getAttribute("data-idx"));
              if (!comp.stripLabels) comp.stripLabels = ["C1", "N1", "C2", "N2", "C3", "N3", "C4", "N4"];
              comp.stripLabels[idx] = e.target.value;
              renderComponents();
            });
          });
        }
      }

      // Variabel debounce untuk renderAll — mencegah render berulang saat toggling cepat
      let renderTimeout = null;

      function renderAll() {
        // Classic debounce: clear jadwal lama danjadwal baru 150ms
        if (renderTimeout) clearTimeout(renderTimeout);
        renderTimeout = setTimeout(() => {
          renderTimeout = null;
          // Jalankan analisis PUIL dan semua render
          runPuilAnalysis();
          renderPanelBoxes();
          renderDinRails();
          renderWires();
          renderComponents();
          renderWirePreview();
          renderPropertiesPanel();
          renderMinimap();
          scheduleAutosave();
        }, 150);
      }

      /* =========================================================
         16. EXPORT MENU (PDF, SVG, PNG BER-ETIKET) & JSON
         ========================================================= */
      function addComponent(type) {
        const id = "c_" + state.nextId;
        const cx = snap((520 - state.panX) / state.zoom, 10);
        const cy = snap((240 - state.panY) / state.zoom, 10);
        const def = getDef(type);

        const item = {
          id,
          type,
          x: cx,
          y: cy,
          rotation: 0,
          label: type === "label" ? "LINE R" : type === "transformer3p" ? "Trafo Utama" : def.label.split(" ")[0]
        };

        if (def.isBreaker) {
          item.isOn = true;
          item.ratingA = type === "mccb" ? 100 : type === "mcb3p" ? 32 : type === "fuse_holder" ? 32 : 16;
          item.curve = "C";
          item.phase = def.poles >= 3 ? "3P" : "R";
          item.loadWatt = type === "mccb" ? 0 : 1200;
          item.wireSizeMm2 = type === "mccb" ? "35" : type === "mcb3p" ? "6" : "2.5";
        }
        if (isMcbAutoTrip(item)) {
          item.tripped = false;
          item.tripReason = null;
        }
        if (def.hasRcd) {
          item.isOn = true;
          item.ratingA = item.ratingA || 40;
          item.rcdMa = 30;
        }
        if (def.isSocket) {
          item.phase = "R";
          item.loadWatt = 500;
        }
        if (def.isTimer) {
          item.timerMode = "AUTO";
          item.timerDuration = 30;
          item.timerElapsed = 0;
          item.timerRunning = false;
          item.timerLoadType = "resistive";
          item.contactRatingA = 20;
          item.loadAmpManual = 0;
          item.prevContactOverload = false;
        }
        if (def.isLamp) {
          item.currentA = 1;
          item.voltageV = 230;
          item.isLit = false;
          item.lampFault = null;
        }
        if (def.isVariac) {
          item.isOn = true;
          item.targetVoltage = 230;
          item.capacityVA = 1000;
          item.fuseInternal = false;
          item.fuseTripped = false;
          item.prevOverload = false;
        }
        if (def.isPlnMeter) {
          item.isOn = true;
          item.tripped = false;
          item.tripReason = null;
          item.voltageV = 220;
          item.connectedVA = item.type === "pln_1p" ? 1300 : 10600;
          item.meterMode = "Pascabayar";
          item.kwhBalance = 20;
          item.relayCutoff = false;
          item.prevOverload = false;
        }
        if (def.isTransformer) {
          item.capacityKva = 50;
          item.ukPercent = 6;
        }
        if (def.isLabel) {
          item.labelMode = "annotation";
          item.labelFontSize = 12;
          item.labelColor = "#0f172a";
          item.sourceVoltage = 230;
          item.sourceLimitA = 35;
          item.supplyVoltage = 230;
          item.loadVoltageAuto = true;
          item.loadAmp = 0;
          item.powerFactor = 0.85;
          item.loadWatt = 0;
          item.protectionA = 0;
        }
        if (def.isMeter) {
          item.meterVolt = "220";
          item.meterAmp = "0.91";
          item.meterWatt = "202";
          item.meterKwh = "00.01";
        }
        if (def.isTerminalStrip) {
          item.stripLabels = ["C1", "N1", "C2", "N2", "C3", "N3", "C4", "N4"];
        }
        if (def.isSpd) {
          item.spdHealthy = true;
          item.imaxKa = 40;
          item.inKa = 20;
          item.label = "SPD 1P+N";
        }
        if (def.isGroundBusbar) {
          item.earthResistanceOhm = 2.5;
          item.label = "Busbar PE";
        }
        if (def.isCombinedBusbar) {
          item.busbarRatingA = 63;
          item.neutralResistanceOhm = 0.15;
          item.earthResistanceOhm = 2.5;
          item.faultCurrentA = 0;
          item.linkPen = false;
          item.label = "Busbar N+PE";
        }
        if (!placeComponentInFreeSpace(item, cx, cy)) {
          showToast("Tidak ada ruang kosong di kanvas. Zoom atau geser kanvas, lalu coba lagi.");
          return;
        }

        pushHistory();
        state.nextId++;
        state.components.push(item);
        state.multiSelection = [];
        state.selected = { kind: "comp", id };
        setMode("select");
        renderAll();
        showToast(def.label + " ditambahkan");
      }

      function addNewDinRail() {
        pushHistory();
        const id = "din_" + state.nextId++;
        const x = snap((340 - state.panX) / state.zoom, 10);
        const y = snap((300 - state.panY) / state.zoom, 10);
        state.dinRails.push({ id, x, y, length: 360, orientation: "horizontal", label: "DIN RAIL" });
        state.multiSelection = [];
        state.selected = { kind: "din", id };
        setMode("select");
        renderAll();
        showToast("DIN Rail ditambahkan (seret ujungnya untuk ubah panjang)");
      }

      function addNewPanelBox() {
        pushHistory();
        const id = "box_" + state.nextId++;
        const x = snap((260 - state.panX) / state.zoom, 10);
        const y = snap((120 - state.panY) / state.zoom, 10);
        state.panelBoxes.push({ id, x, y, w: 600, h: 500, label: "BOX PANEL" });
        state.multiSelection = [];
        state.selected = { kind: "panel", id };
        setMode("select");
        renderAll();
        showToast("Batas Panel ditambahkan (skala 10px = 1 cm)");
      }

      function rotateSelected() {
        if (!state.selected) {
          showToast("Pilih komponen, DIN Rail, atau Box Panel terlebih dahulu");
          return;
        }
        pushHistory();
        if (state.selected.kind === "comp") {
          const comp = state.components.find((c) => c.id === state.selected.id);
          if (!comp) return;
          const def = getDef(comp.type);
          const oldTerms = def.terminals.map((t) => ({ id: t.id, ...getRotatedTerminalPos(comp, t) }));
          comp.rotation = ((comp.rotation || 0) + 90) % 360;
          updateAttachedWires(comp.id, oldTerms);
          renderAll();
          showToast(`Komponen diputar ke ${comp.rotation}°`);
        } else if (state.selected.kind === "din") {
          const rail = state.dinRails.find((r) => r.id === state.selected.id);
          if (!rail) return;
          rail.orientation = rail.orientation === "vertical" ? "horizontal" : "vertical";
          renderAll();
          showToast(`DIN Rail diubah ke ${rail.orientation === "vertical" ? "Vertikal" : "Horizontal"}`);
        } else if (state.selected.kind === "panel") {
          const box = state.panelBoxes.find((b) => b.id === state.selected.id);
          if (!box) return;
          const tmp = box.w;
          box.w = box.h;
          box.h = tmp;
          renderAll();
          showToast(`Dimensi panel ditukar (${Math.round(box.w / 10)}×${Math.round(box.h / 10)} cm)`);
        }
      }

      function deleteSelected() {
        if (!state.selected) return;
        pushHistory();
        const { kind, id } = state.selected;
        const deletingGroup = kind === "comp" && state.multiSelection.length > 1;
        if (deletingGroup) {
          const selectedIds = new Set(state.multiSelection);
          state.components = state.components.filter((comp) => !selectedIds.has(comp.id));
        } else if (kind === "comp") state.components = state.components.filter((c) => c.id !== id);
        else if (kind === "wire") state.wires = state.wires.filter((w) => w.id !== id);
        else if (kind === "din") state.dinRails = state.dinRails.filter((r) => r.id !== id);
        else if (kind === "panel") state.panelBoxes = state.panelBoxes.filter((b) => b.id !== id);
        state.selected = null;
        state.multiSelection = [];
        renderAll();
        showToast(deletingGroup ? "Komponen terpilih dihapus" : "Item dihapus");
      }

      function getSelectedItem() {
        if (!state.selected) return null;
        const collection = state.selected.kind === "comp" ? state.components
          : state.selected.kind === "wire" ? state.wires
            : state.selected.kind === "din" ? state.dinRails
              : state.selected.kind === "panel" ? state.panelBoxes
                : null;
        return collection ? collection.find((item) => item.id === state.selected.id) || null : null;
      }

      function copySelected() {
        const item = getSelectedItem();
        if (!item) {
          showToast("Pilih objek yang akan disalin");
          return;
        }
        state.clipboard = {
          kind: state.selected.kind,
          item: JSON.parse(JSON.stringify(item))
        };
        state.pasteCount = 0;
        showToast("Objek disalin; gunakan Ctrl+V untuk menempel");
      }

      function pasteCopied() {
        if (!state.clipboard) {
          showToast("Belum ada objek yang disalin");
          return;
        }
        const { kind } = state.clipboard;
        const item = JSON.parse(JSON.stringify(state.clipboard.item));
        const nextPasteCount = state.pasteCount + 1;
        const offset = 20 * nextPasteCount;
        const idPrefix = kind === "comp" ? "c_" : kind === "wire" ? "w_" : kind === "din" ? "din_" : "box_";
        item.id = idPrefix + state.nextId;
        if (kind === "wire") {
          item.points = item.points.map((point) => ({ x: point.x + offset, y: point.y + offset }));
        } else {
          item.x += offset;
          item.y += offset;
          if (item.label) item.label += " (salinan)";
          if (kind === "comp" && !placeComponentInFreeSpace(item, item.x, item.y)) {
            showToast("Tidak ada ruang kosong untuk duplikat. Zoom atau geser kanvas, lalu coba lagi.");
            return;
          }
        }

        pushHistory();
        state.pasteCount = nextPasteCount;
        state.nextId++;
        if (kind === "wire") {
          if (item.code) item.code += "-S" + state.wireSeq++;
          state.wires.push(item);
        } else if (kind === "comp") state.components.push(item);
        else if (kind === "din") state.dinRails.push(item);
        else state.panelBoxes.push(item);
        state.multiSelection = [];
        state.selected = { kind, id: item.id };
        renderAll();
        showToast("Salinan objek ditambahkan");
      }

      function duplicateSelected() {
        if (!state.selected || !getSelectedItem()) {
          showToast("Pilih objek yang akan diduplikasi");
          return;
        }
        copySelected();
        if (state.clipboard) pasteCopied();
      }

      /* =========================================================
         12. INTERAKSI MOUSE / POINTER PADA KANVAS SVG
         ========================================================= */
      function setMode(m) {
        state.mode = m;
        state.drawingWire = null;
        renderWirePreview();
        document.getElementById("modeSelect").classList.toggle("active", m === "select");
        document.getElementById("modeWire").classList.toggle("active", m === "wire");
        document.getElementById("modeDelete").classList.toggle("active", m === "delete");
        svg.classList.toggle("mode-wire", m === "wire");
        svg.classList.toggle("mode-delete", m === "delete");
      }

      svg.addEventListener("pointerdown", (e) => {
        const wPt = clientToWorld(e.clientX, e.clientY);
        const sPt = clientToSvgViewBox(e.clientX, e.clientY);
        const spdToggleEl = e.target.closest("[data-toggle-spd]");
       
        // Panning dengan klik tengah atau Shift + klik kiri
        if (spdToggleEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = spdToggleEl.getAttribute("data-toggle-spd");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            comp.spdHealthy = comp.spdHealthy === false;
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast(`SPD ${comp.label || "TOV1-C"}: ${comp.spdHealthy ? "Normal (Hijau)" : "Rusak — Red=Replace"}`);
            return;
          }
        }
        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
          e.preventDefault();
          svg.classList.add("panning");
          state.dragAction = {
            type: "pan",
            startSvgX: sPt.x, startSvgY: sPt.y,
            origPanX: state.panX, origPanY: state.panY
          };
          return;
        }

        if (e.button !== 0) return;

        const nameTagEl = e.target.closest("[data-name-tag]");
        if (nameTagEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = nameTagEl.getAttribute("data-name-tag");
          const comp = state.components.find((item) => item.id === cid);
          if (comp) {
            const tag = getNameTagPosition(comp);
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            state.dragAction = {
              type: "moveNameTag",
              comp,
              offsetX: wPt.x - comp.x - tag.x,
              offsetY: wPt.y - comp.y - tag.y,
              moved: false
            };
            svg.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
          return;
        }

        // 1. Cek Handle Resize Panel Box
        const panelResizeEl = e.target.closest("[data-panel-resize]");
        if (panelResizeEl) {
          const bid = panelResizeEl.getAttribute("data-panel-resize");
          const dir = panelResizeEl.getAttribute("data-dir");
          const box = state.panelBoxes.find((b) => b.id === bid);
          if (box) {
            pushHistory();
            state.dragAction = {
              type: "resizePanel", box, dir,
              origX: box.x, origY: box.y, origW: box.w, origH: box.h
            };
            return;
          }
        }

        // 2. Cek Handle Resize DIN Rail
        const dinResizeEl = e.target.closest("[data-din-resize]");
        if (dinResizeEl) {
          const rid = dinResizeEl.getAttribute("data-din-resize");
          const end = dinResizeEl.getAttribute("data-end");
          const rail = state.dinRails.find((r) => r.id === rid);
          if (rail) {
            pushHistory();
            state.dragAction = {
              type: "resizeDin", rail, end,
              origX: rail.x, origY: rail.y, origLen: rail.length
            };
            return;
          }
        }

        const wireVertexEl = e.target.closest("[data-wire-vertex]");
        if (wireVertexEl) {
          const wireId = wireVertexEl.getAttribute("data-wire-vertex");
          const index = Number(wireVertexEl.getAttribute("data-wire-index"));
          const wire = state.wires.find((item) => item.id === wireId);
          if (wire && Number.isInteger(index) && index > 0 && index < wire.points.length - 1) {
            state.multiSelection = [];
            state.selected = { kind: "wire", id: wireId };
            state.dragAction = {
              type: "moveWireBend",
              wire,
              index,
              originalPoints: wire.points.map((point) => ({ x: point.x, y: point.y })),
              moved: false
            };
            svg.setPointerCapture(e.pointerId);
            e.preventDefault();
          }
          return;
        }

        // 3. Cek Klik Terminal (otomatis tarik kabel!)
        const termEl = e.target.closest("[data-term-comp]");
        if (termEl && state.mode !== "delete") {
          const cid = termEl.getAttribute("data-term-comp");
          const tid = termEl.getAttribute("data-term-id");
          const comp = state.components.find((c) => c.id === cid);
          const def = getDef(comp.type);
          const tObj = def.terminals.find((t) => t.id === tid);
          const pt = getRotatedTerminalPos(comp, tObj);

          if (!state.drawingWire) {
            applyTerminalWireColor({ compId: cid, termId: tid });
            state.multiSelection = [];
            setMode("wire");
            state.drawingWire = {
              committed: [{ x: pt.x, y: pt.y }],
              points: [{ x: pt.x, y: pt.y }],
              color: state.wireColor,
              width: state.wireWidth,
              section: state.wireSection,
              targetRadius: state.wireTargetRadius,
              code: ""
            };
            renderWirePreview();
          } else {
            applyTerminalWireColor({ compId: cid, termId: tid }, state.drawingWire);
            state.multiSelection = [];
            const committed = state.drawingWire.committed;
            const anchor = committed[committed.length - 1];
            const seg = getOrthogonalRoute(anchor, pt, cid);
            committed.push(...seg);
            state.drawingWire.points = [...committed];
            finishWire();
          }
          return;
        }

        // 4. Mode Tarik Kabel Bebas
        if (state.mode === "wire") {
          const nearT = findNearestTerminal(wPt.x, wPt.y, 14);
          const tx = nearT ? nearT.x : snap(wPt.x, 5);
          const ty = nearT ? nearT.y : snap(wPt.y, 5);
          const wirePoint = nearT ? { x: tx, y: ty } : getJunctionClearancePoint({ x: tx, y: ty });

          if (!state.drawingWire) {
            if (nearT) applyTerminalWireColor(nearT);
            const startPt = wirePoint;
            state.drawingWire = {
              committed: [startPt],
              points: [startPt],
              color: state.wireColor,
              width: state.wireWidth,
              section: state.wireSection,
              targetRadius: state.wireTargetRadius,
              code: ""
            };
          } else {
            if (nearT) applyTerminalWireColor(nearT, state.drawingWire);
            const committed = state.drawingWire.committed;
            const anchor = committed[committed.length - 1];
            const seg = getOrthogonalRoute(anchor, wirePoint, nearT && nearT.compId);
            committed.push(...seg);
            state.drawingWire.points = [...committed];
            if (nearT) {
              finishWire();
              return;
            }
          }
          renderWirePreview();
          return;
        }

        // 5. Interaksi Khusus pada Bagian Komponen (Tuas MCB, Tombol Test T, Timer, CLR Meter)
        const toggleEl = e.target.closest("[data-toggle-comp]");
        if (toggleEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = toggleEl.getAttribute("data-toggle-comp");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            if (isMcbAutoTrip(comp)) {
              toggleComponentPower(comp);
              return;
            }
            pushHistory();
            comp.isOn = comp.isOn === false;
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast(`${comp.label || getDef(comp.type).label}: ${comp.isOn ? "ON" : "OFF"}`);
            return;
          }
        }
        const testRcdEl = e.target.closest("[data-test-rcd]");
        if (testRcdEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = testRcdEl.getAttribute("data-test-rcd");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            comp.isOn = false;
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast("⚡ Simulasi Tombol TEST (T): Perangkat TRIP ke OFF!");
            return;
          }
        }
        const plnToggleEl = e.target.closest("[data-pln-toggle]");
        if (plnToggleEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = plnToggleEl.getAttribute("data-pln-toggle");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            const status = getPlnStatus(comp);
            if (comp.isOn !== false || comp.tripped) {
              comp.isOn = false;
              comp.tripped = false;
              comp.tripReason = null;
              comp.relayCutoff = false;
              showToast("MCB Pembatas PLN dimatikan");
            } else {
              if (status.peakCurrent > status.preset.a) {
                comp.isOn = false;
                comp.tripped = true;
                comp.tripReason = "PLN_OVERLOAD";
                showToast("MCB Pembatas PLN Jeglek! Beban melebihi batas daya tersambung.");
              } else {
                comp.isOn = true;
                comp.tripped = false;
                comp.tripReason = null;
                showToast("MCB Pembatas PLN dinyalakan");
              }
            }
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            return;
          }
        }

        const variacToggleEl = e.target.closest("[data-variac-toggle]");
        if (variacToggleEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = variacToggleEl.getAttribute("data-variac-toggle");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            comp.isOn = comp.isOn === false;
            if (comp.isOn) comp.fuseTripped = false;
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast(`Variac: ${comp.isOn ? "POWER ON" : "POWER OFF"}`);
            return;
          }
        }
        const variacStepEl = e.target.closest("[data-variac-step]");
        if (variacStepEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = variacStepEl.closest("[data-comp-id]").getAttribute("data-comp-id");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            const step = e.shiftKey ? 1 : 10;
            const delta = Number(variacStepEl.getAttribute("data-variac-step"));
            const signedDelta = delta < 0 ? -step : step;
            comp.targetVoltage = Math.max(0, Math.min(250, (Number(comp.targetVoltage) || 230) + signedDelta));
            renderAll();
            showToast(`Variac: ${comp.targetVoltage} V`);
            return;
          }
        }
        const timerSwEl = e.target.closest("[data-timer-toggle], [data-cycle-timer]");
        if (timerSwEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = timerSwEl.getAttribute("data-cycle-timer");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            const order = ["OFF", "AUTO", "ON"];
            const next = order[(order.indexOf(comp.timerMode || "AUTO") + 1) % 3];
            comp.timerMode = next;
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast(`Timer Panasonic: Mode ${next}`);
            return;
          }
        }
        const clrMeterEl = e.target.closest("[data-reset-meter]");
        if (clrMeterEl && state.mode === "select" && !(e.ctrlKey || e.metaKey)) {
          const cid = clrMeterEl.getAttribute("data-reset-meter");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            pushHistory();
            comp.meterKwh = "00.00";
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderAll();
            showToast("Watt Meter TOMZN: Counter kWh di-reset ke 00.00");
            return;
          }
        }

        // 6. Cek Klik Kabel
        const wireHitEl = e.target.closest("[data-wire-hit]");
        if (wireHitEl) {
          const wid = wireHitEl.getAttribute("data-wire-hit");
          if (state.mode === "delete") {
            pushHistory();
            state.wires = state.wires.filter((w) => w.id !== wid);
            if (state.selected && state.selected.id === wid) state.selected = null;
            state.multiSelection = [];
            renderAll();
            showToast("Kabel dihapus");
          } else {
            state.multiSelection = [];
            state.selected = { kind: "wire", id: wid };
            renderAll();
          }
          return;
        }

        // 7. Cek Klik Komponen
        const compEl = e.target.closest("[data-comp-id]");
        if (compEl) {
          const cid = compEl.getAttribute("data-comp-id");
          if (state.mode === "delete") {
            pushHistory();
            state.components = state.components.filter((c) => c.id !== cid);
            if (state.selected && state.selected.id === cid) state.selected = null;
            state.multiSelection = [];
            renderAll();
            showToast("Komponen dihapus");
            return;
          }
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            if (e.ctrlKey || e.metaKey) {
              const selectedIds = new Set(state.multiSelection);
              if (selectedIds.has(cid)) selectedIds.delete(cid);
              else selectedIds.add(cid);
              state.multiSelection = Array.from(selectedIds);
              state.selected = state.multiSelection.length
                ? { kind: "comp", id: selectedIds.has(cid) ? cid : state.multiSelection[state.multiSelection.length - 1] }
                : null;
              renderAll();
              return;
            }
            if (!state.multiSelection.includes(cid) || state.multiSelection.length < 2) {
              state.multiSelection = [cid];
            }
            state.selected = { kind: "comp", id: cid };
            const group = getMultiSelectedComponents();
            if (group.length > 1) {
              state.dragAction = {
                type: "moveMultiComp",
                startX: wPt.x,
                startY: wPt.y,
                comps: group.map((item) => ({
                  comp: item,
                  origX: item.x,
                  origY: item.y,
                  oldTerms: getComponentTerminalPositions(item)
                })),
                moved: false
              };
            } else {
              const oldTerms = getComponentTerminalPositions(comp);
              state.dragAction = {
                type: "moveComp",
                comp,
                offsetX: wPt.x - comp.x,
                offsetY: wPt.y - comp.y,
                origX: comp.x,
                origY: comp.y,
                oldTerms,
                moved: false
              };
            }
            renderAll();
          }
          return;
        }

        // 8. Cek Klik DIN Rail
        const dinEl = e.target.closest("[data-din-id]");
        if (dinEl) {
          const rid = dinEl.getAttribute("data-din-id");
          if (state.mode === "delete") {
            pushHistory();
            state.dinRails = state.dinRails.filter((r) => r.id !== rid);
            if (state.selected && state.selected.id === rid) state.selected = null;
            state.multiSelection = [];
            renderAll();
            showToast("DIN Rail dihapus");
            return;
          }
          const rail = state.dinRails.find((r) => r.id === rid);
          if (rail) {
            state.multiSelection = [];
            state.selected = { kind: "din", id: rid };
            state.dragAction = {
              type: "moveDin",
              rail,
              offsetX: wPt.x - rail.x,
              offsetY: wPt.y - rail.y,
              moved: false
            };
            renderAll();
          }
          return;
        }

        // 9. Cek Klik Batas Panel Box
        const panelEl = e.target.closest("[data-panel-id]");
        if (panelEl) {
          const bid = panelEl.getAttribute("data-panel-id");
          if (state.mode === "delete") {
            pushHistory();
            state.panelBoxes = state.panelBoxes.filter((b) => b.id !== bid);
            if (state.selected && state.selected.id === bid) state.selected = null;
            state.multiSelection = [];
            renderAll();
            showToast("Batas panel dihapus");
            return;
          }
          const box = state.panelBoxes.find((b) => b.id === bid);
          if (box) {
            state.multiSelection = [];
            state.selected = { kind: "panel", id: bid };
            state.dragAction = {
              type: "movePanel",
              box,
              offsetX: wPt.x - box.x,
              offsetY: wPt.y - box.y,
              moved: false
            };
            renderAll();
          }
          return;
        }

        // 10. Klik Area Kosong -> Kosongkan Pilihan
        state.selected = null;
        state.multiSelection = [];
        renderAll();
      });

      svg.addEventListener("pointermove", (e) => {
        const wPt = clientToWorld(e.clientX, e.clientY);
        const sPt = clientToSvgViewBox(e.clientX, e.clientY);

        // Preview garis kabel 90 derajat saat sedang menarik kabel
        if (state.drawingWire && state.drawingWire.committed && state.drawingWire.committed.length >= 1) {
          const committed = state.drawingWire.committed;
          const anchor = committed[committed.length - 1];
          const nearT = findNearestTerminal(wPt.x, wPt.y, 14);
          const tx = nearT ? nearT.x : snap(wPt.x, 5);
          const ty = nearT ? nearT.y : snap(wPt.y, 5);
          const wirePoint = nearT ? { x: tx, y: ty } : getJunctionClearancePoint({ x: tx, y: ty });

          const previewSeg = getOrthogonalRoute(anchor, wirePoint, nearT && nearT.compId);
          state.drawingWire.points = [...committed, ...previewSeg];
          renderWirePreview();
        }

        /* ===========================
           TUGAS 1 — HOVER DETECTION & FEEDBACK
           =========================== */
        // Reset hovered state sebelumnya
        state.hovered = null;
        // Cek komponen terdekat (dengan hit tolerance zoom-aware)
        const hitTol = getHitToleranceWorld();
        let foundComp = null;
        let foundWire = null;
        // 1. Cek komponen (data-comp-id)
        const compEl = e.target.closest("[data-comp-id]");
        if (compEl && state.mode !== "delete") {
          const cid = compEl.getAttribute("data-comp-id");
          // Cek jarak dari pointer ke center komponen di dunia
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            const wx = comp.x + (comp.rotation % 360 ? Math.abs(comp.width) / 2 : 0);
            const wy = comp.y + (comp.rotation % 360 ? Math.abs(comp.height) / 2 : 0);
            const dx = wx - wPt.x;
            const dy = wy - wPt.y;
            if (Math.hypot(dx, dy) <= hitTol) {
              foundComp = { kind: "comp", id: cid };
            }
          }
        }
        // 2. Cek wire (data-wire-hit) dengan hit tolerance yang lebih lebar
        if (!foundComp) {
          const wireHitEl = e.target.closest("[data-wire-hit]");
          if (wireHitEl) {
            const wid = wireHitEl.getAttribute("data-wire-hit");
            const wire = state.wires.find((w) => w.id === wid);
            if (wire) {
              // Hit test sederhana: apakah pointer dekat garis kabel sama sekali
              const pathLength = wire.points.length;
              for (let i = 0; i < pathLength; i++) {
                const p1 = wire.points[i];
                const p2 = wire.points[(i + 1) % pathLength];
                // Jarak titik ke segment
                const t = ((wPt.x - p1.x) * (p2.x - p1.x) + (wPt.y - p1.y) * (p2.y - p1.y)) / Math.max((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2, 0.001);
                const projX = p1.x + t * (p2.x - p1.x);
                const projY = p1.y + t * (p2.y - p1.y);
                const dist = Math.hypot(wPt.x - projX, wPt.y - projY);
                if (dist <= hitTol) {
                  foundWire = { kind: "wire", id: wid };
                  break;
                }
              }
            }
          }
        }
        // Simpan hasil hover
        if (foundComp) state.hovered = foundComp;
        if (foundWire && !state.hovered) state.hovered = foundWire;
        // Tambahkan/remove class hover-target untuk CSS
        // Hapus class lama
        document.querySelectorAll(".comp-group.hover-target, .wire-hit.hover-target").forEach((el) => el.classList.remove("hover-target"));
        // Terapkan class baru jika ada
        if (state.hovered?.kind === "comp") {
          const compGroup = document.querySelector(`.comp-group[data-comp-id="${state.hovered.id}"]`);
          if (compGroup) compGroup.classList.add("hover-target");
        }
        if (state.hovered?.kind === "wire") {
          const wireHit = document.querySelector(`.wire-hit[data-wire-hit="${state.hovered.id}"]`);
          if (wireHit) wireHit.classList.add("hover-target");
        }

        if (!state.dragAction) return;
        const da = state.dragAction;

        if (da.type === "pan") {
          state.panX = da.origPanX + (sPt.x - da.startSvgX);
          state.panY = da.origPanY + (sPt.y - da.startSvgY);
          applyViewTransform();
        } else if (da.type === "moveNameTag") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          da.comp.nameTagX = snap(wPt.x - da.comp.x - da.offsetX, 5);
          da.comp.nameTagY = snap(wPt.y - da.comp.y - da.offsetY, 5);
          renderComponents();
        } else if (da.type === "moveComp") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          da.comp.x = snap(wPt.x - da.offsetX, 10);
          da.comp.y = snap(wPt.y - da.offsetY, 10);
          snapToDinRail(da.comp);
          updateAttachedWires(da.comp.id, da.oldTerms);
          renderComponents();
          renderWires();
        } else if (da.type === "moveMultiComp") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          const dx = snap(wPt.x - da.startX, 10);
          const dy = snap(wPt.y - da.startY, 10);
          for (const item of da.comps) {
            item.comp.x = snap(item.origX + dx, 10);
            item.comp.y = snap(item.origY + dy, 10);
            snapToDinRail(item.comp);
          }
          for (const item of da.comps) updateAttachedWires(item.comp.id, item.oldTerms);
          renderComponents();
          renderWires();
        } else if (da.type === "moveWireBend") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          const point = { x: snap(wPt.x, 5), y: snap(wPt.y, 5) };
          const updatedPoints = createMovedWireBendPoints(da.originalPoints, da.index, point);
          if (updatedPoints) da.wire.points = updatedPoints;
          renderWires();
        } else if (da.type === "moveDin") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          da.rail.x = snap(wPt.x - da.offsetX, 10);
          da.rail.y = snap(wPt.y - da.offsetY, 10);
          renderDinRails();
        } else if (da.type === "movePanel") {
          if (!da.moved) { pushHistory(); da.moved = true; }
          da.box.x = snap(wPt.x - da.offsetX, 10);
          da.box.y = snap(wPt.y - da.offsetY, 10);
          renderPanelBoxes();
        } else if (da.type === "resizeDin") {
          const isVert = da.rail.orientation === "vertical";
          if (!isVert) {
            if (da.end === "end") {
              da.rail.length = Math.max(80, snap(wPt.x - da.origX, 10));
            } else {
              const newX = Math.min(da.origX + da.origLen - 80, snap(wPt.x, 10));
              da.rail.length = da.origLen + (da.origX - newX);
              da.rail.x = newX;
            }
          } else {
            if (da.end === "end") {
              da.rail.length = Math.max(80, snap(wPt.y - da.origY, 10));
            } else {
              const newY = Math.min(da.origY + da.origLen - 80, snap(wPt.y, 10));
              da.rail.length = da.origLen + (da.origY - newY);
              da.rail.y = newY;
            }
          }
          renderDinRails();
        } else if (da.type === "resizePanel") {
          const sx = snap(wPt.x, 10);
          const sy = snap(wPt.y, 10);
          const minSize = 150;
          if (da.dir.includes("e")) da.box.w = Math.max(minSize, sx - da.origX);
          if (da.dir.includes("s")) da.box.h = Math.max(minSize, sy - da.origY);
          if (da.dir.includes("w")) {
            const nx = Math.min(da.origX + da.origW - minSize, sx);
            da.box.w = da.origW + (da.origX - nx);
            da.box.x = nx;
          }
          if (da.dir.includes("n")) {
            const ny = Math.min(da.origY + da.origH - minSize, sy);
            da.box.h = da.origH + (da.origY - ny);
            da.box.y = ny;
          }
          renderPanelBoxes();
        }
      });

      window.addEventListener("pointerup", () => {
        if (state.dragAction) {
          svg.classList.remove("panning");
          const action = state.dragAction;
          state.dragAction = null;
          if (action.type !== "pan") renderAll();
        }
      });

      svg.addEventListener("dblclick", (e) => {
        // Double click saat menarik kabel -> selesaikan kabel
        if (state.drawingWire) {
          finishWire();
          return;
        }
        const wireHitEl = e.target.closest("[data-wire-hit]");
        if (wireHitEl) {
          const wire = state.wires.find((item) => item.id === wireHitEl.getAttribute("data-wire-hit"));
          const points = wire && createWireDetourPoints(wire, clientToWorld(e.clientX, e.clientY));
          if (!wire || !points) {
            showToast("Pilih segmen kabel yang cukup panjang untuk menambahkan detour.");
            return;
          }
          pushHistory();
          wire.points = points;
          state.multiSelection = [];
          state.selected = { kind: "wire", id: wire.id };
          renderAll();
          showToast("Detour ditambahkan pada kabel.");
          return;
        }
        // Double click pada komponen Label -> langsung prompt edit cepat
        const compEl = e.target.closest("[data-name-tag], [data-comp-id]");
        if (compEl) {
          const cid = compEl.getAttribute("data-name-tag") || compEl.getAttribute("data-comp-id");
          const comp = state.components.find((c) => c.id === cid);
          if (comp) {
            state.multiSelection = [cid];
            state.selected = { kind: "comp", id: cid };
            renderPropertiesPanel();
            const inp = document.getElementById("pCompLabel");
            if (inp) { inp.focus(); inp.select(); }
          }
        }
      });

      function finishWire() {
        if (!state.drawingWire) return;
        const pts = state.drawingWire.committed || state.drawingWire.points;
        // Hapus titik duplikat berurutan
        const clean = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
          const prev = clean[clean.length - 1];
          if (pts[i].x !== prev.x || pts[i].y !== prev.y) clean.push(pts[i]);
        }
        const simplified = [];
        for (const p of clean) {
          let duplicate = false;
          while (simplified.length >= 2) {
            const a = simplified[simplified.length - 2];
            const b = simplified[simplified.length - 1];
            const sameX = a.x === b.x && b.x === p.x;
            const sameY = a.y === b.y && b.y === p.y;
            if (sameX || sameY) {
              simplified.pop();
              const last = simplified[simplified.length - 1];
              if (last && last.x === p.x && last.y === p.y) {
                duplicate = true;
                break;
              }
            } else break;
          }
          if (!duplicate) simplified.push(p);
        }
        if (simplified.length >= 2) {
          pushHistory();
          const wid = "w_" + state.nextId++;
          state.wires.push({
            id: wid,
            points: simplified,
            color: state.drawingWire.color,
            width: state.drawingWire.width,
            section: state.drawingWire.section || state.wireSection,
            targetRadius: state.drawingWire.targetRadius || state.wireTargetRadius,
            code: ""
          });
          state.multiSelection = [];
          state.selected = { kind: "wire", id: wid };
        }
        state.drawingWire = null;
        renderAll();
      }

      /* =========================================================
         13. ZOOM MOUSE SCROLL LANGSUNG (MENGIKUTI KURSOR)
         ========================================================= */
      svg.addEventListener("wheel", (e) => {
        e.preventDefault();
        const sPt = clientToSvgViewBox(e.clientX, e.clientY);
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        zoomAtSvgPoint(factor, sPt.x, sPt.y);
      }, { passive: false });

      document.getElementById("btnZoomIn").addEventListener("click", () => {
        const vb = svg.viewBox.baseVal;
        zoomAtSvgPoint(1.18, vb.width / 2, vb.height / 2);
      });
      document.getElementById("btnZoomOut").addEventListener("click", () => {
        const vb = svg.viewBox.baseVal;
        zoomAtSvgPoint(0.85, vb.width / 2, vb.height / 2);
      });
      document.getElementById("btnZoomReset").addEventListener("click", () => {
        state.zoom = 1;
        state.panX = 0;
        state.panY = 0;
        applyViewTransform();
      });
      document.getElementById("btnZoomFit").addEventListener("click", fitContentToCanvas);

      /* =========================================================
         14. PRESET RANGKAIAN BAWAAN
         ========================================================= */
      function loadPreset(name) {
        state.selected = null;
        state.multiSelection = [];
        state.drawingWire = null;
        if (name === "empty") {
          state.components = [];
          state.wires = [];
          state.dinRails = [{ id: "din_1", x: 220, y: 240, length: 500, orientation: "horizontal", label: "DIN RAIL 1" }];
          state.panelBoxes = [{ id: "box_1", x: 160, y: 100, w: 680, h: 480, label: "BOX PANEL" }];
          state.nextId = 10;
          renderAll();
          return;
        }

        // Preset Distribusi 3 Fasa Realistis
        state.panelBoxes = [
          { id: "box_1", x: 180, y: 60, w: 740, h: 560, label: "SDP UTAMA 3 FASA" }
        ];
        state.dinRails = [
          { id: "din_1", x: 220, y: 180, length: 420, orientation: "horizontal", label: "DIN RAIL 1 — GRUP S & T" },
          { id: "din_2", x: 220, y: 400, length: 340, orientation: "horizontal", label: "DIN RAIL 2 — GRUP R & 3P" }
        ];
        state.components = [
          { id: "lbl_t", type: "label", x: 40, y: 80, rotation: 0, label: "LINE T" },
          { id: "lbl_s", type: "label", x: 40, y: 130, rotation: 0, label: "LINE S" },
          { id: "lbl_r", type: "label", x: 40, y: 500, rotation: 0, label: "LINE R" },

          { id: "m1", type: "mcb1p", x: 250, y: 140, rotation: 0, isOn: true, ratingA: 16, curve: "C", phase: "S", loadWatt: 1800, wireSizeMm2: "2.5", label: "AC Ruang 1" },
          { id: "m2", type: "mcb1p", x: 310, y: 140, rotation: 0, isOn: true, ratingA: 10, curve: "C", phase: "S", loadWatt: 650, wireSizeMm2: "1.5", label: "Lampu Lt.1" },
          { id: "m3", type: "mcb1p", x: 370, y: 140, rotation: 0, isOn: false, ratingA: 20, curve: "C", phase: "S", loadWatt: 1500, wireSizeMm2: "1.5", label: "Stop Kontak" },
          { id: "m4", type: "mcb1p", x: 460, y: 140, rotation: 0, isOn: true, ratingA: 16, curve: "C", phase: "T", loadWatt: 1800, wireSizeMm2: "2.5", label: "AC Ruang 2" },
          { id: "m5", type: "rcbo2p", x: 520, y: 140, rotation: 0, isOn: true, ratingA: 16, curve: "C", rcdMa: 30, phase: "T", loadWatt: 1100, wireSizeMm2: "2.5", label: "Pompa Air" },

          { id: "m6", type: "mcb1p", x: 250, y: 360, rotation: 0, isOn: true, ratingA: 16, curve: "C", phase: "R", loadWatt: 1400, wireSizeMm2: "2.5", label: "Server & IT" },
          { id: "m7", type: "mcb1p", x: 310, y: 360, rotation: 0, isOn: true, ratingA: 10, curve: "C", phase: "R", loadWatt: 750, wireSizeMm2: "1.5", label: "Lampu Lt.2" },
          { id: "m8", type: "mcb3p", x: 400, y: 360, rotation: 0, isOn: true, ratingA: 32, curve: "C", phase: "3P", loadWatt: 5500, wireSizeMm2: "6", label: "Motor 3P" },

          { id: "main1", type: "mccb", x: 640, y: 350, rotation: 0, isOn: true, ratingA: 100, curve: "C", phase: "3P", loadWatt: 0, wireSizeMm2: "35", label: "Main MCCB" },
          { id: "bus1", type: "busbar", x: 840, y: 140, rotation: 0, label: "Busbar N" },
          { id: "gnd1", type: "ground", x: 830, y: 470, rotation: 0, label: "Ground PE" }
        ];

        state.wires = [
          { id: "w1", points: [{ x: 130, y: 96 }, { x: 480, y: 96 }, { x: 480, y: 150 }], color: "#64748b", width: 3, code: "" },
          { id: "w2", points: [{ x: 130, y: 146 }, { x: 270, y: 146 }, { x: 270, y: 150 }], color: "#92400e", width: 3, code: "" },
          { id: "w3", points: [{ x: 130, y: 516 }, { x: 270, y: 516 }, { x: 270, y: 460 }], color: "#111827", width: 3, code: "" },
          { id: "w4", points: [{ x: 270, y: 240 }, { x: 270, y: 290 }, { x: 695, y: 290 }, { x: 695, y: 362 }], color: "#92400e", width: 3, code: "S" },
          { id: "w5", points: [{ x: 480, y: 240 }, { x: 480, y: 275 }, { x: 725, y: 275 }, { x: 725, y: 362 }], color: "#64748b", width: 3, code: "T" },
          { id: "w6", points: [{ x: 420, y: 370 }, { x: 420, y: 310 }, { x: 665, y: 310 }, { x: 665, y: 362 }], color: "#111827", width: 3, code: "R" },
          { id: "w7", points: [{ x: 665, y: 478 }, { x: 665, y: 590 }], color: "#111827", width: 4, code: "" },
          { id: "w8", points: [{ x: 695, y: 478 }, { x: 695, y: 590 }], color: "#92400e", width: 4, code: "" },
          { id: "w9", points: [{ x: 725, y: 478 }, { x: 725, y: 590 }], color: "#64748b", width: 4, code: "" },
          { id: "w10", points: [{ x: 856, y: 296 }, { x: 856, y: 590 }], color: "#2563eb", width: 4, code: "N" }
        ];
        state.nextId = 30;
        renderAll();
      }

      /* =========================================================
         15. SIDEBAR & TOOLBAR EVENT BINDINGS
         ========================================================= */
      document.getElementById("modeSelect").addEventListener("click", () => setMode("select"));
      document.getElementById("modeWire").addEventListener("click", () => setMode("wire"));
      document.getElementById("modeDelete").addEventListener("click", () => setMode("delete"));
      document.getElementById("btnRotate").addEventListener("click", rotateSelected);
      document.getElementById("btnUndo").addEventListener("click", undo);
      document.getElementById("btnRedo").addEventListener("click", redo);
      document.getElementById("btnDuplicate").addEventListener("click", duplicateSelected);
      document.getElementById("sheetSelect").addEventListener("change", (e) => switchSheet(e.target.value));
      document.getElementById("btnAddSheet").addEventListener("click", addSheet);
      document.getElementById("btnRenameSheet").addEventListener("click", renameSheet);
      document.getElementById("btnDeleteSheet").addEventListener("click", deleteSheet);

      const mainGrid = document.getElementById("mainGrid");
      const componentsToggle = document.getElementById("btnToggleComponents");
      const propertiesToggle = document.getElementById("btnToggleProperties");
      const canvasFocusToggle = document.getElementById("btnCanvasFocus");
      const fullscreenToggle = document.getElementById("btnToggleFullscreen");
      const minimapToggle = document.getElementById("btnToggleMinimap");
      const appShell = document.getElementById("appShell");
      function syncWorkspaceControls() {
        const focused = mainGrid.classList.contains("focus-canvas");
        const componentsVisible = !focused && !mainGrid.classList.contains("left-collapsed");
        const propertiesVisible = !focused && !mainGrid.classList.contains("right-collapsed");
        componentsToggle.setAttribute("aria-expanded", String(componentsVisible));
        componentsToggle.title = componentsVisible ? "Sembunyikan daftar komponen" : "Tampilkan daftar komponen";
        componentsToggle.textContent = componentsVisible ? "☷ Komponen" : "☷ Tampilkan komponen";
        propertiesToggle.setAttribute("aria-expanded", String(propertiesVisible));
        propertiesToggle.title = propertiesVisible ? "Sembunyikan panel properti" : "Tampilkan panel properti";
        propertiesToggle.textContent = propertiesVisible ? "⚙ Properti" : "⚙ Tampilkan properti";
        canvasFocusToggle.setAttribute("aria-pressed", String(focused));
        canvasFocusToggle.title = focused ? "Kembalikan panel samping" : "Sembunyikan kedua panel samping";
        canvasFocusToggle.textContent = focused ? "⛶ Keluar fokus" : "⛶ Fokus kanvas";
      }

      function toggleWorkspacePanel(side) {
        const collapsedClass = side === "left" ? "left-collapsed" : "right-collapsed";
        if (mainGrid.classList.contains("focus-canvas")) {
          mainGrid.classList.remove("focus-canvas");
          mainGrid.classList.toggle("left-collapsed", side !== "left");
          mainGrid.classList.toggle("right-collapsed", side !== "right");
        } else {
          mainGrid.classList.toggle(collapsedClass);
        }
        syncWorkspaceControls();
      }

      componentsToggle.addEventListener("click", () => toggleWorkspacePanel("left"));
      propertiesToggle.addEventListener("click", () => toggleWorkspacePanel("right"));
      canvasFocusToggle.addEventListener("click", () => {
        mainGrid.classList.toggle("focus-canvas");
        syncWorkspaceControls();
      });
      fullscreenToggle.addEventListener("click", async () => {
        try {
          if (document.fullscreenElement === appShell) await document.exitFullscreen();
          else if (appShell.requestFullscreen) await appShell.requestFullscreen();
          else throw new Error("Fullscreen API tidak didukung browser ini.");
        } catch (error) {
          console.error("Gagal mengubah mode layar penuh:", error);
          showToast("Mode layar penuh tidak dapat diaktifkan oleh browser.");
        }
      });
      document.addEventListener("fullscreenchange", () => {
        const isFullscreen = document.fullscreenElement === appShell;
        fullscreenToggle.textContent = isFullscreen ? "⛶ Keluar layar penuh" : "⛶ Layar penuh";
        fullscreenToggle.title = isFullscreen ? "Keluar dari layar penuh" : "Aktifkan layar penuh browser";
        fullscreenToggle.setAttribute("aria-pressed", String(isFullscreen));
      });
      function setMinimapVisible(visible) {
        minimapPanel.hidden = !visible;
        minimapToggle.setAttribute("aria-expanded", String(visible));
        minimapToggle.setAttribute("aria-pressed", String(visible));
        minimapToggle.title = visible ? "Sembunyikan peta mini" : "Tampilkan peta mini untuk navigasi";
        if (visible) renderMinimap();
      }
      minimapToggle.addEventListener("click", () => setMinimapVisible(minimapPanel.hidden));
      document.getElementById("btnCloseMinimap").addEventListener("click", () => setMinimapVisible(false));

      function setSidebarWidth(side, value) {
        const gridWidth = mainGrid.getBoundingClientRect().width;
        const leftWidth = parseFloat(getComputedStyle(mainGrid).getPropertyValue("--sidebar-left-width")) || 248;
        const rightWidth = parseFloat(getComputedStyle(mainGrid).getPropertyValue("--sidebar-right-width")) || 274;
        const minWidth = side === "left" ? 180 : 210;
        const otherWidth = side === "left" ? rightWidth : leftWidth;
        const maxWidth = Math.max(minWidth, Math.min(side === "left" ? 380 : 420, gridWidth - 440 - otherWidth));
        const width = Math.round(Math.max(minWidth, Math.min(maxWidth, value)));
        mainGrid.style.setProperty(side === "left" ? "--sidebar-left-width" : "--sidebar-right-width", width + "px");
        return width;
      }

      function configureSidebarSplitter(splitterId, side) {
        const splitter = document.getElementById(splitterId);
        let dragStart = null;
        const isCollapsed = () => mainGrid.classList.contains("focus-canvas")
          || mainGrid.classList.contains(side === "left" ? "left-collapsed" : "right-collapsed");
        const initialWidth = () => parseFloat(getComputedStyle(mainGrid).getPropertyValue(
          side === "left" ? "--sidebar-left-width" : "--sidebar-right-width"
        )) || (side === "left" ? 248 : 274);

        splitter.addEventListener("pointerdown", (event) => {
          if (event.button !== 0 || isCollapsed()) return;
          dragStart = { x: event.clientX, width: initialWidth() };
          splitter.classList.add("dragging");
          splitter.setPointerCapture(event.pointerId);
          event.preventDefault();
        });
        splitter.addEventListener("pointermove", (event) => {
          if (!dragStart) return;
          const delta = event.clientX - dragStart.x;
          const width = setSidebarWidth(side, dragStart.width + (side === "left" ? delta : -delta));
          splitter.setAttribute("aria-valuenow", String(width));
        });
        const endResize = () => {
          dragStart = null;
          splitter.classList.remove("dragging");
        };
        splitter.addEventListener("pointerup", endResize);
        splitter.addEventListener("pointercancel", endResize);
        splitter.addEventListener("keydown", (event) => {
          if (isCollapsed() || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          const direction = event.key === "ArrowRight" ? 1 : -1;
          const delta = side === "left" ? direction : -direction;
          const width = setSidebarWidth(side, initialWidth() + delta * 10);
          splitter.setAttribute("aria-valuenow", String(width));
          event.preventDefault();
        });
      }
      configureSidebarSplitter("resizeLeftSidebar", "left");
      configureSidebarSplitter("resizeRightSidebar", "right");
      syncWorkspaceControls();

      document.getElementById("presetSelect").addEventListener("change", (e) => {
        pushHistory();
        loadPreset(e.target.value);
        showToast("Preset dimuat");
      });

      document.getElementById("btnTheme").addEventListener("click", () => {
        state.darkCanvas = !state.darkCanvas;
        document.getElementById("workspace").classList.toggle("dark-canvas", state.darkCanvas);
        document.getElementById("canvasBgRect").setAttribute("fill", state.darkCanvas ? "url(#gridDark)" : "url(#gridLight)");
        document.getElementById("btnTheme").textContent = state.darkCanvas ? "🌙 Gelap" : "☀️ Terang";
        renderAll();
      });

      // Palette Tambah Komponen
      document.querySelectorAll("[data-add]").forEach((btn) => {
        btn.addEventListener("click", () => addComponent(btn.getAttribute("data-add")));
      });
      document.getElementById("btnAddDinRail").addEventListener("click", addNewDinRail);
      document.getElementById("btnAddPanelBox").addEventListener("click", addNewPanelBox);

      // Search Filter Komponen
      document.getElementById("compSearch").addEventListener("input", (e) => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll("#componentsSidebar .palette-grid .comp-card").forEach((card) => {
          const hay = (card.getAttribute("data-search") || "") + " " + card.textContent.toLowerCase();
          card.classList.toggle("hidden-search", q !== "" && !hay.includes(q));
        });
      });

      // Warna & Ketebalan Kabel
      document.querySelectorAll("#wireColorPalette .color-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#wireColorPalette .color-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state.wireColor = btn.getAttribute("data-color");
          if (state.drawingWire) { state.drawingWire.color = state.wireColor; renderWirePreview(); }
        });
      });
      document.querySelectorAll("#wireThicknessPalette .thick-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#wireThicknessPalette .thick-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state.wireWidth = Number(btn.getAttribute("data-width"));
          if (state.drawingWire) { state.drawingWire.width = state.wireWidth; renderWirePreview(); }
        });
      });
      document.getElementById("wireSectionPalette").addEventListener("change", (e) => {
        state.wireSection = e.target.value;
        state.wireTargetRadius = CABLE_BENDING_PRESETS[state.wireSection].targetRadius;
        if (state.drawingWire) {
          state.drawingWire.section = state.wireSection;
          state.drawingWire.targetRadius = state.wireTargetRadius;
          renderWirePreview();
        }
      });

      document.getElementById("chkDinSnap").addEventListener("change", (e) => {
        state.dinSnap = e.target.checked;
      });

      // Keyboard Shortcuts
      window.addEventListener("keydown", (e) => {
        if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
        const k = e.key.toLowerCase();
        if ((e.ctrlKey || e.metaKey) && k === "z") {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        } else if ((e.ctrlKey || e.metaKey) && k === "y") {
          e.preventDefault();
          redo();
        } else if ((e.ctrlKey || e.metaKey) && k === "c") {
          e.preventDefault();
          copySelected();
        } else if ((e.ctrlKey || e.metaKey) && k === "v") {
          e.preventDefault();
          pasteCopied();
        } else if ((e.ctrlKey || e.metaKey) && k === "d") {
          e.preventDefault();
          duplicateSelected();
        } else if ((e.ctrlKey || e.metaKey) && k === "0") {
          e.preventDefault();
          fitContentToCanvas();
        } else if (k === "v") {
          setMode("select");
        } else if (k === "w") {
          setMode("wire");
        } else if (k === "x" || k === "delete" || k === "backspace") {
          if (state.selected) { e.preventDefault(); deleteSelected(); }
          else setMode("delete");
        } else if (k === "r") {
          rotateSelected();
        } else if (k === "escape") {
          state.drawingWire = null;
          renderWirePreview();
          issuesDrawer.classList.remove("open");
          document.getElementById("exportModal").classList.remove("open");
        }
      });

      /* =========================================================
         16. EXPORT MENU (PDF, SVG, PNG BER-ETIKET, BOM EXCEL) & JSON
         ========================================================= */
      function escapeXml(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&apos;");
      }

      function getTodayFormatted() {
        const d = new Date();
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yy = String(d.getFullYear()).slice(-2);
        return `${dd}/${mm}/${yy}`;
      }

      function getWorldContentBounds() {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const expand = (x, y) => {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        };

        state.panelBoxes.forEach((b) => { expand(b.x, b.y - 26); expand(b.x + b.w, b.y + b.h); });
        state.dinRails.forEach((r) => {
          const rw = r.orientation === "vertical" ? 32 : r.length;
          const rh = r.orientation === "vertical" ? r.length : 32;
          expand(r.x, r.y - 16); expand(r.x + rw, r.y + rh);
        });
        state.components.forEach((c) => {
          const bounds = getComponentBounds(c);
          expand(bounds.x - 10, bounds.y - 10);
          expand(bounds.x + bounds.width + 10, bounds.y + bounds.height + 26);
        });
        state.wires.forEach((w) => w.points.forEach((p) => expand(p.x, p.y)));

        if (!isFinite(minX)) return { x: 0, y: 0, w: 1160, h: 740 };
        const pad = 28;
        return {
          x: minX - pad,
          y: minY - pad,
          w: Math.max(200, (maxX - minX) + pad * 2),
          h: Math.max(150, (maxY - minY) + pad * 2)
        };
      }

      function fitContentToCanvas() {
        const bounds = getWorldContentBounds();
        const viewBox = svg.viewBox.baseVal;
        const margin = 40;
        const fitScale = Math.min(
          (viewBox.width - margin * 2) / bounds.w,
          (viewBox.height - margin * 2) / bounds.h,
          3
        );
        state.zoom = Math.max(0.15, fitScale);
        state.panX = (viewBox.width - bounds.w * state.zoom) / 2 - bounds.x * state.zoom;
        state.panY = (viewBox.height - bounds.h * state.zoom) / 2 - bounds.y * state.zoom;
        applyViewTransform();
        if (fitScale < 0.15) showToast("Kanvas terlalu luas untuk muat seluruhnya pada zoom minimum.");
      }

      function buildExportSvgString(includeEtiket) {
        const defsClone = svg.querySelector("defs").cloneNode(true);
        const worldClone = worldGroup.cloneNode(true);
        worldClone.removeAttribute("transform");
        worldClone.querySelectorAll(".wire-hit, .terminal-hit, .resize-handle, .selection-box").forEach((el) => el.remove());

        const serializer = new XMLSerializer();
        const defsXml = serializer.serializeToString(defsClone);
        const worldInnerXml = worldClone.innerHTML;

        if (!includeEtiket) {
          const bgFill = state.darkCanvas ? "#0f172a" : "#f8fafc";
          const gridUrl = state.darkCanvas ? "url(#gridDark)" : "url(#gridLight)";
          return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 740" width="1160" height="740" style="font-family:'Inter',system-ui,-apple-system,sans-serif;">
            ${defsXml}
            <rect x="0" y="0" width="1160" height="740" fill="${bgFill}"/>
            <rect x="0" y="0" width="1160" height="740" fill="${gridUrl}"/>
            <g transform="translate(${state.panX}, ${state.panY}) scale(${state.zoom})">${worldInnerXml}</g>
          </svg>`;
        }

        const tb = state.titleBlock;
        const today = getTodayFormatted();
        const { phaseW, totalW, imbalance, issues, hasThreePhaseSource } = state.puilResult;
        const nErr = issues.filter((i) => i.level === "err").length;
        const nWarn = issues.filter((i) => i.level === "warn").length;

        const puilBg = nErr > 0 ? "#fee2e2" : nWarn > 0 ? "#fef3c7" : "#dcfce7";
        const puilStroke = nErr > 0 ? "#dc2626" : nWarn > 0 ? "#d97706" : "#16a34a";
        const puilTextCol = nErr > 0 ? "#b91c1c" : nWarn > 0 ? "#b45309" : "#15803d";
        const puilText = nErr > 0 ? `⛔ ${nErr} BAHAYA PUIL` : nWarn > 0 ? `⚠ ${nWarn} PERINGATAN` : "✓ TANPA TEMUAN — INDIKATIF";

        const areaX = 78, areaY = 42, areaW = 999, areaH = 584;
        const b = getWorldContentBounds();
        const fitScale = Math.min(areaW / b.w, areaH / b.h, 1.35);
        const offsetX = areaX + (areaW - b.w * fitScale) / 2 - b.x * fitScale;
        const offsetY = areaY + (areaH - b.h * fitScale) / 2 - b.y * fitScale;

        const compLine1 = escapeXml((tb.company || "").slice(0, 26));
        const compLine2 = escapeXml((tb.company || "").slice(26, 52));
        const has3P = hasThreePhaseSource;

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1123 794" width="1123" height="794" style="background:#ffffff;font-family:'Inter',system-ui,-apple-system,sans-serif;">
          ${defsXml}
          <defs>
            <clipPath id="draftAreaClip"><rect x="74" y="38" width="1007" height="592"/></clipPath>
          </defs>

          <rect x="0" y="0" width="1123" height="794" fill="#ffffff"/>

          <!-- Margin Jilid Kiri (20mm) -->
          <line x1="46" y1="24" x2="46" y2="770" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="4 4"/>
          <text x="28" y="397" transform="rotate(-90 28 397)" text-anchor="middle" font-size="8.5" fill="#94a3b8" font-weight="600" letter-spacing="1.4">AREA JILID / BINDING MARGIN (20 MM)</text>

          <!-- Bingkai Ganda Standar ISO 5457 -->
          <rect x="60" y="24" width="1035" height="746" fill="#ffffff" stroke="#1e293b" stroke-width="1"/>
          <rect x="74" y="38" width="1007" height="592" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
          <rect x="74" y="38" width="1007" height="592" fill="url(#gridLight)"/>

          <!-- Koordinat Zona (1-8 & A-F) -->
          <g font-size="8.5" font-weight="700" fill="#334155" text-anchor="middle">
            <text x="137" y="34">1</text><line x1="200" y1="24" x2="200" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="263" y="34">2</text><line x1="326" y1="24" x2="326" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="389" y="34">3</text><line x1="452" y1="24" x2="452" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="515" y="34">4</text><line x1="578" y1="24" x2="578" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="641" y="34">5</text><line x1="704" y1="24" x2="704" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="767" y="34">6</text><line x1="830" y1="24" x2="830" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="893" y="34">7</text><line x1="956" y1="24" x2="956" y2="38" stroke="#1e293b" stroke-width="1"/>
            <text x="1018" y="34">8</text>

            <text x="67" y="90">A</text><text x="1088" y="90">A</text>
            <line x1="60" y1="137" x2="74" y2="137" stroke="#1e293b" stroke-width="1"/><line x1="1081" y1="137" x2="1095" y2="137" stroke="#1e293b" stroke-width="1"/>
            <text x="67" y="189">B</text><text x="1088" y="189">B</text>
            <line x1="60" y1="235" x2="74" y2="235" stroke="#1e293b" stroke-width="1"/><line x1="1081" y1="235" x2="1095" y2="235" stroke="#1e293b" stroke-width="1"/>
            <text x="67" y="287">C</text><text x="1088" y="287">C</text>
            <line x1="60" y1="334" x2="74" y2="334" stroke="#1e293b" stroke-width="1"/><line x1="1081" y1="334" x2="1095" y2="334" stroke="#1e293b" stroke-width="1"/>
            <text x="67" y="386">D</text><text x="1088" y="386">D</text>
            <line x1="60" y1="433" x2="74" y2="433" stroke="#1e293b" stroke-width="1"/><line x1="1081" y1="433" x2="1095" y2="433" stroke="#1e293b" stroke-width="1"/>
            <text x="67" y="485">E</text><text x="1088" y="485">E</text>
            <line x1="60" y1="531" x2="74" y2="531" stroke="#1e293b" stroke-width="1"/><line x1="1081" y1="531" x2="1095" y2="531" stroke="#1e293b" stroke-width="1"/>
            <text x="67" y="583">F</text><text x="1088" y="583">F</text>
          </g>

          <!-- Konten Rangkaian Panel (Auto-Fit & Center) -->
          <g clip-path="url(#draftAreaClip)">
            <g transform="translate(${offsetX.toFixed(2)}, ${offsetY.toFixed(2)}) scale(${fitScale.toFixed(4)})">
              ${worldInnerXml}
            </g>
          </g>

          <!-- Strip Legenda PUIL & Ringkasan Beban Otomatis -->
          <g transform="translate(74, 630)">
            <rect x="0" y="0" width="1007" height="24" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>
            <text x="10" y="15.5" font-size="8.5" font-weight="800" fill="#334155">LEGENDA PUIL:</text>
            <line x1="92" y1="12" x2="110" y2="12" stroke="#111827" stroke-width="3.5" stroke-linecap="round"/><text x="115" y="15" font-size="8.5" font-weight="700" fill="#0f172a">R (L1)</text>
            <line x1="154" y1="12" x2="172" y2="12" stroke="#92400e" stroke-width="3.5" stroke-linecap="round"/><text x="177" y="15" font-size="8.5" font-weight="700" fill="#0f172a">S (L2)</text>
            <line x1="216" y1="12" x2="234" y2="12" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/><text x="239" y="15" font-size="8.5" font-weight="700" fill="#0f172a">T (L3)</text>
            <line x1="278" y1="12" x2="296" y2="12" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/><text x="301" y="15" font-size="8.5" font-weight="700" fill="#0f172a">Netral (N)</text>
            <line x1="358" y1="12" x2="376" y2="12" stroke="#eab308" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="358" y1="12" x2="376" y2="12" stroke="#16a34a" stroke-width="3.5" stroke-dasharray="4 4" stroke-linecap="round"/>
            <text x="381" y="15" font-size="8.5" font-weight="700" fill="#0f172a">Ground (PE)</text>

            <line x1="468" y1="4" x2="468" y2="20" stroke="#cbd5e1" stroke-width="1"/>
            <text x="478" y="15" font-size="8.5" font-weight="700" fill="#334155">BEBAN:</text>
            <text x="520" y="15" font-size="8.8" font-weight="800" fill="#0f172a">${(totalW / 1000).toFixed(2)} kW</text>
            <text x="568" y="15" font-size="8.3" font-weight="600" fill="#475569">(R:${Math.round(phaseW.R)}W • S:${Math.round(phaseW.S)}W • T:${Math.round(phaseW.T)}W • Imb:${hasThreePhaseSource ? `${imbalance}%` : "N/A 1P"})</text>

            <rect x="893" y="4" width="106" height="16" rx="8" fill="${puilBg}" stroke="${puilStroke}" stroke-width="0.9"/>
            <text x="946" y="14.8" text-anchor="middle" font-size="7.8" font-weight="800" fill="${puilTextCol}">${puilText}</text>
          </g>

          <!-- Kepala Gambar / Etiket Full-Width Bawah (ISO 7200) -->
          <g transform="translate(74, 654)">
            <rect x="0" y="0" width="1007" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>

            <!-- Zona 1: Perusahaan -->
            <rect x="0" y="0" width="225" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
            <rect x="12" y="14" width="38" height="38" rx="8" fill="#0f172a"/>
            <text x="31" y="40" text-anchor="middle" font-size="20" fill="#38bdf8">⚡</text>
            <text x="58" y="${compLine2 ? 27 : 34}" font-size="10" font-weight="800" fill="#0f172a">${compLine1}</text>
            ${compLine2 ? `<text x="58" y="39" font-size="10" font-weight="800" fill="#0f172a">${compLine2}</text>` : ""}
            <text x="58" y="51" font-size="7" font-weight="700" fill="#2563eb" letter-spacing="0.4">ELECTRICAL PANEL ENGINEERING</text>
            <line x1="12" y1="62" x2="213" y2="62" stroke="#e2e8f0" stroke-width="1"/>
            <text x="12" y="74" font-size="7.3" fill="#475569">${escapeXml((tb.address || "").slice(0, 44))}</text>
            <text x="12" y="85" font-size="7.3" fill="#475569">Standar Pengawatan: IEC 60364 / PUIL</text>
            <text x="12" y="96" font-size="6.8" font-weight="700" fill="#64748b">ELECTRICAL WIRING STUDIO</text>

            <!-- Zona 2: Proyek, Klien & Persetujuan -->
            <rect x="225" y="0" width="240" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
            <rect x="225" y="0" width="240" height="22" fill="#f8fafc" stroke="#0f172a" stroke-width="0.9"/>
            <text x="232" y="14" font-size="7.3" font-weight="800" fill="#64748b">PROYEK :</text>
            <text x="275" y="14" font-size="8.2" font-weight="800" fill="#0f172a">${escapeXml((tb.project || "").slice(0, 32))}</text>

            <rect x="225" y="22" width="240" height="20" fill="#ffffff" stroke="#0f172a" stroke-width="0.9"/>
            <text x="232" y="35" font-size="7.3" font-weight="800" fill="#64748b">KLIEN   :</text>
            <text x="275" y="35" font-size="8.2" font-weight="700" fill="#1e293b">${escapeXml((tb.client || "").slice(0, 32))}</text>

            <rect x="225" y="42" width="240" height="15" fill="#f1f5f9" stroke="#0f172a" stroke-width="0.9"/>
            <text x="262" y="52" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">PERAN</text>
            <text x="352" y="52" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">NAMA</text>
            <text x="434" y="52" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">TANGGAL</text>

            <line x1="298" y1="42" x2="298" y2="102" stroke="#0f172a" stroke-width="0.9"/>
            <line x1="404" y1="42" x2="404" y2="102" stroke="#0f172a" stroke-width="0.9"/>
            <line x1="225" y1="72" x2="465" y2="72" stroke="#cbd5e1" stroke-width="0.9"/>
            <line x1="225" y1="87" x2="465" y2="87" stroke="#cbd5e1" stroke-width="0.9"/>

            <text x="232" y="67.5" font-size="7.5" font-weight="700" fill="#475569">DIGAMBAR</text>
            <text x="305" y="67.5" font-size="8" font-weight="700" fill="#0f172a">${escapeXml(tb.drawnBy)}</text>
            <text x="434" y="67.5" text-anchor="middle" font-size="7.5" font-weight="600" fill="#334155">${today}</text>

            <text x="232" y="82.5" font-size="7.5" font-weight="700" fill="#475569">DIPERIKSA</text>
            <text x="305" y="82.5" font-size="8" font-weight="700" fill="#0f172a">${escapeXml(tb.checkedBy)}</text>
            <text x="434" y="82.5" text-anchor="middle" font-size="7.5" font-weight="600" fill="#334155">${today}</text>

            <text x="232" y="97.5" font-size="7.5" font-weight="700" fill="#475569">DISETUJUI</text>
            <text x="305" y="97.5" font-size="8" font-weight="700" fill="#0f172a">${escapeXml(tb.approvedBy)}</text>
            <text x="434" y="97.5" text-anchor="middle" font-size="7.5" font-weight="600" fill="#334155">${today}</text>

            <!-- Zona 3: Judul Gambar & Spesifikasi -->
            <rect x="465" y="0" width="270" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
            <text x="475" y="14" font-size="7.2" font-weight="800" fill="#64748b" letter-spacing="0.5">JUDUL GAMBAR (DRAWING TITLE):</text>
            <text x="600" y="38" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${escapeXml((tb.title || "").slice(0, 32))}</text>
            <text x="600" y="54" text-anchor="middle" font-size="8.5" font-weight="600" fill="#475569">${escapeXml((tb.subtitle || "").slice(0, 46))}</text>

            <rect x="465" y="72" width="110" height="30" fill="#f8fafc" stroke="#0f172a" stroke-width="0.9"/>
            <text x="520" y="83" text-anchor="middle" font-size="6.8" font-weight="800" fill="#64748b">SISTEM / FASA</text>
            <text x="520" y="96" text-anchor="middle" font-size="8.8" font-weight="800" fill="#0f172a">${has3P ? "3P + N + PE" : "1P + N + PE"}</text>

            <rect x="575" y="72" width="80" height="30" fill="#f8fafc" stroke="#0f172a" stroke-width="0.9"/>
            <text x="615" y="83" text-anchor="middle" font-size="6.8" font-weight="800" fill="#64748b">SKALA</text>
            <text x="615" y="96" text-anchor="middle" font-size="8.8" font-weight="800" fill="#0f172a">1 : 10</text>

            <rect x="655" y="72" width="80" height="30" fill="#f8fafc" stroke="#0f172a" stroke-width="0.9"/>
            <text x="695" y="83" text-anchor="middle" font-size="6.8" font-weight="800" fill="#64748b">SATUAN</text>
            <text x="695" y="96" text-anchor="middle" font-size="8.8" font-weight="800" fill="#0f172a">mm / cm</text>

            <!-- Zona 4: Tabel Revisi -->
            <rect x="735" y="0" width="147" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
            <rect x="735" y="0" width="147" height="18" fill="#f1f5f9" stroke="#0f172a" stroke-width="0.9"/>
            <text x="750" y="12" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">REV</text>
            <text x="790" y="12" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">TANGGAL</text>
            <text x="849" y="12" text-anchor="middle" font-size="7" font-weight="800" fill="#334155">CATATAN</text>
            <line x1="765" y1="0" x2="765" y2="102" stroke="#0f172a" stroke-width="0.9"/>
            <line x1="816" y1="0" x2="816" y2="102" stroke="#0f172a" stroke-width="0.9"/>
            <line x1="735" y1="39" x2="882" y2="39" stroke="#cbd5e1" stroke-width="0.9"/>
            <line x1="735" y1="60" x2="882" y2="60" stroke="#cbd5e1" stroke-width="0.9"/>
            <line x1="735" y1="81" x2="882" y2="81" stroke="#cbd5e1" stroke-width="0.9"/>

            <text x="750" y="31.5" text-anchor="middle" font-size="8" font-weight="800" fill="#0f172a">${escapeXml(tb.rev || "00")}</text>
            <text x="790" y="31.5" text-anchor="middle" font-size="7.5" fill="#334155">${today}</text>
            <text x="821" y="31.5" font-size="7.5" fill="#0f172a">Rilis Gambar</text>
            <text x="750" y="52.5" text-anchor="middle" font-size="8" fill="#94a3b8">—</text>
            <text x="750" y="73.5" text-anchor="middle" font-size="8" fill="#94a3b8">—</text>
            <text x="750" y="94.5" text-anchor="middle" font-size="8" fill="#94a3b8">—</text>

            <!-- Zona 5: Status, No. Gambar, Halaman & Ukuran Kertas -->
            <rect x="882" y="0" width="125" height="102" fill="#ffffff" stroke="#0f172a" stroke-width="1.2"/>
            <rect x="882" y="0" width="125" height="24" fill="#eff6ff" stroke="#0f172a" stroke-width="0.9"/>
            <text x="944.5" y="15" text-anchor="middle" font-size="7.8" font-weight="800" fill="#1d4ed8">${escapeXml(tb.status || "PRELIMINARY")}</text>

            <rect x="882" y="24" width="125" height="36" fill="#ffffff" stroke="#0f172a" stroke-width="0.9"/>
            <text x="944.5" y="35.5" text-anchor="middle" font-size="6.8" font-weight="800" fill="#64748b">NO. GAMBAR (DWG NO.)</text>
            <text x="944.5" y="51.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a" font-family="'JetBrains Mono', monospace">${escapeXml(tb.dwgNo || "—")}</text>

            <rect x="882" y="60" width="75" height="42" fill="#f8fafc" stroke="#0f172a" stroke-width="0.9"/>
            <text x="919.5" y="74" text-anchor="middle" font-size="6.8" font-weight="800" fill="#64748b">HALAMAN</text>
            <text x="919.5" y="91" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${escapeXml(tb.page || "01 / 01")}</text>

            <rect x="957" y="60" width="50" height="42" fill="#0f172a" stroke="#0f172a" stroke-width="0.9"/>
            <text x="982" y="73" text-anchor="middle" font-size="6.5" font-weight="700" fill="#94a3b8">SIZE</text>
            <text x="982" y="92" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff">${escapeXml(tb.paperSize || "A4")}</text>
          </g>
        </svg>`;
      }

      function syncTitleBlockFromModal() {
        const tb = state.titleBlock;
        tb.useEtiket = document.getElementById("expUseEtiket").checked;
        tb.paperSize = document.getElementById("expPaperSize").value;
        tb.company = document.getElementById("expCompany").value.trim();
        tb.address = document.getElementById("expAddress").value.trim();
        tb.project = document.getElementById("expProject").value.trim();
        tb.client = document.getElementById("expClient").value.trim();
        tb.title = document.getElementById("expTitle").value.trim() || "Diagram Panel Listrik";
        tb.subtitle = document.getElementById("expSubtitle").value.trim();
        tb.drawnBy = document.getElementById("expDrawnBy").value.trim();
        tb.checkedBy = document.getElementById("expCheckedBy").value.trim();
        tb.approvedBy = document.getElementById("expApprovedBy").value.trim();
        tb.dwgNo = document.getElementById("expDwgNo").value.trim();
        tb.status = document.getElementById("expStatus").value;
        tb.page = document.getElementById("expPage").value.trim() || "01 / 01";
        tb.rev = document.getElementById("expRev").value.trim() || "00";
        scheduleAutosave();
      }

      function openExportModal() {
        const tb = state.titleBlock;
        document.getElementById("expUseEtiket").checked = tb.useEtiket !== false;
        document.getElementById("expPaperSize").value = tb.paperSize || "A4";
        document.getElementById("expCompany").value = tb.company || "";
        document.getElementById("expAddress").value = tb.address || "";
        document.getElementById("expProject").value = tb.project || "";
        document.getElementById("expClient").value = tb.client || "";
        document.getElementById("expTitle").value = tb.title || "";
        document.getElementById("expSubtitle").value = tb.subtitle || "";
        document.getElementById("expDrawnBy").value = tb.drawnBy || "";
        document.getElementById("expCheckedBy").value = tb.checkedBy || "";
        document.getElementById("expApprovedBy").value = tb.approvedBy || "";
        document.getElementById("expDwgNo").value = tb.dwgNo || "";
        document.getElementById("expStatus").value = tb.status || "PRELIMINARY";
        document.getElementById("expPage").value = tb.page || "01 / 01";
        document.getElementById("expRev").value = tb.rev || "00";
        document.getElementById("etiketFieldsBox").style.opacity = tb.useEtiket !== false ? "1" : "0.45";
        document.getElementById("exportModal").classList.add("open");
      }

      function exportSvgFile() {
        syncTitleBlockFromModal();
        const svgStr = buildExportSvgString(state.titleBlock.useEtiket);
        const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = `${(state.titleBlock.dwgNo || "panel-wiring").toLowerCase()}.svg`;
        a.href = url;
        a.click();
        URL.revokeObjectURL(url);
        document.getElementById("exportModal").classList.remove("open");
        showToast("File SVG Vektor berhasil diunduh");
      }

      function exportPngFile() {
        try {
          syncTitleBlockFromModal();
          const useEtiket = state.titleBlock.useEtiket;
          const svgStr = buildExportSvgString(useEtiket);
          const outW = useEtiket ? 2246 : 2320;
          const outH = useEtiket ? 1588 : 1480;

          const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = outW;
            canvas.height = outH;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, outW, outH);
            ctx.drawImage(img, 0, 0, outW, outH);
            URL.revokeObjectURL(url);

            const a = document.createElement("a");
            a.download = `${(state.titleBlock.dwgNo || "panel-wiring").toLowerCase()}.png`;
            a.href = canvas.toDataURL("image/png");
            a.click();
            document.getElementById("exportModal").classList.remove("open");
            showToast("Gambar PNG resolusi tinggi berhasil diunduh");
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            showToast("Gagal merender PNG");
          };
          img.src = url;
        } catch {
          showToast("Terjadi kendala saat export PNG");
        }
      }

      function exportPdfPrint() {
        syncTitleBlockFromModal();
        const paper = state.titleBlock.paperSize || "A4";
        const savedState = {
          components: state.components,
          wires: state.wires,
          dinRails: state.dinRails,
          panelBoxes: state.panelBoxes,
          nextId: state.nextId,
          wireSeq: state.wireSeq,
          selected: state.selected,
          titlePage: state.titleBlock.page,
          titleSubtitle: state.titleBlock.subtitle
        };
        let pageSvgs = [];
        state.isExporting = true;
        try {
          syncActiveSheetData();
          pageSvgs = state.sheets.map((sheet, index) => {
            state.components = sheet.components;
            state.wires = sheet.wires;
            state.dinRails = sheet.dinRails;
            state.panelBoxes = sheet.panelBoxes;
            state.nextId = sheet.nextId || 1;
            state.wireSeq = sheet.wireSeq || 1;
            state.selected = null;
            state.multiSelection = [];
            state.titleBlock.subtitle = `${sheet.name} — ${savedState.titleSubtitle || ""}`;
            state.titleBlock.page = `${String(index + 1).padStart(2, "0")} / ${String(state.sheets.length).padStart(2, "0")}`;
            renderAll();
            return buildExportSvgString(state.titleBlock.useEtiket);
          });
        } catch (error) {
          const reason = error && error.message ? error.message : String(error);
          showToast("Gagal menyiapkan PDF: " + reason);
          return;
        } finally {
          state.components = savedState.components;
          state.wires = savedState.wires;
          state.dinRails = savedState.dinRails;
          state.panelBoxes = savedState.panelBoxes;
          state.nextId = savedState.nextId;
          state.wireSeq = savedState.wireSeq;
          state.selected = savedState.selected;
          state.titleBlock.page = savedState.titlePage;
          state.titleBlock.subtitle = savedState.titleSubtitle;
          state.isExporting = false;
          renderAll();
        }

        const pagesHtml = pageSvgs.map((svgStr) => `<section class="print-page">${svgStr}</section>`).join("");
        const printHtml = `<!DOCTYPE html>
          <html><head><meta charset="UTF-8"><title>${escapeXml(state.titleBlock.dwgNo)} - ${escapeXml(state.titleBlock.title)}</title>
          <style>
            @page { size: ${paper} landscape; margin: 0; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            html, body { width: 100%; background: #fff; }
            .print-page { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; overflow: hidden; break-after: page; page-break-after: always; }
            .print-page:last-child { break-after: auto; page-break-after: auto; }
            svg { width: 100%; height: 100%; max-width: 100%; max-height: 100%; display: block; }
          </style></head>
          <body>${pagesHtml}</body></html>`;

        const iframe = document.createElement("iframe");
        iframe.style.position = "fixed";
        iframe.style.right = "0";
        iframe.style.bottom = "0";
        iframe.style.width = "0";
        iframe.style.height = "0";
        iframe.style.border = "0";
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow.document;
        doc.open();
        doc.write(printHtml);
        doc.close();

        document.getElementById("exportModal").classList.remove("open");
        setTimeout(() => {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          setTimeout(() => iframe.remove(), 1500);
        }, 250);
        showToast(`Dialog Cetak / Save as PDF (${paper}, ${pageSvgs.length} lembar) dibuka`);
      }

      const AUTOSAVE_KEY = "electricalWiringStudio.autosave.v5";

      function createProjectData() {
        syncActiveSheetData();
        return {
          version: 5,
          activeSheetId: state.activeSheetId,
          nextSheetId: state.nextSheetId,
          titleBlock: state.titleBlock,
          sheets: state.sheets.map((sheet) => ({
            id: sheet.id,
            name: sheet.name,
            components: sheet.components,
            wires: sheet.wires,
            dinRails: sheet.dinRails,
            panelBoxes: sheet.panelBoxes,
            nextId: sheet.nextId,
            wireSeq: sheet.wireSeq
          }))
        };
      }

      function normalizeTitleBlockData(titleBlock) {
        if (!titleBlock || typeof titleBlock !== "object") return {};
        const normalized = { ...titleBlock };
        const sampleValues = {
          company: "PT. TEKNIK LISTRIK NUSANTARA",
          address: "Jl. Industri Raya No. 45, Jakarta • Telp: (021) 555-8899",
          project: "INSTALASI PANEL DISTRIBUSI UTAMA",
          client: "PT. KARYA MANDIRI SEJAHTERA",
          title: "PANEL DISTRIBUSI UTAMA (SDP)",
          subtitle: "3 FASA — 380/220V 50Hz • Tata Letak & Pengawatan",
          drawnBy: "Admin Teknisi",
          checkedBy: "Ir. Budi Santoso",
          approvedBy: "Hendra Wijaya",
          dwgNo: "DWG-EL-001"
        };
        const isUntouchedSample = Object.keys(sampleValues).every((key) => titleBlock[key] === sampleValues[key]);
        for (const [key, value] of Object.entries(sampleValues)) {
          if (normalized[key] === value) normalized[key] = key === "title" ? "Diagram Panel Listrik" : "";
        }
        if (isUntouchedSample && normalized.status === "FOR CONSTRUCTION") {
          normalized.status = "PRELIMINARY";
        }
        return normalized;
      }

      function normalizeProjectData(project) {
        if (!project || typeof project !== "object") throw new Error("Struktur proyek tidak valid.");
        const usedIds = new Set();
        const sourceSheets = Array.isArray(project.sheets) && project.sheets.length
          ? project.sheets
          : Array.isArray(project.components)
            ? [{
              id: "sheet_1",
              name: "Lembar 1",
              components: project.components,
              wires: project.wires,
              dinRails: project.dinRails,
              panelBoxes: project.panelBoxes,
              nextId: project.nextId,
              wireSeq: project.wireSeq
            }]
            : null;
        if (!sourceSheets) throw new Error("Proyek tidak memiliki data lembar gambar.");

        const sheets = sourceSheets.map((source, index) => {
          if (!source || typeof source !== "object") throw new Error(`Data lembar ${index + 1} tidak valid.`);
          const id = typeof source.id === "string" && source.id && !usedIds.has(source.id)
            ? source.id
            : `sheet_${index + 1}`;
          if (usedIds.has(id)) throw new Error("ID lembar proyek tidak unik.");
          usedIds.add(id);
          const readArray = (key) => {
            if (source[key] === undefined) return [];
            if (!Array.isArray(source[key])) throw new Error(`Data "${key}" pada lembar ${index + 1} tidak valid.`);
            return source[key];
          };
          const components = readArray("components");
          const wires = readArray("wires");
          const dinRails = readArray("dinRails");
          const panelBoxes = readArray("panelBoxes");
          const invalidComponent = components.find((item) => {
            if (!item || typeof item !== "object" || Array.isArray(item)) return true;
            if (typeof item.id !== "string" || !item.id) return true;
            if (typeof item.type !== "string" || !COMP_DEFS[item.type]) return true;
            if (!Number.isFinite(Number(item.x)) || !Number.isFinite(Number(item.y))) return true;
            return false;
          });
          if (invalidComponent) throw new Error(`Data komponen pada lembar ${index + 1} tidak valid.`);
          const invalidWire = wires.find((wire) =>
            !wire || typeof wire !== "object" || !Array.isArray(wire.points) ||
            wire.points.length < 2 ||
            wire.points.some((point) => !point || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y)))
          );
          if (invalidWire) throw new Error(`Data kabel pada lembar ${index + 1} tidak valid.`);
          const inferredNextId = components.concat(wires, dinRails, panelBoxes).reduce((nextId, item) => {
            const match = String(item && item.id || "").match(/_(\d+)$/);
            return match ? Math.max(nextId, Number(match[1]) + 1) : nextId;
          }, 1);
          return {
            id,
            name: String(source.name || `Lembar ${index + 1}`),
            components,
            wires,
            dinRails,
            panelBoxes,
            nextId: Math.max(Number(source.nextId) || 1, inferredNextId),
            wireSeq: Number(source.wireSeq) > 0 ? Number(source.wireSeq) : 1,
            history: [],
            redoHistory: []
          };
        });
        const inferredNextSheetId = sheets.reduce((nextId, sheet) => {
          const match = sheet.id.match(/^sheet_(\d+)$/);
          return match ? Math.max(nextId, Number(match[1]) + 1) : nextId;
        }, 1);
        const activeSheetId = sheets.some((sheet) => sheet.id === project.activeSheetId)
          ? project.activeSheetId
          : sheets[0].id;
        return {
          sheets,
          activeSheetId,
          nextSheetId: Math.max(Number(project.nextSheetId) || 1, inferredNextSheetId),
          titleBlock: normalizeTitleBlockData(project.titleBlock)
        };
      }

      function applyProjectData(project) {
        const normalized = normalizeProjectData(project);
        state.sheets = normalized.sheets;
        state.activeSheetId = normalized.activeSheetId;
        state.nextSheetId = normalized.nextSheetId;
        state.titleBlock = { ...state.titleBlock, ...normalized.titleBlock };
        state.clipboard = null;
        state.pasteCount = 0;
        activateSheetData(getActiveSheet());
        updateSheetControls();
        // TUGAS 1 — re-hydrasi state setelah deserialisasi sebelum render
        rehydrateState();
      }

      function scheduleAutosave() {
        if (!state.activeSheetId || state.isExporting) return;
        clearTimeout(state.autosaveTimer);
        const status = document.getElementById("autosaveStatus");
        status.textContent = "Menyimpan...";
        state.autosaveTimer = setTimeout(() => {
          try {
            localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(createProjectData()));
            status.textContent = "Tersimpan";
            state.autosaveErrorShown = false;
          } catch (error) {
            status.textContent = "Gagal simpan";
            if (!state.autosaveErrorShown) {
              const reason = error && error.message ? error.message : String(error);
              showToast("Autosave gagal: " + reason);
              state.autosaveErrorShown = true;
            }
          }
        }, 800);
      }

      // TUGAS 3 — restore draf secara non-blocking agar UI shell bisa render dulu
      function restoreAutosavedDraft() {
        try {
          const savedDraft = localStorage.getItem(AUTOSAVE_KEY);
          if (!savedDraft) return;
          // Yield ke browser terlebih dahulu agar shell UI (sidebar/toolbar) muncul
          // sebelum pemrosesan state berat dijalankan.
          setTimeout(() => {
            try {
              applyProjectData(JSON.parse(savedDraft));
              showToast("Draf otomatis terakhir berhasil dipulihkan");
            } catch (error) {
              const reason = error && error.message ? error.message : String(error);
              showToast("Draf otomatis tidak dapat dipulihkan: " + reason);
            }
          }, 0);
        } catch (error) {
          const reason = error && error.message ? error.message : String(error);
          showToast("Draf otomatis tidak dapat dipulihkan: " + reason);
        }
      }
      // TUGAS 3 — Sembunyikan loading screen setelah restore draf selesai
      setTimeout(() => { document.getElementById("appLoadingScreen")?.classList.add("hide"); }, 500);

      function saveJson() {
        const data = JSON.stringify(createProjectData(), null, 2);
        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = "wiringstudio-project-v5.json";
        a.href = url;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Semua lembar proyek berhasil disimpan ke JSON");
      }

      document.getElementById("btnSaveJson").addEventListener("click", saveJson);
      document.getElementById("btnLoadJson").addEventListener("click", () => document.getElementById("fileJsonInput").click());
      document.getElementById("fileJsonInput").addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
          showToast("File proyek terlalu besar. Batas maksimum 10 MB.");
          e.target.value = "";
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          try {
            applyProjectData(JSON.parse(reader.result));
            showToast("Semua lembar proyek berhasil dimuat");
          } catch (error) {
            const reason = error && error.message ? error.message : String(error);
            showToast("Proyek JSON tidak dapat dimuat: " + reason);
          }
        };
        reader.onerror = () => showToast("File JSON gagal dibaca oleh browser.");
        reader.readAsText(file);
        e.target.value = "";
      });

      const btnOpenExport = document.getElementById("btnOpenExport");
      if (btnOpenExport) btnOpenExport.addEventListener("click", openExportModal);
      document.getElementById("btnCloseExport").addEventListener("click", () => {
        syncTitleBlockFromModal();
        document.getElementById("exportModal").classList.remove("open");
      });
      document.getElementById("exportModal").addEventListener("click", (e) => {
        if (e.target.id === "exportModal") {
          syncTitleBlockFromModal();
          e.target.classList.remove("open");
        }
      });
      document.getElementById("expUseEtiket").addEventListener("change", (e) => {
        document.getElementById("etiketFieldsBox").style.opacity = e.target.checked ? "1" : "0.45";
      });
      document.getElementById("btnDoExportPdf").addEventListener("click", exportPdfPrint);
      document.getElementById("btnDoExportSvg").addEventListener("click", exportSvgFile);
      document.getElementById("btnDoExportPng").addEventListener("click", exportPngFile);

      // Checks Strip Drawer Toggle
      ["badgeErr", "badgeWarn", "badgeInfo", "badgeOk", "badgeConnections"].forEach((id) => {
        document.getElementById(id).addEventListener("click", (e) => {
          e.stopPropagation();
          issuesDrawer.classList.toggle("open");
        });
      });
      document.addEventListener("click", (e) => {
        if (!issuesDrawer.contains(e.target) && !e.target.closest(".check-pill")) {
          issuesDrawer.classList.remove("open");
        }
      });

      /* =========================================================
         16. MODAL BUKU PANDUAN
         ========================================================= */
      const panduanModal = document.getElementById("panduanModal");
      const btnClosePanduan = document.getElementById("btnClosePanduan");
      const panduanContent = document.getElementById("panduanContent");

      function openPanduan() {
        panduanModal.classList.add("open");
        if (!panduanContent.dataset.loaded) {
          panduanContent.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text-muted);">Memuat panduan...</div>';
          fetch("PANDUAN_PENGGUNA.html")
            .then((r) => r.text())
            .then((html) => {
              const parsed = new DOMParser().parseFromString(html, "text/html");
              parsed.querySelectorAll("script,style,iframe,object,embed,form,input,button").forEach((node) => node.remove());
              panduanContent.textContent = parsed.body ? parsed.body.innerText : parsed.documentElement.textContent;
              panduanContent.dataset.loaded = "1";
            })
            .catch(() => {
              panduanContent.innerHTML = '<div style="padding:24px;text-align:center;color:#f87171;">Gagal memuat panduan. Pastikan file PANDUAN_PENGGUNA.html tersedia di server yang sama.</div>';
            });
        }
      }

      function closePanduan() {
        panduanModal.classList.remove("open");
      }

      btnClosePanduan.addEventListener("click", closePanduan);
      panduanModal.addEventListener("click", (e) => {
        if (e.target === panduanModal) closePanduan();
      });

      /* =========================================================
         17. INISIALISASI APLIKASI
         ========================================================= */
      let timerLastTick = Date.now();
      setInterval(() => {
        const now = Date.now();
        const elapsedSeconds = Math.max(0, (now - timerLastTick) / 1000);
        timerLastTick = now;
        let changed = false;

        for (const timer of state.components.filter((item) => item.type === "timer_panasonic")) {
          if (timer.timerRunning !== true) continue;
          const duration = Math.max(30, Number(timer.timerDuration) || 30);
          const before = Number(timer.timerElapsed) || 0;
          timer.timerElapsed = Math.min(duration, before + elapsedSeconds);
          if (timer.timerElapsed >= duration) timer.timerRunning = false;
          changed = true;
        }

        if (changed) {
          runPuilAnalysis();
          renderComponents();
          if (state.selected && state.selected.kind === "comp") {
            const selected = state.components.find((item) => item.id === state.selected.id);
            if (selected && selected.type === "timer_panasonic") {
              const clock = document.getElementById("pTimerClock");
              const duration = Math.max(30, Number(selected.timerDuration) || 30);
              if (clock) clock.textContent = `${formatTimerElapsed(selected.timerElapsed)} / ${formatTimerElapsed(duration)}`;
            }
          }
        }
      }, 250);

      initAuth();
      loadPreset("dist3p");
      // Update preset select UI to match loaded preset
      const presetSelect = document.getElementById("presetSelect");
      if (presetSelect) {
        presetSelect.value = "dist3p";
        // Trigger change event to update UI state
        const event = new Event("change");
        presetSelect.dispatchEvent(event);
      }
      initializeSheets();
      applyViewTransform();
      restoreAutosavedDraft();
    })();