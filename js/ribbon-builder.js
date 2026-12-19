/**
 * ตัวออกแบบแพรแถบย่อแบบโต้ตอบ (Interactive Ribbon Rack Builder) & ตัวส่งออกภาพ HD PNG ส่งร้าน
 * รองรับ:
 * 1. คัดกรองแพรแถบที่ประดับได้จริงจากข้อมูลหน้าตรวจสอบสิทธิ + ปีเกิด + เหรียญจักรพรรดิมาลา (ร.จ.พ.)
 * 2. ลากวางจากคลัง (Drag & Drop "เลื่อนมาสร้าง") หรือคลิกเพิ่ม/สลับตำแหน่งบนมือถือ
 * 3. จัดเรียงอัตโนมัติตามลำดับเกียรติ สลค. หรือปรับเรียงเองพร้อมแจ้งเตือนหากผิดลำดับ
 * 4. ส่งออกเฉพาะภาพแถบแพรย่อระดับ HD PNG (เลือก 3 หรือ 4 ช่อง/แถว, พื้นขาวหรือโปร่งใส)
 */

(function (global) {
  'use strict';

  var DATA = global.RD_DATA || (typeof require === 'function' ? require('./decorations.js') : null);
  var COMM = global.RD_COMMEMORATIVE || (typeof require === 'function' ? require('./commemorative.js') : null);
  var ENGINE = global.RD_ENGINE || (typeof require === 'function' ? require('./rules-engine.js') : null);

  var state = {
    rackIds: [],
    colsPerRow: 3,       // ค่าเริ่มต้น 3 ช่องต่อแถว (สามารถสลับเป็น 4 ช่องได้)
    topAlign: 'center',  // 'center' หรือ 'left'
    autoSort: true,      // จัดเรียงตามลำดับเกียรติ สลค. อัตโนมัติ
    bgMode: 'white',     // 'white' หรือ 'transparent'
    paletteTab: 'eligible', // 'eligible' | 'royal' | 'commemorative'
    birthYearBE: null,
    birthDateStr: '',
    currentCode: 'NONE',
    startDateStr: '',
    hasRjp: false,
    userCustomized: false,
    selectedIndex: null,
    dragSource: null,    // { type: 'palette'|'rack', id, index }
    initializedFromForm: false,
  };

  /**
   * แบ่งรายการแพรแถบเป็นแถวตาม colsPerRow (แถวบนสุดอาจมีน้อยกว่า colsPerRow ตามธรรมเนียมราชการ)
   * ตัวอย่าง: 7 ชิ้น แบบ 3 ช่อง/แถว => แถวบน 1 ชิ้น, แถวกลาง 3 ชิ้น, แถวล่าง 3 ชิ้น
   */
  function splitIntoRows(items, colsPerRow) {
    var list = (items || []).slice();
    var cols = colsPerRow === 4 ? 4 : 3;
    if (list.length === 0) return [];
    var rows = [];
    var rem = list.length % cols;
    var idx = 0;
    if (rem > 0) {
      rows.push(list.slice(0, rem));
      idx = rem;
    }
    while (idx < list.length) {
      rows.push(list.slice(idx, idx + cols));
      idx += cols;
    }
    return rows;
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function notify(msg) {
    if (typeof global.showRDToast === 'function') {
      global.showRDToast(msg);
    }
  }

  /**
   * ดึงข้อมูลจากฟอร์มหน้าแรก (ชั้นตราเดิมล่าสุด, วันเกิด, วันบรรจุ) มาซิงก์กับหน้าออกแบบแพรแถบ
   */
  function syncFromMainForm(applyRecommendedRack) {
    if (typeof document === 'undefined') return;
    var elTier = document.getElementById('input-current-tier');
    var elBirth = document.getElementById('input-birth-date');
    var elStart = document.getElementById('input-start-date');

    state.currentCode = elTier ? elTier.value : 'NONE';
    state.startDateStr = elStart ? elStart.value : '';
    state.birthDateStr = elBirth ? elBirth.value : '';

    var bd = state.birthDateStr && ENGINE ? ENGINE.parseISODate(state.birthDateStr) : null;
    if (bd) {
      state.birthYearBE = bd.getFullYear() + 543;
    }

    var elBuilderBirthYear = document.getElementById('rb-birth-year');
    if (elBuilderBirthYear) {
      elBuilderBirthYear.value = state.birthYearBE || '';
    }

    var evalRes = getEligibilityResult();
    if (applyRecommendedRack === true || (!state.userCustomized && applyRecommendedRack === 'auto')) {
      state.rackIds = COMM.buildFullRowRack(evalRes, state.colsPerRow);
      if (applyRecommendedRack === true) state.userCustomized = false;
    }
    state.initializedFromForm = true;
    renderAll();
  }

  function getEligibilityResult() {
    var elCheckYear = document.getElementById('input-check-year');
    var checkYearBE = elCheckYear ? parseInt(elCheckYear.value, 10) : (new Date().getFullYear() + 543);
    return COMM.evaluateWearableRibbons({
      currentCode: state.currentCode,
      birthDateStr: state.birthDateStr,
      birthYearBE: state.birthYearBE,
      startDateStr: state.startDateStr,
      hasRjp: state.hasRjp,
      checkYearBE: checkYearBE,
    });
  }

  function addItemToRack(itemId, insertAtIndex) {
    var item = COMM.getCatalogItemById(itemId);
    if (!item) return;
    if (state.rackIds.indexOf(itemId) !== -1) {
      notify('มี "' + item.code + '" อยู่ในแผงแพรแถบแล้ว');
      return;
    }

    state.userCustomized = true;
    if (typeof insertAtIndex === 'number' && !state.autoSort && insertAtIndex >= 0 && insertAtIndex <= state.rackIds.length) {
      state.rackIds.splice(insertAtIndex, 0, itemId);
    } else {
      state.rackIds.push(itemId);
    }

    if (state.autoSort) {
      state.rackIds = COMM.sortRackItemsByPrecedence(state.rackIds);
    }
    renderAll();
  }

  function removeItemFromRack(itemId) {
    state.userCustomized = true;
    state.rackIds = state.rackIds.filter(function (id) {
      return id !== itemId;
    });
    if (state.selectedIndex !== null && state.selectedIndex >= state.rackIds.length) {
      state.selectedIndex = state.rackIds.length > 0 ? state.rackIds.length - 1 : null;
    }
    renderAll();
  }

  function moveRackItem(index, delta) {
    var target = index + delta;
    if (target < 0 || target >= state.rackIds.length) return;
    state.userCustomized = true;
    if (state.autoSort) {
      state.autoSort = false;
      var elAuto = document.getElementById('rb-auto-sort');
      if (elAuto) elAuto.checked = false;
      notify('สลับเป็นโหมดเรียงลำดับเองชั่วคราว');
    }
    var tmp = state.rackIds[index];
    state.rackIds[index] = state.rackIds[target];
    state.rackIds[target] = tmp;
    if (state.selectedIndex === index) {
      state.selectedIndex = target;
    }
    renderAll();
  }

  function swapOrMoveRackItems(fromIndex, toIndex) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= state.rackIds.length || toIndex >= state.rackIds.length) {
      return;
    }
    state.userCustomized = true;
    if (state.autoSort) {
      state.autoSort = false;
      var elAuto = document.getElementById('rb-auto-sort');
      if (elAuto) elAuto.checked = false;
      notify('สลับเป็นโหมดเรียงลำดับเอง (สามารถกดปุ่มจัดเรียงตามระเบียบ สลค. กลับได้ตลอดเวลา)');
    }
    var moved = state.rackIds.splice(fromIndex, 1)[0];
    state.rackIds.splice(toIndex, 0, moved);
    state.selectedIndex = toIndex;
    renderAll();
  }

  function renderAll() {
    var evalRes = getEligibilityResult();
    renderEligibilityBanner(evalRes);
    renderRackPreview(evalRes);
    renderPalette(evalRes);
    renderBirthBracketsTable();
  }

  function renderBirthBracketsTable() {
    var elTbody = document.getElementById('rb-birth-table-body');
    if (!elTbody || !COMM.BIRTH_YEAR_BRACKETS) return;

    elTbody.innerHTML = COMM.BIRTH_YEAR_BRACKETS.map(function (br) {
      var sim = COMM.evaluateWearableRibbons({ birthYearBE: br.sampleYear });
      var isMatched =
        state.birthYearBE &&
        ((br.sampleYear === 2500 && state.birthYearBE <= 2500) ||
          (br.sampleYear > 2500 && state.birthYearBE <= br.sampleYear && state.birthYearBE >= (br.startMedalYear === 2503 ? 2501 : br.startMedalYear - 5)));

      var rows4 = Math.ceil(sim.eligibleCommemorativeCount / 4);
      var rowRec = sim.eligibleCommemorativeCount <= 8
        ? rows4 + ' แถว (4 ช่อง/แถว)'
        : rows4 + ' แถว (4 ช่อง/แถว) หรือชุดกระชับ 8 / 12 ชิ้น';

      return (
        '<tr class="border-b border-ivory-200 hover:bg-ivory-50/80 transition ' + (isMatched ? 'bg-gold-50/60' : '') + '">' +
        '<td class="py-2.5 px-3 text-xs font-bold text-navy-900 whitespace-nowrap">' + escapeHTML(br.label) + '</td>' +
        '<td class="py-2.5 px-3 text-center text-xs font-extrabold text-navy-700">' + sim.eligibleCommemorativeCount + ' เหรียญ</td>' +
        '<td class="py-2.5 px-3 text-xs text-slate-600">' + escapeHTML(br.note) + '</td>' +
        '<td class="py-2.5 px-3 text-center text-[11px] text-slate-600">' + escapeHTML(rowRec) + '</td>' +
        '<td class="py-2.5 px-3 text-center">' +
        '<button type="button" data-use-birth-year="' + br.sampleYear + '" class="px-3 py-1 rounded-lg bg-navy-800 hover:bg-navy-900 text-gold-300 text-[11px] font-bold transition cursor-pointer">ใช้ช่วงปีนี้</button>' +
        '</td>' +
        '</tr>'
      );
    }).join('');

    elTbody.querySelectorAll('[data-use-birth-year]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var yr = parseInt(btn.getAttribute('data-use-birth-year'), 10);
        state.birthYearBE = yr;
        state.birthDateStr = '';
        state.userCustomized = false;
        var elBirthYear = document.getElementById('rb-birth-year');
        if (elBirthYear) elBirthYear.value = yr;
        var evalRes = getEligibilityResult();
        state.rackIds = evalRes.recommendedIds.slice();
        renderAll();
        notify('จัดชุดแพรแถบตามปีเกิด พ.ศ. ' + yr + ' (' + state.rackIds.length + ' รายการ) เรียบร้อยแล้ว');
        var elStage = document.getElementById('rb-rack-stage');
        if (elStage) elStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function renderEligibilityBanner(evalRes) {
    var elRoyal = document.getElementById('rb-adv-royal');
    var elRjp = document.getElementById('rb-adv-rjp');
    var elComm = document.getElementById('rb-adv-comm');
    if (!elRoyal || !elRjp || !elComm) return;

    if (evalRes.currentDec) {
      elRoyal.innerHTML =
        '<div class="font-extrabold text-navy-900 text-sm">' + escapeHTML(evalRes.currentDec.code) + '</div>' +
        '<div class="text-[11px] text-slate-600">' + escapeHTML(evalRes.currentDec.name) + '</div>';
    } else {
      elRoyal.innerHTML =
        '<div class="font-bold text-slate-500 text-sm">ยังไม่ได้รับ</div>' +
        '<div class="text-[11px] text-slate-400">ประดับได้เฉพาะเหรียญที่ระลึกที่มีสิทธิ</div>';
    }

    if (state.hasRjp) {
      elRjp.innerHTML =
        '<div class="font-extrabold text-emerald-700 text-sm">ร.จ.พ. (ประดับได้)</div>' +
        '<div class="text-[11px] text-slate-600">ได้รับพระราชทานแล้ว</div>';
    } else if (evalRes.eligibleForRjpByYears) {
      elRjp.innerHTML =
        '<div class="font-extrabold text-amber-700 text-sm">อายุราชการ ' + evalRes.serviceYears + ' ปี (≥ 25 ปี)</div>' +
        '<div class="text-[11px] text-slate-600">เข้าเกณฑ์ขอ ร.จ.พ. (ติ๊กด้านล่างหากได้รับแล้ว)</div>';
    } else {
      elRjp.innerHTML =
        '<div class="font-bold text-slate-500 text-sm">' + (evalRes.serviceYears > 0 ? 'อายุราชการ ' + evalRes.serviceYears + ' ปี' : 'ยังไม่ถึง 25 ปี') + '</div>' +
        '<div class="text-[11px] text-slate-400">เกณฑ์ขอ ร.จ.พ. คือรับราชการครบ 25 ปี</div>';
    }

    if (evalRes.birthYearBE) {
      elComm.innerHTML =
        '<div class="font-extrabold text-navy-900 text-sm">' + evalRes.eligibleCommemorativeCount + ' / 24 วาระ</div>' +
        '<div class="text-[11px] text-slate-600">ตามปีเกิด พ.ศ. ' + evalRes.birthYearBE + ' (ไม่รวม 2493)</div>';
    } else {
      elComm.innerHTML =
        '<div class="font-bold text-amber-700 text-sm">รอระบุปีเกิด (พ.ศ.)</div>' +
        '<div class="text-[11px] text-slate-500">กรอกปีเกิดเพื่อคัดกรอง 24 เหรียญอัตโนมัติ</div>';
    }
  }

  function buildRackLegendRows(rowList) {
    return (rowList || []).map(function (rIds, rIdx) {
      var tokens = rIds.map(function (id) {
        var it = COMM.getCatalogItemById(id);
        return it ? it.code + ' (' + (it.yearBE ? 'พ.ศ. ' + it.yearBE : it.name) + ')' : id;
      });
      return {
        label: 'แถวที่ ' + (rIdx + 1) + ':',
        tokens: tokens,
        text: tokens.join(' → '),
      };
    });
  }

  function layoutCanvasLegendLines(ctx, legendRows, maxContentW) {
    var boldFont = '700 14.5px Sarabun, Prompt, "Noto Sans Thai", Tahoma, sans-serif';
    var regularFont = '400 14.5px Sarabun, Prompt, "Noto Sans Thai", Tahoma, sans-serif';
    var lines = [];

    legendRows.forEach(function (row) {
      ctx.font = boldFont;
      var labelStr = row.label + ' ';
      var labelW = ctx.measureText(labelStr).width;

      ctx.font = regularFont;
      var curLine = '';
      var firstLine = true;
      var availW = maxContentW - labelW;

      row.tokens.forEach(function (tok, idx) {
        var candidate = curLine ? curLine + ' → ' + tok : tok;
        if (curLine && ctx.measureText(candidate).width > availW) {
          lines.push({
            label: firstLine ? labelStr : '',
            labelW: labelW,
            text: curLine + ' →',
          });
          firstLine = false;
          curLine = tok;
        } else {
          curLine = idx === 0 ? tok : candidate;
        }
      });

      if (curLine || firstLine) {
        lines.push({
          label: firstLine ? labelStr : '',
          labelW: labelW,
          text: curLine,
        });
      }
    });

    return {
      boldFont: boldFont,
      regularFont: regularFont,
      lines: lines,
    };
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function renderRackPreview(evalRes) {
    var elStage = document.getElementById('rb-rack-stage');
    var elStatus = document.getElementById('rb-order-status');
    var elSummary = document.getElementById('rb-rack-summary-list');
    var elCount = document.getElementById('rb-rack-count');
    var elBtnDownload = document.getElementById('btn-download-rack-png');
    if (!elStage) return;

    if (elCount) {
      var rows = splitIntoRows(state.rackIds, state.colsPerRow);
      elCount.textContent = state.rackIds.length + ' แพรแถบ (' + rows.length + ' แถว)';
    }
    if (elBtnDownload) {
      elBtnDownload.disabled = state.rackIds.length === 0;
    }

    // ตรวจสอบลำดับเกียรติ + สิทธิการประดับ
    var orderCheck = COMM.validateRackOrder(state.rackIds);
    var warnings = [];
    state.rackIds.forEach(function (id) {
      if (id === 'com_2493') {
        warnings.push('พ.ศ. 2493 (บรมราชาภิเษก ร.9) ประดับได้เฉพาะผู้ที่ได้รับพระราชทานโดยตรงเท่านั้น');
      } else if (id === 'com_2500' && evalRes.birthYearBE && evalRes.birthYearBE > 2500) {
        warnings.push('พ.ศ. 2500 (25 พุทธศตวรรษ) ต้องมีชีวิตอยู่ในวันที่ 13 พ.ค. 2500');
      } else if (id.indexOf('com_') === 0 && evalRes.birthYearBE) {
        var found = evalRes.commemorativeResults.find(function (c) { return c.medal.id === id; });
        if (found && !found.eligible) {
          warnings.push(found.medal.shortName + ' — ปีเกิด พ.ศ. ' + evalRes.birthYearBE + ' ไม่ทันวาระ');
        }
      } else if (id === 'rjp' && !state.hasRjp) {
        warnings.push('ร.จ.พ. ประดับได้เฉพาะผู้ที่ได้รับพระราชทานและประกาศในราชกิจจานุเบกษาแล้ว');
      }
    });

    if (elStatus) {
      if (state.rackIds.length === 0) {
        elStatus.className = 'rounded-xl px-3.5 py-2.5 text-xs bg-ivory-100 border border-ivory-300 text-slate-600';
        elStatus.innerHTML = '<i class="fa-solid fa-hand-pointer mr-1.5 text-navy-600"></i>ลากแพรแถบจากคลังด้านข้างมาวาง หรือกดปุ่ม <strong>"จัดชุดตามสิทธิของฉันอัตโนมัติ"</strong>';
      } else if (!orderCheck.isValid) {
        elStatus.className = 'rounded-xl px-3.5 py-2.5 text-xs bg-amber-50 border border-amber-300 text-amber-900 flex items-center justify-between gap-2 flex-wrap';
        elStatus.innerHTML =
          '<span><i class="fa-solid fa-triangle-exclamation mr-1.5 text-amber-600"></i>' + escapeHTML(orderCheck.message) + '</span>' +
          '<button type="button" id="btn-fix-rack-order" class="px-2.5 py-1 rounded-lg bg-navy-800 text-gold-300 font-bold text-[11px] cursor-pointer">เรียงตามระเบียบ สลค.</button>';
        var fixBtn = document.getElementById('btn-fix-rack-order');
        if (fixBtn) {
          fixBtn.addEventListener('click', function () {
            state.autoSort = true;
            var elAuto = document.getElementById('rb-auto-sort');
            if (elAuto) elAuto.checked = true;
            state.rackIds = COMM.sortRackItemsByPrecedence(state.rackIds);
            renderAll();
            notify('จัดเรียงลำดับเกียรติตามระเบียบ สลค. แล้ว');
          });
        }
      } else if (warnings.length > 0) {
        elStatus.className = 'rounded-xl px-3.5 py-2.5 text-xs bg-amber-50 border border-amber-200 text-amber-900';
        elStatus.innerHTML =
          '<div class="font-bold"><i class="fa-solid fa-circle-info mr-1 text-amber-600"></i>ลำดับเกียรติถูกต้อง • แต่มีข้อสังเกตสิทธิ์ประดับ:</div>' +
          '<ul class="list-disc list-inside mt-1 space-y-0.5 text-[11px]">' +
          warnings.map(function (w) { return '<li>' + escapeHTML(w) + '</li>'; }).join('') +
          '</ul>';
      } else {
        elStatus.className = 'rounded-xl px-3.5 py-2.5 text-xs bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium';
        var extraNote = '';
        if (!state.userCustomized && evalRes.recommendedIds.length > state.rackIds.length && state.rackIds.length > 0) {
          var fullRowCount = Math.floor(state.rackIds.length / (state.colsPerRow === 4 ? 4 : 3));
          extraNote =
            ' <span class="text-emerald-700 font-normal">(จัดครบเต็ม ' +
            fullRowCount +
            ' แถว × ' +
            (state.colsPerRow === 4 ? 4 : 3) +
            ' ชิ้น = ' +
            state.rackIds.length +
            ' จาก ' +
            evalRes.recommendedIds.length +
            ' รายการที่มีสิทธิ เพื่อไม่ให้เหลือเศษเกินแถวบน • เพิ่มรายการที่เหลือได้จากคลังด้านซ้าย)</span>';
        }
        elStatus.innerHTML = '<i class="fa-solid fa-circle-check mr-1.5 text-emerald-600"></i>' + escapeHTML(orderCheck.message) + extraNote;
      }
    }

    var elSelectedBar = document.getElementById('rb-selected-bar');

    if (state.rackIds.length === 0) {
      elStage.innerHTML =
        '<div class="py-10 text-center text-slate-400 space-y-2">' +
        '<div class="w-12 h-12 rounded-2xl bg-white border border-ivory-300 text-slate-300 inline-flex items-center justify-center text-xl"><i class="fa-solid fa-layer-group"></i></div>' +
        '<div class="text-xs sm:text-sm font-semibold text-slate-500">ลากแพรแถบมาวางที่นี่ เพื่อประกอบแผงแพรแถบย่อของท่าน</div>' +
        '</div>';
      if (elSelectedBar) {
        elSelectedBar.className = 'hidden';
        elSelectedBar.innerHTML = '';
      }
      if (elSummary) elSummary.innerHTML = '';
      return;
    }

    var rowList = splitIntoRows(state.rackIds, state.colsPerRow);
    var globalIndex = 0;
    var rowsHTML = rowList
      .map(function (rowIds, rIdx) {
        var slotsHTML = rowIds
          .map(function (itemId) {
            var item = COMM.getCatalogItemById(itemId);
            var idx = globalIndex++;
            var isSel = state.selectedIndex === idx;
            return (
              '<div class="rack-slot rack-flush-slot' + (isSel ? ' is-selected' : '') + '" ' +
              'draggable="true" data-rack-index="' + idx + '" data-item-id="' + escapeHTML(itemId) + '" title="คลิกเพื่อแก้ไข/นำออก หรือลากสลับตำแหน่ง: ' + escapeHTML(item ? item.shortName : itemId) + '">' +
              COMM.renderRackItemVisualHTML(itemId, 'md', true) +
              '</div>'
            );
          })
          .join('');
        return '<div class="ribbon-rack-row" data-row-num="' + (rIdx + 1) + '">' + slotsHTML + '</div>';
      })
      .join('');

    var alignCls = state.topAlign === 'left' ? 'items-start' : 'items-center';
    elStage.className =
      'rounded-2xl border-2 border-dashed border-ivory-300 px-3 py-7 sm:px-6 sm:py-8 min-h-[160px] flex flex-col justify-center items-center transition overflow-x-auto ' +
      (state.bgMode === 'white' ? 'bg-white' : 'bg-[repeating-conic-gradient(#f1f5f9_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px]');
    elStage.innerHTML = '<div class="ribbon-rack-mounted ' + alignCls + '">' + rowsHTML + '</div>';

    // Selected slot action bar (keeps rack flush without overlaying buttons on ribbons)
    if (elSelectedBar) {
      if (state.selectedIndex !== null && state.selectedIndex >= 0 && state.selectedIndex < state.rackIds.length) {
        var selId = state.rackIds[state.selectedIndex];
        var selItem = COMM.getCatalogItemById(selId);
        elSelectedBar.className =
          'rounded-xl bg-navy-900 text-white px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 shadow-sm animate-fade-up';
        elSelectedBar.innerHTML =
          '<div class="flex items-center gap-2 min-w-0">' +
          '<span class="px-2 py-0.5 rounded-full bg-gold-500 text-navy-950 font-extrabold text-[10px] shrink-0">ช่องที่ ' + (state.selectedIndex + 1) + '</span>' +
          '<span class="font-bold truncate">' + escapeHTML(selItem ? selItem.shortName : selId) + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
          '<button type="button" id="btn-sel-left" ' + (state.selectedIndex === 0 ? 'disabled' : '') + ' class="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 font-bold cursor-pointer" title="เลื่อนซ้าย">◀ ซ้าย</button>' +
          '<button type="button" id="btn-sel-right" ' + (state.selectedIndex === state.rackIds.length - 1 ? 'disabled' : '') + ' class="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 font-bold cursor-pointer" title="เลื่อนขวา">ขวา ▶</button>' +
          '<button type="button" id="btn-sel-remove" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 font-bold cursor-pointer"><i class="fa-solid fa-trash-can mr-1"></i>นำออก</button>' +
          '<button type="button" id="btn-sel-close" class="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer" title="ปิด">✕</button>' +
          '</div>';

        var bLeft = document.getElementById('btn-sel-left');
        var bRight = document.getElementById('btn-sel-right');
        var bRem = document.getElementById('btn-sel-remove');
        var bClose = document.getElementById('btn-sel-close');
        if (bLeft) bLeft.addEventListener('click', function () { moveRackItem(state.selectedIndex, -1); });
        if (bRight) bRight.addEventListener('click', function () { moveRackItem(state.selectedIndex, 1); });
        if (bRem) bRem.addEventListener('click', function () { removeItemFromRack(selId); });
        if (bClose) {
          bClose.addEventListener('click', function () {
            state.selectedIndex = null;
            renderRackPreview(evalRes);
          });
        }
      } else {
        elSelectedBar.className = 'hidden';
        elSelectedBar.innerHTML = '';
      }
    }

    // Bind slot click + drag reorder
    elStage.querySelectorAll('.rack-slot').forEach(function (slot) {
      slot.addEventListener('click', function () {
        var idx = parseInt(slot.getAttribute('data-rack-index'), 10);
        state.selectedIndex = state.selectedIndex === idx ? null : idx;
        renderRackPreview(evalRes);
      });
      slot.addEventListener('dragstart', function (e) {
        var idx = parseInt(slot.getAttribute('data-rack-index'), 10);
        var id = slot.getAttribute('data-item-id');
        state.dragSource = { type: 'rack', id: id, index: idx };
        slot.classList.add('opacity-50');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', id);
        }
      });
      slot.addEventListener('dragend', function () {
        slot.classList.remove('opacity-50');
        state.dragSource = null;
      });
      slot.addEventListener('dragover', function (e) {
        e.preventDefault();
        slot.classList.add('ring-2', 'ring-gold-400', 'z-30');
      });
      slot.addEventListener('dragleave', function () {
        slot.classList.remove('ring-2', 'ring-gold-400', 'z-30');
      });
      slot.addEventListener('drop', function (e) {
        e.preventDefault();
        e.stopPropagation();
        slot.classList.remove('ring-2', 'ring-gold-400', 'z-30');
        var targetIndex = parseInt(slot.getAttribute('data-rack-index'), 10);
        if (state.dragSource && state.dragSource.type === 'rack') {
          swapOrMoveRackItems(state.dragSource.index, targetIndex);
        } else if (state.dragSource && state.dragSource.type === 'palette') {
          addItemToRack(state.dragSource.id, targetIndex);
        }
      });
    });

    // Summary list (left -> right per row)
    if (elSummary) {
      elSummary.innerHTML = buildRackLegendRows(rowList)
        .map(function (row) {
          return '<div><strong class="text-navy-900">' + escapeHTML(row.label) + '</strong> ' + escapeHTML(row.text) + '</div>';
        })
        .join('');
    }
  }

  function renderPalette(evalRes) {
    var elGrid = document.getElementById('rb-palette-grid');
    if (!elGrid) return;

    var tabButtons = document.querySelectorAll('.rb-palette-tab');
    tabButtons.forEach(function (btn) {
      var isTarget = btn.getAttribute('data-rb-tab') === state.paletteTab;
      if (isTarget) {
        btn.classList.add('subtab-active');
        btn.classList.remove('text-slate-600', 'hover:bg-white/70');
      } else {
        btn.classList.remove('subtab-active');
        btn.classList.add('text-slate-600', 'hover:bg-white/70');
      }
    });

    var cardsData = [];

    if (state.paletteTab === 'eligible') {
      // 1. เครื่องราชฯ สูงสุด (ถ้าได้รับ)
      if (evalRes.currentDec) {
        cardsData.push({
          id: 'royal_' + evalRes.currentDec.order,
          badgeText: 'ได้รับพระราชทานแล้ว',
          badgeCls: 'bg-emerald-100 text-emerald-800',
          sub: evalRes.currentDec.name,
        });
      }
      // 2. ร.จ.พ. แสดงเฉพาะเมื่อผู้ใช้งานติ๊ก "ได้รับพระราชทาน ร.จ.พ. แล้ว" เท่านั้น
      if (state.hasRjp) {
        cardsData.push({
          id: 'rjp',
          badgeText: 'ได้รับ ร.จ.พ. แล้ว',
          badgeCls: 'bg-emerald-100 text-emerald-800',
          sub: COMM.RJP_MEDAL.ruleNote,
        });
      }
      // 3. เฉพาะเหรียญที่ระลึกที่มีสิทธิประดับจริงตามปีเกิด (ไม่แสดงรายการที่เกิดไม่ทันหรือ 2493)
      evalRes.commemorativeResults
        .filter(function (cr) { return cr.eligible; })
        .forEach(function (cr) {
          cardsData.push({
            id: cr.medal.id,
            badgeText: 'มีสิทธิประดับ',
            badgeCls: 'bg-emerald-100 text-emerald-800',
            sub: cr.medal.name,
          });
        });

      if (cardsData.length === 0) {
        elGrid.innerHTML =
          '<div class="col-span-2 sm:col-span-3 lg:col-span-2 py-8 px-4 text-center rounded-2xl border border-dashed border-ivory-300 bg-ivory-50/70 text-slate-500 space-y-1.5">' +
          '<div class="text-lg text-navy-700"><i class="fa-solid fa-calendar-check"></i></div>' +
          '<div class="text-xs font-bold text-navy-900">กรุณากรอกปี พ.ศ. เกิด หรือเลือกชั้นตราเดิม</div>' +
          '<div class="text-[11px] text-slate-500">ระบบจะคัดกรองเฉพาะแพรแถบที่ท่านมีสิทธิประดับได้จริงมาแสดงที่นี่</div>' +
          '</div>';
        return;
      }
    } else if (state.paletteTab === 'royal') {
      // เรียงจากสูงสุด ม.ป.ช. -> ร.ง.ม.
      DATA.DECORATIONS.slice()
        .reverse()
        .forEach(function (d) {
          var isCur = evalRes.currentDec && evalRes.currentDec.order === d.order;
          cardsData.push({
            id: 'royal_' + d.order,
            badgeText: isCur ? 'ชั้นปัจจุบันของท่าน' : (d.isSash ? 'สายสะพาย' : 'ชั้น ' + d.tierNumber),
            badgeCls: isCur ? 'bg-emerald-100 text-emerald-800' : (d.isSash ? 'bg-gold-100 text-gold-700' : 'bg-ivory-100 text-slate-600'),
            sub: d.name,
          });
        });
    } else {
      // เหรียญที่ระลึก 24 วาระ (ตัด ร.จ.พ. ออก เหมือนแท็บตามสิทธิ)
      COMM.COMMEMORATIVE_MEDALS.forEach(function (m) {
        cardsData.push({
          id: m.id,
          badgeText: 'พ.ศ. ' + m.yearBE,
          badgeCls: 'bg-navy-50 text-navy-800',
          sub: m.name,
        });
      });
    }

    elGrid.innerHTML = cardsData
      .map(function (c) {
        var item = COMM.getCatalogItemById(c.id);
        var inRack = state.rackIds.indexOf(c.id) !== -1;
        return (
          '<div draggable="true" data-palette-id="' + escapeHTML(c.id) + '" class="palette-drag-card rounded-2xl border p-2.5 flex flex-col justify-between gap-2 cursor-grab active:cursor-grabbing transition ' +
          (inRack ? 'border-navy-600 bg-navy-50/40 ring-1 ring-navy-600/30' : 'border-ivory-200 bg-white hover:border-gold-400') +
          '">' +
          '<div class="flex items-center justify-between gap-1">' +
          '<span class="px-2 py-0.5 rounded-full text-[9px] font-bold ' + c.badgeCls + '">' + escapeHTML(c.badgeText) + '</span>' +
          (inRack ? '<span class="text-[9px] font-extrabold text-navy-700"><i class="fa-solid fa-check-double"></i> อยู่ในแผง</span>' : '') +
          '</div>' +
          '<div class="flex justify-center py-1">' + COMM.renderRackItemVisualHTML(c.id, 'sm') + '</div>' +
          '<div>' +
          '<div class="text-[11px] font-extrabold text-navy-900 leading-tight text-center">' + escapeHTML(item ? item.shortName : c.id) + '</div>' +
          '<div class="text-[10px] text-slate-500 mt-0.5 line-clamp-2 text-center leading-snug">' + escapeHTML(c.sub) + '</div>' +
          '</div>' +
          '<button type="button" data-toggle-rack-id="' + escapeHTML(c.id) + '" class="w-full py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ' +
          (inRack ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' : 'bg-navy-800 hover:bg-navy-900 text-white') +
          '">' +
          (inRack ? '<i class="fa-solid fa-minus mr-1"></i>นำออกจากแผง' : '<i class="fa-solid fa-plus mr-1 text-gold-300"></i>เพิ่มลงแผง') +
          '</button>' +
          '</div>'
        );
      })
      .join('');

    elGrid.querySelectorAll('[data-toggle-rack-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-rack-id');
        if (state.rackIds.indexOf(id) !== -1) {
          removeItemFromRack(id);
        } else {
          addItemToRack(id);
        }
      });
    });

    elGrid.querySelectorAll('.palette-drag-card').forEach(function (card) {
      card.addEventListener('dragstart', function (e) {
        var id = card.getAttribute('data-palette-id');
        state.dragSource = { type: 'palette', id: id };
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'copy';
          e.dataTransfer.setData('text/plain', id);
        }
      });
      card.addEventListener('dragend', function () {
        state.dragSource = null;
      });
    });
  }

  // =================== HD Canvas PNG Export (ภาพแถบแพรย่ออย่างเดียวส่งให้ร้าน) ===================

  function loadImageSafe(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  /**
   * วาดแพรแถบแบบ Vector บน Canvas (ใช้สำหรับ ร.จ.พ., ชั้นที่ไม่มีไฟล์ภาพ, หรือ fallback กรณี file://)
   */
  function drawVectorBarOnCanvas(ctx, item, x, y, w, h) {
    ctx.save();
    if (item.kind === 'rjp') {
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(x, y, w * 0.09, h);
      ctx.fillRect(x + w * 0.91, y, w * 0.09, h);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(x + w * 0.09, y, w * 0.06, h);
      ctx.fillRect(x + w * 0.85, y, w * 0.06, h);
    } else if (item.kind === 'commemorative' && item.stripes) {
      item.stripes.forEach(function (st) {
        ctx.fillStyle = st.c;
        ctx.fillRect(x + (st.p / 100) * w, y, (st.w / 100) * w + 0.5, h);
      });
    } else if (item.kind === 'royal') {
      var dec = DATA.getDecorationByOrder(item.order);
      if (dec && dec.code === 'ม.ป.ช.') {
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x + w * 0.05, y, w * 0.075, h);
        ctx.fillRect(x + w * 0.875, y, w * 0.075, h);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(x + w * 0.125, y, w * 0.025, h);
        ctx.fillRect(x + w * 0.212, y, w * 0.025, h);
        ctx.fillRect(x + w * 0.763, y, w * 0.025, h);
        ctx.fillRect(x + w * 0.85, y, w * 0.025, h);
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(x + w * 0.15, y, w * 0.062, h);
        ctx.fillRect(x + w * 0.788, y, w * 0.062, h);
      } else if (dec && dec.code === 'ม.ว.ม.') {
        ctx.fillStyle = '#1E3A8A';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(x + w * 0.075, y, w * 0.03, h);
        ctx.fillRect(x + w * 0.195, y, w * 0.03, h);
        ctx.fillRect(x + w * 0.775, y, w * 0.03, h);
        ctx.fillRect(x + w * 0.895, y, w * 0.03, h);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x + w * 0.105, y, w * 0.09, h);
        ctx.fillRect(x + w * 0.805, y, w * 0.09, h);
      } else if (dec && dec.family === 'crown') {
        ctx.fillStyle = '#1D3A8A';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x, y, w * 0.09, h);
        ctx.fillRect(x + w * 0.91, y, w * 0.09, h);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x + w * 0.09, y, w * 0.045, h);
        ctx.fillRect(x + w * 0.865, y, w * 0.045, h);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x + w * 0.135, y, w * 0.075, h);
        ctx.fillRect(x + w * 0.79, y, w * 0.075, h);
      } else {
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x, y, w * 0.08, h);
        ctx.fillRect(x + w * 0.92, y, w * 0.08, h);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x + w * 0.08, y, w * 0.032, h);
        ctx.fillRect(x + w * 0.175, y, w * 0.032, h);
        ctx.fillRect(x + w * 0.793, y, w * 0.032, h);
        ctx.fillRect(x + w * 0.888, y, w * 0.032, h);
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(x + w * 0.112, y, w * 0.063, h);
        ctx.fillRect(x + w * 0.825, y, w * 0.063, h);
      }
    }

    // เส้นทอผ้าไหมแนวนอนบางๆ เพื่อความสมจริง
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (var sy = y + 2; sy < y + h; sy += 4) {
      ctx.fillRect(x, sy, w, 1.2);
    }
    ctx.strokeStyle = 'rgba(15,23,42,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    // วาดเข็ม/ดาราจำลองตรงกลางเฉพาะชั้นเครื่องราชฯ ที่ใช้วาดเวกเตอร์ (ร.จ.พ. เป็นแถบผ้าล้วน)
    if (item.kind === 'royal') {
      var cx = x + w / 2;
      var cy = y + h / 2;
      var rad = h * 0.24;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = '#FBBF24';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#78350F';
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderRackToCanvas(useVectorOnly, loadedImgMap) {
    var rows = splitIntoRows(state.rackIds, state.colsPerRow);
    var cols = state.colsPerRow === 4 ? 4 : 3;
    var barW = 220;
    var barH = 84;
    var gapX = 0; // ต่อชิดสนิทแนวนอนแบบแผงติดจริง
    var gapY = 2; // รอยต่อแนบสนิทระหว่างแถวบน-ล่าง
    var padX = 28;
    var padY = 34;

    var maxRowCount = Math.min(cols, state.rackIds.length);
    var rackW = maxRowCount * barW + (maxRowCount - 1) * gapX;
    var totalW = Math.max(padX * 2 + rackW, 760);
    var rackAreaOffsetX = (totalW - rackW) / 2;
    var rackBottomY = padY + rows.length * barH + (rows.length - 1) * gapY;

    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');

    var legendRows = buildRackLegendRows(rows);
    var cardX = padX;
    var cardW = totalW - padX * 2;
    var cardPadX = 18;
    var cardPadY = 14;
    var lineHeight = 24;
    var layout = layoutCanvasLegendLines(ctx, legendRows, cardW - cardPadX * 2);
    var cardH = layout.lines.length > 0 ? cardPadY * 2 + layout.lines.length * lineHeight : 0;
    var legendGapY = layout.lines.length > 0 ? 22 : 0;
    var totalH = rackBottomY + legendGapY + cardH + padY;

    canvas.width = totalW;
    canvas.height = totalH;

    if (state.bgMode === 'white') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, totalW, totalH);
    }

    rows.forEach(function (rowIds, rIdx) {
      var rowW = rowIds.length * barW + (rowIds.length - 1) * gapX;
      var startX = state.topAlign === 'left' ? rackAreaOffsetX : (totalW - rowW) / 2;
      var y = padY + rIdx * (barH + gapY);

      // ขอบผ้าสักหลาดรองหลังแถวแพรแถบ (เหมือนแผงจริง)
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(startX - 2, y - 2, rowW + 4, barH + 4);

      rowIds.forEach(function (id, cIdx) {
        var item = COMM.getCatalogItemById(id);
        var x = startX + cIdx * (barW + gapX);
        var img = !useVectorOnly && loadedImgMap ? loadedImgMap[id] : null;

        if (img) {
          if (item.kind === 'royal' && item.cleanPhotoPath) {
            // ขอบผ้าของภาพ clean (220x112) อยู่ที่ y=14..98 (สูง 84) จึงวาดยื่นบน-ล่าง 14/84 พอดีแถว
            var extraY = barH * (14 / 84);
            var drawH = barH * (112 / 84);
            ctx.drawImage(img, x, y - extraY, barW, drawH);
          } else {
            ctx.drawImage(img, x, y, barW, barH);
          }
        } else if (item) {
          drawVectorBarOnCanvas(ctx, item, x, y, barW, barH);
        }
      });

      // แสงเงาความนูนผ้าไหม 3 มิติต่อเนื่องทั้งแถว
      var sheen = ctx.createLinearGradient(0, y, 0, y + barH);
      sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
      sheen.addColorStop(0.18, 'rgba(255,255,255,0.06)');
      sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
      sheen.addColorStop(0.85, 'rgba(0,0,0,0.14)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.30)');
      ctx.fillStyle = sheen;
      ctx.fillRect(startX, y, rowW, barH);

      // เส้นตะเข็บแนบชิดระหว่างชิ้นในแถวเดียวกัน
      ctx.fillStyle = 'rgba(15,23,42,0.28)';
      for (var c = 1; c < rowIds.length; c++) {
        ctx.fillRect(startX + c * barW, y, 1, barH);
      }
    });

    // วาดกรอบสรุปรายชื่อแต่ละแถวด้านล่างภาพสำหรับส่งให้ร้านตัดเย็บ
    if (layout.lines.length > 0) {
      var cardY = rackBottomY + legendGapY;
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 10);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#CBD5E1';
      ctx.stroke();

      ctx.textBaseline = 'middle';
      layout.lines.forEach(function (ln, lIdx) {
        var textY = cardY + cardPadY + lIdx * lineHeight + lineHeight / 2;
        var textX = cardX + cardPadX;
        if (ln.label) {
          ctx.font = layout.boldFont;
          ctx.fillStyle = '#0F1D42';
          ctx.fillText(ln.label, textX, textY);
        }
        ctx.font = layout.regularFont;
        ctx.fillStyle = '#334155';
        ctx.fillText(ln.text, textX + ln.labelW, textY);
      });
    }

    return canvas;
  }

  function exportRackAsPNG() {
    if (state.rackIds.length === 0) return;
    var btn = document.getElementById('btn-download-rack-png');
    var spinner = document.getElementById('btn-download-rack-spinner');
    var icon = document.getElementById('btn-download-rack-icon');
    var label = document.getElementById('btn-download-rack-text');

    if (btn) btn.disabled = true;
    if (spinner) spinner.classList.remove('hidden');
    if (icon) icon.classList.add('hidden');
    if (label) label.textContent = 'กำลังสร้างไฟล์ภาพ HD PNG...';

    var tasks = state.rackIds.map(function (id) {
      var item = COMM.getCatalogItemById(id);
      if (item && item.cleanPhotoPath) {
        var cUrl = COMM.imgSrc ? COMM.imgSrc(item.cleanPhotoPath) : item.cleanPhotoPath;
        return loadImageSafe(cUrl).then(function (img) {
          return { id: id, img: img };
        });
      }
      if (item && item.photoPath) {
        var pUrl = COMM.imgSrc ? COMM.imgSrc(item.photoPath) : item.photoPath;
        return loadImageSafe(pUrl).then(function (img) {
          return { id: id, img: img };
        });
      }
      return Promise.resolve({ id: id, img: null });
    });

    Promise.all(tasks)
      .then(function (loaded) {
        var imgMap = {};
        loaded.forEach(function (entry) {
          imgMap[entry.id] = entry.img;
        });

        var dataUrl = null;
        try {
          var canvas = renderRackToCanvas(false, imgMap);
          dataUrl = canvas.toDataURL('image/png');
        } catch (err) {
          // กรณีเปิดไฟล์แบบ file:// แล้วเบราว์เซอร์บล็อก canvas taint ใช้ vector renderer สำรองอัตโนมัติ
          var fallbackCanvas = renderRackToCanvas(true, null);
          dataUrl = fallbackCanvas.toDataURL('image/png');
        }

        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'แบบแพรแถบย่อ_' + state.rackIds.length + 'ชิ้น_' + state.colsPerRow + 'แถว.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        notify('ดาวน์โหลดภาพแพรแถบย่อ HD PNG เรียบร้อยแล้ว (ส่งให้ร้านทำได้ทันที)');
      })
      .finally(function () {
        if (btn) btn.disabled = state.rackIds.length === 0;
        if (spinner) spinner.classList.add('hidden');
        if (icon) icon.classList.remove('hidden');
        if (label) label.textContent = 'ดาวน์โหลดภาพแพรแถบส่งให้ร้าน (HD PNG)';
      });
  }

  function initRibbonBuilderUI() {
    if (typeof document === 'undefined') return;

    var elStage = document.getElementById('rb-rack-stage');
    if (!elStage) return;

    var elBirthYear = document.getElementById('rb-birth-year');
    var elHasRjp = document.getElementById('rb-has-rjp');
    var elCols3 = document.getElementById('rb-cols-3');
    var elCols4 = document.getElementById('rb-cols-4');
    var elAlignCenter = document.getElementById('rb-align-center');
    var elAlignLeft = document.getElementById('rb-align-left');
    var elBgWhite = document.getElementById('rb-bg-white');
    var elBgTransparent = document.getElementById('rb-bg-transparent');
    var elAutoSort = document.getElementById('rb-auto-sort');
    var elBtnSync = document.getElementById('btn-rb-sync-form');
    var elBtnPreset6 = document.getElementById('btn-rb-preset-6');
    var elBtnPreset9 = document.getElementById('btn-rb-preset-9');
    var elBtnPreset12 = document.getElementById('btn-rb-preset-12');
    var elBtnAutoFill = document.getElementById('btn-rb-autofill');
    var elBtnClear = document.getElementById('btn-rb-clear');
    var elBtnDownload = document.getElementById('btn-download-rack-png');

    // Dropzone บนแผงแพรแถบสำหรับลากจากคลังมาปล่อย
    elStage.addEventListener('dragover', function (e) {
      e.preventDefault();
      elStage.classList.add('border-navy-700', 'bg-navy-50/40');
    });
    elStage.addEventListener('dragleave', function () {
      elStage.classList.remove('border-navy-700', 'bg-navy-50/40');
    });
    elStage.addEventListener('drop', function (e) {
      e.preventDefault();
      elStage.classList.remove('border-navy-700', 'bg-navy-50/40');
      if (state.dragSource && state.dragSource.type === 'palette') {
        addItemToRack(state.dragSource.id);
      }
    });

    if (elBirthYear) {
      elBirthYear.addEventListener('input', function () {
        var val = parseInt(elBirthYear.value, 10);
        state.birthYearBE = !isNaN(val) && val >= 2460 && val <= 2567 ? val : null;
        state.birthDateStr = '';
        if (state.birthYearBE && (!state.userCustomized || state.rackIds.length === 0)) {
          state.rackIds = COMM.buildFullRowRack(getEligibilityResult(), state.colsPerRow);
          state.userCustomized = false;
          state.selectedIndex = null;
        } else if (!state.birthYearBE && !state.userCustomized) {
          state.rackIds = COMM.buildFullRowRack(getEligibilityResult(), state.colsPerRow);
          state.selectedIndex = null;
        }
        renderAll();
      });
    }

    if (elHasRjp) {
      elHasRjp.addEventListener('change', function () {
        state.hasRjp = elHasRjp.checked;
        var prevCustom = state.userCustomized;
        if (state.hasRjp && state.rackIds.indexOf('rjp') === -1) {
          addItemToRack('rjp');
          state.userCustomized = prevCustom;
        } else if (!state.hasRjp && state.rackIds.indexOf('rjp') !== -1) {
          removeItemFromRack('rjp');
          state.userCustomized = prevCustom;
        } else {
          renderAll();
        }
      });
    }

    function setActivePair(activeBtn, inactiveBtn) {
      if (!activeBtn || !inactiveBtn) return;
      activeBtn.classList.add('subtab-active');
      activeBtn.classList.remove('text-slate-600', 'hover:bg-white/70');
      inactiveBtn.classList.remove('subtab-active');
      inactiveBtn.classList.add('text-slate-600', 'hover:bg-white/70');
    }

    if (elCols3 && elCols4) {
      elCols3.addEventListener('click', function () {
        state.colsPerRow = 3;
        setActivePair(elCols3, elCols4);
        if (!state.userCustomized && state.rackIds.length > 0) {
          state.rackIds = COMM.buildFullRowRack(getEligibilityResult(), 3);
        }
        renderAll();
      });
      elCols4.addEventListener('click', function () {
        state.colsPerRow = 4;
        setActivePair(elCols4, elCols3);
        if (!state.userCustomized && state.rackIds.length > 0) {
          state.rackIds = COMM.buildFullRowRack(getEligibilityResult(), 4);
        }
        renderAll();
      });
    }

    if (elAlignCenter && elAlignLeft) {
      elAlignCenter.addEventListener('click', function () {
        state.topAlign = 'center';
        setActivePair(elAlignCenter, elAlignLeft);
        renderAll();
      });
      elAlignLeft.addEventListener('click', function () {
        state.topAlign = 'left';
        setActivePair(elAlignLeft, elAlignCenter);
        renderAll();
      });
    }

    if (elBgWhite && elBgTransparent) {
      elBgWhite.addEventListener('click', function () {
        state.bgMode = 'white';
        setActivePair(elBgWhite, elBgTransparent);
        renderAll();
      });
      elBgTransparent.addEventListener('click', function () {
        state.bgMode = 'transparent';
        setActivePair(elBgTransparent, elBgWhite);
        renderAll();
      });
    }

    if (elAutoSort) {
      elAutoSort.addEventListener('change', function () {
        state.autoSort = elAutoSort.checked;
        if (state.autoSort) {
          state.rackIds = COMM.sortRackItemsByPrecedence(state.rackIds);
          notify('จัดเรียงลำดับเกียรติตามระเบียบ สลค. แล้ว');
        }
        renderAll();
      });
    }

    document.querySelectorAll('.rb-palette-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.paletteTab = btn.getAttribute('data-rb-tab');
        renderAll();
      });
    });

    if (elBtnSync) {
      elBtnSync.addEventListener('click', function () {
        syncFromMainForm(true);
        notify('ดึงข้อมูลชั้นตราและปีเกิดจากหน้าตรวจสอบสิทธิเรียบร้อยแล้ว');
      });
    }

    if (elBtnPreset6) {
      elBtnPreset6.addEventListener('click', function () {
        var evalRes = getEligibilityResult();
        state.colsPerRow = 3;
        if (elCols3 && elCols4) setActivePair(elCols3, elCols4);
        state.rackIds = COMM.buildCompactPopularRack(evalRes, 6);
        state.userCustomized = true;
        state.selectedIndex = null;
        renderAll();
        notify('จัดชุดตัวอย่าง 2 แถว × 3 ช่อง (6 ชิ้น) ครบแถวพอดีแล้ว');
      });
    }

    if (elBtnPreset9) {
      elBtnPreset9.addEventListener('click', function () {
        var evalRes = getEligibilityResult();
        state.colsPerRow = 3;
        if (elCols3 && elCols4) setActivePair(elCols3, elCols4);
        state.rackIds = COMM.buildCompactPopularRack(evalRes, 9);
        state.userCustomized = true;
        state.selectedIndex = null;
        renderAll();
        notify('จัดชุดตัวอย่าง 3 แถว × 3 ช่อง (9 ชิ้น) ครบแถวพอดีแล้ว');
      });
    }

    if (elBtnPreset12) {
      elBtnPreset12.addEventListener('click', function () {
        var evalRes = getEligibilityResult();
        state.rackIds = COMM.buildCompactPopularRack(evalRes, 12);
        state.userCustomized = true;
        state.selectedIndex = null;
        renderAll();
        var rows = state.colsPerRow === 4 ? '3 แถว × 4 ช่อง' : '4 แถว × 3 ช่อง';
        notify('จัดชุดครบแถว ' + rows + ' (12 ชิ้น) เรียบร้อยแล้ว');
      });
    }

    if (elBtnAutoFill) {
      elBtnAutoFill.addEventListener('click', function () {
        var evalRes = getEligibilityResult();
        state.rackIds = COMM.buildFullRowRack(evalRes, state.colsPerRow);
        state.userCustomized = false;
        state.selectedIndex = null;
        if (state.rackIds.length === 0) {
          notify('กรุณากรอกปีเกิด (พ.ศ.) หรือเลือกชั้นตราเดิมก่อนจัดชุดอัตโนมัติ');
        } else {
          notify('จัดชุดครบแถวตามสิทธิ (' + state.rackIds.length + ' รายการ, แถวละ ' + state.colsPerRow + ' ชิ้น) เรียบร้อยแล้ว');
        }
        renderAll();
      });
    }

    if (elBtnClear) {
      elBtnClear.addEventListener('click', function () {
        state.userCustomized = true;
        state.rackIds = [];
        state.selectedIndex = null;
        renderAll();
        notify('ล้างแผงแพรแถบแล้ว');
      });
    }

    if (elBtnDownload) {
      elBtnDownload.addEventListener('click', exportRackAsPNG);
    }

    // ซิงก์ค่าเริ่มต้นครั้งแรก
    syncFromMainForm(true);
  }

  global.RD_RIBBON_BUILDER = {
    splitIntoRows: splitIntoRows,
    buildRackLegendRows: buildRackLegendRows,
    syncFromMainForm: syncFromMainForm,
    initRibbonBuilderUI: initRibbonBuilderUI,
    getState: function () { return state; },
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_RIBBON_BUILDER;
  } else if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initRibbonBuilderUI);
    } else {
      initRibbonBuilderUI();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
