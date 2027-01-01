(function () {
  "use strict";

  const state = {
    view: "fresher",
    role: "All Roles",
    activeTab: "sql_join",
    lastZoomTrigger: null,
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatNum(n) {
    return Number(n).toLocaleString("en-IN");
  }

  function showStatus(message) {
    const banner = el("explorer-status");
    if (!message) {
      banner.hidden = true;
      banner.textContent = "";
      return;
    }
    banner.textContent = message;
    banner.hidden = false;
  }

  /* -------- Theme toggle (R-21, R-34) -------- */
  function initTheme() {
    const btn = el("theme-toggle");
    const saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    syncThemeButton();

    btn.addEventListener("click", function () {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
      }
      syncThemeButton();
    });
  }

  function syncThemeButton() {
    const btn = el("theme-toggle");
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    btn.textContent = isDark ? "Light" : "Dark";
  }

  /* -------- Mobile menu (R-03, R-32, R-39) -------- */
  function initMobileMenu() {
    const toggle = el("menu-toggle");
    const nav = el("mobile-nav");

    function setOpen(open) {
      nav.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    }

    toggle.addEventListener("click", function () {
      setOpen(nav.hidden);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !nav.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* -------- Explorer rendering (R-26, R-27) -------- */
  function renderBars(containerId, items, emptyText) {
    const container = el(containerId);
    if (!items || items.length === 0) {
      container.innerHTML = '<p class="empty-state">' + escapeHtml(emptyText) + "</p>";
      return;
    }
    const maxVal = Math.max.apply(null, items.map(function (it) { return it[1]; }).concat([1]));
    container.innerHTML = items.map(function (it) {
      const pct = (it[1] / maxVal) * 100;
      return (
        '<div class="bar-row">' +
          '<span class="bar-name" title="' + escapeHtml(it[0]) + '">' + escapeHtml(it[0]) + "</span>" +
          '<div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          '<span class="bar-count">' + formatNum(it[1]) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderSplitBars(items, total) {
    if (!total) {
      return '<p class="empty-state">No postings match this filter.</p>';
    }
    return items.map(function (it) {
      const pct = (it.value / total) * 100;
      return (
        '<div class="bar-row">' +
          '<span class="bar-name">' + escapeHtml(it.label) + "</span>" +
          '<div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
          '<span class="bar-count">' + formatNum(it.value) + " (" + pct.toFixed(1) + "%)</span>" +
        "</div>"
      );
    }).join("");
  }

  function renderExplorer() {
    const data = window.PROJECT_DATA;
    if (!data || !data.slices) {
      showStatus("Dataset failed to load. Check that docs/data.js exists and reload this page.");
      el("explorer-content").hidden = true;
      return;
    }

    const key = state.view + "||" + state.role;
    const s = data.slices[key];
    if (!s) {
      showStatus("No slice available for the selected filter. Click Reset filters to return to all roles.");
      return;
    }

    el("explorer-content").hidden = false;
    showStatus("");

    // Update toggle pressed states
    el("view-fresher").setAttribute("aria-pressed", String(state.view === "fresher"));
    el("view-all").setAttribute("aria-pressed", String(state.view === "all"));
    el("role-select").value = state.role;

    const total = s.total;
    const onsitePct = total ? ((s.onsite / total) * 100).toFixed(1) + "%" : "0.0%";
    const paidLabel = s.medianLpa !== null ? s.medianLpa.toFixed(2) + " LPA" : "No disclosed pay";
    const paidSub = s.paid > 0
      ? "n=" + formatNum(s.paid) + " (mean " + s.meanLpa.toFixed(2) + " LPA)"
      : "0 disclosed paid rows in this slice";

    if (s.paid === 0) {
      showStatus(
        "This selection has 0 disclosed paid salaries (all " + formatNum(s.total) +
        " postings are unpaid or undisclosed). Use Reset filters or switch to Full market to compare pay."
      );
    }

    el("kpi-strip").innerHTML = [
      {
        lbl: state.view === "fresher" ? "Fresher openings" : "Unique openings",
        num: formatNum(total),
        sub: state.view === "fresher" ? "Out of " + formatNum(s.roleAllTotal) + " in role" : "Deduplicated by job_url",
      },
      {
        lbl: "Fresher share",
        num: s.fresherSharePct.toFixed(2) + "%",
        sub: formatNum(s.fresherInRole) + " roles (0 Yrs / Intern)",
      },
      {
        lbl: "Median paid salary",
        num: paidLabel,
        sub: paidSub,
      },
      {
        lbl: "On-site share",
        num: onsitePct,
        sub: formatNum(s.onsite) + " on-site postings",
      },
      {
        lbl: state.view === "fresher" ? "Fresher employers" : "Hiring companies",
        num: formatNum(s.companies),
        sub: state.view === "fresher" ? formatNum(s.unpaid) + " unpaid postings" : "Case-normalized distinct",
      },
    ].map(function (k) {
      return (
        '<div class="metric-cell">' +
          '<div class="metric-lbl">' + escapeHtml(k.lbl) + "</div>" +
          '<div class="metric-num">' + escapeHtml(k.num) + "</div>" +
          '<div class="metric-sub">' + escapeHtml(k.sub) + "</div>" +
        "</div>"
      );
    }).join("");

    const roleText = state.role === "All Roles" ? "all roles" : state.role;
    el("skills-title").textContent = "Top 10 skills (" + roleText + ")";
    el("skills-note").textContent = state.view === "fresher"
      ? "Fresher postings mentioning each skill"
      : "Unique postings across all experience levels";
    renderBars("skills-bars", s.skills, "No skill tags found for this selection.");

    el("cities-title").textContent = "Top 7 cities (" + (state.view === "fresher" ? "freshers" : "all jobs") + ")";
    renderBars("cities-bars", s.cities, "No city records found for this selection.");

    el("pay-note").textContent = s.paid > 0
      ? "IQR for disclosed paid rows: " + s.p25Lpa.toFixed(2) + " to " + s.p75Lpa.toFixed(2) + " LPA"
      : "No disclosed paid salary rows in this filter";

    el("workmode-panel").innerHTML =
      '<div>' +
        '<div class="split-group-title">Work mode</div>' +
        renderSplitBars([
          { label: "On-site", value: s.onsite },
          { label: "Remote", value: s.remote },
          { label: "Hybrid", value: s.hybrid },
        ], total) +
      "</div>" +
      '<div>' +
        '<div class="split-group-title">Salary disclosure</div>' +
        renderSplitBars([
          { label: "Undisclosed", value: s.undisclosed },
          { label: "Unpaid", value: s.unpaid },
          { label: "Paid (disclosed)", value: s.paid },
        ], total) +
      "</div>";

    if (state.view === "all") {
      el("right-panel-title").textContent = "Experience tier breakdown";
      el("right-panel-note").textContent = "Logical order from Internship to Lead/Architect";
      renderBars("companies-bars", s.expTiers, "No experience tier data available.");
    } else {
      el("right-panel-title").textContent = "Top hiring companies (freshers)";
      el("right-panel-note").textContent = "Includes training/edtech programs alongside direct employers";
      renderBars("companies-bars", s.companiesTop, "No company records found for this selection.");
    }

    // Highlight active row in comparison table
    document.querySelectorAll("#role-table-body tr").forEach(function (tr) {
      tr.classList.toggle("active-row", tr.dataset.role === state.role);
    });
  }

  function renderRoleTable() {
    const tbody = el("role-table-body");
    const rows = window.PROJECT_DATA.roleTable;
    tbody.innerHTML = rows.map(function (r) {
      const frMed = r.frMedian !== null ? r.frMedian.toFixed(2) + " (n=" + r.frN + ")" : "None (n=0)";
      const allMed = r.allMedian !== null ? r.allMedian.toFixed(2) + " (n=" + r.allN + ")" : "None (n=0)";
      return (
        '<tr data-role="' + escapeHtml(r.role) + '">' +
          '<td><button type="button" class="row-filter-btn" data-select-role="' + escapeHtml(r.role) + '">' + escapeHtml(r.role) + "</button></td>" +
          '<td class="num">' + formatNum(r.total) + "</td>" +
          '<td class="num">' + formatNum(r.fresher) + "</td>" +
          '<td class="num">' + r.sharePct.toFixed(2) + "%</td>" +
          '<td class="num">' + escapeHtml(frMed) + "</td>" +
          '<td class="num">' + escapeHtml(allMed) + "</td>" +
        "</tr>"
      );
    }).join("");

    tbody.querySelectorAll("[data-select-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.role = btn.dataset.selectRole;
        renderExplorer();
        el("explorer").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  /* -------- SQL / DAX Proof Tabs (R-26, R-32) -------- */
  function initProofTabs() {
    const snippets = window.PROOF_SNIPPETS;
    const keys = Object.keys(snippets);
    const tablist = el("proof-tabs");
    const codeEl = el("proof-code");
    const sourceLink = el("proof-source-link");
    const copyBtn = el("copy-code-btn");

    tablist.innerHTML = keys.map(function (k, idx) {
      return (
        '<button type="button" role="tab" class="tab-btn" id="tab-' + k +
        '" data-tab-key="' + k +
        '" aria-selected="' + (k === state.activeTab ? "true" : "false") +
        '" tabindex="' + (k === state.activeTab ? "0" : "-1") + '">' +
        escapeHtml(snippets[k].label) +
        "</button>"
      );
    }).join("");

    function selectTab(key, moveFocus) {
      state.activeTab = key;
      keys.forEach(function (k) {
        const b = el("tab-" + k);
        const active = k === key;
        b.setAttribute("aria-selected", String(active));
        b.setAttribute("tabindex", active ? "0" : "-1");
        if (active && moveFocus) b.focus();
      });
      codeEl.textContent = snippets[key].code;
      sourceLink.href = snippets[key].url;
      sourceLink.textContent = "Open " + snippets[key].file;
      copyBtn.textContent = "Copy snippet";
    }

    tablist.querySelectorAll("[role='tab']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectTab(btn.dataset.tabKey, false);
      });
      btn.addEventListener("keydown", function (e) {
        const cur = keys.indexOf(state.activeTab);
        if (e.key === "ArrowRight") {
          e.preventDefault();
          selectTab(keys[(cur + 1) % keys.length], true);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          selectTab(keys[(cur - 1 + keys.length) % keys.length], true);
        }
      });
    });

    copyBtn.addEventListener("click", function () {
      const text = snippets[state.activeTab].code;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () { copyBtn.textContent = "Copy snippet"; }, 2000);
        }).catch(function () {
          copyBtn.textContent = "Copy failed";
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          const ok = document.execCommand("copy");
          copyBtn.textContent = ok ? "Copied" : "Copy failed";
        } catch (err) {
          copyBtn.textContent = "Copy failed";
        }
        document.body.removeChild(ta);
        setTimeout(function () { copyBtn.textContent = "Copy snippet"; }, 2000);
      }
    });

    selectTab(state.activeTab, false);
  }

  /* -------- Image lightbox dialog (R-26, R-32) -------- */
  function initLightbox() {
    const dialog = el("zoom-dialog");
    const zoomImg = el("zoom-img");
    const zoomCaption = el("zoom-caption");
    const closeBtn = el("zoom-close");

    document.querySelectorAll(".img-zoom-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.lastZoomTrigger = btn;
        zoomImg.src = btn.dataset.zoomSrc;
        zoomImg.alt = btn.dataset.zoomAlt || "";
        zoomCaption.textContent = btn.dataset.zoomCaption || "";
        dialog.showModal();
      });
    });

    closeBtn.addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
      if (state.lastZoomTrigger) {
        state.lastZoomTrigger.focus();
      }
    });
  }

  /* -------- Init -------- */
  function init() {
    initTheme();
    initMobileMenu();
    initLightbox();

    try {
      if (!window.PROJECT_DATA) {
        throw new Error("Missing PROJECT_DATA");
      }
      const roleSelect = el("role-select");
      roleSelect.innerHTML = window.PROJECT_DATA.roles.map(function (r) {
        return '<option value="' + escapeHtml(r) + '">' + escapeHtml(r) + "</option>";
      }).join("");

      roleSelect.addEventListener("change", function () {
        state.role = roleSelect.value;
        renderExplorer();
      });
      el("view-fresher").addEventListener("click", function () {
        state.view = "fresher";
        renderExplorer();
      });
      el("view-all").addEventListener("click", function () {
        state.view = "all";
        renderExplorer();
      });
      el("reset-filters").addEventListener("click", function () {
        state.view = "fresher";
        state.role = "All Roles";
        renderExplorer();
      });

      renderRoleTable();
      renderExplorer();
      initProofTabs();
    } catch (err) {
      showStatus("Unable to render interactive explorer: " + err.message + ". Reload the page to try again.");
      el("explorer-content").hidden = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
