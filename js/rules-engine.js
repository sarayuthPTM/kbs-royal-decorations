/**
 * กลไกคำนวณและตรวจสอบสิทธิการขอพระราชทานเครื่องราชอิสริยาภรณ์
 * อ้างอิง ระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564 (ข้อ 11, 12, 13, 17, 18, บัญชี ๑๖ และ บัญชี ๒๖)
 */

(function (global) {
  'use strict';

  var DATA = global.RD_DATA || (typeof require === 'function' ? require('./decorations.js') : null);

  var THAI_MONTHS_SHORT = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];

  var THAI_MONTHS_FULL = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];

  /**
   * แปลงสตริงวันที่ YYYY-MM-DD (ค.ศ.) เป็น Date แบบ Local Time ปราศจากปัญหา Timezone
   */
  function parseISODate(str) {
    if (!str || typeof str !== 'string') return null;
    var parts = str.trim().split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) return null;
    // กรณีผู้ใช้เผลอพิมพ์ปี พ.ศ. เข้ามาในช่องปี (> 2400) ให้แปลงเป็น ค.ศ.
    if (y > 2400) y -= 543;
    var dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
      return null;
    }
    return dt;
  }

  /**
   * แสดงผลวันที่เป็นรูปแบบไทย เช่น 28 พ.ค. 2569 หรือ 28 พฤษภาคม 2569
   */
  function formatThaiDate(dateObj, fullMonth) {
    if (!dateObj || !(dateObj instanceof Date) || isNaN(dateObj.getTime())) return 'ไม่ระบุ';
    var d = dateObj.getDate();
    var m = fullMonth ? THAI_MONTHS_FULL[dateObj.getMonth()] : THAI_MONTHS_SHORT[dateObj.getMonth()];
    var yBE = dateObj.getFullYear() + 543;
    return d + ' ' + m + ' ' + yBE;
  }

  /**
   * วันพระราชพิธีเฉลิมพระชนมพรรษาของปี พ.ศ. ที่ตรวจสอบ (28 กรกฎาคม)
   */
  function getRoyalBirthdayDate(yearBE) {
    return new Date(yearBE - 543, 6, 28);
  }

  /**
   * วันครบกำหนดนับอายุราชการ / ปฏิบัติงาน
   * "จนถึงวันก่อนวันพระราชพิธีเฉลิมพระชนมพรรษาของปีที่จะขอพระราชทานไม่น้อยกว่า 60 วัน"
   * วันก่อนวันพระราชพิธีฯ = 27 กรกฎาคม ลบ 60 วัน = 28 พฤษภาคม ของปี พ.ศ. นั้น
   */
  function getServiceCutoffDate(yearBE) {
    var dayBeforeRoyal = new Date(yearBE - 543, 6, 27);
    var cutoff = new Date(dayBeforeRoyal.getTime());
    cutoff.setDate(cutoff.getDate() - 60);
    return cutoff; // 28 พฤษภาคม (yearBE - 543)
  }

  /**
   * วันครบกำหนดส่งเอกสารเสนอขอให้ สลค. ตามข้อ 13 (ก่อน 28 ก.ค. ไม่น้อยกว่า 90 วัน)
   */
  function getSubmissionDeadlineDate(yearBE, isSashExtra) {
    var royal = getRoyalBirthdayDate(yearBE);
    var deadline = new Date(royal.getTime());
    deadline.setDate(deadline.getDate() - (isSashExtra ? 60 : 90));
    return deadline;
  }

  /**
   * คำนวณผลต่างระหว่างสองวันที่เป็น { years, months, days, totalDays, isNegative }
   */
  function calcDateDiff(fromDate, toDate) {
    if (!fromDate || !toDate) return null;
    var msPerDay = 86400000;
    var totalDays = Math.round((toDate.getTime() - fromDate.getTime()) / msPerDay);
    if (totalDays < 0) {
      return { years: 0, months: 0, days: 0, totalDays: totalDays, isNegative: true };
    }

    var years = toDate.getFullYear() - fromDate.getFullYear();
    var months = toDate.getMonth() - fromDate.getMonth();
    var days = toDate.getDate() - fromDate.getDate();

    if (days < 0) {
      months -= 1;
      var prevMonthLastDay = new Date(toDate.getFullYear(), toDate.getMonth(), 0).getDate();
      days += prevMonthLastDay;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    return {
      years: years,
      months: months,
      days: days,
      totalDays: totalDays,
      isNegative: false,
    };
  }

  /**
   * ตรวจสอบว่าตั้งแต่วันเริ่มต้นถึงวันตัดยอด ครบจำนวนปีบริบูรณ์ที่กำหนดหรือไม่
   */
  function hasCompletedFullYears(startDate, targetDate, requiredYears) {
    if (!startDate || !targetDate) return false;
    var anniversary = new Date(
      startDate.getFullYear() + requiredYears,
      startDate.getMonth(),
      startDate.getDate()
    );
    return anniversary.getTime() <= targetDate.getTime();
  }

  /**
   * หาปี พ.ศ. แรกที่ startDate จะมีอายุครบ requiredYears ปีบริบูรณ์ภายในวันตัดยอด 28 พฤษภาคม
   */
  function getFirstYearCompletingYears(startDate, requiredYears) {
    if (!startDate) return null;
    var annivYearCE = startDate.getFullYear() + requiredYears;
    var annivMonth = startDate.getMonth();
    var annivDay = startDate.getDate();
    // เปรียบเทียบกับ 28 พฤษภาคม (month = 4, day = 28)
    if (annivMonth > 4 || (annivMonth === 4 && annivDay > 28)) {
      annivYearCE += 1;
    }
    return annivYearCE + 543;
  }

  /**
   * คำนวณปี พ.ศ. ที่เกษียณอายุราชการ (30 กันยายน) จากวันเกิด ตาม พ.ร.บ. บำเหน็จบำนาญข้าราชการ
   * เกิด 2 ต.ค. พ.ศ. X ถึง 1 ต.ค. พ.ศ. X+1 -> เกษียณ 30 ก.ย. พ.ศ. X+61
   */
  function calculateRetirementYearBE(birthDate) {
    if (!birthDate) return null;
    var yBE = birthDate.getFullYear() + 543;
    var m = birthDate.getMonth(); // 0-indexed (9 = ต.ค.)
    var d = birthDate.getDate();
    if (m > 9 || (m === 9 && d >= 2)) {
      return yBE + 61;
    }
    return yBE + 60;
  }

  function formatDurationText(diff) {
    if (!diff) return 'ไม่ระบุวันบรรจุ';
    if (diff.isNegative) return 'วันบรรจุอยู่หลังวันตัดยอด';
    var parts = [];
    if (diff.years > 0) parts.push(diff.years + ' ปี');
    if (diff.months > 0) parts.push(diff.months + ' เดือน');
    if (diff.days > 0 || parts.length === 0) parts.push(diff.days + ' วัน');
    return parts.join(' ');
  }

  function getPositionConfig(accountId, positionId) {
    var acc = DATA.ACCOUNTS[accountId];
    if (!acc) return null;
    return acc.positions.find(function (p) {
      return p.id === positionId;
    }) || acc.positions[0];
  }

  /**
   * ฟังก์ชันหลักในการประเมินสิทธิการขอพระราชทานเครื่องราชอิสริยาภรณ์
   *
   * @param {Object} input
   * @param {'account16'|'account26'} input.accountId
   * @param {string} input.positionId
   * @param {string} input.startDateStr         YYYY-MM-DD (วันบรรจุ / วันเริ่มจ้าง)
   * @param {string} [input.positionDateStr]    YYYY-MM-DD (วันที่ได้วิทยฐานะ/ระดับนี้)
   * @param {number|null} [input.salary]        เงินเดือนปัจจุบัน (บาท)
   * @param {string} [input.salaryThresholdDateStr] YYYY-MM-DD (วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3)
   * @param {string} input.currentCode          'NONE' หรืออักษรย่อชั้นตรา เช่น 'ต.ม.', 'ต.ช.'
   * @param {string} [input.lastGrantDateStr]   YYYY-MM-DD (วันที่ได้รับชั้นตราเดิม)
   * @param {number|null} [input.lastGrantYearBE] ปี พ.ศ. ที่ได้รับชั้นตราเดิม (กรณีระบุเฉพาะปี)
   * @param {number} input.checkYearBE          ปี พ.ศ. ที่ต้องการตรวจสอบ เช่น 2569, 2570
   * @param {string} [input.birthDateStr]       YYYY-MM-DD (วันเกิด เพื่อคำนวณปีเกษียณ)
   * @param {number|null} [input.retirementYearBE] ปี พ.ศ. ที่เกษียณอายุราชการ (หากระบุเอง)
   * @param {number} [input.disciplinePenalty]  จำนวนครั้ง/ปีที่ถูกลงโทษทางวินัย (ข้อ 18(1))
   * @param {number} [input.evalPenalty]        จำนวนครั้ง/ปีที่ผลประเมินต่ำกว่าดี (ข้อ 18(2))
   * @param {boolean} [input.hasDisqualification] มีลักษณะต้องห้ามตามข้อ 12 หรือไม่
   */
  function evaluateEligibility(input) {
    var account = DATA.ACCOUNTS[input.accountId] || DATA.ACCOUNTS.account16;
    var pos = getPositionConfig(account.id, input.positionId);
    var checkYearBE = parseInt(input.checkYearBE, 10) || (new Date().getFullYear() + 543);
    var cutoffDate = getServiceCutoffDate(checkYearBE);
    var royalDate = getRoyalBirthdayDate(checkYearBE);
    var submitDeadline = getSubmissionDeadlineDate(checkYearBE, false);
    var submitDeadlineSash = getSubmissionDeadlineDate(checkYearBE, true);

    var startDate = parseISODate(input.startDateStr);
    var positionDate = parseISODate(input.positionDateStr);
    var salaryThresholdDate = parseISODate(input.salaryThresholdDateStr);
    var lastGrantDate = parseISODate(input.lastGrantDateStr);
    var birthDate = parseISODate(input.birthDateStr);

    var lastGrantYearBE = null;
    if (lastGrantDate) {
      lastGrantYearBE = lastGrantDate.getFullYear() + 543;
    } else if (input.lastGrantYearBE && !isNaN(parseInt(input.lastGrantYearBE, 10))) {
      lastGrantYearBE = parseInt(input.lastGrantYearBE, 10);
    }

    var retirementYearBE = null;
    if (input.retirementYearBE && !isNaN(parseInt(input.retirementYearBE, 10))) {
      retirementYearBE = parseInt(input.retirementYearBE, 10);
    } else if (birthDate) {
      retirementYearBE = calculateRetirementYearBE(birthDate);
    }

    var salary = input.salary !== '' && input.salary !== null && input.salary !== undefined
      ? parseFloat(input.salary)
      : null;
    if (isNaN(salary)) salary = null;

    var disciplinePenalty = Math.max(0, parseInt(input.disciplinePenalty, 10) || 0);
    var evalPenalty = Math.max(0, parseInt(input.evalPenalty, 10) || 0);
    var penaltyYears = disciplinePenalty + evalPenalty;
    var hasDisqualification = Boolean(input.hasDisqualification);

    var currentDec = DATA.getDecorationByCode(input.currentCode);
    var currentOrder = currentDec ? currentDec.order : 0;
    var maxDec = DATA.getDecorationByCode(pos.maxCode);
    var maxOrder = maxDec ? maxDec.order : 0;

    var serviceDiff = startDate ? calcDateDiff(startDate, cutoffDate) : null;
    var serviceDiffText = formatDurationText(serviceDiff);

    var checks = [];
    var warnings = [];
    var adviceList = [];

    // 1. ตรวจสอบลักษณะต้องห้ามตามข้อ 12
    if (hasDisqualification) {
      checks.push({
        id: 'clause12',
        passed: false,
        severity: 'error',
        title: 'ลักษณะต้องห้ามตามข้อ 12 แห่งระเบียบฯ พ.ศ. 2564',
        detail: 'อยู่ระหว่างถูกตั้งกรรมการสอบสวนวินัยอย่างร้ายแรง / คดีอาญา / การไต่สวน ป.ป.ช. หรือ ป.ป.ท. หรือเคยถูกเรียกคืนเครื่องราชฯ / ต้องโทษจำคุกถึงที่สุด จึงไม่สามารถเสนอขอพระราชทานได้จนกว่าจะพ้นเหตุหรือปรากฏผลว่าไม่มีความผิด',
      });
    } else {
      checks.push({
        id: 'clause12',
        passed: true,
        severity: 'ok',
        title: 'คุณสมบัติทั่วไปและไม่มีลักษณะต้องห้าม (ข้อ 12)',
        detail: 'มีสัญชาติไทย ประพฤติดี และไม่มีลักษณะต้องห้ามตามข้อ 12 แห่งระเบียบฯ พ.ศ. 2564',
      });
    }

    // 2. ตรวจสอบกรณีได้รับชั้นตราสูงสุดของตำแหน่งแล้ว
    if (currentOrder >= maxOrder && maxOrder > 0) {
      var maxAdvice = account.id === 'account16'
        ? 'ท่านได้รับเครื่องราชอิสริยาภรณ์ถึงเกณฑ์ชั้นสูงสุดของระดับตำแหน่ง/วิทยฐานะปัจจุบัน (' + pos.maxCode + ') แล้ว หากมีการเลื่อนวิทยฐานะหรือเปลี่ยนตำแหน่งสูงขึ้นในอนาคต สามารถกลับมาตรวจสอบสิทธิใหม่ได้'
        : 'ท่านได้รับเครื่องราชอิสริยาภรณ์ถึงเกณฑ์ชั้นสูงสุดของกลุ่มงานปัจจุบัน (' + pos.maxCode + ') แล้ว';

      return {
        status: hasDisqualification ? 'disqualified' : 'max_reached',
        statusTitle: hasDisqualification
          ? 'ขาดคุณสมบัติตามข้อ 12'
          : 'ได้รับชั้นตราสูงสุดตามเกณฑ์ตำแหน่งปัจจุบันแล้ว',
        statusSubtitle: 'ชั้นสูงสุดของ ' + pos.shortLabel + ' คือ ' + maxDec.name + ' (' + maxDec.code + ')',
        account: account,
        position: pos,
        checkYearBE: checkYearBE,
        cutoffDate: cutoffDate,
        royalDate: royalDate,
        submitDeadline: submitDeadline,
        submitDeadlineSash: submitDeadlineSash,
        serviceDiff: serviceDiff,
        serviceDiffText: serviceDiffText,
        retirementYearBE: retirementYearBE,
        currentDec: currentDec,
        targetDec: maxDec,
        projectedYearBE: null,
        penaltyYears: penaltyYears,
        checks: checks,
        warnings: warnings,
        adviceList: [maxAdvice],
        roadmap: buildRoadmap({
          account: account,
          pos: pos,
          currentOrder: currentOrder,
          lastGrantYearBE: lastGrantYearBE,
          startDate: startDate,
          salary: salary,
          salaryThresholdDate: salaryThresholdDate,
          retirementYearBE: retirementYearBE,
          penaltyYears: penaltyYears,
          checkYearBE: checkYearBE,
        }),
      };
    }

    // 3. กำหนดชั้นตราเป้าหมายถัดไป (targetDec) และเงื่อนไขเฉพาะของตำแหน่ง
    var targetInfo = determineNextTarget({
      account: account,
      pos: pos,
      currentDec: currentDec,
      currentOrder: currentOrder,
      lastGrantYearBE: lastGrantYearBE,
      salary: salary,
      salaryThresholdDate: salaryThresholdDate,
      retirementYearBE: retirementYearBE,
      penaltyYears: penaltyYears,
      checkYearBE: checkYearBE,
      cutoffDate: cutoffDate,
    });

    var targetDec = targetInfo.targetDec;
    var isJumpTier = targetInfo.isJumpTier;
    var allowConsecutive = targetInfo.allowConsecutive;
    var jumpOption = targetInfo.jumpOption || null;

    // 4. ตรวจสอบระยะเวลารับราชการ / ปฏิบัติงานติดต่อกัน (5 ปีบริบูรณ์ หรือ 3 ปีบริบูรณ์)
    var requiredServiceYears = pos.minServiceYears + (currentOrder === 0 ? penaltyYears : 0);
    var servicePassed = false;
    var serviceEligibleYearBE = null;
    var missingRequiredInput = false;

    if (!startDate) {
      missingRequiredInput = true;
      checks.push({
        id: 'service_years',
        passed: false,
        severity: 'pending',
        title: (account.id === 'account16' ? 'ระยะเวลารับราชการ' : 'ระยะเวลาปฏิบัติงานติดต่อกัน') + ' (เกณฑ์ ' + requiredServiceYears + ' ปีบริบูรณ์)',
        detail: 'กรุณาระบุ' + (account.id === 'account16' ? 'วันบรรจุเข้ารับราชการ' : 'วันเริ่มสัญญาจ้างพนักงานราชการ') + ' เพื่อคำนวณอายุงานจนถึงวันที่ ' + formatThaiDate(cutoffDate, false) + ' (ก่อนวันเฉลิมฯ 60 วัน)',
      });
    } else {
      serviceEligibleYearBE = getFirstYearCompletingYears(startDate, requiredServiceYears);
      servicePassed = hasCompletedFullYears(startDate, cutoffDate, requiredServiceYears);
      checks.push({
        id: 'service_years',
        passed: servicePassed,
        severity: servicePassed ? 'ok' : 'warn',
        title: (account.id === 'account16' ? 'ระยะเวลารับราชการติดต่อกัน' : 'ระยะเวลาปฏิบัติงานติดต่อกัน') + ' ไม่น้อยกว่า ' + requiredServiceYears + ' ปีบริบูรณ์' + (currentOrder === 0 && penaltyYears > 0 ? ' (รวมข้อ 18 +' + penaltyYears + ' ปี)' : ''),
        detail: servicePassed
          ? 'นับตั้งแต่วันที่ ' + formatThaiDate(startDate, false) + ' ถึง ' + formatThaiDate(cutoffDate, false) + ' รวม ' + serviceDiffText + ' (ผ่านเกณฑ์ ' + requiredServiceYears + ' ปีบริบูรณ์)'
          : 'นับถึงวันที่ ' + formatThaiDate(cutoffDate, false) + ' ได้ ' + serviceDiffText + ' ยังไม่ครบ ' + requiredServiceYears + ' ปีบริบูรณ์ (จะครบเกณฑ์ในปี พ.ศ. ' + serviceEligibleYearBE + ')',
      });
    }

    // 5. ตรวจสอบเงื่อนไขชั้นตราเดิม / การห้ามขอปีติดกัน (ข้อ 11) / ระยะเวลาครองชั้นตรา
    var projectedCandidates = [];
    if (serviceEligibleYearBE) {
      projectedCandidates.push(serviceEligibleYearBE);
    }

    var holdingPassed = true;
    var consecutivePassed = true;

    if (currentOrder > 0) {
      if (!lastGrantYearBE) {
        missingRequiredInput = true;
        holdingPassed = false;
        checks.push({
          id: 'last_grant_date',
          passed: false,
          severity: 'pending',
          title: 'วันที่ / ปี พ.ศ. ที่ได้รับชั้นตราเดิม (' + currentDec.code + ')',
          detail: 'กรุณาระบุวันที่ได้รับพระราชทาน ' + currentDec.code + ' ล่าสุด เพื่อตรวจสอบเงื่อนไขการห้ามขอปีติดกัน (ข้อ 11) และระยะเวลาครองชั้นตราเดิม',
        });
      } else {
        var yearGap = checkYearBE - lastGrantYearBE;

        // 5.1 ตรวจสอบการห้ามขอปีติดกัน (ข้อ 11 วรรคสอง)
        if (!allowConsecutive) {
          var minGapNoConsecutive = 2;
          consecutivePassed = yearGap >= minGapNoConsecutive;
          var earliestAfterNonConsec = lastGrantYearBE + minGapNoConsecutive;
          projectedCandidates.push(earliestAfterNonConsec);

          if (!consecutivePassed) {
            checks.push({
              id: 'non_consecutive',
              passed: false,
              severity: 'warn',
              title: 'หลักเกณฑ์ห้ามขอพระราชทานปีติดกัน (ข้อ 11 วรรคสอง)',
              detail: 'ท่านเพิ่งได้รับ ' + currentDec.code + ' ในปี พ.ศ. ' + lastGrantYearBE + ' จึงไม่สามารถขอพระราชทานในปี พ.ศ. ' + checkYearBE + ' (ปีติดกัน/ปีเดียวกัน) ได้ เร็วที่สุดคือปี พ.ศ. ' + earliestAfterNonConsec,
            });
          } else {
            checks.push({
              id: 'non_consecutive',
              passed: true,
              severity: 'ok',
              title: 'ไม่เป็นการขอพระราชทานปีติดกัน (ข้อ 11 วรรคสอง)',
              detail: 'ได้รับ ' + currentDec.code + ' ปี พ.ศ. ' + lastGrantYearBE + ' ห่างจากปีที่ตรวจสอบ ' + yearGap + ' ปี (ผ่านเกณฑ์)',
            });
          }
        } else {
          // กรณีเชี่ยวชาญพิเศษ 13,000 บ. เลื่อนได้ทุกปีจนถึง ป.ม.
          var minGapYearly = 1 + penaltyYears;
          consecutivePassed = yearGap >= minGapYearly;
          projectedCandidates.push(lastGrantYearBE + minGapYearly);
          checks.push({
            id: 'yearly_upgrade',
            passed: consecutivePassed,
            severity: consecutivePassed ? 'ok' : 'warn',
            title: 'สิทธิเลื่อนชั้นตราตามลำดับได้ทุกปีจนถึง ป.ม.' + (penaltyYears > 0 ? ' (รวมข้อ 18 +' + penaltyYears + ' ปี)' : ''),
            detail: consecutivePassed
              ? 'ได้รับ ' + currentDec.code + ' ปี พ.ศ. ' + lastGrantYearBE + ' สามารถเสนอขอเลื่อนเป็น ' + targetDec.code + ' ในปี พ.ศ. ' + checkYearBE + ' ได้'
              : 'ได้รับ ' + currentDec.code + ' ปี พ.ศ. ' + lastGrantYearBE + ' จะขอเลื่อนเป็น ' + targetDec.code + ' ได้เร็วที่สุดในปี พ.ศ. ' + (lastGrantYearBE + minGapYearly),
          });
        }

        // 5.2 ตรวจสอบระยะเวลาครองชั้นตราเดิม (กรณีต้องครองครบ 3 ปี หรือ 5 ปีบริบูรณ์)
        if (targetInfo.requiredHoldYears > 0) {
          var totalHoldYears = targetInfo.requiredHoldYears + penaltyYears;
          holdingPassed = yearGap >= totalHoldYears;
          var holdEligibleYear = lastGrantYearBE + totalHoldYears;
          projectedCandidates.push(holdEligibleYear);

          checks.push({
            id: 'holding_years',
            passed: holdingPassed,
            severity: holdingPassed ? 'ok' : 'warn',
            title: 'ระยะเวลาครองชั้นตรา ' + currentDec.code + ' ไม่น้อยกว่า ' + totalHoldYears + ' ปีบริบูรณ์' + (penaltyYears > 0 ? ' (เกณฑ์ ' + targetInfo.requiredHoldYears + ' ปี + ข้อ 18 อีก ' + penaltyYears + ' ปี)' : ''),
            detail: holdingPassed
              ? 'ครองชั้นตรา ' + currentDec.code + ' ตั้งแต่ปี พ.ศ. ' + lastGrantYearBE + ' ถึง พ.ศ. ' + checkYearBE + ' รวม ' + yearGap + ' ปีบริบูรณ์ (ผ่านเกณฑ์)'
              : 'ครองชั้นตรา ' + currentDec.code + ' มาแล้ว ' + Math.max(0, yearGap) + ' ปี ยังไม่ครบ ' + totalHoldYears + ' ปีบริบูรณ์ (จะครบกำหนดในปี พ.ศ. ' + holdEligibleYear + ')',
          });
        } else if (penaltyYears > 0 && !allowConsecutive && !targetInfo.penaltyAppliedInExtra) {
          // กรณีขอข้ามชั้น/ปรับระดับโดยไม่ได้ระบุเวลารอครองชั้นตรา แต่มีโทษทางวินัย/ผลประเมินข้อ 18
          var penaltyTargetYear = lastGrantYearBE + 2 + penaltyYears;
          var penaltyWaitOk = yearGap >= (2 + penaltyYears);
          if (!penaltyWaitOk) holdingPassed = false;
          projectedCandidates.push(penaltyTargetYear);
          checks.push({
            id: 'clause18_penalty',
            passed: penaltyWaitOk,
            severity: penaltyWaitOk ? 'ok' : 'warn',
            title: 'การเพิ่มกำหนดระยะเวลาตามข้อ 18 (+' + penaltyYears + ' ปี)',
            detail: penaltyWaitOk
              ? 'รวมระยะเวลาที่ถูกเพิ่มตามข้อ 18 แล้ว ผ่านเกณฑ์ในปี พ.ศ. ' + checkYearBE
              : 'มีกรณีตามข้อ 18 จำนวน ' + penaltyYears + ' กรณี ต้องเพิ่มกำหนดระยะเวลาอีก ' + penaltyYears + ' ปี (เลื่อนเป็นปี พ.ศ. ' + penaltyTargetYear + ')',
          });
        }
      }
    }

    // 5.3 ตรวจสอบกรณีพิเศษ บัญชี ๑๖ ลำดับที่ 4: ครอง ท.ช. ครบ 5 ปี (+ข้อ 18) หลังปีเกษียณอายุราชการ
    var impossibleBeforeRetirement = false;
    if (
      account.id === 'account16' &&
      pos.id === 'a16_4' &&
      targetDec &&
      targetDec.code === 'ป.ม.' &&
      lastGrantYearBE &&
      retirementYearBE
    ) {
      var holdFinishYearA16_4 = lastGrantYearBE + 5 + penaltyYears;
      if (holdFinishYearA16_4 > retirementYearBE) {
        impossibleBeforeRetirement = true;
        warnings.push(
          'ระยะเวลาครอง ท.ช. ครบ ' +
            (5 + penaltyYears) +
            ' ปีบริบูรณ์จะตรงกับปี พ.ศ. ' +
            holdFinishYearA16_4 +
            ' ซึ่งเลยปีเกษียณอายุราชการ (พ.ศ. ' +
            retirementYearBE +
            ') จึงไม่สามารถขอ ป.ม. ในปีเกษียณอายุราชการตามบัญชี ๑๖ ลำดับที่ 4 ได้'
        );
      }
    }

    // 6. ตรวจสอบเงื่อนไขเฉพาะเพิ่มเติม (เงินเดือน คศ.3 ขั้นต่ำ/ขั้นสูง, ระยะเวลาถึงขั้นต่ำ คศ.3 5 ปี, ปีเกษียณอายุ)
    var extraConditionsPassed = true;
    targetInfo.extraChecks.forEach(function (ec) {
      checks.push(ec);
      if (!ec.passed) {
        extraConditionsPassed = false;
        if (ec.severity === 'pending') {
          missingRequiredInput = true;
        }
      }
    });
    if (targetInfo.projectedExtraYearBE) {
      projectedCandidates.push(targetInfo.projectedExtraYearBE);
    }

    // 7. เงื่อนไขเฉพาะพนักงานราชการ (บัญชี ๒๖ หมายเหตุ 3 และ 4)
    if (account.id === 'account26') {
      adviceList.push(
        'ตรวจสอบคุณสมบัติเพิ่มเติมตามหมายเหตุบัญชี ๒๖: ต้องเป็นพนักงานราชการตามสัญญาจ้างของส่วนราชการ และมีชื่อ/ลักษณะงานเทียบเท่ากับลูกจ้างประจำหมวดฝีมือขึ้นไปตามระเบียบกระทรวงการคลัง'
      );
    }

    // คำแนะนำกรณี "ยังไม่ได้รับ" หรือ "ขอข้ามชั้น"
    if (currentOrder === 0) {
      adviceList.push(
        'ท่านระบุว่า "ยังไม่ได้รับเครื่องราชอิสริยาภรณ์" ระบบจึงประเมินชั้นตราเป้าหมายตามตำแหน่ง/วิทยฐานะและเงื่อนไขปัจจุบัน คือ ' +
          targetDec.name +
          ' (' +
          targetDec.code +
          ') โดยต้องมีระยะเวลาปฏิบัติราชการ/ปฏิบัติงานติดต่อกันครบ ' +
          requiredServiceYears +
          ' ปีบริบูรณ์ ภายในวันที่ 28 พฤษภาคมของปีที่จะขอพระราชทาน'
      );
    } else if (isJumpTier) {
      var jumpReason =
        account.id === 'account16' && pos.id === 'a16_2'
          ? 'เนื่องจากเงินเดือนถึงขั้นต่ำอันดับ คศ. ๓ (19,860 บาท) ตามบัญชี ๑๖ ลำดับที่ 2 จึงสามารถขอข้ามชั้นเป็น ' + targetDec.code + ' ได้ทันทีโดยไม่ต้องไล่ขอ ต.ช. ก่อน (แต่ต้องไม่เป็นการขอปีติดกัน)'
          : 'ตามตำแหน่ง/วิทยฐานะปัจจุบัน โดยต้องไม่เป็นการขอพระราชทานปีติดกัน';
      adviceList.push(
        'เข้าเกณฑ์ขอพระราชทานข้ามชั้น (ตาม' +
          account.code +
          ') จาก ' +
          (currentDec ? currentDec.code : 'ยังไม่ได้รับ') +
          ' เป็น ' +
          targetDec.code +
          ' ' +
          jumpReason
      );
    }

    if (targetDec.isSash) {
      adviceList.push(
        'ชั้นตราเป้าหมาย (' +
          targetDec.code +
          ') เป็นชั้นสายสะพาย ตามข้อ 13 วรรคสอง หากได้รับแต่งตั้ง/เลื่อนเงินเดือนภายหลังกำหนดส่งรอบปกติ สามารถส่งเอกสารเพิ่มเติมให้ สลค. ได้ก่อนวันเฉลิมฯ ไม่น้อยกว่า 60 วัน (ภายใน ' +
          formatThaiDate(submitDeadlineSash, false) +
          ')'
      );
    }

    if (targetInfo.extraAdvice && targetInfo.extraAdvice.length > 0) {
      targetInfo.extraAdvice.forEach(function (tip) {
        adviceList.push(tip);
      });
    }

    var earliestPosEligibleYear = null;
    if (positionDate && positionDate.getTime() > royalDate.getTime()) {
      var posYearBE = positionDate.getFullYear() + 543;
      var posRoyalDate = getRoyalBirthdayDate(posYearBE);
      earliestPosEligibleYear = positionDate.getTime() <= posRoyalDate.getTime() ? posYearBE : posYearBE + 1;
      projectedCandidates.push(earliestPosEligibleYear);
      warnings.push(
        'วันที่ได้รับวิทยฐานะ/ระดับตำแหน่ง (' +
          formatThaiDate(positionDate, false) +
          ') อยู่หลังวันพระราชพิธีเฉลิมพระชนมพรรษาปี พ.ศ. ' +
          checkYearBE +
          ' (' +
          formatThaiDate(royalDate, false) +
          ') ซึ่งตามข้อ 17 ต้องดำรงตำแหน่งอยู่ภายในวันพระราชพิธีฯ ของปีที่ขอ (สามารถใช้สิทธิตำแหน่งนี้ได้ตั้งแต่ปี พ.ศ. ' +
          earliestPosEligibleYear +
          ')'
      );
    }

    var pastRetirement = Boolean(retirementYearBE && checkYearBE > retirementYearBE);
    if (pastRetirement) {
      warnings.push(
        'ปี พ.ศ. ที่ตรวจสอบ (' +
          checkYearBE +
          ') เลยปีเกษียณอายุราชการ (พ.ศ. ' +
          retirementYearBE +
          ') แล้ว ตามข้อ 17 (3) ผู้เกษียณอายุสามารถขอได้เฉพาะกรณีมีคุณสมบัติครบก่อนพ้นจากราชการเพราะเกษียณอายุ'
      );
    }

    // 8. สรุปสถานะรวมและปี พ.ศ. ที่คาดว่าจะครบเกณฑ์
    var projectedYearBE = checkYearBE;
    if (projectedCandidates.length > 0) {
      projectedYearBE = Math.max.apply(null, projectedCandidates.concat([checkYearBE]));
    }

    var allPassed =
      !hasDisqualification &&
      !missingRequiredInput &&
      servicePassed &&
      consecutivePassed &&
      holdingPassed &&
      extraConditionsPassed &&
      warnings.length === 0;

    var status = 'not_yet';
    var statusTitle = 'ยังไม่ครบเกณฑ์ในปีที่ตรวจสอบ / รอตรวจสอบเพิ่มเติม';
    var statusSubtitle = 'ตรวจสอบเงื่อนไขรายละเอียดด้านล่างเพื่อวางแผนการเสนอขอ';

    if (hasDisqualification) {
      status = 'disqualified';
      statusTitle = 'ขาดคุณสมบัติ / ติดลักษณะต้องห้ามตามข้อ 12';
      statusSubtitle = 'ไม่สามารถเสนอขอพระราชทานได้จนกว่าจะพ้นลักษณะต้องห้ามตามระเบียบฯ';
      projectedYearBE = null;
    } else if (allPassed) {
      status = 'eligible';
      statusTitle = 'มีสิทธิเสนอขอพระราชทานในปี พ.ศ. ' + checkYearBE;
      statusSubtitle = 'คุณสมบัติและระยะเวลาครบถ้วนตาม' + account.code + ' ระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564';
      projectedYearBE = checkYearBE;
    } else if (missingRequiredInput) {
      status = 'incomplete';
      statusTitle = 'กรุณากรอกข้อมูลให้ครบถ้วนเพื่อตรวจสอบสิทธิ';
      statusSubtitle = 'ยังขาดข้อมูลสำคัญบางรายการสำหรับการคำนวณเงื่อนไขตามระเบียบฯ';
      var maxCand = projectedCandidates.length > 0 ? Math.max.apply(null, projectedCandidates) : null;
      projectedYearBE = (!pastRetirement && maxCand && maxCand > checkYearBE) ? maxCand : null;
    } else {
      status = 'not_yet';
      statusTitle = 'ยังไม่ครบเกณฑ์ในปี พ.ศ. ' + checkYearBE;
      // ป้องกันความขัดแย้ง: หากไม่ผ่านเงื่อนไขที่ไม่ใช่วันที่ (เช่น เงินเดือนไม่ถึง / เกินปีเกษียณ) ห้ามแสดงปีที่ตรวจสอบเป็นปีที่ครบเกณฑ์
      if (pastRetirement || impossibleBeforeRetirement || projectedYearBE <= checkYearBE) {
        projectedYearBE = null;
      }
      statusSubtitle = projectedYearBE
        ? 'คาดว่าจะครบเกณฑ์เสนอขอพระราชทานได้ในปี พ.ศ. ' + projectedYearBE
        : 'มีเงื่อนไขด้านเงินเดือนหรือปีเกษียณอายุราชการที่ยังไม่ผ่านเกณฑ์ตามระเบียบฯ';
    }

    return {
      status: status,
      statusTitle: statusTitle,
      statusSubtitle: statusSubtitle,
      account: account,
      position: pos,
      checkYearBE: checkYearBE,
      cutoffDate: cutoffDate,
      royalDate: royalDate,
      submitDeadline: submitDeadline,
      submitDeadlineSash: submitDeadlineSash,
      serviceDiff: serviceDiff,
      serviceDiffText: serviceDiffText,
      retirementYearBE: retirementYearBE,
      currentDec: currentDec,
      targetDec: targetDec,
      projectedYearBE: projectedYearBE,
      penaltyYears: penaltyYears,
      isJumpTier: isJumpTier,
      jumpOption: jumpOption,
      checks: checks,
      warnings: warnings,
      adviceList: adviceList,
      roadmap: buildRoadmap({
        account: account,
        pos: pos,
        currentOrder: currentOrder,
        lastGrantYearBE: lastGrantYearBE,
        startDate: startDate,
        salary: salary,
        salaryThresholdDate: salaryThresholdDate,
        retirementYearBE: retirementYearBE,
        penaltyYears: penaltyYears,
        checkYearBE: checkYearBE,
        earliestPosEligibleYear: earliestPosEligibleYear,
      }),
    };
  }

  /**
   * หาชั้นตราเป้าหมายถัดไปและเงื่อนไขเฉพาะตำแหน่งตาม บัญชี ๑๖ และ บัญชี ๒๖
   */
  function determineNextTarget(ctx) {
    var account = ctx.account;
    var pos = ctx.pos;
    var currentOrder = ctx.currentOrder;
    var salary = ctx.salary;
    var salaryThresholdDate = ctx.salaryThresholdDate;
    var retirementYearBE = ctx.retirementYearBE;
    var penaltyYears = ctx.penaltyYears;
    var checkYearBE = ctx.checkYearBE;
    var cutoffDate = ctx.cutoffDate;
    var K3_MIN = DATA.SALARY_THRESHOLDS.K3_MIN;
    var K3_MAX = DATA.SALARY_THRESHOLDS.K3_MAX;

    var extraChecks = [];
    var extraAdvice = [];
    var projectedExtraYearBE = null;
    var targetCode = pos.startCode;
    var requiredHoldYears = 0;
    var isJumpTier = false;
    var allowConsecutive = false;
    var penaltyAppliedInExtra = false;
    var jumpOption = null;

    // ชั้นตราถัดไปตามลำดับปกติ (ข้อ 11) เพื่อใช้เปรียบเทียบเมื่อเข้าเกณฑ์ขอข้ามชั้น
    var normalNextDec = currentOrder > 0
      ? DATA.getDecorationByOrder(currentOrder + 1)
      : (pos.startCode ? DATA.getDecorationByCode(pos.startCode) : null);

    // =================== บัญชี ๑๖ (ข้าราชการครูฯ) ===================
    if (account.id === 'account16') {
      if (pos.id === 'a16_1') {
        // ลำดับ 1: คศ.1 -> เริ่ม ต.ม.
        targetCode = 'ต.ม.';
        isJumpTier = currentOrder > 0 && currentOrder < 8;
      } else if (pos.id === 'a16_2') {
        // ลำดับ 2: คศ.2 / ชำนาญการ
        // แนวปฏิบัติ สลค./สพฐ.:
        // - เงินเดือน >= 19,860 บ. มาแล้ว >= 5 ปีบริบูรณ์ -> ขอข้ามไป ท.ช. ได้เลย (ไม่จำเป็นต้องไล่ ต.ช. / ท.ม.)
        // - เงินเดือน >= 19,860 บ. (ยังไม่ครบ 5 ปี) -> ขอข้าม ต.ช. ไป ท.ม. ได้เลย
        // - เงินเดือน < 19,860 บ. (หรือยังไม่ระบุ) -> เริ่มต้นที่ ต.ช.
        var meetsK3Min = salary !== null && salary >= K3_MIN;
        var requiredK3SalaryYears = 5 + penaltyYears;
        var has5YrsAtK3Min = Boolean(
          meetsK3Min &&
          salaryThresholdDate &&
          hasCompletedFullYears(salaryThresholdDate, cutoffDate, requiredK3SalaryYears)
        );

        if (currentOrder < 12 && has5YrsAtK3Min) {
          // ผ่านเกณฑ์เงินเดือนขั้นต่ำ คศ. 3 ครบ 5 ปีบริบูรณ์แล้ว -> มีสิทธิขอ ท.ช. ได้ทันที (ข้าม ต.ช./ท.ม. ได้)
          targetCode = 'ท.ช.';
          isJumpTier = currentOrder < 11;
          penaltyAppliedInExtra = true;
          var salDiffOk = calcDateDiff(salaryThresholdDate, cutoffDate);
          if (isJumpTier && normalNextDec && normalNextDec.code !== 'ท.ช.') {
            jumpOption = {
              normalDec: normalNextDec,
              jumpDec: DATA.getDecorationByCode('ท.ช.'),
              clauseRef: 'บัญชี ๑๖ ลำดับที่ 2 ข้อ 3 (ระเบียบฯ พ.ศ. 2564)',
              explanation:
                'ตามลำดับชั้นตราปกติ (ข้อ 11) ถัดจาก' +
                (currentOrder > 0 ? ' ' + DATA.getDecorationByOrder(currentOrder).code + ' คือ ' : 'เกณฑ์เริ่มต้นคือ ') +
                normalNextDec.name +
                ' (' +
                normalNextDec.code +
                ') แต่เนื่องจากท่านดำรงตำแหน่ง คศ. ๒ (ชำนาญการ) และได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำของอันดับ คศ. ๓ (19,860 บาท) มาแล้วครบ ' +
                requiredK3SalaryYears +
                ' ปีบริบูรณ์ (' +
                formatDurationText(salDiffOk) +
                ') จึงเข้าหลักเกณฑ์สามารถเสนอขอข้ามชั้นเป็น ทวีติยาภรณ์ช้างเผือก (ท.ช.) ได้อย่างถูกต้องตามระเบียบฯ',
            };
          }
          extraChecks.push({
            id: 'k3_min_salary',
            passed: true,
            severity: 'ok',
            title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
            detail: 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท (ผ่านเกณฑ์ขั้นต่ำ คศ. ๓)',
          });
          extraChecks.push({
            id: 'k3_min_duration',
            passed: true,
            severity: 'ok',
            title: 'ได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำ คศ. ๓ มาแล้วไม่น้อยกว่า ' + requiredK3SalaryYears + ' ปีบริบูรณ์',
            detail: 'รับเงินเดือนถึงขั้นต่ำ คศ. ๓ ตั้งแต่วันที่ ' + formatThaiDate(salaryThresholdDate, false) + ' ถึง ' + formatThaiDate(cutoffDate, false) + ' รวม ' + formatDurationText(salDiffOk) + ' (ผ่านเกณฑ์ จึงมีสิทธิขอชั้น ท.ช. ได้ทันที)',
          });
        } else if (currentOrder < 11 && meetsK3Min) {
          // เงินเดือนถึงขั้นต่ำ คศ. 3 แล้ว แต่ยังไม่ครบ 5 ปี (หรือยังไม่ระบุวันที่ถึงขั้นต่ำ) -> ข้าม ต.ช. ไปขอ ท.ม. ได้เลย!
          targetCode = 'ท.ม.';
          isJumpTier = currentOrder < 10;
          if (isJumpTier && normalNextDec && normalNextDec.code !== 'ท.ม.') {
            jumpOption = {
              normalDec: normalNextDec,
              jumpDec: DATA.getDecorationByCode('ท.ม.'),
              clauseRef: 'บัญชี ๑๖ ลำดับที่ 2 ข้อ 2 (ระเบียบฯ พ.ศ. 2564)',
              explanation:
                'ตามลำดับชั้นตราปกติ (ข้อ 11) ถัดจาก' +
                (currentOrder > 0 ? ' ' + DATA.getDecorationByOrder(currentOrder).code + ' คือ ' : 'เกณฑ์เริ่มต้นคือ ') +
                normalNextDec.name +
                ' (' +
                normalNextDec.code +
                ') แต่เนื่องจากท่านดำรงตำแหน่ง คศ. ๒ (ชำนาญการ) และได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำของอันดับ คศ. ๓ (19,860 บาท) แล้ว จึงเข้าหลักเกณฑ์สามารถเสนอขอข้ามชั้นเป็น ทวีติยาภรณ์มงกุฎไทย (ท.ม.) ได้ทันทีอย่างถูกต้องตามระเบียบฯ (โดยต้องไม่ขอปีติดกัน)',
            };
          }
          extraChecks.push({
            id: 'k3_min_salary',
            passed: true,
            severity: 'ok',
            title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท) — เกณฑ์ขอ ท.ม.',
            detail: 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท ไม่ต่ำกว่าขั้นต่ำ คศ. ๓ ตามบัญชี ๑๖ ลำดับที่ 2 จึงสามารถเสนอขอชั้น ท.ม. ได้ทันที' + (currentOrder < 10 ? ' (ข้ามชั้น ต.ช. โดยไม่ต้องขอ ต.ช. ก่อน)' : ''),
          });
          if (!salaryThresholdDate) {
            extraAdvice.push(
              'หากท่านได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (19,860 บาท) มาแล้วครบ 5 ปีบริบูรณ์ กรุณาระบุ "วันที่เงินเดือนถึงขั้นต่ำ คศ. ๓" เพื่อให้ระบบตรวจสอบสิทธิขอข้ามไปชั้น ท.ช. ได้ทันที'
            );
          }
        } else if (currentOrder < 10) {
          // เงินเดือนยังไม่ถึง 19,860 หรือยังไม่ระบุเงินเดือน -> แสดงเกณฑ์เริ่มต้น ต.ช.
          targetCode = 'ต.ช.';
          isJumpTier = currentOrder > 0 && currentOrder < 9;
          if (salary === null) {
            extraChecks.push({
              id: 'k3_salary_hint',
              passed: true,
              severity: 'ok',
              title: 'ตรวจสอบเกณฑ์เงินเดือนขั้นต่ำ คศ. ๓ (19,860 บาท) เพิ่มเติม',
              detail: 'หากเงินเดือนปัจจุบันของท่านถึง 19,860 บาทแล้ว กรุณากรอกเงินเดือนและวันที่ถึงขั้นต่ำ คศ. ๓ ระบบจะประเมินสิทธิขอข้ามชั้นเป็น ท.ม. หรือ ท.ช. ให้โดยอัตโนมัติ',
            });
          }
        } else if (currentOrder === 10) {
          // มี ต.ช. แล้ว แต่เงินเดือนยังไม่ถึง 19,860 หรือยังไม่ระบุ
          targetCode = 'ท.ม.';
          if (salary === null) {
            extraChecks.push({
              id: 'k3_min_salary',
              passed: false,
              severity: 'pending',
              title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
              detail: 'กรุณาระบุเงินเดือนปัจจุบันเพื่อตรวจสอบสิทธิขอเลื่อนเป็น ท.ม. ตามบัญชี ๑๖ ลำดับที่ 2',
            });
          } else {
            extraChecks.push({
              id: 'k3_min_salary',
              passed: false,
              severity: 'warn',
              title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
              detail: 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท ยังต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
            });
          }
        } else {
          // มี ท.ม. แล้ว (order 11) แต่ยังไม่ผ่านเงื่อนไข 5 ปีที่ขั้นต่ำ คศ. 3 -> เป้าหมาย ท.ช.
          targetCode = 'ท.ช.';
          penaltyAppliedInExtra = true;
          if (salary === null) {
            extraChecks.push({
              id: 'k3_min_salary',
              passed: false,
              severity: 'pending',
              title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
              detail: 'กรุณาระบุเงินเดือนปัจจุบันเพื่อตรวจสอบสิทธิขอ ท.ช.',
            });
          } else {
            extraChecks.push({
              id: 'k3_min_salary',
              passed: meetsK3Min,
              severity: meetsK3Min ? 'ok' : 'warn',
              title: 'เงินเดือนไม่ต่ำกว่าขั้นต่ำอันดับ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
              detail: meetsK3Min
                ? 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท (ผ่านเกณฑ์)'
                : 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท ยังไม่ถึงขั้นต่ำ คศ. ๓ (' + K3_MIN.toLocaleString('th-TH') + ' บาท)',
            });
          }

          if (!salaryThresholdDate) {
            extraChecks.push({
              id: 'k3_min_duration',
              passed: false,
              severity: 'pending',
              title: 'ได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำ คศ. ๓ มาแล้วไม่น้อยกว่า ' + requiredK3SalaryYears + ' ปีบริบูรณ์',
              detail: 'กรุณาระบุ "วันที่เงินเดือนถึงขั้นต่ำอันดับ คศ. ๓ (19,860 บาท)" ในช่องข้อมูลเงินเดือน',
            });
          } else {
            var salDurationOkElse = hasCompletedFullYears(salaryThresholdDate, cutoffDate, requiredK3SalaryYears);
            var salDiff = calcDateDiff(salaryThresholdDate, cutoffDate);
            var salEligibleYear = getFirstYearCompletingYears(salaryThresholdDate, requiredK3SalaryYears);
            if (!salDurationOkElse) {
              projectedExtraYearBE = salEligibleYear;
            }

            extraChecks.push({
              id: 'k3_min_duration',
              passed: salDurationOkElse,
              severity: salDurationOkElse ? 'ok' : 'warn',
              title: 'ได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำ คศ. ๓ มาแล้วไม่น้อยกว่า ' + requiredK3SalaryYears + ' ปีบริบูรณ์',
              detail: salDurationOkElse
                ? 'รับเงินเดือนถึงขั้นต่ำ คศ. ๓ ตั้งแต่วันที่ ' + formatThaiDate(salaryThresholdDate, false) + ' ถึง ' + formatThaiDate(cutoffDate, false) + ' รวม ' + formatDurationText(salDiff) + ' (ผ่านเกณฑ์ระยะเวลาแล้ว)'
                : 'รับเงินเดือนถึงขั้นต่ำ คศ. ๓ มาแล้ว ' + formatDurationText(salDiff) + ' ยังไม่ครบ ' + requiredK3SalaryYears + ' ปีบริบูรณ์ (จะครบเกณฑ์ปี พ.ศ. ' + salEligibleYear + ')',
            });
          }
        }
      } else if (pos.id === 'a16_3') {
        // ลำดับ 3: ชำนาญการพิเศษ (ครู / ศน. / รอง ผอ.) -> เริ่ม ท.ช.
        targetCode = 'ท.ช.';
        isJumpTier = currentOrder > 0 && currentOrder < 11;
      } else if (pos.id === 'a16_4') {
        // ลำดับ 4: ชำนาญการพิเศษ (ผอ.สถานศึกษา / ผู้บริหารการศึกษา) -> เริ่ม ท.ช., และขอ ป.ม. ปีเกษียณ
        if (currentOrder < 12) {
          targetCode = 'ท.ช.';
          isJumpTier = currentOrder > 0 && currentOrder < 11;
        } else {
          // มี ท.ช. แล้ว -> เป้าหมาย ป.ม. (ต้องครบ 3 เงื่อนไข: เงินเดือนขั้นสูง คศ.3, ครอง ท.ช. >= 5 ปี, ปีเกษียณอายุราชการ)
          targetCode = 'ป.ม.';
          requiredHoldYears = 5;

          if (salary === null) {
            extraChecks.push({
              id: 'k3_max_salary',
              passed: false,
              severity: 'pending',
              title: 'ได้รับเงินเดือนขั้นสูงของอันดับ คศ. ๓ (' + K3_MAX.toLocaleString('th-TH') + ' บาท)',
              detail: 'กรุณาระบุเงินเดือนปัจจุบัน เพื่อตรวจสอบเกณฑ์เงินเดือนขั้นสูงอันดับ คศ. ๓ (58,390 บาท)',
            });
          } else {
            var royalOfCheck = getRoyalBirthdayDate(checkYearBE);
            var reachedMaxAfterRoyal = Boolean(salaryThresholdDate && salaryThresholdDate.getTime() > royalOfCheck.getTime());
            var meetsMax = salary >= K3_MAX && !reachedMaxAfterRoyal;
            extraChecks.push({
              id: 'k3_max_salary',
              passed: meetsMax,
              severity: meetsMax ? 'ok' : 'warn',
              title: 'ได้รับเงินเดือนขั้นสูงของอันดับ คศ. ๓ (' + K3_MAX.toLocaleString('th-TH') + ' บาท)',
              detail: reachedMaxAfterRoyal
                ? 'วันที่เงินเดือนถึงขั้นสูง คศ. ๓ (' + formatThaiDate(salaryThresholdDate, false) + ') อยู่หลังวันพระราชพิธีเฉลิมพระชนมพรรษาปี พ.ศ. ' + checkYearBE + ' (' + formatThaiDate(royalOfCheck, false) + ')'
                : (meetsMax
                  ? 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท (ถึงขั้นสูงอันดับ คศ. ๓ แล้ว)'
                  : 'เงินเดือนปัจจุบัน ' + salary.toLocaleString('th-TH') + ' บาท ยังไม่ถึงขั้นสูงอันดับ คศ. ๓ (' + K3_MAX.toLocaleString('th-TH') + ' บาท)'),
            });
          }

          if (!retirementYearBE) {
            extraChecks.push({
              id: 'retirement_year',
              passed: false,
              severity: 'pending',
              title: 'เงื่อนไขขอ ป.ม. ในปีที่เกษียณอายุราชการ',
              detail: 'กรุณาระบุวันเกิด หรือปี พ.ศ. ที่เกษียณอายุราชการ เพื่อตรวจสอบว่าปี พ.ศ. ' + checkYearBE + ' เป็นปีที่เกษียณอายุราชการหรือไม่',
            });
          } else {
            var isRetireYear = checkYearBE === retirementYearBE;
            projectedExtraYearBE = retirementYearBE;
            extraChecks.push({
              id: 'retirement_year',
              passed: isRetireYear,
              severity: isRetireYear ? 'ok' : 'warn',
              title: 'ขอพระราชทาน ป.ม. ในปีที่เกษียณอายุราชการ (พ.ศ. ' + retirementYearBE + ')',
              detail: isRetireYear
                ? 'ปีที่ตรวจสอบ (พ.ศ. ' + checkYearBE + ') ตรงกับปีที่เกษียณอายุราชการ (ผ่านเกณฑ์)'
                : 'ปีเกษียณอายุราชการของท่านคือ พ.ศ. ' + retirementYearBE + ' (ตามบัญชี ๑๖ ลำดับที่ 4 ขอ ป.ม. ได้เฉพาะในปีที่เกษียณอายุราชการ)',
            });
          }
        }
      } else if (pos.id === 'a16_5') {
        // ลำดับ 5: เชี่ยวชาญ (คศ.4) -> ท.ช. -> (+3 ปี) ป.ม. -> (+5 ปี) ป.ช.
        if (currentOrder < 12) {
          targetCode = 'ท.ช.';
          isJumpTier = currentOrder > 0 && currentOrder < 11;
        } else if (currentOrder === 12) {
          targetCode = 'ป.ม.';
          requiredHoldYears = 3;
        } else {
          targetCode = 'ป.ช.';
          requiredHoldYears = 5;
        }
      } else if (pos.id === 'a16_6') {
        // ลำดับ 6: เชี่ยวชาญพิเศษ (13,000 บาท) -> เลื่อนได้ทุกปีจนถึง ป.ม. -> (+3) ป.ช. -> (+3) ม.ว.ม. -> (+5) ม.ป.ช.
        if (currentOrder < 13) {
          var nextOrd6 = currentOrder === 0 ? 12 : currentOrder + 1;
          targetCode = DATA.getDecorationByOrder(nextOrd6).code;
          allowConsecutive = true;
        } else if (currentOrder === 13) {
          targetCode = 'ป.ช.';
          requiredHoldYears = 3;
        } else if (currentOrder === 14) {
          targetCode = 'ม.ว.ม.';
          requiredHoldYears = 3;
        } else {
          targetCode = 'ม.ป.ช.';
          requiredHoldYears = 5;
        }
      } else if (pos.id === 'a16_7') {
        // ลำดับ 7: เชี่ยวชาญพิเศษ (15,600 บาท) — ระเบียบฯ ไม่ได้กำหนดข้อยกเว้นเลื่อนปีติดกันเหมือนลำดับ 6
        // 1. ได้ ป.ม. >= 3 ปี ขอ ป.ช. -> 2. ได้ ป.ช. >= 3 ปี ขอ ม.ว.ม. -> 3. ได้ ม.ว.ม. >= 3 ปี ขอ ม.ป.ช.
        if (currentOrder < 13) {
          var nextOrd7 = currentOrder === 0 ? 12 : currentOrder + 1;
          targetCode = DATA.getDecorationByOrder(nextOrd7).code;
          allowConsecutive = false;
          extraAdvice.push(
            'หมายเหตุบัญชี ๑๖ ลำดับที่ 7 (เชี่ยวชาญพิเศษ เงินวิทยฐานะ 15,600 บาท) เริ่มกำหนดเงื่อนไขการเลื่อนจากชั้น ป.ม. ขึ้นไป (และไม่มีข้อยกเว้นขอปีติดกันเหมือนลำดับที่ 6) หากยังไม่ได้รับ ป.ม. ระบบประเมินตามลำดับขั้นไม่ขอปีติดกัน'
          );
        } else if (currentOrder === 13) {
          targetCode = 'ป.ช.';
          requiredHoldYears = 3;
        } else if (currentOrder === 14) {
          targetCode = 'ม.ว.ม.';
          requiredHoldYears = 3;
        } else {
          targetCode = 'ม.ป.ช.';
          requiredHoldYears = 3;
        }
      }
    } else {
      // =================== บัญชี ๒๖ (พนักงานราชการ) ===================
      var startDec26 = DATA.getDecorationByCode(pos.startCode);
      var startOrder26 = startDec26.order;
      if (currentOrder < startOrder26) {
        targetCode = pos.startCode;
        requiredHoldYears = 0;
        isJumpTier = currentOrder > 0 && currentOrder < startOrder26 - 1;
      } else {
        // หาขั้นถัดไปจาก pos.steps
        var nextStep = pos.steps.find(function (st) {
          return DATA.getDecorationByCode(st.code).order > currentOrder;
        });
        if (nextStep) {
          targetCode = nextStep.code;
          requiredHoldYears = nextStep.waitYears;
        } else {
          targetCode = pos.maxCode;
          requiredHoldYears = 5;
        }
      }
    }

    var resolvedTargetDec = DATA.getDecorationByCode(targetCode);
    // กรณีขอข้ามชั้นในตำแหน่งอื่น (เช่น คศ.3 / คศ.4 / พนักงานราชการที่ย้ายกลุ่มงานสูงขึ้น)
    if (!jumpOption && isJumpTier && currentOrder > 0 && normalNextDec && resolvedTargetDec && resolvedTargetDec.order > normalNextDec.order) {
      jumpOption = {
        normalDec: normalNextDec,
        jumpDec: resolvedTargetDec,
        clauseRef: account.code + ' ลำดับที่ ' + pos.seq + ' (ระเบียบฯ พ.ศ. 2564)',
        explanation:
          'ตามลำดับชั้นตราปกติ (ข้อ 11) ถัดจาก ' +
          DATA.getDecorationByOrder(currentOrder).code +
          ' คือ ' +
          normalNextDec.name +
          ' (' +
          normalNextDec.code +
          ') แต่เนื่องจากท่านดำรงตำแหน่ง ' +
          pos.shortLabel +
          ' ซึ่ง' +
          account.code +
          ' ลำดับที่ ' +
          pos.seq +
          ' กำหนดชั้นเริ่มต้นไว้ที่ ' +
          resolvedTargetDec.code +
          ' จึงสามารถเสนอขอข้ามชั้นเป็น ' +
          resolvedTargetDec.name +
          ' (' +
          resolvedTargetDec.code +
          ') ได้ตามหลักเกณฑ์ของระเบียบฯ (โดยต้องไม่ขอปีติดกัน)',
      };
    }

    return {
      targetDec: resolvedTargetDec,
      requiredHoldYears: requiredHoldYears,
      isJumpTier: isJumpTier,
      jumpOption: jumpOption,
      allowConsecutive: allowConsecutive,
      penaltyAppliedInExtra: penaltyAppliedInExtra,
      extraChecks: extraChecks,
      extraAdvice: extraAdvice,
      projectedExtraYearBE: projectedExtraYearBE,
    };
  }

  /**
   * สร้างไทม์ไลน์คาดการณ์เส้นทางความก้าวหน้าเครื่องราชอิสริยาภรณ์ในตำแหน่งปัจจุบัน
   */
  function buildRoadmap(ctx) {
    var account = ctx.account;
    var pos = ctx.pos;
    var currentOrder = ctx.currentOrder;
    var lastGrantYearBE = ctx.lastGrantYearBE;
    var startDate = ctx.startDate;
    var salaryThresholdDate = ctx.salaryThresholdDate;
    var retirementYearBE = ctx.retirementYearBE;
    var penaltyYears = ctx.penaltyYears || 0;
    var checkYearBE = ctx.checkYearBE;

    var planSteps = [];

    if (account.id === 'account16') {
      if (pos.id === 'a16_1') {
        planSteps = [{ code: 'ต.ม.', note: 'รับราชการครบ 5 ปีบริบูรณ์' }];
      } else if (pos.id === 'a16_2') {
        var salaryVal = ctx.salary;
        var meetsK3MinMap = salaryVal !== null && salaryVal !== undefined && salaryVal >= DATA.SALARY_THRESHOLDS.K3_MIN;
        var cutoffMap = getServiceCutoffDate(checkYearBE);
        var has5YrsMap = Boolean(
          meetsK3MinMap &&
          salaryThresholdDate &&
          hasCompletedFullYears(salaryThresholdDate, cutoffMap, 5 + penaltyYears)
        );
        planSteps = [
          {
            code: 'ต.ช.',
            note: meetsK3MinMap && currentOrder < 10
              ? 'ข้ามได้ตามเกณฑ์เงินเดือน ≥ 19,860 บ.'
              : 'เริ่มต้นขอในระดับ คศ. ๒ (กรณีเงินเดือน < 19,860 บ.)',
            skippedByRule: Boolean(meetsK3MinMap && currentOrder < 10),
          },
          {
            code: 'ท.ม.',
            note: has5YrsMap && currentOrder < 11
              ? 'ข้ามได้ตามเกณฑ์เงินเดือน ≥ 19,860 บ. ครบ 5 ปี'
              : 'เงินเดือน ≥ 19,860 บ. (ขอข้าม ต.ช. ได้ทันที)',
            minGap: 2,
            skippedByRule: Boolean(has5YrsMap && currentOrder < 11),
          },
          {
            code: 'ท.ช.',
            note: 'เงินเดือน ≥ 19,860 บ. ครบ 5 ปีบริบูรณ์',
            k3Min5Years: true,
            minGap: 2,
          },
        ];
      } else if (pos.id === 'a16_3') {
        planSteps = [{ code: 'ท.ช.', note: 'เริ่มต้นขอ ท.ช. ในวิทยฐานะชำนาญการพิเศษ' }];
      } else if (pos.id === 'a16_4') {
        planSteps = [
          { code: 'ท.ช.', note: 'เริ่มต้นขอ ท.ช.' },
          { code: 'ป.ม.', note: 'เงินเดือนขั้นสูง คศ. ๓ (58,390 บ.) + ครอง ท.ช. ≥ 5 ปี + ปีเกษียณฯ', holdYears: 5, requireRetire: true },
        ];
      } else if (pos.id === 'a16_5') {
        planSteps = [
          { code: 'ท.ช.', note: 'เริ่มต้นขอ ท.ช.' },
          { code: 'ป.ม.', note: 'ได้ ท.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์', holdYears: 3 },
          { code: 'ป.ช.', note: 'ได้ ป.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์', holdYears: 5 },
        ];
      } else if (pos.id === 'a16_6' || pos.id === 'a16_7') {
        var isSeq6 = pos.id === 'a16_6';
        if (currentOrder === 0) {
          planSteps.push({ code: 'ท.ช.', note: isSeq6 ? 'เริ่มต้นเลื่อนตามลำดับจนถึง ป.ม.' : 'เริ่มต้นตามลำดับ (ไม่ขอปีติดกัน)', allowYearly: isSeq6 });
        } else if (currentOrder < 12) {
          for (var ord = currentOrder + 1; ord <= 12; ord++) {
            var interDec = DATA.getDecorationByOrder(ord);
            if (interDec) {
              planSteps.push({
                code: interDec.code,
                note: isSeq6 ? 'เลื่อนตามลำดับได้ทุกปีจนถึง ป.ม.' : 'เลื่อนตามลำดับ (ไม่ขอปีติดกัน)',
                allowYearly: isSeq6,
              });
            }
          }
        }
        var lastHoldYears = isSeq6 ? 5 : 3;
        planSteps = planSteps.concat([
          { code: 'ป.ม.', note: isSeq6 ? 'เลื่อนตามลำดับได้ทุกปีจนถึง ป.ม.' : 'เลื่อนตามลำดับจนถึง ป.ม.', allowYearly: isSeq6 },
          { code: 'ป.ช.', note: 'ได้ ป.ม. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์', holdYears: 3 },
          { code: 'ม.ว.ม.', note: 'ได้ ป.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์', holdYears: 3 },
          { code: 'ม.ป.ช.', note: 'ได้ ม.ว.ม. มาแล้วไม่น้อยกว่า ' + lastHoldYears + ' ปีบริบูรณ์', holdYears: lastHoldYears },
        ]);
      }
    } else {
      planSteps = pos.steps.map(function (st, idx) {
        return {
          code: st.code,
          holdYears: st.waitYears,
          note: idx === 0
            ? 'ปฏิบัติงานติดต่อกันครบ ' + pos.minServiceYears + ' ปีบริบูรณ์'
            : 'ได้ชั้นตราก่อนหน้ามาแล้วไม่น้อยกว่า ' + st.waitYears + ' ปีบริบูรณ์',
        };
      });
    }

    var serviceBaseYear = startDate
      ? getFirstYearCompletingYears(startDate, pos.minServiceYears + (currentOrder === 0 ? penaltyYears : 0))
      : null;

    var prevYear = lastGrantYearBE || null;
    var firstFutureAppliedPenalty = false;
    var missingPrevGrant = currentOrder > 0 && !lastGrantYearBE;

    return planSteps.map(function (st) {
      var dec = DATA.getDecorationByCode(st.code);
      var state = 'upcoming';
      var estYear = null;
      var estYearLabel = null;

      if (currentOrder >= dec.order) {
        state = currentOrder === dec.order ? 'current' : 'completed';
        if (currentOrder === dec.order && lastGrantYearBE) {
          estYear = lastGrantYearBE;
          prevYear = lastGrantYearBE;
        }
      } else if (st.skippedByRule) {
        state = 'skipped_by_rule';
        estYear = null;
        estYearLabel = 'ข้ามชั้นได้ตามเกณฑ์';
      } else if (!missingPrevGrant) {
        var extraPenalty = !firstFutureAppliedPenalty && currentOrder > 0 ? penaltyYears : 0;
        firstFutureAppliedPenalty = true;

        var cannotProject = false;
        var candidates = [];
        if (serviceBaseYear) candidates.push(serviceBaseYear);
        if (ctx.earliestPosEligibleYear) candidates.push(ctx.earliestPosEligibleYear);

        if (prevYear) {
          if (st.holdYears) {
            candidates.push(prevYear + st.holdYears + extraPenalty);
          } else if (st.allowYearly) {
            candidates.push(prevYear + 1 + extraPenalty);
          } else if (st.k3Min5Years) {
            // ข้อ 18 ถูกบวกที่เกณฑ์ 5 ปีเงินเดือนขั้นต่ำ คศ. 3 ด้านล่างแล้ว จึงไม่บวกซ้ำในช่องไม่ขอปีติดกัน
            candidates.push(prevYear + (st.minGap || 2));
          } else {
            candidates.push(prevYear + (st.minGap || 2) + extraPenalty);
          }
        } else if (currentOrder === 0 && serviceBaseYear) {
          candidates.push(serviceBaseYear);
        } else {
          cannotProject = true;
        }

        if (st.k3Min5Years) {
          if (salaryThresholdDate) {
            candidates.push(getFirstYearCompletingYears(salaryThresholdDate, 5 + extraPenalty));
          } else {
            cannotProject = true;
          }
        }

        if (st.requireRetire) {
          if (!retirementYearBE) {
            cannotProject = true;
          } else {
            var minWithoutRetire = candidates.length > 0 ? Math.max.apply(null, candidates) : null;
            if (minWithoutRetire && minWithoutRetire > retirementYearBE) {
              cannotProject = true;
              estYearLabel = 'ครบ 5 ปีหลังเกษียณ (พ.ศ. ' + retirementYearBE + ')';
            } else {
              candidates.push(retirementYearBE);
            }
          }
        }

        if (!cannotProject && candidates.length > 0) {
          estYear = Math.max.apply(null, candidates);
          if (estYear < checkYearBE && currentOrder < dec.order) {
            estYear = checkYearBE;
          }
          prevYear = estYear;
        } else {
          prevYear = null;
        }
      }

      return {
        code: dec.code,
        name: dec.name,
        order: dec.order,
        isSash: dec.isSash,
        state: state,
        estYearBE: estYear,
        estYearLabel: estYearLabel,
        note: st.note,
      };
    });
  }

  global.RD_ENGINE = {
    parseISODate: parseISODate,
    formatThaiDate: formatThaiDate,
    getRoyalBirthdayDate: getRoyalBirthdayDate,
    getServiceCutoffDate: getServiceCutoffDate,
    getSubmissionDeadlineDate: getSubmissionDeadlineDate,
    calcDateDiff: calcDateDiff,
    hasCompletedFullYears: hasCompletedFullYears,
    getFirstYearCompletingYears: getFirstYearCompletingYears,
    calculateRetirementYearBE: calculateRetirementYearBE,
    formatDurationText: formatDurationText,
    getPositionConfig: getPositionConfig,
    evaluateEligibility: evaluateEligibility,
    buildRoadmap: buildRoadmap,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_ENGINE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
