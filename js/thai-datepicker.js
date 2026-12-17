/**
 * ตัวเลือกวันที่แบบปฏิทินไทย พุทธศักราช (พ.ศ.) — ไร้การพึ่งพาไลบรารีภายนอก
 * แสดงผลและกรอกเป็นรูปแบบ วว/ดด/ปปปป (พ.ศ.) เช่น 10/10/2559
 * พร้อมซิงก์ค่า YYYY-MM-DD (ค.ศ.) กลับไปยัง <input> ต้นทางโดยอัตโนมัติ
 */
(function (global) {
  'use strict';

  var THAI_MONTHS = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
  ];

  var THAI_WEEKDAYS = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'];
  var MIN_YEAR_BE = 2475;
  var MAX_YEAR_BE = 2585;

  var instances = {};
  var activePopup = null;
  var activeInstanceId = null;

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function parseISODate(iso) {
    if (!iso || typeof iso !== 'string') return null;
    var m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var y = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10);
    var d = parseInt(m[3], 10);
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function formatISODate(dateObj) {
    return dateObj.getFullYear() + '-' + pad2(dateObj.getMonth() + 1) + '-' + pad2(dateObj.getDate());
  }

  function formatThaiInput(dateObj) {
    if (!dateObj) return '';
    return pad2(dateObj.getDate()) + '/' + pad2(dateObj.getMonth() + 1) + '/' + (dateObj.getFullYear() + 543);
  }

  /**
   * แปลงสตริงวันที่ที่ผู้ใช้พิมพ์ เช่น "10/10/2559", "10-10-2559", "2559-10-10", "10/10/2016"
   */
  function parseTypedThaiDate(str) {
    if (!str || typeof str !== 'string') return null;
    var s = str.trim();
    if (!s) return null;

    var parts;
    var d, mo, y;
    if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(s)) {
      parts = s.split(/[-/]/);
      y = parseInt(parts[0], 10);
      mo = parseInt(parts[1], 10);
      d = parseInt(parts[2], 10);
    } else if (/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/.test(s)) {
      parts = s.split(/[-/]/);
      d = parseInt(parts[0], 10);
      mo = parseInt(parts[1], 10);
      y = parseInt(parts[2], 10);
      if (y < 100) y += 2500;
    } else {
      return null;
    }

    var yCE = y > 2400 ? y - 543 : y;
    if (yCE < 1900 || yCE > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var dt = new Date(yCE, mo - 1, d);
    if (dt.getFullYear() !== yCE || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function closePopup() {
    if (activePopup && activePopup.parentNode) {
      activePopup.parentNode.removeChild(activePopup);
    }
    activePopup = null;
    activeInstanceId = null;
  }

  function dispatchNativeChange(el) {
    try {
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {
      var evt = document.createEvent('Event');
      evt.initEvent('change', true, true);
      el.dispatchEvent(evt);
    }
  }

  function buildCalendarPopup(inst) {
    closePopup();
    if (inst.hiddenInput.disabled) return;

    var curDate = parseISODate(inst.hiddenInput.value);
    var today = new Date();
    var viewYearCE = curDate
      ? curDate.getFullYear()
      : (inst.defaultYearBE ? inst.defaultYearBE - 543 : today.getFullYear());
    var viewMonth = curDate ? curDate.getMonth() : (inst.defaultYearBE ? 0 : today.getMonth());

    var popup = document.createElement('div');
    popup.className =
      'thai-dp-popup absolute left-0 top-full mt-1.5 z-50 w-[284px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-ivory-300 shadow-2xl p-3 select-none animate-fade-up';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', 'เลือกวันที่ (พ.ศ.)');

    function renderPopupBody() {
      var monthOpts = THAI_MONTHS.map(function (name, idx) {
        return '<option value="' + idx + '"' + (idx === viewMonth ? ' selected' : '') + '>' + name + '</option>';
      }).join('');

      var yearOpts = '';
      for (var yBE = MIN_YEAR_BE; yBE <= MAX_YEAR_BE; yBE++) {
        var yCE = yBE - 543;
        yearOpts += '<option value="' + yCE + '"' + (yCE === viewYearCE ? ' selected' : '') + '>พ.ศ. ' + yBE + '</option>';
      }

      var firstDayOfMonth = new Date(viewYearCE, viewMonth, 1);
      var startOffset = (firstDayOfMonth.getDay() + 6) % 7; // จันทร์ = 0 .. อาทิตย์ = 6
      var daysInMonth = new Date(viewYearCE, viewMonth + 1, 0).getDate();
      var prevMonthDays = new Date(viewYearCE, viewMonth, 0).getDate();

      var cellsHTML = '';
      for (var i = 0; i < 42; i++) {
        var dayNum, cellYear, cellMonth, isOtherMonth = false;
        if (i < startOffset) {
          dayNum = prevMonthDays - startOffset + i + 1;
          var prevD = new Date(viewYearCE, viewMonth - 1, dayNum);
          cellYear = prevD.getFullYear();
          cellMonth = prevD.getMonth();
          isOtherMonth = true;
        } else if (i >= startOffset + daysInMonth) {
          dayNum = i - (startOffset + daysInMonth) + 1;
          var nextD = new Date(viewYearCE, viewMonth + 1, dayNum);
          cellYear = nextD.getFullYear();
          cellMonth = nextD.getMonth();
          isOtherMonth = true;
        } else {
          dayNum = i - startOffset + 1;
          cellYear = viewYearCE;
          cellMonth = viewMonth;
        }

        var cellISO = cellYear + '-' + pad2(cellMonth + 1) + '-' + pad2(dayNum);
        var isSelected = curDate && formatISODate(curDate) === cellISO;
        var isToday = formatISODate(today) === cellISO;

        var cls = 'w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition cursor-pointer ';
        if (isSelected) {
          cls += 'bg-navy-800 text-gold-300 font-extrabold shadow-sm';
        } else if (isToday) {
          cls += 'bg-gold-100 text-navy-900 font-bold ring-1 ring-gold-500';
        } else if (isOtherMonth) {
          cls += 'text-slate-300 hover:bg-slate-100';
        } else {
          cls += 'text-slate-700 hover:bg-navy-50 hover:text-navy-900';
        }

        cellsHTML += '<button type="button" data-dp-iso="' + cellISO + '" class="' + cls + '">' + dayNum + '</button>';
      }

      var weekdaysHTML = THAI_WEEKDAYS.map(function (wd) {
        return '<div class="text-[10px] font-bold text-slate-400 text-center py-1">' + wd + '</div>';
      }).join('');

      popup.innerHTML =
        '<div class="flex items-center justify-between gap-1.5 mb-2.5 pb-2 border-b border-ivory-200">' +
        '<button type="button" data-dp-nav="-1" class="w-7 h-7 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-navy-900 flex items-center justify-center text-xs cursor-pointer" title="เดือนก่อนหน้า"><i class="fa-solid fa-chevron-left"></i></button>' +
        '<div class="flex items-center gap-1 flex-1 justify-center">' +
        '<select data-dp-month class="rounded-lg border border-ivory-300 bg-ivory-50 px-1.5 py-1 text-xs font-bold text-navy-900 cursor-pointer focus:outline-none focus:border-navy-700">' + monthOpts + '</select>' +
        '<select data-dp-year class="rounded-lg border border-ivory-300 bg-ivory-50 px-1.5 py-1 text-xs font-bold text-navy-900 cursor-pointer focus:outline-none focus:border-navy-700">' + yearOpts + '</select>' +
        '</div>' +
        '<button type="button" data-dp-nav="1" class="w-7 h-7 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-navy-900 flex items-center justify-center text-xs cursor-pointer" title="เดือนถัดไป"><i class="fa-solid fa-chevron-right"></i></button>' +
        '</div>' +
        '<div class="grid grid-cols-7 gap-0.5 mb-1">' + weekdaysHTML + '</div>' +
        '<div class="grid grid-cols-7 gap-0.5 place-items-center">' + cellsHTML + '</div>' +
        '<div class="flex items-center justify-between mt-2.5 pt-2 border-t border-ivory-200 text-xs">' +
        '<button type="button" data-dp-clear class="px-2.5 py-1 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer">ล้าง</button>' +
        '<button type="button" data-dp-today class="px-2.5 py-1 rounded-lg text-navy-800 hover:bg-navy-50 font-bold cursor-pointer">วันนี้ (พ.ศ. ' + (today.getFullYear() + 543) + ')</button>' +
        '</div>';

      popup.querySelector('[data-dp-month]').addEventListener('change', function (e) {
        viewMonth = parseInt(e.target.value, 10);
        renderPopupBody();
      });
      popup.querySelector('[data-dp-year]').addEventListener('change', function (e) {
        viewYearCE = parseInt(e.target.value, 10);
        renderPopupBody();
      });
      popup.querySelectorAll('[data-dp-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var delta = parseInt(btn.getAttribute('data-dp-nav'), 10);
          var moved = new Date(viewYearCE, viewMonth + delta, 1);
          viewYearCE = moved.getFullYear();
          viewMonth = moved.getMonth();
          renderPopupBody();
        });
      });
      popup.querySelectorAll('[data-dp-iso]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var iso = btn.getAttribute('data-dp-iso');
          inst.hiddenInput.value = iso;
          syncInstance(inst);
          closePopup();
          dispatchNativeChange(inst.hiddenInput);
        });
      });
      popup.querySelector('[data-dp-clear]').addEventListener('click', function () {
        inst.hiddenInput.value = '';
        syncInstance(inst);
        closePopup();
        dispatchNativeChange(inst.hiddenInput);
      });
      popup.querySelector('[data-dp-today]').addEventListener('click', function () {
        inst.hiddenInput.value = formatISODate(today);
        syncInstance(inst);
        closePopup();
        dispatchNativeChange(inst.hiddenInput);
      });
    }

    inst.wrapper.appendChild(popup);
    activePopup = popup;
    activeInstanceId = inst.id;
    renderPopupBody();

    // ปรับตำแหน่งไม่ให้ล้นขอบขวาของหน้าจอมือถือ/เดสก์ท็อป
    var rect = popup.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) {
      popup.classList.remove('left-0');
      popup.classList.add('right-0');
    }
  }

  function syncInstance(inst) {
    if (!inst) return;
    var dt = parseISODate(inst.hiddenInput.value);
    inst.displayInput.value = dt ? formatThaiInput(dt) : '';
    inst.displayInput.disabled = Boolean(inst.hiddenInput.disabled);
    inst.toggleBtn.disabled = Boolean(inst.hiddenInput.disabled);

    if (inst.hiddenInput.classList.contains('form-control-error')) {
      inst.displayInput.classList.add('form-control-error');
    } else {
      inst.displayInput.classList.remove('form-control-error');
    }
  }

  function enhanceInput(hiddenInput) {
    if (!hiddenInput || instances[hiddenInput.id]) return;

    var id = hiddenInput.id;
    var isIvory = hiddenInput.className.indexOf('border-ivory-300') !== -1;
    var defaultYearBE = id === 'input-birth-date' ? 2530 : null;

    var wrapper = document.createElement('div');
    wrapper.className = 'thai-dp-wrap relative';
    hiddenInput.parentNode.insertBefore(wrapper, hiddenInput);
    wrapper.appendChild(hiddenInput);

    var displayInput = document.createElement('input');
    displayInput.type = 'text';
    displayInput.inputMode = 'numeric';
    displayInput.autocomplete = 'off';
    displayInput.placeholder = 'วว/ดด/ปปปป (พ.ศ.)';
    displayInput.setAttribute('aria-label', id + ' รูปแบบ พ.ศ.');
    displayInput.className =
      'form-control w-full rounded-xl border ' +
      (isIvory ? 'border-ivory-300' : 'border-slate-300') +
      ' bg-white pl-3 pr-9 py-2 text-sm text-slate-800 disabled:bg-slate-100 disabled:text-slate-400';

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className =
      'absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-navy-700 hover:bg-ivory-100 disabled:text-slate-400 disabled:hover:bg-transparent flex items-center justify-center transition cursor-pointer';
    toggleBtn.setAttribute('aria-label', 'เปิดปฏิทิน พ.ศ.');
    toggleBtn.innerHTML = '<i class="fa-regular fa-calendar text-sm"></i>';

    wrapper.appendChild(displayInput);
    wrapper.appendChild(toggleBtn);

    var inst = {
      id: id,
      hiddenInput: hiddenInput,
      displayInput: displayInput,
      toggleBtn: toggleBtn,
      wrapper: wrapper,
      defaultYearBE: defaultYearBE,
    };
    instances[id] = inst;

    // เชื่อม <label for="..."> ให้โฟกัสที่ช่องแสดงผล พ.ศ.
    var lbl = document.querySelector('label[for="' + id + '"]');
    if (lbl) {
      lbl.addEventListener('click', function (e) {
        if (!hiddenInput.disabled) {
          e.preventDefault();
          displayInput.focus();
        }
      });
    }

    function commitTypedValue() {
      var raw = displayInput.value.trim();
      if (!raw) {
        if (hiddenInput.value !== '') {
          hiddenInput.value = '';
          dispatchNativeChange(hiddenInput);
        }
        return;
      }
      var parsed = parseTypedThaiDate(raw);
      if (parsed) {
        var newISO = formatISODate(parsed);
        displayInput.value = formatThaiInput(parsed);
        if (hiddenInput.value !== newISO) {
          hiddenInput.value = newISO;
          dispatchNativeChange(hiddenInput);
        }
      } else {
        // คืนค่าเดิมที่ถูกต้องหากรูปแบบไม่ถูกต้อง
        syncInstance(inst);
      }
    }

    displayInput.addEventListener('blur', commitTypedValue);
    displayInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitTypedValue();
        closePopup();
      }
    });

    toggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (activeInstanceId === id) {
        closePopup();
      } else {
        buildCalendarPopup(inst);
      }
    });

    displayInput.addEventListener('click', function (e) {
      e.stopPropagation();
      if (activeInstanceId !== id) {
        buildCalendarPopup(inst);
      }
    });

    syncInstance(inst);
  }

  function initThaiDatePickers() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('input[data-thai-date="1"]').forEach(enhanceInput);

    document.addEventListener('click', function (e) {
      if (activePopup && !activePopup.contains(e.target)) {
        closePopup();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activePopup) {
        closePopup();
      }
    });
  }

  global.RD_THAI_DP = {
    init: initThaiDatePickers,
    sync: function (elOrId) {
      var id = typeof elOrId === 'string' ? elOrId : (elOrId && elOrId.id);
      if (id && instances[id]) syncInstance(instances[id]);
    },
    syncAll: function () {
      Object.keys(instances).forEach(function (id) {
        syncInstance(instances[id]);
      });
    },
    parseTypedThaiDate: parseTypedThaiDate,
    formatThaiInput: formatThaiInput,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_THAI_DP;
  } else if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initThaiDatePickers);
    } else {
      initThaiDatePickers();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
