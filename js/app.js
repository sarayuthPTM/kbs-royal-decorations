/**
 * ตัวควบคุมหน้าจอและการโต้ตอบผู้ใช้ (KBS Royal Honors UI Controller)
 * ระบบตรวจสอบสิทธิการขอพระราชทานเครื่องราชอิสริยาภรณ์
 */

(function () {
  'use strict';

  var DATA = window.RD_DATA;
  var ENGINE = window.RD_ENGINE;

  var lastResult = null;
  var activeRefTab = 'ribbons';
  var activeResultTab = 'checks';
  var toastTimer = null;

  var els = {
    form: document.getElementById('eligibility-form'),
    account: document.getElementById('input-account'),
    cardChoiceAcc16: document.getElementById('card-choice-acc16'),
    cardChoiceAcc26: document.getElementById('card-choice-acc26'),
    position: document.getElementById('input-position'),
    positionRuleHint: document.getElementById('position-rule-hint'),
    labelStartDate: document.getElementById('label-start-date'),
    startDate: document.getElementById('input-start-date'),
    helperStartDate: document.getElementById('helper-start-date'),
    positionDate: document.getElementById('input-position-date'),
    helperPositionDate: document.getElementById('helper-position-date'),
    salarySectionBox: document.getElementById('salary-section-box'),
    salaryBadgeReq: document.getElementById('salary-badge-req'),
    salary: document.getElementById('input-salary'),
    labelSalaryDate: document.getElementById('label-salary-date'),
    salaryDate: document.getElementById('input-salary-date'),
    helperSalaryDate: document.getElementById('helper-salary-date'),
    salarySectionNote: document.getElementById('salary-section-note'),
    empContractNote: document.getElementById('emp-contract-note'),
    currentTier: document.getElementById('input-current-tier'),
    miniCurrentRibbon: document.getElementById('mini-current-ribbon'),
    lastGrantDate: document.getElementById('input-last-grant-date'),
    helperLastGrantDate: document.getElementById('helper-last-grant-date'),
    checkYear: document.getElementById('input-check-year'),
    helperCheckYear: document.getElementById('helper-check-year'),
    btnToggleAdvanced: document.getElementById('btn-toggle-advanced'),
    iconToggleAdvanced: document.getElementById('icon-toggle-advanced'),
    panelAdvanced: document.getElementById('panel-advanced'),
    birthDate: document.getElementById('input-birth-date'),
    helperRetireYear: document.getElementById('helper-retire-year'),
    retireYear: document.getElementById('input-retire-year'),
    disciplinePenalty: document.getElementById('input-discipline-penalty'),
    evalPenalty: document.getElementById('input-eval-penalty'),
    disqualification: document.getElementById('input-disqualification'),
    btnSubmit: document.getElementById('btn-submit-check'),
    btnSubmitSpinner: document.getElementById('btn-submit-spinner'),
    btnSubmitIcon: document.getElementById('btn-submit-icon'),
    btnSubmitText: document.getElementById('btn-submit-text'),
    formErrorBanner: document.getElementById('form-error-banner'),
    formErrorText: document.getElementById('form-error-text'),

    // Quick Samples & Shortcuts
    btnSampleTeacher: document.getElementById('btn-sample-teacher'),
    btnSampleDirector: document.getElementById('btn-sample-director'),
    btnSampleEmp: document.getElementById('btn-sample-emp'),
    btnResetForm: document.getElementById('btn-reset-form'),
    btnOpenGalleryShortcut: document.getElementById('btn-open-gallery-shortcut'),

    // Live Usage Stats Counters
    statVisitorsCount: document.getElementById('stat-visitors-count'),
    statChecksCount: document.getElementById('stat-checks-count'),

    // Top 4-Mode Navigation
    btnModeIndividual: document.getElementById('btn-mode-individual'),
    btnModeRibbons: document.getElementById('btn-mode-ribbons'),
    btnModeBatch: document.getElementById('btn-mode-batch'),
    btnModeReference: document.getElementById('btn-mode-reference'),
    sectionModeIndividual: document.getElementById('section-mode-individual'),
    sectionModeRibbons: document.getElementById('section-mode-ribbons'),
    sectionModeBatch: document.getElementById('section-mode-batch'),
    sectionModeReference: document.getElementById('section-mode-reference'),
    btnOpenRibbonBuilderShortcut: document.getElementById('btn-open-ribbon-builder-shortcut'),

    // Result Dashboard
    resultColumn: document.getElementById('result-column'),
    resultBanner: document.getElementById('result-banner'),
    resultStatusIcon: document.getElementById('result-status-icon'),
    resultStatusTitle: document.getElementById('result-status-title'),
    resultStatusSubtitle: document.getElementById('result-status-subtitle'),
    resultCycleLabel: document.getElementById('result-cycle-label'),
    resultServiceLabel: document.getElementById('result-service-label'),
    currentRibbonBox: document.getElementById('current-ribbon-box'),
    currentTierCode: document.getElementById('current-tier-code'),
    currentTierName: document.getElementById('current-tier-name'),
    targetTierCard: document.getElementById('target-tier-card'),
    targetRibbonBox: document.getElementById('target-ribbon-box'),
    targetTierCode: document.getElementById('target-tier-code'),
    targetTierName: document.getElementById('target-tier-name'),
    projectedYearBadge: document.getElementById('projected-year-badge'),
    projectedYearText: document.getElementById('projected-year-text'),
    targetFullTitle: document.getElementById('target-full-title'),
    targetRuleDesc: document.getElementById('target-rule-desc'),
    jumpComparisonBox: document.getElementById('jump-comparison-box'),
    jumpClauseRef: document.getElementById('jump-clause-ref'),
    jumpNormalRibbon: document.getElementById('jump-normal-ribbon'),
    jumpNormalCode: document.getElementById('jump-normal-code'),
    jumpNormalName: document.getElementById('jump-normal-name'),
    jumpTargetRibbon: document.getElementById('jump-target-ribbon'),
    jumpTargetCode: document.getElementById('jump-target-code'),
    jumpTargetName: document.getElementById('jump-target-name'),
    jumpExplanationText: document.getElementById('jump-explanation-text'),
    dateCutoffText: document.getElementById('date-cutoff-text'),
    dateSubmitText: document.getElementById('date-submit-text'),
    dateRoyalText: document.getElementById('date-royal-text'),
    warningsContainer: document.getElementById('warnings-container'),
    warningsList: document.getElementById('warnings-list'),
    checklistContainer: document.getElementById('checklist-container'),
    adviceContainer: document.getElementById('advice-container'),
    adviceList: document.getElementById('advice-list'),
    roadmapAccountBadge: document.getElementById('roadmap-account-badge'),
    roadmapContainer: document.getElementById('roadmap-container'),
    docChecklistContainer: document.getElementById('doc-checklist-container'),
    btnCopySummary: document.getElementById('btn-copy-summary'),
    btnPrintReport: document.getElementById('btn-print-report'),

    // Result Sub-Tabs
    resultSubtabButtons: document.querySelectorAll('.result-subtab-btn'),
    subpanelChecks: document.getElementById('subpanel-checks'),
    subpanelRoadmap: document.getElementById('subpanel-roadmap'),
    subpanelDocs: document.getElementById('subpanel-docs'),

    // Print summary
    printDateText: document.getElementById('print-date-text'),
    printProfileSummary: document.getElementById('print-profile-summary'),

    // Full-Page Reference View (Mode 3)
    refTabButtons: document.querySelectorAll('.ref-tab-btn'),
    referenceBodyContent: document.getElementById('reference-body-content'),

    // Toast & e-Profile
    toast: document.getElementById('toast-notification'),
    toastText: document.getElementById('toast-text'),
    btnReturnEProfile: document.getElementById('btn-return-eprofile'),
  };

  function getDefaultCheckYearBE() {
    var now = new Date();
    var yBE = now.getFullYear() + 543;
    if (now.getMonth() > 6 || (now.getMonth() === 6 && now.getDate() > 28)) {
      return yBE + 1;
    }
    return yBE;
  }

  function populateCheckYears() {
    var defaultYear = getDefaultCheckYearBE();
    var startYear = 2564; // ครอบคลุมตั้งแต่ปีที่ระเบียบฯ พ.ศ. 2564 มีผลบังคับใช้ เพื่อตรวจสอบย้อนหลังได้ด้วย
    var endYear = defaultYear + 12;
    var html = '';
    for (var y = startYear; y <= endYear; y++) {
      html += '<option value="' + y + '"' + (y === defaultYear ? ' selected' : '') + '>พ.ศ. ' + y + '</option>';
    }
    els.checkYear.innerHTML = html;
  }

  function populateCurrentTiers() {
    var html = '<option value="NONE">ยังไม่ได้รับเครื่องราชอิสริยาภรณ์</option>';
    DATA.DECORATIONS.forEach(function (d) {
      html += '<option value="' + d.code + '">' + d.code + ' — ' + d.name + ' (' + d.classLabel + ')</option>';
    });
    els.currentTier.innerHTML = html;
  }

  function syncAccountChoiceCards(accountId) {
    els.account.value = accountId;
    if (accountId === 'account16') {
      els.cardChoiceAcc16.classList.add('is-selected');
      els.cardChoiceAcc26.classList.remove('is-selected');
    } else {
      els.cardChoiceAcc26.classList.add('is-selected');
      els.cardChoiceAcc16.classList.remove('is-selected');
    }
  }

  function populatePositions(accountId, preserveId) {
    syncAccountChoiceCards(accountId);
    var acc = DATA.ACCOUNTS[accountId] || DATA.ACCOUNTS.account16;
    var html = '';
    acc.positions.forEach(function (pos) {
      html += '<option value="' + pos.id + '">' + pos.label + '</option>';
    });
    els.position.innerHTML = html;
    if (preserveId && acc.positions.some(function (p) { return p.id === preserveId; })) {
      els.position.value = preserveId;
    }
    updateContextualFormUI();
  }

  function updateContextualFormUI() {
    var accountId = els.account.value;
    var pos = ENGINE.getPositionConfig(accountId, els.position.value);

    els.positionRuleHint.textContent = pos ? 'เกณฑ์ตำแหน่งนี้: ' + pos.ruleSummary : '';

    if (accountId === 'account16') {
      els.labelStartDate.textContent = 'วันบรรจุรับราชการ';
      els.salarySectionBox.classList.remove('hidden');
      els.empContractNote.classList.add('hidden');

      if (pos && pos.needsSalary) {
        els.salaryBadgeReq.classList.remove('hidden');
      } else {
        els.salaryBadgeReq.classList.add('hidden');
      }

      if (pos && pos.salaryMode === 'k3_max') {
        els.labelSalaryDate.textContent = 'วันที่เงินเดือนถึงขั้นสูง คศ. 3';
        els.salarySectionNote.innerHTML =
          '* ผอ.สถานศึกษา/ผู้บริหาร คศ. 3 ต้องได้รับเงินเดือนขั้นสูงอันดับ คศ. 3 (<strong>58,390 บาท</strong>) และได้ ท.ช. ครบ 5 ปีบริบูรณ์ เพื่อขอ ป.ม. ในปีที่เกษียณอายุราชการ';
        setAdvancedPanelOpen(true);
      } else {
        els.labelSalaryDate.textContent = 'วันที่เงินเดือนถึงขั้นต่ำ คศ. 3';
        els.salarySectionNote.innerHTML =
          '* อ้างอิงบัญชี 16: ขั้นต่ำอันดับ คศ. 3 = <strong>19,860 บาท</strong> (สำหรับ คศ. 2 ขอ ท.ม./ท.ช.) | ขั้นสูงอันดับ คศ. 3 = <strong>58,390 บาท</strong> (สำหรับ ผอ. คศ. 3 ขอ ป.ม. ปีเกษียณ)';
      }
    } else {
      els.labelStartDate.textContent = 'วันเริ่มจ้างพนักงานราชการ';
      els.salarySectionBox.classList.add('hidden');
      els.empContractNote.classList.remove('hidden');
    }

    // Mini real photo ribbon next to current tier select
    if (els.miniCurrentRibbon) {
      els.miniCurrentRibbon.innerHTML = DATA.renderRibbonSVG(els.currentTier.value, 'xs');
    }

    var hasTier = els.currentTier.value !== 'NONE';
    els.lastGrantDate.disabled = !hasTier;
    if (!hasTier) {
      els.lastGrantDate.value = '';
      els.helperLastGrantDate.textContent = 'เลือกชั้นตราเดิมก่อนจึงจะระบุวันที่ได้รับ';
    } else {
      updateDateHelper(els.lastGrantDate, els.helperLastGrantDate, 'ปกติคือ 28 ก.ค. ของปี พ.ศ. ที่ได้รับ');
    }

    var yr = parseInt(els.checkYear.value, 10);
    if (!isNaN(yr)) {
      var cutoff = ENGINE.getServiceCutoffDate(yr);
      els.helperCheckYear.textContent = 'ตัดยอดถึง ' + ENGINE.formatThaiDate(cutoff, false);
    }
    if (window.RD_THAI_DP) window.RD_THAI_DP.syncAll();
  }

  function updateDateHelper(inputEl, helperEl, fallbackText) {
    if (window.RD_THAI_DP) window.RD_THAI_DP.sync(inputEl);
    var dt = ENGINE.parseISODate(inputEl.value);
    if (dt) {
      helperEl.textContent = 'ตรงกับ ' + ENGINE.formatThaiDate(dt, false);
    } else {
      helperEl.textContent = fallbackText || '';
    }
  }

  function updateBirthHelper() {
    if (window.RD_THAI_DP) window.RD_THAI_DP.sync(els.birthDate);
    var bd = ENGINE.parseISODate(els.birthDate.value);
    if (bd) {
      var retireBE = ENGINE.calculateRetirementYearBE(bd);
      els.helperRetireYear.textContent = 'เกิด ' + ENGINE.formatThaiDate(bd, false) + ' → เกษียณ พ.ศ. ' + retireBE;
      if (!els.retireYear.value) {
        els.retireYear.placeholder = 'คำนวณได้ พ.ศ. ' + retireBE;
      }
    } else {
      els.helperRetireYear.textContent = '';
      els.retireYear.placeholder = 'เช่น 2570';
    }
  }

  function setAdvancedPanelOpen(open) {
    if (open) {
      els.panelAdvanced.classList.remove('hidden');
      els.iconToggleAdvanced.classList.add('rotate-180');
    } else {
      els.panelAdvanced.classList.add('hidden');
      els.iconToggleAdvanced.classList.remove('rotate-180');
    }
  }

  function collectFormInput() {
    return {
      accountId: els.account.value,
      positionId: els.position.value,
      startDateStr: els.startDate.value,
      positionDateStr: els.positionDate.value,
      salary: els.salary.value,
      salaryThresholdDateStr: els.salaryDate.value,
      currentCode: els.currentTier.value,
      lastGrantDateStr: els.lastGrantDate.value,
      checkYearBE: parseInt(els.checkYear.value, 10),
      birthDateStr: els.birthDate.value,
      retirementYearBE: els.retireYear.value ? parseInt(els.retireYear.value, 10) : null,
      disciplinePenalty: parseInt(els.disciplinePenalty.value, 10) || 0,
      evalPenalty: parseInt(els.evalPenalty.value, 10) || 0,
      hasDisqualification: els.disqualification.checked,
    };
  }

  function validateFormBeforeExplicitSubmit(input) {
    var errors = [];
    clearFieldErrors();

    var pos = ENGINE.getPositionConfig(input.accountId, input.positionId);
    var curDec = DATA.getDecorationByCode(input.currentCode);
    var maxDec = pos ? DATA.getDecorationByCode(pos.maxCode) : null;
    var isAlreadyMax = curDec && maxDec && curDec.order >= maxDec.order;

    if (!input.startDateStr) {
      errors.push('กรุณาระบุ' + (input.accountId === 'account16' ? 'วันบรรจุรับราชการ' : 'วันเริ่มจ้างพนักงานราชการ'));
      els.startDate.classList.add('form-control-error');
    }
    if (!isAlreadyMax && input.currentCode !== 'NONE' && !input.lastGrantDateStr) {
      errors.push('กรุณาระบุวันที่ได้รับชั้นตราเดิม (' + input.currentCode + ') เพื่อตรวจสอบระยะเวลาการเลื่อนชั้นตรา');
      els.lastGrantDate.classList.add('form-control-error');
    }
    if (input.salary !== '' && (isNaN(parseFloat(input.salary)) || parseFloat(input.salary) < 0)) {
      errors.push('เงินเดือนปัจจุบันต้องเป็นตัวเลขที่ไม่ติดลบ');
      els.salary.classList.add('form-control-error');
    }

    if (errors.length > 0) {
      if (window.RD_THAI_DP) window.RD_THAI_DP.syncAll();
      els.formErrorText.innerHTML = errors.map(escapeHTML).join('<br>');
      els.formErrorBanner.classList.remove('hidden');
      return false;
    }

    if (window.RD_THAI_DP) window.RD_THAI_DP.syncAll();
    els.formErrorBanner.classList.add('hidden');
    return true;
  }

  function clearFieldErrors() {
    [els.startDate, els.lastGrantDate, els.salary, els.salaryDate].forEach(function (el) {
      el.classList.remove('form-control-error');
    });
    if (window.RD_THAI_DP) window.RD_THAI_DP.syncAll();
    els.formErrorBanner.classList.add('hidden');
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function runEvaluationAndRender() {
    var input = collectFormInput();
    var res = ENGINE.evaluateEligibility(input);
    lastResult = res;
    renderResult(res, input);
  }

  function renderResult(res, input) {
    // 1. ปรับ Left-Accent Status Banner ตามสถานะ
    var bannerStyles = {
      eligible: {
        cls: 'p-5 sm:p-6 border-b border-emerald-100 bg-gradient-to-r from-emerald-50/70 via-white to-white border-l-[6px] border-l-emerald-600',
        iconBox: 'w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl shrink-0 shadow-sm',
        icon: '<i class="fa-solid fa-circle-check"></i>',
        projBadge: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold shrink-0',
      },
      not_yet: {
        cls: 'p-5 sm:p-6 border-b border-ivory-200 bg-gradient-to-r from-amber-50/70 via-white to-white border-l-[6px] border-l-amber-500',
        iconBox: 'w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl shrink-0',
        icon: '<i class="fa-solid fa-hourglass-half"></i>',
        projBadge: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-800 text-gold-300 text-xs font-bold shrink-0',
      },
      incomplete: {
        cls: 'p-5 sm:p-6 border-b border-ivory-200 bg-gradient-to-r from-ivory-100/70 via-white to-white border-l-[6px] border-l-gold-500',
        iconBox: 'w-11 h-11 rounded-2xl bg-ivory-200 text-navy-800 flex items-center justify-center text-xl shrink-0',
        icon: '<i class="fa-solid fa-clipboard-question"></i>',
        projBadge: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-ivory-200 text-navy-900 text-xs font-bold shrink-0',
      },
      disqualified: {
        cls: 'p-5 sm:p-6 border-b border-rose-100 bg-gradient-to-r from-rose-50/80 via-white to-white border-l-[6px] border-l-rose-600',
        iconBox: 'w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center text-xl shrink-0',
        icon: '<i class="fa-solid fa-ban"></i>',
        projBadge: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold shrink-0',
      },
      max_reached: {
        cls: 'p-5 sm:p-6 border-b border-navy-100 bg-gradient-to-r from-navy-50/80 via-white to-white border-l-[6px] border-l-navy-700',
        iconBox: 'w-11 h-11 rounded-2xl bg-navy-800 text-gold-300 flex items-center justify-center text-xl shrink-0',
        icon: '<i class="fa-solid fa-trophy"></i>',
        projBadge: 'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-800 text-gold-300 text-xs font-bold shrink-0',
      },
    }[res.status] || {};

    els.resultBanner.className = bannerStyles.cls;
    els.resultStatusIcon.className = bannerStyles.iconBox;
    els.resultStatusIcon.innerHTML = bannerStyles.icon;
    els.resultStatusTitle.textContent = res.statusTitle;
    els.resultStatusSubtitle.textContent = res.statusSubtitle;
    els.resultCycleLabel.textContent = 'รอบปี พ.ศ. ' + res.checkYearBE;
    els.resultServiceLabel.textContent = res.serviceDiffText;

    // 2. แท่นแสดงแพรแถบจริง (Current vs Target)
    if (res.currentDec) {
      els.currentRibbonBox.innerHTML = DATA.renderRibbonSVG(res.currentDec.code, 'md');
      els.currentTierCode.textContent = res.currentDec.code;
      els.currentTierName.textContent = res.currentDec.name;
    } else {
      els.currentRibbonBox.innerHTML = DATA.renderRibbonSVG('NONE', 'md');
      els.currentTierCode.textContent = 'ยังไม่ได้รับ';
      els.currentTierName.textContent = 'ยังไม่ได้รับเครื่องราชอิสริยาภรณ์';
    }

    if (res.status === 'max_reached' && res.currentDec) {
      els.targetRibbonBox.innerHTML = DATA.renderRibbonSVG(res.currentDec.code, 'md');
      els.targetTierCode.textContent = res.currentDec.code;
      els.targetTierName.textContent = 'ถึงเกณฑ์สูงสุดของตำแหน่งแล้ว';
      els.targetFullTitle.textContent = 'ได้รับถึงเกณฑ์สูงสุดของตำแหน่งแล้ว (เพดานตำแหน่ง: ' + res.position.maxCode + ')';
    } else if (res.targetDec) {
      els.targetRibbonBox.innerHTML = DATA.renderRibbonSVG(res.targetDec.code, 'md');
      els.targetTierCode.textContent = res.targetDec.code;
      els.targetTierName.textContent = res.targetDec.classLabel;
      els.targetFullTitle.textContent = res.targetDec.name + ' (' + res.targetDec.code + ')';
    } else {
      els.targetRibbonBox.innerHTML = DATA.renderRibbonSVG('NONE', 'md');
      els.targetTierCode.textContent = '-';
      els.targetTierName.textContent = '-';
      els.targetFullTitle.textContent = '-';
    }

    // 3. ป้ายปี พ.ศ. ที่คาดว่าครบเกณฑ์
    els.projectedYearBadge.className = bannerStyles.projBadge;
    if (res.status === 'max_reached') {
      els.projectedYearText.textContent = 'ถึงเกณฑ์สูงสุดของตำแหน่งแล้ว';
    } else if (res.status === 'disqualified') {
      els.projectedYearText.textContent = 'ติดลักษณะต้องห้ามตามข้อ 12';
    } else if (res.projectedYearBE) {
      els.projectedYearText.textContent = 'คาดว่าครบเกณฑ์ พ.ศ. ' + res.projectedYearBE;
    } else if (res.status === 'not_yet') {
      els.projectedYearText.textContent = 'ตรวจสอบเกณฑ์เงินเดือน/ปีเกษียณ';
    } else {
      els.projectedYearText.textContent = 'รอระบุข้อมูลเพิ่มเติม';
    }

    els.targetRuleDesc.textContent = res.account.code + ' • ' + res.position.shortLabel + ' — ' + res.position.ruleSummary;

    // 3.5 การ์ดเปรียบเทียบคู่ขนาน 2 ชั้นตรา (เมื่อเข้าเกณฑ์ขอข้ามชั้นตามระเบียบฯ)
    if (res.jumpOption && els.jumpComparisonBox) {
      var jo = res.jumpOption;
      els.jumpComparisonBox.classList.remove('hidden');
      els.jumpClauseRef.textContent = jo.clauseRef;
      els.jumpNormalRibbon.innerHTML = DATA.renderRibbonSVG(jo.normalDec.code, 'xs');
      els.jumpNormalCode.textContent = jo.normalDec.code;
      els.jumpNormalName.textContent = jo.normalDec.name;
      els.jumpTargetRibbon.innerHTML = DATA.renderRibbonSVG(jo.jumpDec.code, 'xs');
      els.jumpTargetCode.textContent = jo.jumpDec.code;
      els.jumpTargetName.textContent = jo.jumpDec.name;
      els.jumpExplanationText.textContent = jo.explanation;
    } else if (els.jumpComparisonBox) {
      els.jumpComparisonBox.classList.add('hidden');
    }

    // 4. วันที่สำคัญ
    els.dateCutoffText.textContent = ENGINE.formatThaiDate(res.cutoffDate, false);
    els.dateSubmitText.textContent = ENGINE.formatThaiDate(res.submitDeadline, false);
    els.dateRoyalText.textContent = ENGINE.formatThaiDate(res.royalDate, false);

    // 5. คำเตือนเพิ่มเติม
    if (res.warnings && res.warnings.length > 0) {
      els.warningsContainer.classList.remove('hidden');
      els.warningsList.innerHTML = res.warnings
        .map(function (w) {
          return '<li>' + escapeHTML(w) + '</li>';
        })
        .join('');
    } else {
      els.warningsContainer.classList.add('hidden');
      els.warningsList.innerHTML = '';
    }

    // 6. รายการตรวจสอบเงื่อนไข
    els.checklistContainer.innerHTML = res.checks
      .map(function (c) {
        var iconHtml = '';
        var boxCls = '';
        if (c.passed) {
          iconHtml = '<span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0 text-xs"><i class="fa-solid fa-check"></i></span>';
          boxCls = 'border-emerald-200/80 bg-white';
        } else if (c.severity === 'error') {
          iconHtml = '<span class="w-6 h-6 rounded-full bg-rose-100 text-rose-700 inline-flex items-center justify-center shrink-0 text-xs"><i class="fa-solid fa-xmark"></i></span>';
          boxCls = 'border-rose-200 bg-rose-50/70';
        } else if (c.severity === 'pending') {
          iconHtml = '<span class="w-6 h-6 rounded-full bg-ivory-200 text-slate-600 inline-flex items-center justify-center shrink-0 text-xs"><i class="fa-solid fa-question"></i></span>';
          boxCls = 'border-ivory-200 bg-white';
        } else {
          iconHtml = '<span class="w-6 h-6 rounded-full bg-amber-100 text-amber-700 inline-flex items-center justify-center shrink-0 text-xs"><i class="fa-solid fa-clock"></i></span>';
          boxCls = 'border-amber-200 bg-amber-50/60';
        }

        return (
          '<div class="flex items-start gap-2.5 p-3 rounded-xl border ' +
          boxCls +
          '">' +
          iconHtml +
          '<div class="min-w-0">' +
          '<div class="text-xs sm:text-sm font-bold text-slate-800">' +
          escapeHTML(c.title) +
          '</div>' +
          '<div class="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-relaxed">' +
          escapeHTML(c.detail) +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    // 7. กล่องคำแนะนำ
    if (res.adviceList && res.adviceList.length > 0) {
      els.adviceContainer.classList.remove('hidden');
      els.adviceList.innerHTML = res.adviceList
        .map(function (a) {
          return '<li class="flex items-start gap-1.5"><span class="text-gold-600 font-bold">•</span><span>' + escapeHTML(a) + '</span></li>';
        })
        .join('');
    } else {
      els.adviceContainer.classList.add('hidden');
      els.adviceList.innerHTML = '';
    }

    // 8. เส้นทางความก้าวหน้า (Roadmap)
    els.roadmapAccountBadge.textContent = res.account.code + ' • ' + res.position.shortLabel;
    els.roadmapContainer.innerHTML = res.roadmap
      .map(function (step, idx) {
        var badge = '';
        var cardCls = 'border-ivory-200 bg-white';
        if (step.state === 'completed') {
          badge = '<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">ได้รับแล้ว</span>';
          cardCls = 'border-emerald-200 bg-emerald-50/40';
        } else if (step.state === 'current') {
          badge = '<span class="px-2 py-0.5 rounded-full bg-navy-800 text-gold-300 text-[10px] font-bold">ชั้นปัจจุบัน</span>';
          cardCls = 'border-navy-300 bg-navy-50/50';
        } else if (step.state === 'skipped_by_rule') {
          badge = '<span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-bold">ข้ามตามเกณฑ์</span>';
          cardCls = 'border-dashed border-sky-300 bg-sky-50/40 opacity-90';
        } else if (res.targetDec && step.code === res.targetDec.code) {
          badge = '<span class="px-2 py-0.5 rounded-full bg-gold-200 text-navy-900 text-[10px] font-bold">เป้าหมายถัดไป</span>';
          cardCls = 'border-gold-400 bg-gold-50/50 ring-1 ring-gold-300/70';
        } else {
          badge = '<span class="px-2 py-0.5 rounded-full bg-ivory-200 text-slate-600 text-[10px] font-semibold">ขั้นถัดไป</span>';
        }

        var yearText = step.estYearLabel
          ? step.estYearLabel
          : (step.estYearBE ? 'พ.ศ. ' + step.estYearBE : 'รอระบุข้อมูลเพิ่มเติม');
        var sashBadge = step.isSash
          ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-gold-200 text-navy-900 text-[9px] font-bold">สายสะพาย</span>'
          : '';

        return (
          '<div class="rounded-2xl border p-3 flex flex-col justify-between gap-2 ' +
          cardCls +
          '">' +
          '<div>' +
          '<div class="flex items-center justify-between gap-1 mb-2">' +
          '<span class="text-[10px] font-bold text-slate-400">ขั้นที่ ' +
          (idx + 1) +
          '</span>' +
          badge +
          '</div>' +
          '<div class="flex justify-center my-1.5">' +
          DATA.renderRibbonSVG(step.code, 'sm') +
          '</div>' +
          '<div class="text-center mt-2">' +
          '<div class="text-sm font-extrabold text-navy-900">' +
          escapeHTML(step.code) +
          sashBadge +
          '</div>' +
          '<div class="text-[11px] text-slate-600 leading-tight mt-0.5">' +
          escapeHTML(step.name) +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="pt-2 border-t border-ivory-200 text-center">' +
          '<div class="text-[11px] font-bold text-navy-800">' +
          escapeHTML(yearText) +
          '</div>' +
          '<div class="text-[10px] text-slate-500 mt-0.5 leading-snug">' +
          escapeHTML(step.note) +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    // 9. เช็กลิสต์เอกสาร
    renderDocumentChecklist(res);

    // 10. อัปเดตส่วนหัวสำหรับพิมพ์ A4
    updatePrintHeader(res, input);
  }

  function renderDocumentChecklist(res) {
    if (!els.docChecklistContainer) return;
    var docs = [];

    if (res.account.id === 'account16') {
      docs.push({
        title: 'สำเนาทะเบียนประวัติ ก.พ.7 / ก.ค.ศ.16 (ฉบับปัจจุบัน)',
        desc: 'ตรวจสอบวันบรรจุ ประวัติการเลื่อนเงินเดือน วิทยฐานะ และประวัติการรับเครื่องราชฯ เดิมให้ครบถ้วน',
      });
      docs.push({
        title: 'สำเนาใบอนุญาตประกอบวิชาชีพครู / ผู้บริหาร ที่ยังไม่หมดอายุ',
        desc: 'ยืนยันการดำรงตำแหน่งที่มีใบอนุญาตประกอบวิชาชีพตามบัญชี 16',
      });
      if (res.position.needsSalary) {
        docs.push({
          title: 'สำเนาคำสั่งเลื่อนเงินเดือน (อ้างอิงเกณฑ์อันดับ คศ. 3)',
          desc: res.position.salaryMode === 'k3_max'
            ? 'แสดงหลักฐานการได้รับเงินเดือนขั้นสูงอันดับ คศ. 3 (58,390 บาท)'
            : 'แสดงหลักฐานวันที่เงินเดือนถึงขั้นต่ำอันดับ คศ. 3 (19,860 บาท) เพื่อนับระยะเวลา 5 ปี',
        });
      }
      docs.push({
        title: 'สำเนาคำสั่งแต่งตั้งให้มี/เลื่อนวิทยฐานะปัจจุบัน',
        desc: 'ตรวจสอบวันที่มีผลแต่งตั้งต้องไม่เกินวันพระราชพิธีเฉลิมพระชนมพรรษา (28 ก.ค.)',
      });
    } else {
      docs.push({
        title: 'สำเนาสัญญาจ้างพนักงานราชการต่อเนื่องทุกฉบับ',
        desc: 'ตรวจสอบระยะเวลาปฏิบัติงานติดต่อกันครบ ' + res.position.minServiceYears + ' ปีบริบูรณ์ ถึง 28 พ.ค.',
      });
      docs.push({
        title: 'หลักฐานยืนยันกลุ่มงานและลักษณะงานเทียบเท่าหมวดฝีมือขึ้นไป',
        desc: 'ตรวจสอบความถูกต้องตามหมายเหตุข้อ 3 และข้อ 4 แห่งบัญชี 26',
      });
      docs.push({
        title: 'สำเนาบัตรประจำตัวประชาชน / ทะเบียนบ้าน (รับรองสำเนาถูกต้อง)',
        desc: 'ตรวจสอบคำนำหน้า ชื่อ-สกุล และเลขประจำตัวประชาชน 13 หลักให้ตรงกับสัญญาจ้าง',
      });
    }

    if (res.currentDec) {
      docs.push({
        title: 'สำเนาประกาศราชกิจจานุเบกษา / ใบกำกับเครื่องราชฯ ชั้น ' + res.currentDec.code,
        desc: 'หลักฐานอ้างอิงวัน/ปีที่ได้รับพระราชทานชั้นตราครั้งล่าสุด',
      });
    }

    docs.push({
      title: 'แบบรับรองคุณสมบัติตนเอง (ตามข้อ 12 วรรคสอง)',
      desc: 'ลงนามรับรองว่าไม่มีลักษณะต้องห้ามทางวินัย คดีอาญา หรือ ป.ป.ช. (พิมพ์จากปุ่มพิมพ์ A4 ได้เลย)',
    });

    docs.push({
      title: 'แบบสรุปผลการประเมินการปฏิบัติราชการ / ปฏิบัติงาน (ข้อ 18)',
      desc: 'ยืนยันผลการประเมินระดับดีขึ้นไปและไม่มีประวัติการถูกลงโทษทางวินัยในรอบระยะเวลาขอ',
    });

    if (res.targetDec && res.targetDec.isSash) {
      docs.push({
        title: 'เอกสารเพิ่มเติมสำหรับชั้นสายสะพาย (' + res.targetDec.code + ')',
        desc: 'จัดแยกบัญชีชั้นสายสะพายตามข้อ 13 เพื่อส่งให้ สลค. ก่อนวันเฉลิมฯ ไม่น้อยกว่า 90 วัน (เพิ่มเติมได้ไม่น้อยกว่า 60 วัน)',
      });
    }

    els.docChecklistContainer.innerHTML = docs
      .map(function (doc) {
        return (
          '<label class="flex items-start gap-2.5 p-3 rounded-xl border border-ivory-200 bg-white hover:bg-ivory-50 cursor-pointer transition">' +
          '<input type="checkbox" class="mt-1 rounded border-slate-300 text-navy-800 focus:ring-navy-700 shrink-0">' +
          '<span class="min-w-0">' +
          '<span class="block text-xs font-bold text-slate-800">' + escapeHTML(doc.title) + '</span>' +
          '<span class="block text-[11px] text-slate-500 mt-0.5 leading-snug">' + escapeHTML(doc.desc) + '</span>' +
          '</span>' +
          '</label>'
        );
      })
      .join('');
  }

  function updatePrintHeader(res, input) {
    els.printDateText.textContent = ENGINE.formatThaiDate(new Date(), true);
    var startDateObj = ENGINE.parseISODate(input.startDateStr);
    var lastGrantObj = ENGINE.parseISODate(input.lastGrantDateStr);
    var salaryNum = Number(input.salary);
    var salaryStr = input.salary !== '' && input.salary !== null && !isNaN(salaryNum)
      ? salaryNum.toLocaleString('th-TH') + ' บาท'
      : 'ไม่ระบุ';

    var items = [
      '<div><span class="text-slate-500">ประเภทบุคลากร:</span> <strong>' + escapeHTML(res.account.shortTitle) + '</strong></div>',
      '<div><span class="text-slate-500">ตำแหน่ง/วิทยฐานะ:</span> <strong>' + escapeHTML(res.position.shortLabel) + '</strong></div>',
      '<div><span class="text-slate-500">วันบรรจุ/เริ่มจ้าง:</span> <strong>' + ENGINE.formatThaiDate(startDateObj, false) + '</strong></div>',
      '<div><span class="text-slate-500">อายุงานถึงวันตัดยอด:</span> <strong>' + escapeHTML(res.serviceDiffText) + '</strong></div>',
      '<div><span class="text-slate-500">ชั้นตราเดิมล่าสุด:</span> <strong>' + (res.currentDec ? escapeHTML(res.currentDec.code + ' (' + ENGINE.formatThaiDate(lastGrantObj, false) + ')') : 'ยังไม่ได้รับ') + '</strong></div>',
      '<div><span class="text-slate-500">รอบปีที่ตรวจสอบ:</span> <strong>พ.ศ. ' + res.checkYearBE + '</strong>' + (res.account.id === 'account16' ? ' | เงินเดือน: ' + salaryStr : '') + '</div>',
    ];
    els.printProfileSummary.innerHTML = items.join('');
  }

  // =================== Result Sub-Tabs ===================

  function switchResultSubTab(tabName) {
    activeResultTab = tabName;
    els.resultSubtabButtons.forEach(function (btn) {
      var isTarget = btn.getAttribute('data-result-tab') === tabName;
      if (isTarget) {
        btn.classList.add('subtab-active');
        btn.classList.remove('text-slate-600', 'hover:bg-white/70');
      } else {
        btn.classList.remove('subtab-active');
        btn.classList.add('text-slate-600', 'hover:bg-white/70');
      }
    });

    els.subpanelChecks.classList.toggle('hidden', tabName !== 'checks');
    els.subpanelRoadmap.classList.toggle('hidden', tabName !== 'roadmap');
    els.subpanelDocs.classList.toggle('hidden', tabName !== 'docs');
  }

  // =================== Mode 3: Full-Page Reference View ===================

  function renderRefTab(tabName) {
    activeRefTab = tabName;
    els.refTabButtons.forEach(function (btn) {
      var isTarget = btn.getAttribute('data-ref-tab') === tabName;
      if (isTarget) {
        btn.classList.add('ref-tab-active');
        btn.classList.remove('bg-white', 'hover:bg-ivory-100', 'text-slate-700', 'border', 'border-ivory-300');
      } else {
        btn.classList.remove('ref-tab-active');
        btn.classList.add('bg-white', 'hover:bg-ivory-100', 'text-slate-700', 'border', 'border-ivory-300');
      }
    });

    if (tabName === 'ribbons') {
      renderRibbonsGallery();
    } else if (tabName === 'acc16') {
      renderAccountTable('account16');
    } else if (tabName === 'acc26') {
      renderAccountTable('account26');
    } else {
      renderRulesSummary();
    }
  }

  function renderRibbonsGallery() {
    var cards = DATA.DECORATIONS.map(function (d) {
      var sashPill = d.isSash
        ? '<span class="px-2 py-0.5 rounded-full bg-gold-100 text-gold-700 border border-gold-300 text-[10px] font-bold">ชั้นสายสะพาย</span>'
        : '<span class="px-2 py-0.5 rounded-full bg-ivory-100 text-slate-600 text-[10px] font-semibold">ต่ำกว่าสายสะพาย</span>';

      var photoTag = d.photoPath
        ? '<span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">ภาพถ่ายจริง</span>'
        : '';

      return (
        '<div class="rounded-2xl border border-ivory-200 bg-white p-3.5 flex flex-col justify-between gap-2.5 hover:border-gold-400 transition shadow-sm">' +
        '<div class="flex items-center justify-between gap-1">' +
        '<span class="text-[11px] font-extrabold text-slate-400">#' + d.order + '</span>' +
        '<div class="flex items-center gap-1">' + photoTag + sashPill + '</div>' +
        '</div>' +
        '<div class="flex justify-center py-1">' + DATA.renderRibbonSVG(d.code, 'md') + '</div>' +
        '<div class="text-center">' +
        '<div class="text-base font-extrabold text-navy-900">' + escapeHTML(d.code) + '</div>' +
        '<div class="text-xs font-bold text-slate-700 mt-0.5">' + escapeHTML(d.name) + '</div>' +
        '<div class="text-[11px] text-slate-500 mt-0.5">' + escapeHTML(d.classLabel) + '</div>' +
        '</div>' +
        '</div>'
      );
    }).join('');

    els.referenceBodyContent.innerHTML =
      '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">' + cards + '</div>';
  }

  function renderAccountTable(accountId) {
    var acc = DATA.ACCOUNTS[accountId];
    var rows = acc.positions
      .map(function (p) {
        var condList = p.conditionsText
          .map(function (line) {
            return '<div>' + escapeHTML(line) + '</div>';
          })
          .join('');
        return (
          '<tr class="border-b border-ivory-200 hover:bg-ivory-50/70 align-top">' +
          '<td class="py-3 px-3 text-center text-xs font-bold text-slate-500">' + p.seq + '</td>' +
          '<td class="py-3 px-3 text-xs sm:text-sm font-bold text-navy-900">' + escapeHTML(p.label.replace(/^\d+\.\s*/, '')) + '</td>' +
          '<td class="py-3 px-3 text-center text-xs font-extrabold text-navy-700 whitespace-nowrap">' + escapeHTML(p.startCode || '-') + '</td>' +
          '<td class="py-3 px-3 text-center text-xs font-extrabold text-gold-700 whitespace-nowrap">' + escapeHTML(p.maxCode || '-') + '</td>' +
          '<td class="py-3 px-3 text-xs text-slate-700 space-y-1 leading-relaxed">' + condList + '</td>' +
          '</tr>'
        );
      })
      .join('');

    els.referenceBodyContent.innerHTML =
      '<div class="mb-3 rounded-2xl bg-ivory-100 border border-ivory-300 p-4 text-xs text-navy-900 leading-relaxed">' +
      '<div class="font-extrabold text-sm mb-1">' + escapeHTML(acc.code + ': ' + acc.title) + '</div>' +
      '<div><strong>หมายเหตุสำคัญ:</strong> ' + escapeHTML(acc.minServiceNote) + '</div>' +
      '</div>' +
      '<div class="overflow-x-auto rounded-2xl border border-ivory-200 bg-white">' +
      '<table class="w-full text-left border-collapse">' +
      '<thead class="bg-ivory-100 text-navy-900 text-xs">' +
      '<tr>' +
      '<th class="py-3 px-3 text-center w-12">ลำดับ</th>' +
      '<th class="py-3 px-3">ตำแหน่ง / วิทยฐานะ</th>' +
      '<th class="py-3 px-3 text-center w-24">เริ่มต้นขอ</th>' +
      '<th class="py-3 px-3 text-center w-24">เลื่อนได้ถึง</th>' +
      '<th class="py-3 px-3">เงื่อนไขและระยะเวลาการเลื่อนชั้นตรา</th>' +
      '</tr>' +
      '</thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table>' +
      '</div>';
  }

  function renderRulesSummary() {
    var cards = DATA.REGULATION_SUMMARY.map(function (item) {
      return (
        '<div class="rounded-2xl border border-ivory-200 bg-white p-4 shadow-sm">' +
        '<div class="flex items-center gap-2 mb-1.5">' +
        '<span class="px-2.5 py-0.5 rounded-full bg-navy-800 text-gold-300 text-xs font-bold">' + escapeHTML(item.clause) + '</span>' +
        '<h4 class="text-sm font-bold text-navy-900">' + escapeHTML(item.title) + '</h4>' +
        '</div>' +
        '<p class="text-xs sm:text-sm text-slate-600 leading-relaxed">' + escapeHTML(item.detail) + '</p>' +
        '</div>'
      );
    }).join('');

    els.referenceBodyContent.innerHTML =
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
      cards +
      '</div>' +
      '<div class="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950 leading-relaxed">' +
      '<strong>สรุปเกณฑ์เงินเดือนอ้างอิงสำหรับบัญชี 16 (พ.ร.บ. เงินเดือนข้าราชการครูฯ):</strong> ' +
      'เงินเดือนขั้นต่ำอันดับ คศ. 3 = <strong>19,860 บาท</strong> | เงินเดือนขั้นสูงอันดับ คศ. 3 = <strong>58,390 บาท</strong>' +
      '</div>';
  }

  // =================== Navigation & Samples ===================

  function switchAppMode(mode) {
    var map = [
      { id: 'individual', btn: els.btnModeIndividual, sec: els.sectionModeIndividual },
      { id: 'ribbons', btn: els.btnModeRibbons, sec: els.sectionModeRibbons },
      { id: 'batch', btn: els.btnModeBatch, sec: els.sectionModeBatch },
      { id: 'reference', btn: els.btnModeReference, sec: els.sectionModeReference },
    ];
    map.forEach(function (item) {
      if (!item.btn || !item.sec) return;
      var active = item.id === mode;
      item.sec.classList.toggle('hidden', !active);
      if (active) {
        item.btn.classList.add('nav-pill-active');
        item.btn.classList.remove('text-slate-700', 'hover:bg-white/80');
      } else {
        item.btn.classList.remove('nav-pill-active');
        item.btn.classList.add('text-slate-700', 'hover:bg-white/80');
      }
    });
    if (mode === 'reference') {
      renderRefTab(activeRefTab);
    }
    if (mode === 'ribbons' && window.RD_RIBBON_BUILDER) {
      window.RD_RIBBON_BUILDER.syncFromMainForm('auto');
    }
    document.body.classList.toggle('printing-batch', mode === 'batch');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function loadTeacherSample() {
    clearFieldErrors();
    populatePositions('account16', 'a16_2');
    els.startDate.value = '2019-05-15';
    els.positionDate.value = '2025-04-01';
    els.salary.value = '26500';
    els.salaryDate.value = '2026-04-01'; // ถึงขั้นต่ำ คศ.3 แล้วแต่ยังไม่ครบ 5 ปี ณ 28 พ.ค. 2570 -> แสดงเทียบ ต.ช. vs ท.ม.
    els.currentTier.value = 'ต.ม.';
    els.lastGrantDate.value = '2025-07-28';
    els.checkYear.value = String(getDefaultCheckYearBE());
    els.birthDate.value = '1995-03-10';
    els.retireYear.value = '';
    els.disciplinePenalty.value = '0';
    els.evalPenalty.value = '0';
    els.disqualification.checked = false;
    setAdvancedPanelOpen(false);

    updateContextualFormUI();
    updateAllDateHelpers();
    runEvaluationAndRender();
    showToast('โหลดข้อมูลตัวอย่าง ครู คศ. 2 (แสดงเปรียบเทียบเกณฑ์เรียงชั้น ต.ช. vs ขอข้ามชั้น ท.ม.)');
  }

  function loadDirectorSample() {
    clearFieldErrors();
    populatePositions('account16', 'a16_4');
    els.startDate.value = '1992-05-01';
    els.positionDate.value = '2015-10-01';
    els.salary.value = '58390';
    els.salaryDate.value = '2023-04-01';
    els.currentTier.value = 'ท.ช.';
    els.lastGrantDate.value = '2020-07-28';
    els.birthDate.value = '1967-03-15'; // เกษียณ พ.ศ. 2570
    els.retireYear.value = '';
    els.checkYear.value = '2570';
    els.disciplinePenalty.value = '0';
    els.evalPenalty.value = '0';
    els.disqualification.checked = false;
    setAdvancedPanelOpen(true);

    updateContextualFormUI();
    updateAllDateHelpers();
    runEvaluationAndRender();
    showToast('โหลดข้อมูลตัวอย่าง ผอ.สถานศึกษา คศ. 3 ปีเกษียณ (ขอ ป.ม.) เรียบร้อยแล้ว');
  }

  function loadEmployeeSample() {
    clearFieldErrors();
    populatePositions('account26', 'a26_2');
    els.startDate.value = '2016-05-01'; // 1 พ.ค. 2559 (ครบ 5 ปีก่อนได้ บ.ช. ปี 2565)
    els.positionDate.value = '2016-05-01';
    els.salary.value = '';
    els.salaryDate.value = '';
    els.currentTier.value = 'บ.ช.';
    els.lastGrantDate.value = '2022-07-28'; // ได้ บ.ช. ปี 2565 -> ครบ 5 ปีขอ จ.ม. ปี 2570
    els.checkYear.value = String(getDefaultCheckYearBE());
    els.birthDate.value = '';
    els.retireYear.value = '';
    els.disciplinePenalty.value = '0';
    els.evalPenalty.value = '0';
    els.disqualification.checked = false;
    setAdvancedPanelOpen(false);

    updateContextualFormUI();
    updateAllDateHelpers();
    runEvaluationAndRender();
    showToast('โหลดข้อมูลตัวอย่าง พนักงานราชการ กลุ่มงานบริหารทั่วไป (ครูผู้สอน) เรียบร้อยแล้ว');
  }

  function resetForm() {
    clearFieldErrors();
    populatePositions('account16', 'a16_1');
    els.startDate.value = '';
    els.positionDate.value = '';
    els.salary.value = '';
    els.salaryDate.value = '';
    els.currentTier.value = 'NONE';
    els.lastGrantDate.value = '';
    els.checkYear.value = String(getDefaultCheckYearBE());
    els.birthDate.value = '';
    els.retireYear.value = '';
    els.disciplinePenalty.value = '0';
    els.evalPenalty.value = '0';
    els.disqualification.checked = false;
    setAdvancedPanelOpen(false);

    updateContextualFormUI();
    updateAllDateHelpers();
    runEvaluationAndRender();
    showToast('ล้างข้อมูลแบบฟอร์มเรียบร้อยแล้ว');
  }

  function updateAllDateHelpers() {
    updateDateHelper(els.startDate, els.helperStartDate, '');
    updateDateHelper(els.positionDate, els.helperPositionDate, '');
    updateDateHelper(els.salaryDate, els.helperSalaryDate, '');
    if (els.currentTier.value !== 'NONE') {
      updateDateHelper(els.lastGrantDate, els.helperLastGrantDate, 'ปกติคือ 28 ก.ค. ของปี พ.ศ. ที่ได้รับ');
    }
    updateBirthHelper();
  }

  function showToast(msg) {
    if (toastTimer) clearTimeout(toastTimer);
    els.toastText.textContent = msg;
    els.toast.classList.remove('hidden');
    toastTimer = setTimeout(function () {
      els.toast.classList.add('hidden');
    }, 3000);
  }
  window.showRDToast = showToast;

  function copySummaryToClipboard() {
    if (!lastResult) return;
    var r = lastResult;
    var lines = [
      'สรุปผลการตรวจสอบสิทธิการขอพระราชทานเครื่องราชอิสริยาภรณ์ (ระเบียบฯ พ.ศ. 2564)',
      'ประเภท: ' + r.account.shortTitle,
      'ตำแหน่ง/วิทยฐานะ: ' + r.position.shortLabel,
      'รอบปีที่ตรวจสอบ: พ.ศ. ' + r.checkYearBE + ' (อายุงานถึง 28 พ.ค.: ' + r.serviceDiffText + ')',
      'ชั้นตราปัจจุบัน: ' + (r.currentDec ? r.currentDec.name + ' (' + r.currentDec.code + ')' : 'ยังไม่ได้รับ'),
      'ชั้นตราเป้าหมายถัดไป: ' + (r.status === 'max_reached' ? 'ได้รับถึงเกณฑ์สูงสุดของตำแหน่งแล้ว' : (r.targetDec ? r.targetDec.name + ' (' + r.targetDec.code + ')' : '-')),
      'ผลการวิเคราะห์: ' + r.statusTitle,
    ];
    if (r.jumpOption) {
      lines.push(
        'สิทธิขอข้ามชั้น: ลำดับปกติ ' +
          r.jumpOption.normalDec.code +
          ' → ขอข้ามเป็น ' +
          r.jumpOption.jumpDec.code +
          ' (' +
          r.jumpOption.clauseRef +
          ')'
      );
    }
    if (r.projectedYearBE) {
      lines.push('ปีที่คาดว่าครบเกณฑ์เสนอขอ: พ.ศ. ' + r.projectedYearBE);
    }
    lines.push('— กลุ่มบริหารงานบุคคล โรงเรียนกาญจนาภิเษกวิทยาลัย กระบี่');

    var text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast('คัดลอกสรุปผลการตรวจสอบลงคลิปบอร์ดแล้ว');
        })
        .catch(function () {
          fallbackCopy(text);
        });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('คัดลอกสรุปผลการตรวจสอบลงคลิปบอร์ดแล้ว');
    } catch (e) {
      showToast('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองใหม่อีกครั้ง');
    }
    document.body.removeChild(ta);
  }

  function setButtonLoading(isLoading) {
    els.btnSubmit.disabled = isLoading;
    if (isLoading) {
      els.btnSubmitSpinner.classList.remove('hidden');
      els.btnSubmitIcon.classList.add('hidden');
      els.btnSubmitText.textContent = 'กำลังประมวลผลตามระเบียบฯ พ.ศ. 2564...';
    } else {
      els.btnSubmitSpinner.classList.add('hidden');
      els.btnSubmitIcon.classList.remove('hidden');
      els.btnSubmitText.textContent = 'ประมวลผลและออกใบตรวจสอบสิทธิ';
    }
  }

  // =================== e-Profile Integration ===================

  function initReturnToEProfileVisibility() {
    var btn = els.btnReturnEProfile;
    if (!btn) return;
    var params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') {
      btn.classList.add('hidden');
      return;
    }
    var fromParam = (params.get('from') || params.get('source') || '').toLowerCase();
    var ref = (document.referrer || '').toLowerCase();
    var host = (window.location.hostname || '').toLowerCase();
    var hasOpener = false;
    try {
      hasOpener = Boolean(window.opener && !window.opener.closed);
    } catch (e) {
      hasOpener = false;
    }
    var openedFromEProfile =
      fromParam === 'eprofile' ||
      fromParam === 'kbe-eprofile' ||
      params.get('eprofile') === '1' ||
      ref.indexOf('kbe-eprofile') !== -1 ||
      ref.indexOf('eprofile') !== -1 ||
      host.indexOf('kbe-eprofile') !== -1;

    if (openedFromEProfile) {
      try {
        sessionStorage.setItem('opened_from_eprofile', '1');
      } catch (e) {}
    } else {
      try {
        if (sessionStorage.getItem('opened_from_eprofile') === '1' && hasOpener) {
          openedFromEProfile = true;
        }
      } catch (e) {}
    }

    btn.classList.toggle('hidden', !openedFromEProfile);

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (window.opener && !window.opener.closed) {
        window.close();
        return;
      }
      if (document.referrer && document.referrer.indexOf('eprofile') !== -1) {
        window.location.href = document.referrer;
        return;
      }
      window.location.href = 'https://kbe-eprofile.web.app';
    });
  }

  // =================== Event Listeners ===================

  function bindEvents() {
    els.cardChoiceAcc16.addEventListener('click', function () {
      clearFieldErrors();
      populatePositions('account16');
      runEvaluationAndRender();
    });
    els.cardChoiceAcc26.addEventListener('click', function () {
      clearFieldErrors();
      populatePositions('account26');
      runEvaluationAndRender();
    });

    els.account.addEventListener('change', function () {
      clearFieldErrors();
      populatePositions(els.account.value);
      runEvaluationAndRender();
    });

    els.position.addEventListener('change', function () {
      updateContextualFormUI();
      runEvaluationAndRender();
    });

    els.startDate.addEventListener('change', function () {
      els.startDate.classList.remove('form-control-error');
      updateDateHelper(els.startDate, els.helperStartDate, '');
      runEvaluationAndRender();
    });

    els.positionDate.addEventListener('change', function () {
      updateDateHelper(els.positionDate, els.helperPositionDate, '');
      runEvaluationAndRender();
    });

    els.salary.addEventListener('input', function () {
      els.salary.classList.remove('form-control-error');
      runEvaluationAndRender();
    });

    els.salaryDate.addEventListener('change', function () {
      updateDateHelper(els.salaryDate, els.helperSalaryDate, '');
      runEvaluationAndRender();
    });

    els.currentTier.addEventListener('change', function () {
      updateContextualFormUI();
      runEvaluationAndRender();
    });

    els.lastGrantDate.addEventListener('change', function () {
      els.lastGrantDate.classList.remove('form-control-error');
      updateDateHelper(els.lastGrantDate, els.helperLastGrantDate, 'ปกติคือ 28 ก.ค. ของปี พ.ศ. ที่ได้รับ');
      runEvaluationAndRender();
    });

    els.checkYear.addEventListener('change', function () {
      updateContextualFormUI();
      runEvaluationAndRender();
    });

    els.birthDate.addEventListener('change', function () {
      updateBirthHelper();
      runEvaluationAndRender();
    });

    els.retireYear.addEventListener('input', runEvaluationAndRender);
    els.disciplinePenalty.addEventListener('change', runEvaluationAndRender);
    els.evalPenalty.addEventListener('change', runEvaluationAndRender);
    els.disqualification.addEventListener('change', runEvaluationAndRender);

    els.btnToggleAdvanced.addEventListener('click', function () {
      var isHidden = els.panelAdvanced.classList.contains('hidden');
      setAdvancedPanelOpen(isHidden);
    });

    els.form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = collectFormInput();
      var valid = validateFormBeforeExplicitSubmit(input);

      setButtonLoading(true);
      setTimeout(function () {
        try {
          runEvaluationAndRender();
          if (valid && window.innerWidth < 1024) {
            els.resultColumn.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          if (valid) {
            incrementEligibilityCheckStat();
            showToast('ประมวลผลและออกใบตรวจสอบสิทธิเรียบร้อยแล้ว');
          }
        } finally {
          setButtonLoading(false);
        }
      }, 240);
    });

    // Quick samples & reset
    els.btnSampleTeacher.addEventListener('click', loadTeacherSample);
    els.btnSampleDirector.addEventListener('click', loadDirectorSample);
    els.btnSampleEmp.addEventListener('click', loadEmployeeSample);
    els.btnResetForm.addEventListener('click', resetForm);
    els.btnOpenGalleryShortcut.addEventListener('click', function () {
      activeRefTab = 'ribbons';
      switchAppMode('reference');
    });

    // Top 4-mode navigation
    els.btnModeIndividual.addEventListener('click', function () {
      switchAppMode('individual');
    });
    if (els.btnModeRibbons) {
      els.btnModeRibbons.addEventListener('click', function () {
        switchAppMode('ribbons');
      });
    }
    els.btnModeBatch.addEventListener('click', function () {
      switchAppMode('batch');
    });
    els.btnModeReference.addEventListener('click', function () {
      switchAppMode('reference');
    });
    if (els.btnOpenRibbonBuilderShortcut) {
      els.btnOpenRibbonBuilderShortcut.addEventListener('click', function () {
        switchAppMode('ribbons');
      });
    }

    // Result sub-tabs
    els.resultSubtabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchResultSubTab(btn.getAttribute('data-result-tab'));
      });
    });

    // Reference sub-tabs
    els.refTabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        renderRefTab(btn.getAttribute('data-ref-tab'));
      });
    });

    // Copy & Print
    els.btnCopySummary.addEventListener('click', copySummaryToClipboard);
    els.btnPrintReport.addEventListener('click', function () {
      document.body.classList.remove('printing-batch');
      window.print();
    });
  }

  // =================== Live Usage Statistics (Global Counter API) ===================

  var STATS_NAMESPACE = 'kbs-royal-decorations-krabi';
  var STATS_API_BASE = 'https://abacus.jasoncameron.dev';

  function formatStatNumber(val) {
    var num = parseInt(val, 10);
    if (isNaN(num) || num < 0) num = 0;
    return num.toLocaleString('en-US');
  }

  function renderStatValue(el, val, animatePop) {
    if (!el) return;
    el.textContent = formatStatNumber(val);
    if (animatePop) {
      el.classList.remove('kbs-stat-pop');
      void el.offsetWidth;
      el.classList.add('kbs-stat-pop');
    }
  }

  function getCachedStat(storageKey) {
    try {
      var raw = localStorage.getItem(storageKey);
      var parsed = parseInt(raw, 10);
      return isNaN(parsed) || parsed < 0 ? 0 : parsed;
    } catch (e) {
      return 0;
    }
  }

  function setCachedStat(storageKey, val) {
    try {
      localStorage.setItem(storageKey, String(val));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function fetchAbacusCounter(mode, key) {
    return fetch(STATS_API_BASE + '/' + mode + '/' + STATS_NAMESPACE + '/' + key, {
      method: 'GET',
      cache: 'no-store',
    }).then(function (res) {
      if (res.status === 404 && mode === 'get') {
        return { value: 0 };
      }
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      return res.json();
    });
  }

  function initLiveStats() {
    if (typeof fetch !== 'function') return;

    // 1. ผู้เข้าใช้งานทั้งหมด: นับทุกครั้งที่เปิดโหลดหน้าเว็บ
    fetchAbacusCounter('hit', 'visitors')
      .then(function (data) {
        var val = data && typeof data.value === 'number' ? data.value : getCachedStat('kbs_stat_visitors') + 1;
        setCachedStat('kbs_stat_visitors', val);
        renderStatValue(els.statVisitorsCount, val, false);
      })
      .catch(function () {
        var fallback = getCachedStat('kbs_stat_visitors') + 1;
        setCachedStat('kbs_stat_visitors', fallback);
        renderStatValue(els.statVisitorsCount, fallback, false);
      });

    // 2. ตรวจสอบสิทธิแล้ว: ดึงยอดล่าสุดมาแสดง (จะนับเพิ่มเมื่อกดตรวจสอบสิทธิรายบุคคล)
    fetchAbacusCounter('get', 'eligibility-checks')
      .then(function (data) {
        var val = data && typeof data.value === 'number' ? data.value : getCachedStat('kbs_stat_checks');
        setCachedStat('kbs_stat_checks', val);
        renderStatValue(els.statChecksCount, val, false);
      })
      .catch(function () {
        var fallback = getCachedStat('kbs_stat_checks');
        renderStatValue(els.statChecksCount, fallback, false);
      });
  }

  function incrementEligibilityCheckStat() {
    if (typeof fetch !== 'function') return;
    fetchAbacusCounter('hit', 'eligibility-checks')
      .then(function (data) {
        var val = data && typeof data.value === 'number' ? data.value : getCachedStat('kbs_stat_checks') + 1;
        setCachedStat('kbs_stat_checks', val);
        renderStatValue(els.statChecksCount, val, true);
      })
      .catch(function () {
        var fallback = getCachedStat('kbs_stat_checks') + 1;
        setCachedStat('kbs_stat_checks', fallback);
        renderStatValue(els.statChecksCount, fallback, true);
      });
  }

  // =================== Bootstrap ===================

  function init() {
    populateCheckYears();
    populateCurrentTiers();
    populatePositions('account16', 'a16_1');
    bindEvents();
    initReturnToEProfileVisibility();
    switchResultSubTab('checks');
    runEvaluationAndRender();
    initLiveStats();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
