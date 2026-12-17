/**
 * โหมดงานบุคคล / แอดมิน (คัดกรองบุคลากรทั้งโรงเรียนจาก Excel / CSV)
 * ประมวลผลในเบราว์เซอร์ 100% ไม่เก็บข้อมูลบนเซิร์ฟเวอร์ (Privacy-First Static App)
 * อ้างอิง ระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564 (บัญชี 16 และ บัญชี 26)
 */

(function (global) {
  'use strict';

  var DATA = global.RD_DATA || (typeof require === 'function' ? require('./decorations.js') : null);
  var ENGINE = global.RD_ENGINE || (typeof require === 'function' ? require('./rules-engine.js') : null);

  var rawRecords = [];
  var evaluatedRows = [];

  /**
   * แปลงค่าวันที่จาก Excel/CSV ได้หลากหลายรูปแบบเป็น YYYY-MM-DD (ค.ศ.)
   * รองรับ: Excel Serial Number, Date object, YYYY-MM-DD (ค.ศ./พ.ศ.), DD/MM/YYYY (ค.ศ./พ.ศ.), DD-MM-YYYY
   */
  function normalizeImportDate(val) {
    if (val === null || val === undefined || val === '') return '';

    if (val instanceof Date && !isNaN(val.getTime())) {
      var yD = val.getFullYear();
      if (yD > 2400) yD -= 543;
      return pad4(yD) + '-' + pad2(val.getMonth() + 1) + '-' + pad2(val.getDate());
    }

    // กรณีผู้ใช้พิมพ์ปี พ.ศ. หรือ ค.ศ. 4 หลักเป็นตัวเลขใน Excel (เช่น 2567 หรือ 2024)
    if (typeof val === 'number' && Number.isInteger(val) && val >= 1900 && val <= 2700) {
      var yNum = val > 2400 ? val - 543 : val;
      return pad4(yNum) + '-07-28';
    }

    // Excel serial date number (ช่วงปี 1927–2173 คือ 10000..100000)
    if (typeof val === 'number' && val >= 10000 && val < 100000) {
      var utcDays = Math.floor(val - 25569);
      var dt = new Date(utcDays * 86400 * 1000);
      if (!isNaN(dt.getTime())) {
        return pad4(dt.getUTCFullYear()) + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
      }
    }

    var str = String(val).trim();
    if (!str || str === '-' || str === 'ไม่มี') return '';

    // รูปแบบ YYYY-MM-DD หรือ YYYY/MM/DD
    var isoMatch = str.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
    if (isoMatch) {
      var y1 = parseInt(isoMatch[1], 10);
      var m1 = parseInt(isoMatch[2], 10);
      var d1 = parseInt(isoMatch[3], 10);
      if (y1 > 2400) y1 -= 543;
      if (isValidYMD(y1, m1, d1)) {
        return pad4(y1) + '-' + pad2(m1) + '-' + pad2(d1);
      }
    }

    // รูปแบบ DD/MM/YYYY หรือ DD-MM-YYYY (พบบ่อยในไฟล์ไทย เช่น 15/05/2562)
    var dmyMatch = str.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
    if (dmyMatch) {
      var d2 = parseInt(dmyMatch[1], 10);
      var m2 = parseInt(dmyMatch[2], 10);
      var y2 = parseInt(dmyMatch[3], 10);
      if (y2 > 2400) y2 -= 543;
      if (isValidYMD(y2, m2, d2)) {
        return pad4(y2) + '-' + pad2(m2) + '-' + pad2(d2);
      }
    }

    // กรณีระบุเฉพาะปี พ.ศ. 4 หลัก (เช่น "2564" สำหรับปีที่ได้รับชั้นตราเดิม) -> สมมติ 28 ก.ค. ของปีนั้น
    var yearOnly = str.match(/^(\d{4})$/);
    if (yearOnly) {
      var y3 = parseInt(yearOnly[1], 10);
      if (y3 > 2400) y3 -= 543;
      if (y3 >= 1950 && y3 <= 2100) {
        return pad4(y3) + '-07-28';
      }
    }

    return '';
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function pad4(n) {
    return String(n).padStart(4, '0');
  }

  function isValidYMD(y, m, d) {
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function normalizeThaiDigits(str) {
    var thaiDigits = '๐๑๒๓๔๕๖๗๘๙';
    return String(str || '').replace(/[๐-๙]/g, function (ch) {
      return String(thaiDigits.indexOf(ch));
    });
  }

  /**
   * แปลงข้อความประเภทบุคลากรและระดับตำแหน่งจากไฟล์ Excel/CSV เป็นรหัสมาตรฐานของระบบ
   */
  function resolveAccountAndPosition(accountRaw, positionRaw) {
    var accStr = normalizeThaiDigits(accountRaw).trim().toLowerCase();
    var posStr = normalizeThaiDigits(positionRaw).trim();
    var posLower = posStr.toLowerCase();
    var posCompact = posLower.replace(/\s+/g, '');

    var accountId = 'account16';
    if (
      accStr.indexOf('26') !== -1 ||
      accStr.indexOf('พนักงาน') !== -1 ||
      accStr === 'account26' ||
      (!accStr && (posStr.indexOf('พนักงานราชการ') !== -1 || posStr.indexOf('กลุ่มงาน') !== -1))
    ) {
      accountId = 'account26';
    }

    var acc = DATA.ACCOUNTS[accountId];
    // 1. ตรงกับ positionId โดยตรง เช่น a16_2, a26_2
    var exactById = acc.positions.find(function (p) {
      return p.id === posLower;
    });
    if (exactById) return { accountId: accountId, positionId: exactById.id };

    // 2. ระบุเป็นเลขลำดับ 1..7
    var seqNum = parseInt(posStr, 10);
    if (!isNaN(seqNum) && String(seqNum) === posStr && seqNum >= 1 && seqNum <= acc.positions.length) {
      return { accountId: accountId, positionId: acc.positions[seqNum - 1].id };
    }

    // 3. จับคู่คำสำคัญภาษาไทย (รองรับทั้งเลขไทย-อารบิก และช่องว่าง)
    if (accountId === 'account16') {
      if (posCompact.indexOf('15,600') !== -1 || posCompact.indexOf('15600') !== -1) {
        return { accountId: 'account16', positionId: 'a16_7' };
      }
      if (posCompact.indexOf('เชี่ยวชาญพิเศษ') !== -1 || posCompact.indexOf('คศ.5') !== -1 || posCompact.indexOf('ค.ศ.5') !== -1) {
        return { accountId: 'account16', positionId: 'a16_6' };
      }
      if (posCompact.indexOf('เชี่ยวชาญ') !== -1 || posCompact.indexOf('คศ.4') !== -1 || posCompact.indexOf('ค.ศ.4') !== -1) {
        return { accountId: 'account16', positionId: 'a16_5' };
      }

      var isChamnarnPiset =
        posCompact.indexOf('ชำนาญการพิเศษ') !== -1 ||
        posCompact.indexOf('คศ.3') !== -1 ||
        posCompact.indexOf('ค.ศ.3') !== -1;

      var isDeputySchool =
        posCompact.indexOf('รองผอ.สถานศึกษา') !== -1 ||
        posCompact.indexOf('รองผู้อำนวยการสถานศึกษา') !== -1 ||
        posCompact.indexOf('รองผอ.โรงเรียน') !== -1 ||
        posCompact.indexOf('รองผู้อำนวยการโรงเรียน') !== -1 ||
        (posCompact.indexOf('รอง') !== -1 && posCompact.indexOf('ผู้บริหารการศึกษา') === -1 && posCompact.indexOf('สพท') === -1);

      var isSchoolDirectorOrEduAdmin =
        posCompact.indexOf('ผู้บริหารการศึกษา') !== -1 ||
        posCompact.indexOf('ผอ.สพท') !== -1 ||
        (!isDeputySchool && (
          posCompact.indexOf('ผู้อำนวยการสถานศึกษา') !== -1 ||
          posCompact.indexOf('ผู้อำนวยการโรงเรียน') !== -1 ||
          posCompact.indexOf('ผอ.สถานศึกษา') !== -1 ||
          posCompact.indexOf('ผอ.โรงเรียน') !== -1 ||
          posCompact.indexOf('ผอ.') !== -1
        ));

      // ลำดับที่ 4 ต้องเป็นวิทยฐานะชำนาญการพิเศษ (คศ.3) เท่านั้น หากเป็น ผอ.ชำนาญการ (คศ.2) ให้ไปลำดับที่ 2!
      if (isChamnarnPiset && isSchoolDirectorOrEduAdmin) {
        return { accountId: 'account16', positionId: 'a16_4' };
      }
      if (isChamnarnPiset) {
        return { accountId: 'account16', positionId: 'a16_3' };
      }
      if (posCompact.indexOf('ชำนาญการ') !== -1 || posCompact.indexOf('คศ.2') !== -1 || posCompact.indexOf('ค.ศ.2') !== -1) {
        return { accountId: 'account16', positionId: 'a16_2' };
      }
      return { accountId: 'account16', positionId: 'a16_1' };
    } else {
      if (posCompact.indexOf('สากล') !== -1) return { accountId: 'account26', positionId: 'a26_7' };
      if (posCompact.indexOf('ระดับประเทศ') !== -1) return { accountId: 'account26', positionId: 'a26_6' };
      if (posCompact.indexOf('เชี่ยวชาญพิเศษ') !== -1) return { accountId: 'account26', positionId: 'a26_5' };
      if (posCompact.indexOf('เชี่ยวชาญเฉพาะ') !== -1) return { accountId: 'account26', positionId: 'a26_4' };
      if (posCompact.indexOf('วิชาชีพเฉพาะ') !== -1) return { accountId: 'account26', positionId: 'a26_3' };
      if (posCompact.indexOf('บริหารทั่วไป') !== -1 || posCompact.indexOf('ครูผู้สอน') !== -1 || posCompact.indexOf('ครู') !== -1) {
        return { accountId: 'account26', positionId: 'a26_2' };
      }
      return { accountId: 'account26', positionId: 'a26_1' };
    }
  }

  function normalizeDecorationCode(raw) {
    var s = String(raw || '').trim();
    if (!s || s === '-' || s === 'ไม่มี' || s === 'ยังไม่ได้รับ' || s.toUpperCase() === 'NONE') {
      return 'NONE';
    }
    var direct = DATA.getDecorationByCode(s);
    if (direct) return direct.code;
    // ตัดช่องว่างและจุดท้ายเพื่อให้จับคู่ได้แม้ผู้ใช้พิมพ์ขาดจุด เช่น "ต.ม" หรือ "ท.ช"
    var compact = s.replace(/\s+/g, '');
    var withDot = compact.endsWith('.') ? compact : compact + '.';
    var noDots = compact.replace(/\./g, '');
    var found = DATA.DECORATIONS.find(function (d) {
      return (
        d.code === compact ||
        d.code === withDot ||
        d.code.replace(/\./g, '') === noDots ||
        d.name === s ||
        s.indexOf(d.code) !== -1
      );
    });
    return found ? found.code : 'NONE';
  }

  function parseNumberSafe(val) {
    if (val === null || val === undefined || val === '') return '';
    var cleaned = String(val).replace(/,/g, '').trim();
    var num = parseFloat(cleaned);
    return isNaN(num) ? '' : num;
  }

  function parseBoolFlag(val) {
    var s = String(val || '').trim().toLowerCase();
    return s === '1' || s === 'true' || s === 'ใช่' || s === 'มี' || s === 'yes' || s === 'y';
  }

  /**
   * อ่านแถววัตถุดิบจากตาราง Excel/CSV แล้วแปลงเป็นอ็อบเจกต์มาตรฐาน
   */
  function mapSpreadsheetRow(row, index) {
    function pick(keys) {
      for (var i = 0; i < keys.length; i++) {
        if (row[keys[i]] !== undefined && row[keys[i]] !== null && String(row[keys[i]]).trim() !== '') {
          return row[keys[i]];
        }
      }
      return '';
    }

    var fullName = String(
      pick(['ชื่อ-สกุล', 'ชื่อ-นามสกุล', 'ชื่อสกุล', 'ชื่อ', 'name', 'full_name']) ||
        ('บุคลากรคนที่ ' + (index + 1))
    ).trim();

    var accountRaw = pick(['ประเภทบุคลากร', 'บัญชี', 'account', 'ประเภท']);
    var positionRaw = pick(['ตำแหน่ง/วิทยฐานะ', 'วิทยฐานะ/กลุ่มงาน', 'ระดับตำแหน่ง', 'ตำแหน่ง', 'วิทยฐานะ', 'position']);
    var resolved = resolveAccountAndPosition(accountRaw, positionRaw);

    var startDateStr = normalizeImportDate(
      pick(['วันบรรจุ/เริ่มจ้าง', 'วันบรรจุรับราชการ', 'วันบรรจุ', 'วันเริ่มจ้าง', 'start_date'])
    );
    var positionDateStr = normalizeImportDate(
      pick(['วันที่ได้วิทยฐานะ/ระดับนี้', 'วันที่ได้วิทยฐานะ', 'position_date'])
    );
    var salary = parseNumberSafe(pick(['เงินเดือนปัจจุบัน', 'เงินเดือน', 'salary']));
    var salaryThresholdDateStr = normalizeImportDate(
      pick(['วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3', 'วันที่เงินเดือนถึง คศ.3', 'วันที่ถึงขั้นต่ำ คศ.3', 'salary_date'])
    );
    var currentCode = normalizeDecorationCode(
      pick(['ชั้นตราเดิมล่าสุด', 'ชั้นตราเดิม', 'เครื่องราชฯ เดิม', 'current_tier'])
    );
    var lastGrantDateStr = normalizeImportDate(
      pick(['วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม', 'วันที่ได้รับชั้นตราเดิม', 'ปีที่ได้ชั้นตราเดิม', 'last_grant_date'])
    );
    var birthDateStr = normalizeImportDate(pick(['วันเกิด', 'วันเดือนปีเกิด', 'birth_date']));
    var retireYearRaw = parseNumberSafe(pick(['ปีเกษียณ (พ.ศ.)', 'ปีเกษียณ', 'retirement_year']));
    var disciplinePenalty = parseInt(pick(['โทษวินัย (ครั้ง)', 'โทษวินัย', 'discipline_penalty']), 10) || 0;
    var evalPenalty = parseInt(pick(['ผลประเมินต่ำกว่าดี (ปี)', 'ประเมินต่ำกว่าดี', 'eval_penalty']), 10) || 0;
    var hasDisqualification = parseBoolFlag(pick(['ลักษณะต้องห้ามข้อ 12', 'ต้องห้ามข้อ 12', 'disqualified']));

    return {
      rowNo: index + 1,
      fullName: fullName,
      rawPositionLabel: String(positionRaw || '').trim(),
      accountId: resolved.accountId,
      positionId: resolved.positionId,
      startDateStr: startDateStr,
      positionDateStr: positionDateStr,
      salary: salary,
      salaryThresholdDateStr: salaryThresholdDateStr,
      currentCode: currentCode,
      lastGrantDateStr: lastGrantDateStr,
      birthDateStr: birthDateStr,
      retirementYearBE: retireYearRaw || null,
      disciplinePenalty: disciplinePenalty,
      evalPenalty: evalPenalty,
      hasDisqualification: hasDisqualification,
    };
  }

  /**
   * ประเมินรายชื่อทั้งหมดในชุดข้อมูลสำหรับปี พ.ศ. ที่เลือก
   */
  function evaluateBatchRecords(records, checkYearBE) {
    return records.map(function (rec) {
      var input = {
        accountId: rec.accountId,
        positionId: rec.positionId,
        startDateStr: rec.startDateStr,
        positionDateStr: rec.positionDateStr,
        salary: rec.salary,
        salaryThresholdDateStr: rec.salaryThresholdDateStr,
        currentCode: rec.currentCode,
        lastGrantDateStr: rec.lastGrantDateStr,
        checkYearBE: checkYearBE,
        birthDateStr: rec.birthDateStr,
        retirementYearBE: rec.retirementYearBE,
        disciplinePenalty: rec.disciplinePenalty,
        evalPenalty: rec.evalPenalty,
        hasDisqualification: rec.hasDisqualification,
      };
      var result = ENGINE.evaluateEligibility(input);
      return {
        record: rec,
        result: result,
      };
    });
  }

  /**
   * ชุดข้อมูลจำลองทั้งโรงเรียน (8 รายชื่อ ครอบคลุมทั้ง บัญชี 16 และ บัญชี 26)
   */
  function getDemoSchoolRows() {
    return [
      {
        'ชื่อ-สกุล': 'นายสมชาย รักเรียน',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'คศ.1',
        'วันบรรจุ/เริ่มจ้าง': '15/05/2564',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '15/05/2566',
        'เงินเดือนปัจจุบัน': 21500,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '',
        'ชั้นตราเดิมล่าสุด': 'ยังไม่ได้รับ',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '',
        'วันเกิด': '10/04/2540',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นางสาวกานดา พัฒนาการ',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'ชำนาญการ (คศ.2)',
        'วันบรรจุ/เริ่มจ้าง': '01/05/2561',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/04/2566',
        'เงินเดือนปัจจุบัน': 34520,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '01/04/2563',
        'ชั้นตราเดิมล่าสุด': 'ต.ช.',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '28/07/2567',
        'วันเกิด': '22/08/2536',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นางวิไลพร ใจดี',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'ชำนาญการ (คศ.2)',
        'วันบรรจุ/เริ่มจ้าง': '10/05/2558',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/10/2563',
        'เงินเดือนปัจจุบัน': 38900,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '01/04/2564',
        'ชั้นตราเดิมล่าสุด': 'ท.ม.',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '28/07/2567',
        'วันเกิด': '14/02/2532',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นายประสิทธิ์ วิชาการ',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'ชำนาญการพิเศษ (ครู คศ.3)',
        'วันบรรจุ/เริ่มจ้าง': '01/05/2556',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/04/2568',
        'เงินเดือนปัจจุบัน': 45200,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '',
        'ชั้นตราเดิมล่าสุด': 'ต.ช.',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '28/07/2567',
        'วันเกิด': '05/06/2530',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'ว่าที่ ร.ต.สมศักดิ์ บริหารดี',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'ผู้อำนวยการสถานศึกษา ชำนาญการพิเศษ',
        'วันบรรจุ/เริ่มจ้าง': '01/05/2535',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/10/2558',
        'เงินเดือนปัจจุบัน': 58390,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '01/04/2566',
        'ชั้นตราเดิมล่าสุด': 'ท.ช.',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '28/07/2563',
        'วันเกิด': '15/03/2510',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นางสุภาวดี เชี่ยวชาญยิ่ง',
        'ประเภทบุคลากร': 'บัญชี 16',
        'ตำแหน่ง/วิทยฐานะ': 'เชี่ยวชาญ (คศ.4)',
        'วันบรรจุ/เริ่มจ้าง': '15/05/2548',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/10/2565',
        'เงินเดือนปัจจุบัน': 61200,
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '',
        'ชั้นตราเดิมล่าสุด': 'ท.ช.',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '28/07/2566',
        'วันเกิด': '19/07/2522',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นางสาวณัฐธิดา สอนดี',
        'ประเภทบุคลากร': 'บัญชี 26',
        'ตำแหน่ง/วิทยฐานะ': 'กลุ่มงานบริหารทั่วไป (ครูผู้สอน)',
        'วันบรรจุ/เริ่มจ้าง': '01/05/2564',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/05/2564',
        'เงินเดือนปัจจุบัน': '',
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '',
        'ชั้นตราเดิมล่าสุด': 'ยังไม่ได้รับ',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '',
        'วันเกิด': '12/11/2539',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
      {
        'ชื่อ-สกุล': 'นายธนพล ช่างเทคนิค',
        'ประเภทบุคลากร': 'บัญชี 26',
        'ตำแหน่ง/วิทยฐานะ': 'กลุ่มงานบริการ / เทคนิค',
        'วันบรรจุ/เริ่มจ้าง': '01/10/2565',
        'วันที่ได้วิทยฐานะ/ระดับนี้': '01/10/2565',
        'เงินเดือนปัจจุบัน': '',
        'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3': '',
        'ชั้นตราเดิมล่าสุด': 'ยังไม่ได้รับ',
        'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม': '',
        'วันเกิด': '03/01/2541',
        'ปีเกษียณ (พ.ศ.)': '',
        'โทษวินัย (ครั้ง)': 0,
        'ผลประเมินต่ำกว่าดี (ปี)': 0,
        'ลักษณะต้องห้ามข้อ 12': 'ไม่มี',
      },
    ];
  }

  // ==================== Browser UI Binding ====================
  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function initBatchUI() {
    if (typeof document === 'undefined') return;

    var elCheckYear = document.getElementById('batch-check-year');
    var elFileInput = document.getElementById('batch-file-input');
    var elDropZone = document.getElementById('batch-drop-zone');
    var elBtnTemplate = document.getElementById('btn-download-template');
    var elBtnDemo = document.getElementById('btn-load-demo-school');
    var elBtnClear = document.getElementById('btn-clear-batch');
    var elBtnExportExcel = document.getElementById('btn-export-batch-excel');
    var elBtnPrintBatch = document.getElementById('btn-print-batch');
    var elFilterStatus = document.getElementById('batch-filter-status');
    var elFilterAccount = document.getElementById('batch-filter-account');
    var elSearch = document.getElementById('batch-search-input');
    var elTableBody = document.getElementById('batch-table-body');
    var elEmptyState = document.getElementById('batch-empty-state');
    var elResultsSection = document.getElementById('batch-results-section');
    var elFileStatus = document.getElementById('batch-file-status');
    var elErrorBox = document.getElementById('batch-error-box');
    var elErrorText = document.getElementById('batch-error-text');

    var elKpiTotal = document.getElementById('kpi-total');
    var elKpiEligible = document.getElementById('kpi-eligible');
    var elKpiEligibleDetail = document.getElementById('kpi-eligible-detail');
    var elKpiNotYet = document.getElementById('kpi-not-yet');
    var elKpiOther = document.getElementById('kpi-other');
    var elPrintBatchYear = document.getElementById('print-batch-year');
    var elPrintBatchDate = document.getElementById('print-batch-date');

    if (!elCheckYear || !elTableBody) return;

    // เติมปี พ.ศ. ให้ dropdown
    var now = new Date();
    var defaultYear = now.getFullYear() + 543 + (now.getMonth() > 6 || (now.getMonth() === 6 && now.getDate() > 28) ? 1 : 0);
    var yearOptions = '';
    for (var y = Math.min(2567, defaultYear - 2); y <= defaultYear + 10; y++) {
      yearOptions += '<option value="' + y + '"' + (y === defaultYear ? ' selected' : '') + '>พ.ศ. ' + y + '</option>';
    }
    elCheckYear.innerHTML = yearOptions;

    function showBatchError(msg) {
      if (!msg) {
        elErrorBox.classList.add('hidden');
        elErrorText.textContent = '';
      } else {
        elErrorText.textContent = msg;
        elErrorBox.classList.remove('hidden');
      }
    }

    function notify(msg) {
      if (typeof global.showRDToast === 'function') {
        global.showRDToast(msg);
      }
    }

    function recomputeAndRender() {
      var yr = parseInt(elCheckYear.value, 10) || defaultYear;
      evaluatedRows = evaluateBatchRecords(rawRecords, yr);
      if (elPrintBatchYear) elPrintBatchYear.textContent = 'ประจำปี พ.ศ. ' + yr;
      if (elPrintBatchDate) elPrintBatchDate.textContent = ENGINE.formatThaiDate(new Date(), true);

      if (evaluatedRows.length === 0) {
        elEmptyState.classList.remove('hidden');
        elResultsSection.classList.add('hidden');
        elBtnExportExcel.disabled = true;
        elBtnPrintBatch.disabled = true;
        return;
      }

      elEmptyState.classList.add('hidden');
      elResultsSection.classList.remove('hidden');
      elBtnExportExcel.disabled = false;
      elBtnPrintBatch.disabled = false;

      // อัปเดต KPI
      var total = evaluatedRows.length;
      var eligibleCount = 0;
      var sashCount = 0;
      var nonSashCount = 0;
      var notYetCount = 0;
      var otherCount = 0;

      evaluatedRows.forEach(function (item) {
        var st = item.result.status;
        if (st === 'eligible') {
          eligibleCount++;
          if (item.result.targetDec && item.result.targetDec.isSash) sashCount++;
          else nonSashCount++;
        } else if (st === 'not_yet' || st === 'incomplete') {
          notYetCount++;
        } else {
          otherCount++;
        }
      });

      elKpiTotal.textContent = total.toLocaleString('th-TH');
      elKpiEligible.textContent = eligibleCount.toLocaleString('th-TH');
      elKpiEligibleDetail.textContent = 'สายสะพาย ' + sashCount + ' • ต่ำกว่าสายสะพาย ' + nonSashCount;
      elKpiNotYet.textContent = notYetCount.toLocaleString('th-TH');
      elKpiOther.textContent = otherCount.toLocaleString('th-TH');

      renderFilteredTable();
    }

    function renderFilteredTable() {
      var statusFilter = elFilterStatus.value;
      var accFilter = elFilterAccount.value;
      var q = (elSearch.value || '').trim().toLowerCase();

      var filtered = evaluatedRows.filter(function (item) {
        var r = item.result;
        var rec = item.record;
        if (accFilter !== 'all' && r.account.id !== accFilter) return false;
        if (statusFilter === 'eligible' && r.status !== 'eligible') return false;
        if (statusFilter === 'sash' && !(r.status === 'eligible' && r.targetDec && r.targetDec.isSash)) return false;
        if (statusFilter === 'not_yet' && r.status !== 'not_yet' && r.status !== 'incomplete') return false;
        if (statusFilter === 'max_or_disq' && r.status !== 'max_reached' && r.status !== 'disqualified') return false;

        if (q) {
          var hay = (
            rec.fullName + ' ' +
            r.position.shortLabel + ' ' +
            (r.currentDec ? r.currentDec.code : '') + ' ' +
            (r.targetDec ? r.targetDec.code : '')
          ).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        elTableBody.innerHTML =
          '<tr><td colspan="8" class="py-8 text-center text-xs sm:text-sm text-slate-400">ไม่พบรายชื่อที่ตรงตามเงื่อนไขตัวกรอง</td></tr>';
        return;
      }

      elTableBody.innerHTML = filtered
        .map(function (item, i) {
          var rec = item.record;
          var r = item.result;

          var badge = '';
          if (r.status === 'eligible') {
            badge = '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold"><i class="fa-solid fa-check"></i> มีสิทธิเสนอขอ</span>';
          } else if (r.status === 'max_reached') {
            badge = '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold"><i class="fa-solid fa-trophy"></i> ได้รับสูงสุดแล้ว</span>';
          } else if (r.status === 'disqualified') {
            badge = '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold"><i class="fa-solid fa-ban"></i> ต้องห้ามข้อ 12</span>';
          } else if (r.status === 'incomplete') {
            badge = '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[11px] font-bold"><i class="fa-solid fa-circle-question"></i> ข้อมูลไม่ครบ</span>';
          } else {
            badge = '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold"><i class="fa-solid fa-clock"></i> ยังไม่ครบเกณฑ์</span>';
          }

          var targetText = r.status === 'max_reached'
            ? '<span class="text-slate-400 text-xs">ครบเกณฑ์สูงสุด</span>'
            : (r.targetDec
              ? '<div class="font-extrabold text-navy-900">' + escapeHTML(r.targetDec.code) + (r.targetDec.isSash ? ' <span class="px-1 py-0.5 rounded bg-gold-200 text-gold-900 text-[9px] font-bold">สายสะพาย</span>' : '') + '</div><div class="text-[10px] text-slate-500">' + escapeHTML(r.targetDec.name) + '</div>'
              : '-');

          var noteText = '';
          if (r.status === 'eligible') {
            noteText = r.isJumpTier ? 'ขอข้ามชั้นตาม' + r.account.code : 'คุณสมบัติครบถ้วน';
          } else if (r.status === 'max_reached') {
            noteText = 'ถึงเพดานตำแหน่งปัจจุบัน (' + r.position.maxCode + ')';
          } else {
            var failed = r.checks.find(function (c) { return !c.passed; });
            noteText = failed ? failed.title : (r.warnings[0] || r.statusSubtitle);
            if (r.projectedYearBE) {
              noteText += ' (คาดว่าครบปี พ.ศ. ' + r.projectedYearBE + ')';
            }
          }

          return (
            '<tr class="border-b border-slate-100 hover:bg-slate-50/80 transition align-top">' +
            '<td class="py-2.5 px-3 text-center text-xs font-semibold text-slate-500">' + (i + 1) + '</td>' +
            '<td class="py-2.5 px-3"><div class="text-xs sm:text-sm font-bold text-slate-800">' + escapeHTML(rec.fullName) + '</div><div class="text-[10px] text-slate-500">' + escapeHTML(r.account.code) + '</div></td>' +
            '<td class="py-2.5 px-3 text-xs text-slate-700">' + escapeHTML(r.position.shortLabel) + '</td>' +
            '<td class="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">' + escapeHTML(r.serviceDiffText) + '</td>' +
            '<td class="py-2.5 px-3 text-xs font-semibold text-slate-700 whitespace-nowrap">' + (r.currentDec ? escapeHTML(r.currentDec.code) : '<span class="text-slate-400">ยังไม่ได้รับ</span>') + '</td>' +
            '<td class="py-2.5 px-3 whitespace-nowrap">' + targetText + '</td>' +
            '<td class="py-2.5 px-3 whitespace-nowrap">' + badge + '</td>' +
            '<td class="py-2.5 px-3 text-[11px] text-slate-600 leading-relaxed min-w-[180px]">' + escapeHTML(noteText) + '</td>' +
            '</tr>'
          );
        })
        .join('');
    }

    function handleFileUpload(file) {
      showBatchError('');
      if (!file) return;
      if (typeof global.XLSX === 'undefined') {
        showBatchError('ไม่สามารถโหลดไลบรารีอ่านไฟล์ Excel (SheetJS) ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วรีเฟรชหน้าเว็บ');
        return;
      }

      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var data = new Uint8Array(ev.target.result);
          var wb = global.XLSX.read(data, { type: 'array', cellDates: false });
          var firstSheetName = wb.SheetNames[0];
          var ws = wb.Sheets[firstSheetName];
          var jsonRows = global.XLSX.utils.sheet_to_json(ws, { defval: '' });

          if (!jsonRows || jsonRows.length === 0) {
            showBatchError('ไม่พบข้อมูลรายชื่อในไฟล์ที่อัปโหลด กรุณาตรวจสอบว่ามีหัวตารางและข้อมูลในชีตแรก');
            return;
          }

          rawRecords = jsonRows.map(mapSpreadsheetRow);
          elFileStatus.textContent = 'โหลดไฟล์ "' + file.name + '" สำเร็จ (' + rawRecords.length + ' รายชื่อ)';
          recomputeAndRender();
          notify('นำเข้าและคัดกรองรายชื่อสำเร็จ ' + rawRecords.length + ' รายการ');
        } catch (err) {
          showBatchError('ไม่สามารถอ่านไฟล์ได้ กรุณาใช้ไฟล์แม่แบบ .xlsx หรือ .csv ที่ถูกต้อง (' + err.message + ')');
        }
      };
      reader.onerror = function () {
        showBatchError('เกิดข้อผิดพลาดระหว่างการอ่านไฟล์จากเครื่อง');
      };
      reader.readAsArrayBuffer(file);
    }

    function downloadTemplateExcel() {
      if (typeof global.XLSX === 'undefined') {
        showBatchError('ไม่สามารถโหลดไลบรารีสร้างไฟล์ Excel ได้ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
        return;
      }
      var wb = global.XLSX.utils.book_new();
      var wsData = global.XLSX.utils.json_to_sheet(getDemoSchoolRows());
      wsData['!cols'] = [
        { wch: 26 }, { wch: 14 }, { wch: 32 }, { wch: 16 }, { wch: 18 },
        { wch: 14 }, { wch: 22 }, { wch: 16 }, { wch: 18 }, { wch: 14 },
        { wch: 14 }, { wch: 14 }, { wch: 18 }, { wch: 16 },
      ];
      global.XLSX.utils.book_append_sheet(wb, wsData, 'รายชื่อบุคลากร');

      var guideRows = [
        { 'คอลัมน์': 'ชื่อ-สกุล', 'คำอธิบาย': 'คำนำหน้า ชื่อ และนามสกุลบุคลากร', 'ตัวอย่าง': 'นางสาวกานดา พัฒนาการ' },
        { 'คอลัมน์': 'ประเภทบุคลากร', 'คำอธิบาย': 'ระบุ "บัญชี 16" (ข้าราชการครูฯ) หรือ "บัญชี 26" (พนักงานราชการ)', 'ตัวอย่าง': 'บัญชี 16 / บัญชี 26' },
        { 'คอลัมน์': 'ตำแหน่ง/วิทยฐานะ', 'คำอธิบาย': 'ระบุชื่อวิทยฐานะ/กลุ่มงาน เช่น คศ.1, คศ.2, ชำนาญการพิเศษ, ผอ.สถานศึกษา, เชี่ยวชาญ, กลุ่มงานบริหารทั่วไป (ครูผู้สอน) หรือระบุเลขลำดับ 1-7', 'ตัวอย่าง': 'ชำนาญการ (คศ.2)' },
        { 'คอลัมน์': 'วันบรรจุ/เริ่มจ้าง', 'คำอธิบาย': 'รูปแบบ วว/ดด/ปปปป (พ.ศ.) หรือ YYYY-MM-DD (ค.ศ.)', 'ตัวอย่าง': '15/05/2564' },
        { 'คอลัมน์': 'เงินเดือนปัจจุบัน', 'คำอธิบาย': 'เฉพาะบัญชี 16 (ใช้เช็ค คศ.2 >= 19,860 บ. และ ผอ. คศ.3 >= 58,390 บ.)', 'ตัวอย่าง': '34520' },
        { 'คอลัมน์': 'วันที่เงินเดือนถึงขั้นต่ำ/ขั้นสูง คศ.3', 'คำอธิบาย': 'จำเป็นสำหรับครู คศ.2 ที่ได้ ท.ม. แล้วจะขอ ท.ช. (ครบ 5 ปี)', 'ตัวอย่าง': '01/04/2563' },
        { 'คอลัมน์': 'ชั้นตราเดิมล่าสุด', 'คำอธิบาย': 'ระบุอักษรย่อ เช่น บ.ม., บ.ช., ต.ม., ต.ช., ท.ม., ท.ช., ป.ม. หรือ "ยังไม่ได้รับ"', 'ตัวอย่าง': 'ต.ช.' },
        { 'คอลัมน์': 'วันที่/ปี พ.ศ. ที่ได้รับชั้นตราเดิม', 'คำอธิบาย': 'ระบุวันที่ 28/07/2567 หรือระบุเฉพาะปี พ.ศ. 4 หลัก เช่น 2567', 'ตัวอย่าง': '28/07/2567' },
        { 'คอลัมน์': 'วันเกิด / ปีเกษียณ (พ.ศ.)', 'คำอธิบาย': 'จำเป็นสำหรับ ผอ.สถานศึกษา/ผู้บริหาร คศ.3 ขอ ป.ม. ในปีเกษียณ', 'ตัวอย่าง': '15/03/2510' },
      ];
      var wsGuide = global.XLSX.utils.json_to_sheet(guideRows);
      wsGuide['!cols'] = [{ wch: 30 }, { wch: 64 }, { wch: 24 }];
      global.XLSX.utils.book_append_sheet(wb, wsGuide, 'คำแนะนำการกรอก');

      global.XLSX.writeFile(wb, 'แม่แบบตรวจสิทธิเครื่องราชอิสริยาภรณ์_บัญชี16_26.xlsx');
      notify('ดาวน์โหลดไฟล์แม่แบบ Excel (.xlsx) เรียบร้อยแล้ว');
    }

    function exportBatchToExcel() {
      if (evaluatedRows.length === 0 || typeof global.XLSX === 'undefined') return;
      var yr = parseInt(elCheckYear.value, 10) || defaultYear;

      function toExportObj(item, idx) {
        var rec = item.record;
        var r = item.result;
        var failed = r.checks.find(function (c) { return !c.passed; });
        return {
          'ลำดับ': idx + 1,
          'ชื่อ-สกุล': rec.fullName,
          'บัญชี': r.account.code,
          'ตำแหน่ง/วิทยฐานะ': r.position.shortLabel,
          'อายุงานถึง 28 พ.ค.': r.serviceDiffText,
          'ชั้นตราเดิม': r.currentDec ? r.currentDec.code : 'ยังไม่ได้รับ',
          'ชั้นตราเป้าหมาย/ที่เสนอขอ': r.status === 'max_reached' ? '-' : (r.targetDec ? r.targetDec.code : '-'),
          'ชื่อเต็มชั้นตราเป้าหมาย': r.status === 'max_reached' ? 'ได้รับสูงสุดแล้ว' : (r.targetDec ? r.targetDec.name : '-'),
          'ประเภทชั้นตรา': r.status === 'max_reached' ? '-' : (r.targetDec && r.targetDec.isSash ? 'ชั้นสายสะพาย' : 'ชั้นต่ำกว่าสายสะพาย'),
          'ผลการตรวจสอบ': r.statusTitle,
          'ปี พ.ศ. ที่คาดว่าครบเกณฑ์': r.projectedYearBE || '-',
          'หมายเหตุ': r.status === 'eligible'
            ? (r.isJumpTier ? 'ขอข้ามชั้นตาม' + r.account.code : 'ครบเกณฑ์เสนอขอ')
            : (failed ? failed.title : (r.warnings[0] || r.statusSubtitle)),
        };
      }

      var eligibleOnly = evaluatedRows.filter(function (x) { return x.result.status === 'eligible'; });
      var wb = global.XLSX.utils.book_new();

      var wsEligible = global.XLSX.utils.json_to_sheet(
        eligibleOnly.length > 0
          ? eligibleOnly.map(toExportObj)
          : [{ 'แจ้งเตือน': 'ไม่มีรายชื่อที่ครบเกณฑ์เสนอขอในปี พ.ศ. ' + yr }]
      );
      wsEligible['!cols'] = [
        { wch: 8 }, { wch: 26 }, { wch: 12 }, { wch: 30 }, { wch: 18 },
        { wch: 12 }, { wch: 16 }, { wch: 28 }, { wch: 18 }, { wch: 32 }, { wch: 16 }, { wch: 34 },
      ];
      global.XLSX.utils.book_append_sheet(wb, wsEligible, 'ผู้มีสิทธิเสนอขอ_' + yr);

      var wsAll = global.XLSX.utils.json_to_sheet(evaluatedRows.map(toExportObj));
      wsAll['!cols'] = wsEligible['!cols'];
      global.XLSX.utils.book_append_sheet(wb, wsAll, 'ผลตรวจสอบทั้งหมด_' + yr);

      global.XLSX.writeFile(wb, 'ผลคัดกรองสิทธิเครื่องราชอิสริยาภรณ์_พศ' + yr + '.xlsx');
      notify('ส่งออกผลคัดกรองเป็นไฟล์ Excel (.xlsx) เรียบร้อยแล้ว');
    }

    // Bindings
    elBtnTemplate.addEventListener('click', downloadTemplateExcel);
    elBtnDemo.addEventListener('click', function () {
      showBatchError('');
      rawRecords = getDemoSchoolRows().map(mapSpreadsheetRow);
      elFileStatus.textContent = 'โหลดชุดข้อมูลจำลองทั้งโรงเรียน (' + rawRecords.length + ' รายชื่อ)';
      recomputeAndRender();
      notify('โหลดรายชื่อตัวอย่างทั้งโรงเรียน (8 รายชื่อ) เรียบร้อยแล้ว');
    });
    elBtnClear.addEventListener('click', function () {
      showBatchError('');
      rawRecords = [];
      evaluatedRows = [];
      elFileInput.value = '';
      elFileStatus.textContent = 'ยังไม่ได้อัปโหลดไฟล์';
      recomputeAndRender();
      notify('ล้างข้อมูลตารางคัดกรองแล้ว');
    });

    elFileInput.addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) {
        handleFileUpload(e.target.files[0]);
      }
    });

    elDropZone.addEventListener('dragover', function (e) {
      e.preventDefault();
      elDropZone.classList.add('border-navy-600', 'bg-navy-50/70');
    });
    elDropZone.addEventListener('dragleave', function () {
      elDropZone.classList.remove('border-navy-600', 'bg-navy-50/70');
    });
    elDropZone.addEventListener('drop', function (e) {
      e.preventDefault();
      elDropZone.classList.remove('border-navy-600', 'bg-navy-50/70');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFileUpload(e.dataTransfer.files[0]);
      }
    });

    elCheckYear.addEventListener('change', recomputeAndRender);
    elFilterStatus.addEventListener('change', renderFilteredTable);
    elFilterAccount.addEventListener('change', renderFilteredTable);
    elSearch.addEventListener('input', renderFilteredTable);
    elBtnExportExcel.addEventListener('click', exportBatchToExcel);
    elBtnPrintBatch.addEventListener('click', function () {
      document.body.classList.add('printing-batch');
      window.print();
    });
  }

  global.RD_BATCH = {
    normalizeImportDate: normalizeImportDate,
    resolveAccountAndPosition: resolveAccountAndPosition,
    normalizeDecorationCode: normalizeDecorationCode,
    mapSpreadsheetRow: mapSpreadsheetRow,
    evaluateBatchRecords: evaluateBatchRecords,
    getDemoSchoolRows: getDemoSchoolRows,
    initBatchUI: initBatchUI,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_BATCH;
  } else if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBatchUI);
    } else {
      initBatchUI();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
