/**
 * ฐานข้อมูลเหรียญจักรพรรดิมาลา (ร.จ.พ.) และเหรียญที่ระลึกพระราชทานในวาระสำคัญ 24 รายการ (พ.ศ. 2493 – 2567)
 * พร้อมกลไกคัดกรองสิทธิการประดับแพรแถบย่อ และจัดเรียงตามลำดับเกียรติ สลค.
 */

(function (global) {
  'use strict';

  var DATA = global.RD_DATA || (typeof require === 'function' ? require('./decorations.js') : null);
  var ENGINE = global.RD_ENGINE || (typeof require === 'function' ? require('./rules-engine.js') : null);

  /**
   * เหรียญจักรพรรดิมาลา (ร.จ.พ.) — บำเหน็จความชอบในราชการ (รับราชการเรียบร้อย >= 25 ปีบริบูรณ์)
   */
  var RJP_MEDAL = {
    id: 'rjp',
    kind: 'rjp',
    code: 'ร.จ.พ.',
    name: 'เหรียญจักรพรรดิมาลา',
    shortName: 'จักรพรรดิมาลา (25 ปี)',
    yearBE: null,
    sortGroup: 2, // 1 = เครื่องราชฯ ช้างเผือก/มงกุฎไทย, 2 = ร.จ.พ., 3 = เหรียญที่ระลึก
    sortOrder: 1,
    minServiceYears: 25,
    photoPath: 'images/ribbons/rjp.png',
    cleanPhotoPath: 'images/ribbons-clean/rjp.png',
    ruleNote: 'เหรียญบำเหน็จความชอบสำหรับข้าราชการพลเรือนที่รับราชการเรียบร้อยมาไม่น้อยกว่า 25 ปีบริบูรณ์ ต้องได้รับพระราชทานและประกาศในราชกิจจานุเบกษาแล้วจึงประดับได้',
  };

  /**
   * เหรียญที่ระลึก 24 รายการ (พ.ศ. 2493 – 2567) เรียงลำดับวาระจากเก่าไปใหม่ตามทำเนียบแพรแถบย่อ
   */
  var COMMEMORATIVE_MEDALS = [
    {
      id: 'com_2493',
      kind: 'commemorative',
      order: 1,
      yearBE: 2493,
      code: 'บ.ภ.9',
      shortName: 'บรมราชาภิเษก ร.9 (2493)',
      name: 'เหรียญที่ระลึกพระราชพิธีบรมราชาภิเษก รัชกาลที่ 9',
      photoPath: 'images/commemorative/2493.png',
      ruleType: 'royal_grant_only',
      ruleNote: 'ต้องเป็นผู้ที่ได้รับพระราชทานโดยตรงเท่านั้น (ไม่เปิดให้ประดับทั่วไปตามปีเกิด)',
      stripes: [
        { p: 0, w: 14, c: '#eab308' }, { p: 14, w: 14, c: '#f8fafc' },
        { p: 28, w: 14, c: '#eab308' }, { p: 42, w: 16, c: '#f8fafc' },
        { p: 58, w: 14, c: '#eab308' }, { p: 72, w: 14, c: '#f8fafc' },
        { p: 86, w: 14, c: '#eab308' },
      ],
    },
    {
      id: 'com_2500',
      kind: 'commemorative',
      order: 2,
      yearBE: 2500,
      code: '25 พ.ศ.',
      shortName: 'ฉลอง 25 พุทธศตวรรษ (2500)',
      name: 'เหรียญงานฉลอง 25 พุทธศตวรรษ',
      photoPath: 'images/commemorative/2500.png',
      ruleType: 'alive_13_may_2500',
      ruleNote: 'ตาม พ.ร.บ. พ.ศ. 2499 ผู้มีสิทธิประดับต้องมีชีวิตอยู่ในวันฉลองฯ (เกิดไม่เกินวันที่ 13 พ.ค. 2500)',
      stripes: [
        { p: 0, w: 50, c: '#facc15' }, { p: 50, w: 50, c: '#dc2626' },
      ],
    },
    {
      id: 'com_2503',
      kind: 'commemorative',
      order: 3,
      yearBE: 2503,
      code: 'เยือนยุโรป',
      shortName: 'เสด็จฯ สหรัฐ-ยุโรป (2503)',
      name: 'เหรียญที่ระลึกเสด็จพระราชดำเนินเยือนสหรัฐอเมริกา และทวีปยุโรป',
      photoPath: 'images/commemorative/2503.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'เกิดทันในปี พ.ศ. 2503 หรือก่อนหน้านั้น (หรือได้รับพระราชทาน/มีสิทธิประดับตามระเบียบ)',
      stripes: [
        { p: 0, w: 12, c: '#f8fafc' }, { p: 12, w: 8, c: '#dc2626' },
        { p: 20, w: 8, c: '#38bdf8' }, { p: 28, w: 8, c: '#facc15' },
        { p: 36, w: 28, c: '#38bdf8' }, { p: 64, w: 8, c: '#facc15' },
        { p: 72, w: 8, c: '#38bdf8' }, { p: 80, w: 8, c: '#dc2626' },
        { p: 88, w: 12, c: '#f8fafc' },
      ],
    },
    {
      id: 'com_2514',
      kind: 'commemorative',
      order: 4,
      yearBE: 2514,
      code: 'รัชดาฯ 25',
      shortName: 'รัชดาภิเษก 25 ปี (2514)',
      name: 'เหรียญพระราชพิธีรัชดาภิเษก ฉลองสิริราชสมบัติครบ 25 ปี',
      photoPath: 'images/commemorative/2514.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2514 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 16, c: '#15803d' }, { p: 16, w: 12, c: '#f8fafc' },
        { p: 28, w: 10, c: '#facc15' }, { p: 38, w: 24, c: '#f8fafc' },
        { p: 62, w: 10, c: '#facc15' }, { p: 72, w: 12, c: '#f8fafc' },
        { p: 84, w: 16, c: '#15803d' },
      ],
    },
    {
      id: 'com_2515',
      kind: 'commemorative',
      order: 5,
      yearBE: 2515,
      code: 'สถาปนา ร.10',
      shortName: 'สถาปนาสยามมกุฎราชกุมาร (2515)',
      name: 'เหรียญที่ระลึกสถาปนาสมเด็จพระบรมโอรสาธิราชฯ เจ้าฟ้ามหาวชิราลงกรณ สยามมกุฎราชกุมาร',
      photoPath: 'images/commemorative/2515.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2515 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 30, c: '#f8fafc' }, { p: 30, w: 40, c: '#facc15' }, { p: 70, w: 30, c: '#f8fafc' },
      ],
    },
    {
      id: 'com_2520',
      kind: 'commemorative',
      order: 6,
      yearBE: 2520,
      code: 'สถาปนาพระเทพฯ',
      shortName: 'สถาปนาสมเด็จพระเทพฯ (2520)',
      name: 'เหรียญที่ระลึกสถาปนาสมเด็จพระเทพรัตนราชสุดาฯ สยามบรมราชกุมารี',
      photoPath: 'images/commemorative/2520.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2520 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 22, c: '#7e22ce' }, { p: 22, w: 20, c: '#facc15' },
        { p: 42, w: 16, c: '#7e22ce' }, { p: 58, w: 20, c: '#facc15' },
        { p: 78, w: 22, c: '#7e22ce' },
      ],
    },
    {
      id: 'com_2525_bicentennial',
      kind: 'commemorative',
      order: 7,
      yearBE: 2525,
      code: 'สมโภช 200 ปี',
      shortName: 'สมโภชกรุงรัตนโกสินทร์ 200 ปี (2525)',
      name: 'เหรียญที่ระลึกสมโภชกรุงรัตนโกสินทร์ 200 ปี',
      photoPath: 'images/commemorative/2525_bicentennial.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2525 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 8, c: '#facc15' }, { p: 8, w: 12, c: '#db2777' },
        { p: 20, w: 18, c: '#f8fafc' }, { p: 38, w: 24, c: '#22c55e' },
        { p: 62, w: 18, c: '#f8fafc' }, { p: 80, w: 12, c: '#db2777' },
        { p: 92, w: 8, c: '#facc15' },
      ],
    },
    {
      id: 'com_2525_queen50',
      kind: 'commemorative',
      order: 8,
      yearBE: 2525,
      code: '50 พรรษา ราชินี',
      shortName: 'สมเด็จพระนางเจ้าฯ 50 พรรษา (2525)',
      name: 'เหรียญที่ระลึกสมเด็จพระนางเจ้าสิริกิติ์ ทรงเจริญพระชนมายุ 50 พรรษา',
      photoPath: 'images/commemorative/2525_queen50.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2525 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 28, c: '#facc15' }, { p: 28, w: 44, c: '#2563eb' }, { p: 72, w: 28, c: '#facc15' },
      ],
    },
    {
      id: 'com_2527',
      kind: 'commemorative',
      order: 9,
      yearBE: 2527,
      code: 'สมเด็จย่า 84',
      shortName: 'สมเด็จย่า 7 รอบ 84 พรรษา (2527)',
      name: 'เหรียญที่ระลึกสมเด็จพระศรีนครินทราบรมราชชนนี ทรงเจริญพระชนมายุ 7 รอบ 84 พรรษา',
      photoPath: 'images/commemorative/2527.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2527 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 10, c: '#facc15' }, { p: 10, w: 16, c: '#f8fafc' },
        { p: 26, w: 48, c: '#dc2626' }, { p: 74, w: 16, c: '#f8fafc' },
        { p: 90, w: 10, c: '#facc15' },
      ],
    },
    {
      id: 'com_2530',
      kind: 'commemorative',
      order: 10,
      yearBE: 2530,
      code: '5 รอบ ร.9',
      shortName: 'ในหลวง ร.9 5 รอบ 60 พรรษา (2530)',
      name: 'เหรียญที่ระลึกพระบาทสมเด็จพระเจ้าอยู่หัว รัชกาลที่ 9 ทรงเจริญพระชนมพรรษา 5 รอบ 60 พรรษา',
      photoPath: 'images/commemorative/2530.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2530 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 28, c: '#f8fafc' }, { p: 28, w: 16, c: '#ea580c' },
        { p: 44, w: 12, c: '#facc15' }, { p: 56, w: 16, c: '#ea580c' },
        { p: 72, w: 28, c: '#f8fafc' },
      ],
    },
    {
      id: 'com_2531',
      kind: 'commemorative',
      order: 11,
      yearBE: 2531,
      code: 'รัชมังคลาภิเษก',
      shortName: 'รัชมังคลาภิเษก ร.9 (2531)',
      name: 'เหรียญพระราชพิธีรัชมังคลาภิเษก รัชกาลที่ 9',
      photoPath: 'images/commemorative/2531.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2531 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 46, c: '#facc15' }, { p: 46, w: 8, c: '#f8fafc' }, { p: 54, w: 46, c: '#facc15' },
      ],
    },
    {
      id: 'com_2535',
      kind: 'commemorative',
      order: 12,
      yearBE: 2535,
      code: '5 รอบ ราชินี',
      shortName: 'สมเด็จพระนางเจ้าฯ 5 รอบ (2535)',
      name: 'เหรียญพระราชพิธีเฉลิมพระชนมพรรษา 5 รอบ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ',
      photoPath: 'images/commemorative/2535.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2535 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 12, c: '#facc15' }, { p: 12, w: 12, c: '#f8fafc' },
        { p: 24, w: 52, c: '#0ea5e9' }, { p: 76, w: 12, c: '#f8fafc' },
        { p: 88, w: 12, c: '#facc15' },
      ],
    },
    {
      id: 'com_2539',
      kind: 'commemorative',
      order: 13,
      yearBE: 2539,
      code: 'กาญจนาฯ 50 ปี',
      shortName: 'กาญจนาภิเษก ครองราชย์ 50 ปี (2539)',
      name: 'เหรียญพระราชพิธีกาญจนาภิเษก ฉลองสิริราชสมบัติครบ 50 ปี',
      photoPath: 'images/commemorative/2539.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2539 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 28, c: '#facc15' }, { p: 28, w: 10, c: '#1d4ed8' },
        { p: 38, w: 24, c: '#facc15' }, { p: 62, w: 10, c: '#1d4ed8' },
        { p: 72, w: 28, c: '#facc15' },
      ],
    },
    {
      id: 'com_2542',
      kind: 'commemorative',
      order: 14,
      yearBE: 2542,
      code: '6 รอบ ร.9',
      shortName: 'ในหลวง ร.9 6 รอบ (2542)',
      name: 'เหรียญพระราชพิธีเฉลิมพระชนมพรรษา 6 รอบ พระบาทสมเด็จพระเจ้าอยู่หัว รัชกาลที่ 9',
      photoPath: 'images/commemorative/2542.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2542 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 16, c: '#1e3a8a' }, { p: 16, w: 8, c: '#f8fafc' },
        { p: 24, w: 52, c: '#facc15' }, { p: 76, w: 8, c: '#f8fafc' },
        { p: 84, w: 16, c: '#1e3a8a' },
      ],
    },
    {
      id: 'com_2547',
      kind: 'commemorative',
      order: 15,
      yearBE: 2547,
      code: '6 รอบ ราชินี',
      shortName: 'สมเด็จพระนางเจ้าฯ 6 รอบ (2547)',
      name: 'เหรียญพระราชพิธีเฉลิมพระชนมพรรษา 6 รอบ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ',
      photoPath: 'images/commemorative/2547.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2547 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 18, c: '#1e3a8a' }, { p: 18, w: 8, c: '#f8fafc' },
        { p: 26, w: 48, c: '#38bdf8' }, { p: 74, w: 8, c: '#f8fafc' },
        { p: 82, w: 18, c: '#1e3a8a' },
      ],
    },
    {
      id: 'com_2549',
      kind: 'commemorative',
      order: 16,
      yearBE: 2549,
      code: 'ครองราชย์ 60 ปี',
      shortName: 'ฉลองสิริราชสมบัติ 60 ปี (2549)',
      name: 'เหรียญพระราชพิธีฉลองสิริราชสมบัติครบ 60 ปี',
      photoPath: 'images/commemorative/2549.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2549 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 18, c: '#facc15' }, { p: 18, w: 14, c: '#1d4ed8' },
        { p: 32, w: 6, c: '#f8fafc' }, { p: 38, w: 24, c: '#1d4ed8' },
        { p: 62, w: 6, c: '#f8fafc' }, { p: 68, w: 14, c: '#1d4ed8' },
        { p: 82, w: 18, c: '#facc15' },
      ],
    },
    {
      id: 'com_2554',
      kind: 'commemorative',
      order: 17,
      yearBE: 2554,
      code: '7 รอบ ร.9',
      shortName: 'ในหลวง ร.9 7 รอบ (2554)',
      name: 'เหรียญพระราชพิธีเฉลิมพระชนมพรรษา 7 รอบ พระบาทสมเด็จพระเจ้าอยู่หัว รัชกาลที่ 9',
      photoPath: 'images/commemorative/2554.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2554 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 22, c: '#facc15' }, { p: 22, w: 6, c: '#f8fafc' },
        { p: 28, w: 44, c: '#1d4ed8' }, { p: 72, w: 6, c: '#f8fafc' },
        { p: 78, w: 22, c: '#facc15' },
      ],
    },
    {
      id: 'com_2555',
      kind: 'commemorative',
      order: 18,
      yearBE: 2555,
      code: '5 รอบ มวก.',
      shortName: 'สยามมกุฎฯ 5 รอบ (2555)',
      name: 'เหรียญที่ระลึกเฉลิมพระชนมพรรษา 5 รอบ สมเด็จพระบรมโอรสาธิราชฯ สยามมกุฎราชกุมาร',
      photoPath: 'images/commemorative/2555.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2555 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 32, c: '#facc15' }, { p: 32, w: 36, c: '#f8fafc' }, { p: 68, w: 32, c: '#facc15' },
      ],
    },
    {
      id: 'com_2558',
      kind: 'commemorative',
      order: 19,
      yearBE: 2558,
      code: '5 รอบ พระเทพฯ',
      shortName: 'สมเด็จพระเทพฯ 5 รอบ (2558)',
      name: 'เหรียญที่ระลึกฉลองพระชนมายุ 5 รอบ สมเด็จพระเทพรัตนราชสุดาฯ สยามบรมราชกุมารี',
      photoPath: 'images/commemorative/2558.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2558 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 8, c: '#facc15' }, { p: 8, w: 24, c: '#7e22ce' },
        { p: 32, w: 12, c: '#f8fafc' }, { p: 44, w: 12, c: '#7e22ce' },
        { p: 56, w: 12, c: '#f8fafc' }, { p: 68, w: 24, c: '#7e22ce' },
        { p: 92, w: 8, c: '#facc15' },
      ],
    },
    {
      id: 'com_2559',
      kind: 'commemorative',
      order: 20,
      yearBE: 2559,
      code: '7 รอบ ราชินี',
      shortName: 'สมเด็จพระนางเจ้าฯ 7 รอบ (2559)',
      name: 'เหรียญพระราชพิธีเฉลิมพระชนมพรรษา 7 รอบ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ',
      photoPath: 'images/commemorative/2559.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'มีสิทธิประดับสำหรับผู้ที่เกิดในปี พ.ศ. 2559 หรือก่อนหน้านั้น',
      stripes: [
        { p: 0, w: 30, c: '#0284c7' }, { p: 30, w: 40, c: '#f8fafc' }, { p: 70, w: 30, c: '#0284c7' },
      ],
    },
    {
      id: 'com_2562_coronation',
      kind: 'commemorative',
      order: 21,
      yearBE: 2562,
      code: 'บรมราชาภิเษก ร.10',
      shortName: 'บรมราชาภิเษก ร.10 (2562)',
      name: 'เหรียญพระราชพิธีบรมราชาภิเษก รัชกาลที่ 10',
      photoPath: 'images/commemorative/2562_coronation.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'ข้าราชการและประชาชนมีสิทธิประดับได้ (เกิดปี 2562 หรือก่อนหน้านั้น)',
      stripes: [
        { p: 0, w: 14, c: '#f8fafc' }, { p: 14, w: 14, c: '#f59e0b' },
        { p: 28, w: 14, c: '#f8fafc' }, { p: 42, w: 16, c: '#f59e0b' },
        { p: 58, w: 14, c: '#f8fafc' }, { p: 72, w: 14, c: '#f59e0b' },
        { p: 86, w: 14, c: '#f8fafc' },
      ],
    },
    {
      id: 'com_2562_queen',
      kind: 'commemorative',
      order: 22,
      yearBE: 2562,
      code: 'สถาปนาราชินี ร.10',
      shortName: 'สถาปนาสมเด็จพระนางเจ้าสุทิดาฯ (2562)',
      name: 'เหรียญพระราชพิธีสถาปนา สมเด็จพระนางเจ้าสุทิดา พัชรสุธาพิมลลักษณ พระบรมราชินี',
      photoPath: 'images/commemorative/2562_queen.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'ข้าราชการและประชาชนมีสิทธิประดับได้ (เกิดปี 2562 หรือก่อนหน้านั้น)',
      stripes: [
        { p: 0, w: 10, c: '#facc15' }, { p: 10, w: 10, c: '#f8fafc' },
        { p: 20, w: 60, c: '#7e22ce' }, { p: 80, w: 10, c: '#f8fafc' },
        { p: 90, w: 10, c: '#facc15' },
      ],
    },
    {
      id: 'com_2565',
      kind: 'commemorative',
      order: 23,
      yearBE: 2565,
      code: '90 พรรษา พันปีหลวง',
      shortName: 'พระพันปีหลวง 90 พรรษา (2565)',
      name: 'เหรียญที่ระลึกเฉลิมพระชนมพรรษา 90 พรรษา สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง',
      photoPath: 'images/commemorative/2565.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'ข้าราชการและประชาชนมีสิทธิประดับได้ (เกิดปี 2565 หรือก่อนหน้านั้น)',
      stripes: [
        { p: 0, w: 24, c: '#2563eb' }, { p: 24, w: 8, c: '#f8fafc' },
        { p: 32, w: 36, c: '#0ea5e9' }, { p: 68, w: 8, c: '#f8fafc' },
        { p: 76, w: 24, c: '#2563eb' },
      ],
    },
    {
      id: 'com_2567',
      kind: 'commemorative',
      order: 24,
      yearBE: 2567,
      code: '6 รอบ ร.10',
      shortName: 'ในหลวง ร.10 6 รอบ (2567)',
      name: 'เหรียญพระราชพิธีมหามงคลเฉลิมพระชนมพรรษา 6 รอบ พระบาทสมเด็จพระเจ้าอยู่หัว รัชกาลที่ 10',
      photoPath: 'images/commemorative/2567.png',
      ruleType: 'born_on_or_before_year',
      ruleNote: 'ข้าราชการและประชาชนมีสิทธิประดับได้ (เกิดปี 2567 หรือก่อนหน้านั้น)',
      stripes: [
        { p: 0, w: 12, c: '#f8fafc' }, { p: 12, w: 8, c: '#7e22ce' },
        { p: 20, w: 14, c: '#eab308' }, { p: 34, w: 32, c: '#f8fafc' },
        { p: 66, w: 14, c: '#eab308' }, { p: 80, w: 8, c: '#7e22ce' },
        { p: 88, w: 12, c: '#f8fafc' },
      ],
    },
  ];

  var COMMEMORATIVE_MAP = {};
  COMMEMORATIVE_MEDALS.forEach(function (m) {
    COMMEMORATIVE_MAP[m.id] = m;
  });

  function getRoyalCleanPhotoPath(dec) {
    if (!dec || !dec.photoPath) return null;
    return dec.photoPath.replace('images/ribbons/', 'images/ribbons-clean/');
  }

  /**
   * คืนข้อมูลไอเท็มทุกประเภทด้วย ID มาตรฐาน:
   * - 'royal_<order>' (หรืออักษรย่อ เช่น 'ต.ม.')
   * - 'rjp' (เหรียญจักรพรรดิมาลา)
   * - 'com_2493' .. 'com_2567' (เหรียญที่ระลึก 24 วาระ)
   */
  function getCatalogItemById(id) {
    if (!id) return null;
    if (id === 'rjp') {
      return {
        id: 'rjp',
        kind: 'rjp',
        code: RJP_MEDAL.code,
        name: RJP_MEDAL.name,
        shortName: RJP_MEDAL.shortName,
        sortGroup: 2,
        sortOrder: 1,
        photoPath: RJP_MEDAL.photoPath,
        cleanPhotoPath: RJP_MEDAL.cleanPhotoPath,
        ruleNote: RJP_MEDAL.ruleNote,
      };
    }

    if (COMMEMORATIVE_MAP[id]) {
      var cm = COMMEMORATIVE_MAP[id];
      return {
        id: cm.id,
        kind: 'commemorative',
        code: cm.code,
        name: cm.name,
        shortName: cm.shortName,
        yearBE: cm.yearBE,
        order: cm.order,
        sortGroup: 3,
        sortOrder: cm.order,
        photoPath: cm.photoPath,
        cleanPhotoPath: cm.photoPath,
        ruleType: cm.ruleType,
        ruleNote: cm.ruleNote,
        stripes: cm.stripes,
      };
    }

    var dec = null;
    if (id.indexOf('royal_') === 0) {
      var ord = parseInt(id.replace('royal_', ''), 10);
      dec = DATA.getDecorationByOrder(ord);
    } else {
      dec = DATA.getDecorationByCode(id);
    }

    if (dec) {
      return {
        id: 'royal_' + dec.order,
        kind: 'royal',
        code: dec.code,
        name: dec.name,
        shortName: dec.code + ' (' + dec.name + ')',
        order: dec.order,
        isSash: dec.isSash,
        sortGroup: 1,
        sortOrder: 100 - dec.order, // สูงสุด (16) -> ค่า sortOrder น้อยสุด (มาก่อนทางซ้าย)
        photoPath: dec.photoPath || null,
        cleanPhotoPath: getRoyalCleanPhotoPath(dec),
        ruleNote: dec.classLabel + ' — ประดับได้เมื่อได้รับพระราชทานและประกาศราชกิจจานุเบกษาแล้ว',
      };
    }
    return null;
  }

  /**
   * เรียงรายการ ID แพรแถบตามลำดับเกียรติทางราชการ (ซ้ายไปขวา แถวบนลงล่าง):
   * 1. เครื่องราชฯ (16 -> 1)
   * 2. เหรียญจักรพรรดิมาลา (ร.จ.พ.)
   * 3. เหรียญที่ระลึก 24 วาระ (เก่า -> ใหม่: 2493 -> 2567)
   */
  function sortRackItemsByPrecedence(itemIds) {
    return (itemIds || []).slice().sort(function (aId, bId) {
      var a = getCatalogItemById(aId);
      var b = getCatalogItemById(bId);
      if (!a && !b) return 0;
      if (!a) return 1;
      if (!b) return -1;
      if (a.sortGroup !== b.sortGroup) return a.sortGroup - b.sortGroup;
      return a.sortOrder - b.sortOrder;
    });
  }

  /**
   * ตรวจสอบว่าการจัดลำดับในแถวตรงตามลำดับเกียรติ สลค. หรือไม่
   */
  function validateRackOrder(itemIds) {
    if (!itemIds || itemIds.length <= 1) return { isValid: true, message: 'ลำดับถูกต้องตามระเบียบฯ' };
    var sorted = sortRackItemsByPrecedence(itemIds);
    for (var i = 0; i < itemIds.length; i++) {
      if (itemIds[i] !== sorted[i]) {
        var cur = getCatalogItemById(itemIds[i]);
        var exp = getCatalogItemById(sorted[i]);
        return {
          isValid: false,
          message:
            'ลำดับตำแหน่งที่ ' +
            (i + 1) +
            ' (' +
            (cur ? cur.code : itemIds[i]) +
            ') ยังไม่ตรงตามลำดับเกียรติ สลค. ควรวาง "' +
            (exp ? exp.code : sorted[i]) +
            '" ไว้ก่อนหน้า',
        };
      }
    }
    return { isValid: true, message: 'จัดเรียงลำดับเกียรติซ้าย-ขวาถูกต้องตามระเบียบ สลค.' };
  }

  /**
   * ประเมินว่าครู/บุคลากรสามารถประดับแพรแถบใดได้บ้าง จากข้อมูลหน้าตรวจสอบสิทธิ + ปีเกิด
   * @param {Object} profile
   * @param {string} [profile.currentCode]    ชั้นเครื่องราชฯ ที่ได้รับจริงล่าสุด ('NONE' หรืออักษรย่อ)
   * @param {string} [profile.birthDateStr]   YYYY-MM-DD (ถ้ามี)
   * @param {number|null} [profile.birthYearBE] ปี พ.ศ. เกิด (กรณีระบุเฉพาะปี)
   * @param {string} [profile.startDateStr]   YYYY-MM-DD วันบรรจุรับราชการ
   * @param {boolean} [profile.hasRjp]        ได้รับพระราชทาน ร.จ.พ. แล้วหรือไม่
   * @param {number} [profile.checkYearBE]    ปี พ.ศ. ที่อ้างอิง
   */
  function evaluateWearableRibbons(profile) {
    var p = profile || {};
    var checkYearBE = parseInt(p.checkYearBE, 10) || (new Date().getFullYear() + 543);
    var birthDate = ENGINE ? ENGINE.parseISODate(p.birthDateStr) : null;
    var birthYearBE = null;
    if (birthDate) {
      birthYearBE = birthDate.getFullYear() + 543;
    } else if (p.birthYearBE && !isNaN(parseInt(p.birthYearBE, 10))) {
      birthYearBE = parseInt(p.birthYearBE, 10);
    }

    var startDate = ENGINE ? ENGINE.parseISODate(p.startDateStr) : null;
    var cutoffDate = ENGINE ? ENGINE.getServiceCutoffDate(checkYearBE) : new Date(checkYearBE - 543, 4, 28);
    var serviceDiff = startDate && ENGINE ? ENGINE.calcDateDiff(startDate, cutoffDate) : null;
    var serviceYears = serviceDiff && !serviceDiff.isNegative ? serviceDiff.years : 0;
    var eligibleForRjpByYears = serviceYears >= 25;

    // 1. เครื่องราชฯ สูงสุดที่ได้รับจริง
    var currentDec = DATA ? DATA.getDecorationByCode(p.currentCode) : null;
    var royalIds = [];
    if (currentDec) {
      royalIds.push('royal_' + currentDec.order);
    }

    // 2. เหรียญจักรพรรดิมาลา (ประดับได้เมื่อได้รับพระราชทาน ร.จ.พ. แล้ว)
    var rjpStatus = p.hasRjp ? 'granted' : (eligibleForRjpByYears ? 'eligible_not_granted' : 'not_yet');

    // 3. เหรียญที่ระลึก 24 วาระ (ประเมินจากปีเกิด / วันที่ 13 พ.ค. 2500 / 2493)
    var commemorativeResults = COMMEMORATIVE_MEDALS.map(function (m) {
      var eligible = false;
      var status = 'unknown';
      var reason = '';

      if (m.ruleType === 'royal_grant_only') {
        eligible = false;
        status = 'special';
        reason = 'ต้องได้รับพระราชทานโดยตรงในรัชกาลที่ 9 เท่านั้น';
      } else if (!birthYearBE) {
        eligible = false;
        status = 'need_birth';
        reason = 'กรุณาระบุวันเกิด / ปี พ.ศ. เกิด เพื่อคัดกรองสิทธิ';
      } else if (m.ruleType === 'alive_13_may_2500') {
        if (birthDate) {
          var cutoff2500 = new Date(1957, 4, 13); // 13 พ.ค. 2500
          eligible = birthDate.getTime() <= cutoff2500.getTime();
        } else {
          eligible = birthYearBE <= 2500;
        }
        status = eligible ? 'eligible' : 'ineligible';
        reason = eligible
          ? 'มีชีวิตอยู่ในวันฉลองฯ 13 พ.ค. 2500 (มีสิทธิประดับ)'
          : 'เกิดหลัง 13 พ.ค. 2500 (ไม่มีสิทธิประดับตาม พ.ร.บ. 2499)';
      } else {
        eligible = birthYearBE <= m.yearBE;
        status = eligible ? 'eligible' : 'ineligible';
        reason = eligible
          ? 'เกิดทันในปี พ.ศ. ' + m.yearBE + ' (มีสิทธิประดับ)'
          : 'เกิดหลังปี พ.ศ. ' + m.yearBE + ' (ไม่ทันวาระ)';
      }

      return {
        medal: m,
        eligible: eligible,
        status: status,
        reason: reason,
      };
    });

    // รวมชุดแนะนำอัตโนมัติ (เครื่องราชฯ + ร.จ.พ. ถ้าได้รับแล้ว + เหรียญที่ระลึกที่เกิดทัน)
    var recommendedIds = royalIds.slice();
    if (p.hasRjp) recommendedIds.push('rjp');
    commemorativeResults.forEach(function (cr) {
      if (cr.eligible) recommendedIds.push(cr.medal.id);
    });
    recommendedIds = sortRackItemsByPrecedence(recommendedIds);

    return {
      birthYearBE: birthYearBE,
      serviceYears: serviceYears,
      currentDec: currentDec,
      rjpStatus: rjpStatus,
      eligibleForRjpByYears: eligibleForRjpByYears,
      commemorativeResults: commemorativeResults,
      eligibleCommemorativeCount: commemorativeResults.filter(function (c) { return c.eligible; }).length,
      recommendedIds: recommendedIds,
    };
  }

  /**
   * สร้าง SVG แพรแถบเหรียญจักรพรรดิมาลา (ร.จ.พ.): แถบผ้าพื้นแดง ขอบเหลือง-เขียว (ไม่มีเข็มกลาง)
   */
  function renderRjpRibbonSVG(width, height, isFlush) {
    var w = width || 116;
    var h = height || 44;
    var sizeAttrs = isFlush ? 'class="w-full h-full block" preserveAspectRatio="none"' : 'width="' + w + '" height="' + h + '"';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" ' + sizeAttrs + ' viewBox="0 0 220 84" role="img" aria-label="แพรแถบ เหรียญจักรพรรดิมาลา ร.จ.พ.">' +
      '<defs>' +
      '<pattern id="rjp_weave" width="4" height="4" patternUnits="userSpaceOnUse">' +
      '<line x1="0" y1="0" x2="4" y2="0" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>' +
      '<line x1="0" y1="2" x2="4" y2="2" stroke="rgba(0,0,0,0.09)" stroke-width="1"/>' +
      '</pattern>' +
      '</defs>' +
      '<rect x="0" y="0" width="220" height="84" fill="#B91C1C"/>' +
      '<rect x="0" y="0" width="22" height="84" fill="#15803D"/>' +
      '<rect x="22" y="0" width="16" height="84" fill="#FACC15"/>' +
      '<rect x="182" y="0" width="16" height="84" fill="#FACC15"/>' +
      '<rect x="198" y="0" width="22" height="84" fill="#15803D"/>' +
      '<rect x="0" y="0" width="220" height="84" fill="url(#rjp_weave)"/>' +
      '</svg>'
    );
  }

  /**
   * สร้าง SVG แพรแถบเครื่องราชฯ แบบไร้ขอบขนาดมาตรฐาน 220x84 สำหรับชั้นที่ไม่มีภาพถ่าย (เช่น บ.ม., ป.ช.–ม.ป.ช.)
   */
  function renderRoyalFlushVectorSVG(dec) {
    var stripes = '';
    if (dec.code === 'ม.ป.ช.') {
      stripes =
        '<rect x="0" y="0" width="220" height="84" fill="#B91C1C"/>' +
        '<rect x="11" y="0" width="16" height="84" fill="#15803D"/><rect x="193" y="0" width="16" height="84" fill="#15803D"/>' +
        '<rect x="27" y="0" width="6" height="84" fill="#F8FAFC"/><rect x="47" y="0" width="6" height="84" fill="#F8FAFC"/>' +
        '<rect x="167" y="0" width="6" height="84" fill="#F8FAFC"/><rect x="187" y="0" width="6" height="84" fill="#F8FAFC"/>' +
        '<rect x="33" y="0" width="14" height="84" fill="#1D4ED8"/><rect x="173" y="0" width="14" height="84" fill="#1D4ED8"/>';
    } else if (dec.code === 'ม.ว.ม.') {
      stripes =
        '<rect x="0" y="0" width="220" height="84" fill="#1E3A8A"/>' +
        '<rect x="16" y="0" width="7" height="84" fill="#F8FAFC"/><rect x="43" y="0" width="7" height="84" fill="#F8FAFC"/>' +
        '<rect x="170" y="0" width="7" height="84" fill="#F8FAFC"/><rect x="197" y="0" width="7" height="84" fill="#F8FAFC"/>' +
        '<rect x="23" y="0" width="20" height="84" fill="#DC2626"/><rect x="177" y="0" width="20" height="84" fill="#DC2626"/>';
    } else if (dec.family === 'crown') {
      stripes =
        '<rect x="0" y="0" width="220" height="84" fill="#1D3A8A"/>' +
        '<rect x="0" y="0" width="20" height="84" fill="#15803D"/><rect x="200" y="0" width="20" height="84" fill="#15803D"/>' +
        '<rect x="20" y="0" width="10" height="84" fill="#FACC15"/><rect x="190" y="0" width="10" height="84" fill="#FACC15"/>' +
        '<rect x="30" y="0" width="16" height="84" fill="#DC2626"/><rect x="174" y="0" width="16" height="84" fill="#DC2626"/>';
    } else {
      stripes =
        '<rect x="0" y="0" width="220" height="84" fill="#B91C1C"/>' +
        '<rect x="0" y="0" width="18" height="84" fill="#15803D"/><rect x="202" y="0" width="18" height="84" fill="#15803D"/>' +
        '<rect x="18" y="0" width="7" height="84" fill="#FACC15"/><rect x="39" y="0" width="7" height="84" fill="#FACC15"/>' +
        '<rect x="174" y="0" width="7" height="84" fill="#FACC15"/><rect x="195" y="0" width="7" height="84" fill="#FACC15"/>' +
        '<rect x="25" y="0" width="14" height="84" fill="#1D4ED8"/><rect x="181" y="0" width="14" height="84" fill="#1D4ED8"/>';
    }
    var emblem =
      '<g transform="translate(110,42)">' +
      '<circle cx="0" cy="0" r="19" fill="#FBBF24" stroke="#78350F" stroke-width="2"/>' +
      '<circle cx="0" cy="0" r="11" fill="' + (dec.family === 'crown' ? '#1E3A8A' : '#991B1B') + '" stroke="#FEF08A" stroke-width="1.5"/>' +
      '</g>';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" class="w-full h-full block" viewBox="0 0 220 84" role="img" aria-label="แพรแถบ ' +
      dec.name +
      '">' +
      stripes +
      emblem +
      '</svg>'
    );
  }

  var ASSET_CACHE_VER = '?v=20261217a';
  function imgSrc(path) {
    return path ? path + ASSET_CACHE_VER : '';
  }

  /**
   * สร้าง HTML แสดงแพรแถบของรายการใดๆ ในคลัง (isFlushRack = true จะต่อชิดขอบ 100% แบบแผงติดจริง)
   */
  function renderRackItemVisualHTML(itemId, size, isFlushRack) {
    var item = getCatalogItemById(itemId);
    if (!item) return '';

    if (isFlushRack) {
      if (item.kind === 'royal') {
        if (item.cleanPhotoPath) {
          return '<img src="' + imgSrc(item.cleanPhotoPath) + '" alt="' + item.name + '" draggable="false" class="rack-royal-emblem-img">';
        }
        var dec = DATA.getDecorationByOrder(item.order);
        return dec ? renderRoyalFlushVectorSVG(dec) : '';
      }
      if (item.kind === 'rjp') {
        if (item.cleanPhotoPath) {
          return '<img src="' + imgSrc(item.cleanPhotoPath) + '" alt="' + item.name + '" draggable="false" class="w-full h-full block object-fill">';
        }
        return renderRjpRibbonSVG(220, 84, true);
      }
      return '<img src="' + imgSrc(item.photoPath) + '" alt="' + item.name + '" draggable="false" class="w-full h-full block object-fill">';
    }

    var dims = {
      xs: { w: 72, h: 27 },
      sm: { w: 96, h: 36 },
      md: { w: 116, h: 44 },
    }[size || 'sm'];

    if (item.kind === 'royal') {
      if (item.cleanPhotoPath) {
        return (
          '<span class="rack-bar-slot inline-flex items-center justify-center relative" style="width:' + dims.w + 'px;height:' + dims.h + 'px;">' +
          '<img src="' + imgSrc(item.cleanPhotoPath) + '" alt="' + item.name + '" draggable="false" class="rack-royal-emblem-img">' +
          '</span>'
        );
      }
      return (
        '<span class="rack-bar-slot inline-flex items-center justify-center" style="width:' + dims.w + 'px;height:' + dims.h + 'px;">' +
        DATA.renderRibbonSVG(item.code, size === 'xs' ? 'xs' : 'sm', true) +
        '</span>'
      );
    }

    if (item.kind === 'rjp') {
      if (item.cleanPhotoPath) {
        return (
          '<span class="rack-bar-slot inline-flex items-center justify-center rounded-[2px] overflow-hidden shadow-sm border border-slate-300 bg-white" style="width:' + dims.w + 'px;height:' + dims.h + 'px;">' +
          '<img src="' + imgSrc(item.cleanPhotoPath) + '" alt="' + item.name + '" draggable="false" class="w-full h-full object-fill">' +
          '</span>'
        );
      }
      return (
        '<span class="rack-bar-slot inline-flex items-center justify-center rounded-[2px] overflow-hidden shadow-sm border border-slate-300" style="width:' + dims.w + 'px;height:' + dims.h + 'px;">' +
        renderRjpRibbonSVG(dims.w, dims.h, false) +
        '</span>'
      );
    }

    return (
      '<span class="rack-bar-slot inline-flex items-center justify-center rounded-[2px] overflow-hidden shadow-sm border border-slate-200 bg-white" style="width:' + dims.w + 'px;height:' + dims.h + 'px;">' +
      '<img src="' + imgSrc(item.photoPath) + '" alt="' + item.name + '" draggable="false" class="w-full h-full object-fill">' +
      '</span>'
    );
  }

  /**
   * ช่วงปี พ.ศ. เกิดตามธรรมเนียมที่ข้าราชการและร้านเครื่องหมายนิยมเทียบชุดแพรแถบย่อ
   */
  var BIRTH_YEAR_BRACKETS = [
    { label: 'พ.ศ. 2500 หรือก่อนหน้า', sampleYear: 2500, startMedalYear: 2500, note: 'รวม 25 พุทธศตวรรษ (เกิด ≤ 13 พ.ค. 2500) ถึง 2567' },
    { label: 'พ.ศ. 2501 – 2503', sampleYear: 2503, startMedalYear: 2503, note: 'เริ่มจากเสด็จฯ สหรัฐ-ยุโรป (2503) ถึง 2567' },
    { label: 'พ.ศ. 2504 – 2514', sampleYear: 2514, startMedalYear: 2514, note: 'เริ่มจากรัชดาภิเษก 25 ปี (2514) ถึง 2567' },
    { label: 'พ.ศ. 2515 – 2520', sampleYear: 2520, startMedalYear: 2520, note: 'เริ่มจากสถาปนาสมเด็จพระเทพฯ (2520) ถึง 2567 (หรือ 2515 ถ้าเกิด ≤ 2515)' },
    { label: 'พ.ศ. 2521 – 2525', sampleYear: 2525, startMedalYear: 2525, note: 'เริ่มจากสมโภชกรุงรัตนโกสินทร์ 200 ปี (2525) ถึง 2567' },
    { label: 'พ.ศ. 2526 – 2527', sampleYear: 2527, startMedalYear: 2527, note: 'เริ่มจากสมเด็จย่า 84 พรรษา (2527) ถึง 2567' },
    { label: 'พ.ศ. 2528 – 2530', sampleYear: 2530, startMedalYear: 2530, note: 'เริ่มจากในหลวง ร.9 5 รอบ 60 พรรษา (2530) ถึง 2567' },
    { label: 'พ.ศ. 2531', sampleYear: 2531, startMedalYear: 2531, note: 'เริ่มจากรัชมังคลาภิเษก (2531) ถึง 2567' },
    { label: 'พ.ศ. 2532 – 2535', sampleYear: 2535, startMedalYear: 2535, note: 'เริ่มจากสมเด็จพระนางเจ้าฯ 5 รอบ (2535) ถึง 2567' },
    { label: 'พ.ศ. 2536 – 2539', sampleYear: 2539, startMedalYear: 2539, note: 'เริ่มจากกาญจนาภิเษก 50 ปี (2539) ถึง 2567' },
    { label: 'พ.ศ. 2540 – 2542', sampleYear: 2542, startMedalYear: 2542, note: 'เริ่มจากในหลวง ร.9 6 รอบ 72 พรรษา (2542) ถึง 2567' },
    { label: 'พ.ศ. 2543 – 2547', sampleYear: 2547, startMedalYear: 2547, note: 'เริ่มจากสมเด็จพระนางเจ้าฯ 6 รอบ (2547) ถึง 2567' },
  ];

  /**
   * จัดชุดแพรแถบแบบกระชับสมส่วน (เช่น 6 ชิ้น = 2 แถว หรือ 9 ชิ้น = 3 แถว)
   * โดยคงเครื่องราชฯ + ร.จ.พ. ไว้ครบ แล้วคัดเหรียญที่ระลึกเรียงจากปีเกิด (หรือปีถัดไปหากปีนั้นไม่มี) ตามจำนวนช่องที่พอดี
   */
  function buildCompactPopularRack(evalRes, targetCount) {
    var ids = [];
    if (evalRes.currentDec) ids.push('royal_' + evalRes.currentDec.order);
    if (evalRes.rjpStatus === 'granted') ids.push('rjp');

    var eligibleComms = evalRes.commemorativeResults
      .filter(function (c) { return c.eligible; })
      .map(function (c) { return c.medal.id; });

    var remainingSlots = Math.max(0, targetCount - ids.length);
    if (eligibleComms.length > remainingSlots) {
      // เริ่มจากเหรียญปีเกิดเป็นอันแรก (ถ้าปีเกิดไม่มี เหรียญแรกใน eligibleComms จะเป็นปีถัดไปโดยอัตโนมัติ)
      eligibleComms = eligibleComms.slice(0, remainingSlots);
    }
    return sortRackItemsByPrecedence(ids.concat(eligibleComms));
  }

  /**
   * จัดชุดแพรแถบอัตโนมัติให้ครบเต็มทุกแถว (เริ่มต้นสูงสุด 3 แถว และไม่ให้เหลือเศษโด่แถวบน)
   */
  function buildFullRowRack(evalRes, colsPerRow, maxRows) {
    var cols = colsPerRow === 4 ? 4 : 3;
    var rowLimit = typeof maxRows === 'number' && maxRows > 0 ? maxRows : 3;
    var total = evalRes && evalRes.recommendedIds ? evalRes.recommendedIds.length : 0;
    if (total === 0) return [];
    var cappedTotal = Math.min(total, cols * rowLimit);
    var fullCount = cappedTotal <= cols ? cappedTotal : Math.floor(cappedTotal / cols) * cols;
    return buildCompactPopularRack(evalRes, fullCount);
  }

  global.RD_COMMEMORATIVE = {
    RJP_MEDAL: RJP_MEDAL,
    COMMEMORATIVE_MEDALS: COMMEMORATIVE_MEDALS,
    BIRTH_YEAR_BRACKETS: BIRTH_YEAR_BRACKETS,
    getCatalogItemById: getCatalogItemById,
    sortRackItemsByPrecedence: sortRackItemsByPrecedence,
    validateRackOrder: validateRackOrder,
    evaluateWearableRibbons: evaluateWearableRibbons,
    buildCompactPopularRack: buildCompactPopularRack,
    buildFullRowRack: buildFullRowRack,
    imgSrc: imgSrc,
    renderRjpRibbonSVG: renderRjpRibbonSVG,
    renderRackItemVisualHTML: renderRackItemVisualHTML,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_COMMEMORATIVE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
