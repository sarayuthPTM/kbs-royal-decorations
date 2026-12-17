/**
 * ฐานข้อมูลเครื่องราชอิสริยาภรณ์ 16 ชั้นตรา (ตามข้อ 11 ระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564)
 * พร้อมตัวสร้างแพรแถบมาตรฐานแบบ SVG และตารางเกณฑ์ บัญชี 16 และ บัญชี 26
 */

(function (global) {
  'use strict';

  /**
   * ฐานเงินเดือนอ้างอิงตาม พ.ร.บ. เงินเดือน เงินวิทยฐานะ และเงินประจำตำแหน่งข้าราชการครูฯ
   * (ใช้ตรวจสอบเงื่อนไขบัญชี 16 ลำดับที่ 2 และ ลำดับที่ 4)
   */
  const SALARY_THRESHOLDS = {
    K3_MIN: 19860, // เงินเดือนขั้นต่ำของอันดับ คศ. 3
    K3_MAX: 58390, // เงินเดือนขั้นสูงของอันดับ คศ. 3
  };

  /**
   * ลำดับชั้นตรา 16 ลำดับ ตามข้อ 11 แห่งระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564
   * เริ่มจากมงกุฎไทยสลับช้างเผือก
   */
  const DECORATIONS = [
    {
      order: 1,
      code: 'ร.ง.ม.',
      name: 'เหรียญเงินมงกุฎไทย',
      classLabel: 'ชั้นที่ 7 แห่งมงกุฎไทย',
      tierNumber: 7,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_medal_silver',
      shortDesc: 'เหรียญเงินประจำตระกูลมงกุฎไทย (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 2,
      code: 'ร.ง.ช.',
      name: 'เหรียญเงินช้างเผือก',
      classLabel: 'ชั้นที่ 7 แห่งช้างเผือก',
      tierNumber: 7,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_medal_silver',
      shortDesc: 'เหรียญเงินประจำตระกูลช้างเผือก (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 3,
      code: 'ร.ท.ม.',
      name: 'เหรียญทองมงกุฎไทย',
      classLabel: 'ชั้นที่ 6 แห่งมงกุฎไทย',
      tierNumber: 6,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_medal_gold',
      shortDesc: 'เหรียญทองประจำตระกูลมงกุฎไทย (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 4,
      code: 'ร.ท.ช.',
      name: 'เหรียญทองช้างเผือก',
      classLabel: 'ชั้นที่ 6 แห่งช้างเผือก',
      tierNumber: 6,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_medal_gold',
      shortDesc: 'เหรียญทองประจำตระกูลช้างเผือก (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 5,
      code: 'บ.ม.',
      name: 'เบญจมาภรณ์มงกุฎไทย',
      classLabel: 'ชั้นที่ 5 แห่งมงกุฎไทย',
      tierNumber: 5,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_5',
      shortDesc: 'ชั้นตราเริ่มต้นของพนักงานราชการกลุ่มบริการ/เทคนิค (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 6,
      code: 'บ.ช.',
      name: 'เบญจมาภรณ์ช้างเผือก',
      classLabel: 'ชั้นที่ 5 แห่งช้างเผือก',
      tierNumber: 5,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_5',
      shortDesc: 'ชั้นตราเริ่มต้นของพนักงานราชการกลุ่มบริหารทั่วไป (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 7,
      code: 'จ.ม.',
      name: 'จัตุรถาภรณ์มงกุฎไทย',
      classLabel: 'ชั้นที่ 4 แห่งมงกุฎไทย',
      tierNumber: 4,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_4',
      photoPath: 'images/ribbons/jm.png',
      cardPhotoPath: 'images/cards/jm.png',
      shortDesc: 'ชั้นตราเริ่มต้นของพนักงานราชการกลุ่มวิชาชีพเฉพาะ (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 8,
      code: 'จ.ช.',
      name: 'จัตุรถาภรณ์ช้างเผือก',
      classLabel: 'ชั้นที่ 4 แห่งช้างเผือก',
      tierNumber: 4,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_4',
      photoPath: 'images/ribbons/jch.png',
      cardPhotoPath: 'images/cards/jch.png',
      shortDesc: 'ชั้นตราเริ่มต้นของพนักงานราชการกลุ่มเชี่ยวชาญเฉพาะ (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 9,
      code: 'ต.ม.',
      name: 'ตริตาภรณ์มงกุฎไทย',
      classLabel: 'ชั้นที่ 3 แห่งมงกุฎไทย',
      tierNumber: 3,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_3',
      photoPath: 'images/ribbons/tm.png',
      cardPhotoPath: 'images/cards/tm.png',
      shortDesc: 'ชั้นตราเริ่มต้นของข้าราชการครู คศ.1 (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 10,
      code: 'ต.ช.',
      name: 'ตริตาภรณ์ช้างเผือก',
      classLabel: 'ชั้นที่ 3 แห่งช้างเผือก',
      tierNumber: 3,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_3',
      photoPath: 'images/ribbons/tch.png',
      cardPhotoPath: 'images/cards/tch.png',
      shortDesc: 'ชั้นตราเริ่มต้นของข้าราชการครู คศ.2 ชำนาญการ (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 11,
      code: 'ท.ม.',
      name: 'ทวีติยาภรณ์มงกุฎไทย',
      classLabel: 'ชั้นที่ 2 แห่งมงกุฎไทย',
      tierNumber: 2,
      family: 'crown',
      isSash: false,
      ribbonType: 'crown_2',
      photoPath: 'images/ribbons/thm.png',
      cardPhotoPath: 'images/cards/thm.png',
      shortDesc: 'ชั้นตราเลื่อนสำหรับ คศ.2 เงินเดือนถึงขั้นต่ำ คศ.3 (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 12,
      code: 'ท.ช.',
      name: 'ทวีติยาภรณ์ช้างเผือก',
      classLabel: 'ชั้นที่ 2 แห่งช้างเผือก',
      tierNumber: 2,
      family: 'elephant',
      isSash: false,
      ribbonType: 'elephant_2',
      photoPath: 'images/ribbons/thch.png',
      cardPhotoPath: 'images/cards/thch.png',
      shortDesc: 'ชั้นตราเริ่มต้นของ คศ.3 ชำนาญการพิเศษ และ คศ.4 เชี่ยวชาญ (ชั้นต่ำกว่าสายสะพาย)',
    },
    {
      order: 13,
      code: 'ป.ม.',
      name: 'ประถมาภรณ์มงกุฎไทย',
      classLabel: 'ชั้นที่ 1 แห่งมงกุฎไทย (สายสะพาย)',
      tierNumber: 1,
      family: 'crown',
      isSash: true,
      ribbonType: 'crown_1',
      photoPath: 'images/ribbons/pm.png',
      cardPhotoPath: 'images/cards/pm.png',
      shortDesc: 'เครื่องราชอิสริยาภรณ์ชั้นสายสะพายชั้นที่ 1 แห่งมงกุฎไทย',
    },
    {
      order: 14,
      code: 'ป.ช.',
      name: 'ประถมาภรณ์ช้างเผือก',
      classLabel: 'ชั้นที่ 1 แห่งช้างเผือก (สายสะพาย)',
      tierNumber: 1,
      family: 'elephant',
      isSash: true,
      ribbonType: 'elephant_1',
      photoPath: 'images/ribbons/pch.png',
      shortDesc: 'เครื่องราชอิสริยาภรณ์ชั้นสายสะพายชั้นที่ 1 แห่งช้างเผือก',
    },
    {
      order: 15,
      code: 'ม.ว.ม.',
      name: 'มหาวชิรมงกุฎ',
      classLabel: 'ชั้นสูงสุด แห่งมงกุฎไทย (สายสะพาย)',
      tierNumber: 0,
      family: 'crown',
      isSash: true,
      ribbonType: 'crown_max',
      photoPath: 'images/ribbons/mvm.png',
      shortDesc: 'เครื่องราชอิสริยาภรณ์ชั้นสูงสุดแห่งตระกูลมงกุฎไทย',
    },
    {
      order: 16,
      code: 'ม.ป.ช.',
      name: 'มหาปรมาภรณ์ช้างเผือก',
      classLabel: 'ชั้นสูงสุด แห่งช้างเผือก (สายสะพาย)',
      tierNumber: 0,
      family: 'elephant',
      isSash: true,
      ribbonType: 'elephant_max',
      photoPath: 'images/ribbons/mpch.png',
      shortDesc: 'เครื่องราชอิสริยาภรณ์ชั้นสูงสุดแห่งตระกูลช้างเผือก',
    },
  ];

  const DECORATION_MAP = {};
  DECORATIONS.forEach(function (item) {
    DECORATION_MAP[item.code] = item;
  });

  function getDecorationByCode(code) {
    if (!code || code === 'NONE') return null;
    return DECORATION_MAP[code] || null;
  }

  function getDecorationByOrder(order) {
    return DECORATIONS.find(function (d) {
      return d.order === order;
    }) || null;
  }

  /**
   * ข้อมูลประเภทบุคลากรและระดับตำแหน่งตามบัญชี 16 และ บัญชี 26 แห่งระเบียบฯ พ.ศ. 2564
   */
  const ACCOUNTS = {
    account16: {
      id: 'account16',
      code: 'บัญชี 16',
      title: 'ข้าราชการครูและบุคลากรทางการศึกษา (ตำแหน่งที่มีใบอนุญาตประกอบวิชาชีพ)',
      shortTitle: 'ข้าราชการครูฯ (บัญชี 16)',
      minServiceNote: '1) ต้องมีระยะเวลารับราชการติดต่อกันมาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ นับตั้งแต่วันเริ่มเข้ารับราชการ จนถึงวันก่อนวันพระราชพิธีเฉลิมพระชนมพรรษาของปีที่จะขอพระราชทานไม่น้อยกว่า 60 วัน (ภายในวันที่ 28 พฤษภาคม)  2) กรณีได้รับบรรจุกลับเข้ารับราชการภายหลังออกจากราชการไปปฏิบัติงานตามมติคณะรัฐมนตรีซึ่งนับเวลาบำเหน็จบำนาญเหมือนเต็มเวลาราชการ ให้นับระยะเวลาต่อกันได้',
      positions: [
        {
          id: 'a16_1',
          seq: 1,
          label: '1. ตำแหน่งที่ไม่มีวิทยฐานะ รับเงินเดือนอันดับ คศ. 1 (นับเวลาราชการรวมช่วงครูผู้ช่วย)',
          shortLabel: 'ไม่มีวิทยฐานะ อันดับ คศ. 1',
          startCode: 'ต.ม.',
          maxCode: 'ต.ม.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          ruleSummary: 'เริ่มต้นขอ ต.ม. เมื่อรับราชการติดต่อกันครบ 5 ปีบริบูรณ์ (ก่อนวันเฉลิมฯ 28 ก.ค. ไม่น้อยกว่า 60 วัน) ไม่มีการเลื่อนชั้นตราเพิ่มในอันดับ คศ. 1',
          conditionsText: ['เริ่มขอพระราชทาน ต.ม. (สิ้นสุดที่ ต.ม. ในระดับ คศ. 1)'],
        },
        {
          id: 'a16_2',
          seq: 2,
          label: '2. วิทยฐานะ ชำนาญการ หรือ ไม่มีวิทยฐานะ รับเงินเดือนอันดับ คศ. 2',
          shortLabel: 'ชำนาญการ / อันดับ คศ. 2',
          startCode: 'ต.ช.',
          maxCode: 'ท.ช.',
          minServiceYears: 5,
          needsSalary: true,
          salaryMode: 'k3_min',
          needsRetirement: false,
          ruleSummary: 'เริ่มต้นขอ ต.ช. หากได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำ คศ. 3 (19,860 บาท) ขอ ท.ม. และเมื่อได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำ คศ. 3 มาแล้วไม่น้อยกว่า 5 ปี ขอ ท.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ต.ช.',
            '2. ได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำของอันดับ คศ. 3 (19,860 บาท) ขอ ท.ม.',
            '3. ได้รับเงินเดือนไม่ต่ำกว่าขั้นต่ำของอันดับ คศ. 3 มาแล้วไม่น้อยกว่า 5 ปี ขอ ท.ช.',
          ],
        },
        {
          id: 'a16_3',
          seq: 3,
          label: '3. วิทยฐานะ ชำนาญการพิเศษ (ครู / ศึกษานิเทศก์ / รอง ผอ.สถานศึกษา) หรือ ไม่มีวิทยฐานะ คศ. 3 ขึ้นไป',
          shortLabel: 'ชำนาญการพิเศษ (ครู / ศน. / รอง ผอ.)',
          startCode: 'ท.ช.',
          maxCode: 'ท.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          ruleSummary: 'เริ่มต้นขอ ท.ช. ได้เลย (สามารถขอข้ามชั้นถึง ท.ช. ได้เมื่อไม่เป็นปีติดกันและรับราชการครบ 5 ปีบริบูรณ์) เลื่อนได้สูงสุดถึง ท.ช. ในลำดับนี้',
          conditionsText: ['เริ่มขอพระราชทาน ท.ช. (สิ้นสุดที่ ท.ช. สำหรับตำแหน่งครู / ศึกษานิเทศก์ / รองผู้อำนวยการสถานศึกษา)'],
        },
        {
          id: 'a16_4',
          seq: 4,
          label: '4. วิทยฐานะ ชำนาญการพิเศษ (ผู้บริหารการศึกษา / ผู้อำนวยการสถานศึกษา)',
          shortLabel: 'ชำนาญการพิเศษ (ผอ.สถานศึกษา / ผู้บริหารการศึกษา)',
          startCode: 'ท.ช.',
          maxCode: 'ป.ม.',
          minServiceYears: 5,
          needsSalary: true,
          salaryMode: 'k3_max',
          needsRetirement: true,
          ruleSummary: 'เริ่มต้นขอ ท.ช. และหากได้รับเงินเดือนขั้นสูงอันดับ คศ. 3 (58,390 บาท) และได้ ท.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ป.ม. ได้ในปีที่เกษียณอายุราชการ',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ท.ช.',
            '2. ได้รับเงินเดือนขั้นสูงของอันดับ คศ. 3 (58,390 บาท) และได้ ท.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ป.ม. ในปีที่เกษียณอายุราชการ',
          ],
        },
        {
          id: 'a16_5',
          seq: 5,
          label: '5. ตำแหน่งที่มีวิทยฐานะ เชี่ยวชาญ (คศ. 4)',
          shortLabel: 'วิทยฐานะ เชี่ยวชาญ (คศ. 4)',
          startCode: 'ท.ช.',
          maxCode: 'ป.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          ruleSummary: 'เริ่มต้นขอ ท.ช. -> ได้ ท.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ม. -> ได้ ป.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ป.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ท.ช.',
            '2. ได้ ท.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ม.',
            '3. ได้ ป.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ป.ช.',
          ],
        },
        {
          id: 'a16_6',
          seq: 6,
          label: '6. ตำแหน่งที่มีวิทยฐานะ เชี่ยวชาญพิเศษ (ได้รับเงินวิทยฐานะ 13,000 บาท)',
          shortLabel: 'เชี่ยวชาญพิเศษ (วิทยฐานะ 13,000 บ.)',
          startCode: null,
          maxCode: 'ม.ป.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          ruleSummary: 'เลื่อนชั้นตราตามลำดับได้ทุกปีจนถึง ป.ม. -> ได้ ป.ม. ครบ 3 ปี ขอ ป.ช. -> ได้ ป.ช. ครบ 3 ปี ขอ ม.ว.ม. -> ได้ ม.ว.ม. ครบ 5 ปี ขอ ม.ป.ช.',
          conditionsText: [
            '1. เลื่อนชั้นตราตามลำดับได้ทุกปีจนถึง ป.ม.',
            '2. ได้ ป.ม. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ช.',
            '3. ได้ ป.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ม.ว.ม.',
            '4. ได้ ม.ว.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ม.ป.ช.',
          ],
        },
        {
          id: 'a16_7',
          seq: 7,
          label: '7. ตำแหน่งที่มีวิทยฐานะ เชี่ยวชาญพิเศษ (ได้รับเงินวิทยฐานะ 15,600 บาท)',
          shortLabel: 'เชี่ยวชาญพิเศษ (วิทยฐานะ 15,600 บ.)',
          startCode: null,
          maxCode: 'ม.ป.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          ruleSummary: 'ได้ ป.ม. ครบ 3 ปี ขอ ป.ช. -> ได้ ป.ช. ครบ 3 ปี ขอ ม.ว.ม. -> ได้ ม.ว.ม. ครบ 3 ปี ขอ ม.ป.ช.',
          conditionsText: [
            '1. ได้ ป.ม. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ช.',
            '2. ได้ ป.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ม.ว.ม.',
            '3. ได้ ม.ว.ม. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ม.ป.ช.',
          ],
        },
      ],
    },

    account26: {
      id: 'account26',
      code: 'บัญชี 26',
      title: 'พนักงานราชการ (ตามสัญญาจ้างของส่วนราชการ)',
      shortTitle: 'พนักงานราชการ (บัญชี 26)',
      minServiceNote: 'ลำดับ 1–4 ต้องปฏิบัติงานติดต่อกันไม่น้อยกว่า 5 ปีบริบูรณ์ และลำดับ 5–7 ไม่น้อยกว่า 3 ปีบริบูรณ์ นับแต่วันเริ่มจ้างจนถึงก่อนวันพระราชพิธีฯ ไม่น้อยกว่า 60 วัน (28 พ.ค.) และมีลักษณะงานเทียบเท่าลูกจ้างประจำหมวดฝีมือขึ้นไป',
      positions: [
        {
          id: 'a26_1',
          seq: 1,
          label: '1. พนักงานราชการ กลุ่มงานบริการ / กลุ่มงานเทคนิค',
          shortLabel: 'กลุ่มงานบริการ / เทคนิค',
          startCode: 'บ.ม.',
          maxCode: 'จ.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'บ.ม.', waitYears: 0 },
            { code: 'บ.ช.', waitYears: 5 },
            { code: 'จ.ม.', waitYears: 5 },
            { code: 'จ.ช.', waitYears: 5 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 5 ปีบริบูรณ์ เริ่มขอ บ.ม. แล้วเลื่อนตามลำดับทุก 5 ปีบริบูรณ์ จนถึง จ.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน บ.ม. (ปฏิบัติงานครบ 5 ปีบริบูรณ์)',
            '2. ได้ บ.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ บ.ช.',
            '3. ได้ บ.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ จ.ม.',
            '4. ได้ จ.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ จ.ช.',
          ],
        },
        {
          id: 'a26_2',
          seq: 2,
          label: '2. พนักงานราชการ กลุ่มงานบริหารทั่วไป (เช่น ครูผู้สอน / พนักงานราชการครู)',
          shortLabel: 'กลุ่มงานบริหารทั่วไป (ครูผู้สอน)',
          startCode: 'บ.ช.',
          maxCode: 'ต.ม.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'บ.ช.', waitYears: 0 },
            { code: 'จ.ม.', waitYears: 5 },
            { code: 'จ.ช.', waitYears: 5 },
            { code: 'ต.ม.', waitYears: 5 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 5 ปีบริบูรณ์ เริ่มขอ บ.ช. แล้วเลื่อนตามลำดับทุก 5 ปีบริบูรณ์ จนถึง ต.ม.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน บ.ช. (ปฏิบัติงานครบ 5 ปีบริบูรณ์)',
            '2. ได้ บ.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ จ.ม.',
            '3. ได้ จ.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ จ.ช.',
            '4. ได้ จ.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ม.',
          ],
        },
        {
          id: 'a26_3',
          seq: 3,
          label: '3. พนักงานราชการ กลุ่มงานวิชาชีพเฉพาะ',
          shortLabel: 'กลุ่มงานวิชาชีพเฉพาะ',
          startCode: 'จ.ม.',
          maxCode: 'ต.ช.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'จ.ม.', waitYears: 0 },
            { code: 'จ.ช.', waitYears: 5 },
            { code: 'ต.ม.', waitYears: 5 },
            { code: 'ต.ช.', waitYears: 5 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 5 ปีบริบูรณ์ เริ่มขอ จ.ม. แล้วเลื่อนตามลำดับทุก 5 ปีบริบูรณ์ จนถึง ต.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน จ.ม. (ปฏิบัติงานครบ 5 ปีบริบูรณ์)',
            '2. ได้ จ.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ จ.ช.',
            '3. ได้ จ.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ม.',
            '4. ได้ ต.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ช.',
          ],
        },
        {
          id: 'a26_4',
          seq: 4,
          label: '4. พนักงานราชการ กลุ่มงานเชี่ยวชาญเฉพาะ',
          shortLabel: 'กลุ่มงานเชี่ยวชาญเฉพาะ',
          startCode: 'จ.ช.',
          maxCode: 'ท.ม.',
          minServiceYears: 5,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'จ.ช.', waitYears: 0 },
            { code: 'ต.ม.', waitYears: 5 },
            { code: 'ต.ช.', waitYears: 5 },
            { code: 'ท.ม.', waitYears: 5 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 5 ปีบริบูรณ์ เริ่มขอ จ.ช. แล้วเลื่อนตามลำดับทุก 5 ปีบริบูรณ์ จนถึง ท.ม.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน จ.ช. (ปฏิบัติงานครบ 5 ปีบริบูรณ์)',
            '2. ได้ จ.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ม.',
            '3. ได้ ต.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ช.',
            '4. ได้ ต.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ม.',
          ],
        },
        {
          id: 'a26_5',
          seq: 5,
          label: '5. พนักงานราชการ กลุ่มงานเชี่ยวชาญพิเศษ ระดับทั่วไป',
          shortLabel: 'เชี่ยวชาญพิเศษ ระดับทั่วไป',
          startCode: 'ต.ม.',
          maxCode: 'ท.ช.',
          minServiceYears: 3,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'ต.ม.', waitYears: 0 },
            { code: 'ต.ช.', waitYears: 5 },
            { code: 'ท.ม.', waitYears: 5 },
            { code: 'ท.ช.', waitYears: 5 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 3 ปีบริบูรณ์ เริ่มขอ ต.ม. แล้วเลื่อนตามลำดับทุก 5 ปีบริบูรณ์ จนถึง ท.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ต.ม. (ปฏิบัติงานครบ 3 ปีบริบูรณ์)',
            '2. ได้ ต.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ต.ช.',
            '3. ได้ ต.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ม.',
            '4. ได้ ท.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ช.',
          ],
        },
        {
          id: 'a26_6',
          seq: 6,
          label: '6. พนักงานราชการ กลุ่มงานเชี่ยวชาญพิเศษ ระดับประเทศ',
          shortLabel: 'เชี่ยวชาญพิเศษ ระดับประเทศ',
          startCode: 'ต.ช.',
          maxCode: 'ป.ม.',
          minServiceYears: 3,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'ต.ช.', waitYears: 0 },
            { code: 'ท.ม.', waitYears: 5 },
            { code: 'ท.ช.', waitYears: 5 },
            { code: 'ป.ม.', waitYears: 3 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 3 ปีบริบูรณ์ เริ่มขอ ต.ช. -> (+5 ปี) ท.ม. -> (+5 ปี) ท.ช. -> (+3 ปี) ป.ม.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ต.ช. (ปฏิบัติงานครบ 3 ปีบริบูรณ์)',
            '2. ได้ ต.ช. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ม.',
            '3. ได้ ท.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ช.',
            '4. ได้ ท.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ม.',
          ],
        },
        {
          id: 'a26_7',
          seq: 7,
          label: '7. พนักงานราชการ กลุ่มงานเชี่ยวชาญพิเศษ ระดับสากล',
          shortLabel: 'เชี่ยวชาญพิเศษ ระดับสากล',
          startCode: 'ท.ม.',
          maxCode: 'ป.ช.',
          minServiceYears: 3,
          needsSalary: false,
          needsRetirement: false,
          steps: [
            { code: 'ท.ม.', waitYears: 0 },
            { code: 'ท.ช.', waitYears: 5 },
            { code: 'ป.ม.', waitYears: 3 },
            { code: 'ป.ช.', waitYears: 3 },
          ],
          ruleSummary: 'ปฏิบัติงานติดต่อกันครบ 3 ปีบริบูรณ์ เริ่มขอ ท.ม. -> (+5 ปี) ท.ช. -> (+3 ปี) ป.ม. -> (+3 ปี) ป.ช.',
          conditionsText: [
            '1. เริ่มขอพระราชทาน ท.ม. (ปฏิบัติงานครบ 3 ปีบริบูรณ์)',
            '2. ได้ ท.ม. มาแล้วไม่น้อยกว่า 5 ปีบริบูรณ์ ขอ ท.ช.',
            '3. ได้ ท.ช. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ม.',
            '4. ได้ ป.ม. มาแล้วไม่น้อยกว่า 3 ปีบริบูรณ์ ขอ ป.ช.',
          ],
        },
      ],
    },
  };

  /**
   * แสดงแพรแถบมาตรฐานเครื่องราชอิสริยาภรณ์ไทยครบทั้ง 16 ชั้นตรา
   * ใช้ภาพถ่ายแพรแถบจริงสำหรับชั้น จ.ม., จ.ช., ต.ม., ต.ช., ท.ม., ท.ช., ป.ม.
   * และใช้แพรแถบ SVG มาตรฐานในกรอบงาช้างกลมกลืนสำหรับชั้นตราอื่น
   * @param {string} code อักษรย่อชั้นตรา เช่น 'ต.ช.', 'ท.ช.', 'ป.ม.', 'ม.ป.ช.'
   * @param {'xs'|'sm'|'md'|'lg'} size ขนาดการแสดงผล
   * @param {boolean} [forceSVG] บังคับใช้ SVG กรณีทดสอบหรือต้องการเวกเตอร์ล้วน
   * @returns {string} HTML string
   */
  function renderRibbonSVG(code, size, forceSVG) {
    var dec = getDecorationByCode(code);
    var dims = {
      xs: { w: 72, h: 42, svgW: 72, svgH: 22 },
      sm: { w: 104, h: 62, svgW: 96, svgH: 30 },
      md: { w: 142, h: 86, svgW: 132, svgH: 42 },
      lg: { w: 168, h: 102, svgW: 156, svgH: 48 },
    }[size || 'md'];

    if (!dec) {
      return (
        '<div class="inline-flex items-center justify-center rounded-xl border border-dashed border-stone-300 bg-ivory-100 text-stone-400 font-semibold text-sm" style="width:' +
        dims.w +
        'px;height:' +
        dims.h +
        'px;">—</div>'
      );
    }

    // ใช้ภาพถ่ายแพรแถบจริง (Studio Photo) สำหรับชั้นที่มีไฟล์ภาพ
    if (dec.photoPath && !forceSVG) {
      return (
        '<span class="ribbon-photo-frame" title="' +
        dec.name +
        ' (' +
        dec.code +
        ')" style="width:' +
        dims.w +
        'px;height:' +
        dims.h +
        'px;">' +
        '<img src="' +
        dec.photoPath +
        '" alt="แพรแถบ ' +
        dec.name +
        ' (' +
        dec.code +
        ')" loading="lazy" class="w-full h-full object-contain">' +
        '</span>'
      );
    }

    var w = 160;
    var h = 48;
    var stripes = '';
    var emblem = '';
    var uid = 'rb_' + dec.order + '_' + (size || 'md') + '_' + Math.floor(Math.random() * 100000);

    // 1. พื้นแพรแถบตามตระกูลและชั้น
    if (dec.code === 'ม.ป.ช.') {
      // ม.ป.ช.: แดงริมนอก - เขียว - ขาว - น้ำเงิน - ขาว - แดงกลางกว้าง (สมมาตร)
      stripes =
        '<rect x="0" y="0" width="160" height="48" fill="#B91C1C"/>' +
        '<rect x="8" y="0" width="12" height="48" fill="#15803D"/>' +
        '<rect x="20" y="0" width="4" height="48" fill="#F8FAFC"/>' +
        '<rect x="24" y="0" width="10" height="48" fill="#1D4ED8"/>' +
        '<rect x="34" y="0" width="4" height="48" fill="#F8FAFC"/>' +
        '<rect x="122" y="0" width="4" height="48" fill="#F8FAFC"/>' +
        '<rect x="126" y="0" width="10" height="48" fill="#1D4ED8"/>' +
        '<rect x="136" y="0" width="4" height="48" fill="#F8FAFC"/>' +
        '<rect x="140" y="0" width="12" height="48" fill="#15803D"/>';
    } else if (dec.code === 'ม.ว.ม.') {
      // ม.ว.ม.: น้ำเงินริมนอก - ขาว - แดง - ขาว - น้ำเงินกลางกว้าง (สมมาตร)
      stripes =
        '<rect x="0" y="0" width="160" height="48" fill="#1E3A8A"/>' +
        '<rect x="12" y="0" width="5" height="48" fill="#F8FAFC"/>' +
        '<rect x="17" y="0" width="14" height="48" fill="#DC2626"/>' +
        '<rect x="31" y="0" width="5" height="48" fill="#F8FAFC"/>' +
        '<rect x="124" y="0" width="5" height="48" fill="#F8FAFC"/>' +
        '<rect x="129" y="0" width="14" height="48" fill="#DC2626"/>' +
        '<rect x="143" y="0" width="5" height="48" fill="#F8FAFC"/>';
    } else if (dec.family === 'crown') {
      // ตระกูลมงกุฎไทย (ป.ม. - ร.ง.ม.): เขียวริมนอก - เหลือง - แดง - น้ำเงินเข้มกลางกว้าง (สมมาตร)
      stripes =
        '<rect x="0" y="0" width="160" height="48" fill="#1D3A8A"/>' +
        '<rect x="0" y="0" width="14" height="48" fill="#15803D"/>' +
        '<rect x="14" y="0" width="7" height="48" fill="#FACC15"/>' +
        '<rect x="21" y="0" width="12" height="48" fill="#DC2626"/>' +
        '<rect x="127" y="0" width="12" height="48" fill="#DC2626"/>' +
        '<rect x="139" y="0" width="7" height="48" fill="#FACC15"/>' +
        '<rect x="146" y="0" width="14" height="48" fill="#15803D"/>';
    } else {
      // ตระกูลช้างเผือก (ป.ช. - ร.ง.ช.): เขียวริมนอก - เหลือง - น้ำเงิน - เหลือง - แดงกลางกว้าง (สมมาตร)
      stripes =
        '<rect x="0" y="0" width="160" height="48" fill="#B91C1C"/>' +
        '<rect x="0" y="0" width="13" height="48" fill="#15803D"/>' +
        '<rect x="13" y="0" width="5" height="48" fill="#FACC15"/>' +
        '<rect x="18" y="0" width="10" height="48" fill="#1D4ED8"/>' +
        '<rect x="28" y="0" width="5" height="48" fill="#FACC15"/>' +
        '<rect x="127" y="0" width="5" height="48" fill="#FACC15"/>' +
        '<rect x="132" y="0" width="10" height="48" fill="#1D4ED8"/>' +
        '<rect x="142" y="0" width="5" height="48" fill="#FACC15"/>' +
        '<rect x="147" y="0" width="13" height="48" fill="#15803D"/>';
    }

    // 2. เครื่องหมายประกอบแพรแถบตามชั้นตรา
    if (dec.tierNumber === 0) {
      // ชั้นสูงสุด ม.ว.ม. / ม.ป.ช.: ดาราแฉกสีทองประดับเพชรตรงกลาง
      var centerColor = dec.family === 'crown' ? '#1E40AF' : '#DC2626';
      emblem =
        '<g transform="translate(80,24)">' +
        '<polygon points="0,-17 4,-6 15,-10 7,-1 17,4 6,6 10,16 0,9 -10,16 -6,6 -17,4 -7,-1 -15,-10 -4,-6" fill="#FDE047" stroke="#92400E" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="7.5" fill="#F59E0B" stroke="#78350F" stroke-width="1"/>' +
        '<circle cx="0" cy="0" r="4.5" fill="' + centerColor + '"/>' +
        '<circle cx="0" cy="0" r="2" fill="#FFFFFF"/>' +
        '</g>';
    } else if (dec.tierNumber === 1) {
      // ชั้นที่ 1 ป.ม. / ป.ช.: ดาราทอง 8 แฉก
      var c1 = dec.family === 'crown' ? '#1E3A8A' : '#B91C1C';
      emblem =
        '<g transform="translate(80,24)">' +
        '<polygon points="0,-15 3.5,-5 13,-10 6,-1 15,3 5,5 8,14 0,7.5 -8,14 -5,5 -15,3 -6,-1 -13,-10 -3.5,-5" fill="#FBBF24" stroke="#78350F" stroke-width="1.1"/>' +
        '<circle cx="0" cy="0" r="5.5" fill="' + c1 + '" stroke="#FEF08A" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="2" fill="#FEF08A"/>' +
        '</g>';
    } else if (dec.tierNumber === 2) {
      // ชั้นที่ 2 ท.ม. / ท.ช.: ดาราเงิน 8 แฉก
      var c2 = dec.family === 'crown' ? '#1E3A8A' : '#B91C1C';
      emblem =
        '<g transform="translate(80,24)">' +
        '<polygon points="0,-14 3.2,-4.5 11.5,-8.5 5,-1 13.5,2.5 4.5,4.5 7,12.5 0,6.5 -7,12.5 -4.5,4.5 -13.5,2.5 -5,-1 -11.5,-8.5 -3.2,-4.5" fill="#E2E8F0" stroke="#475569" stroke-width="1.1"/>' +
        '<circle cx="0" cy="0" r="4.8" fill="' + c2 + '" stroke="#F8FAFC" stroke-width="1"/>' +
        '<circle cx="0" cy="0" r="1.8" fill="#FDE047"/>' +
        '</g>';
    } else if (dec.tierNumber === 3) {
      // ชั้นที่ 3 ต.ม. / ต.ช.: มงกุฎทอง / ตราช้างทอง
      if (dec.family === 'crown') {
        emblem =
          '<g transform="translate(80,24)">' +
          '<path d="M0,-15 L3,-8 L9,-10 L7,-2 L12,3 L9,10 L-9,10 L-12,3 L-7,-2 L-9,-10 L-3,-8 Z" fill="#FBBF24" stroke="#78350F" stroke-width="1.1"/>' +
          '<rect x="-8" y="8" width="16" height="3.5" rx="1.5" fill="#FEF08A" stroke="#78350F" stroke-width="0.9"/>' +
          '<circle cx="0" cy="1" r="2.2" fill="#DC2626"/>' +
          '</g>';
      } else {
        emblem =
          '<g transform="translate(80,24)">' +
          '<circle cx="0" cy="0" r="12" fill="#FBBF24" stroke="#78350F" stroke-width="1.1"/>' +
          '<circle cx="0" cy="0" r="8.5" fill="#B91C1C" stroke="#FEF08A" stroke-width="0.9"/>' +
          '<path d="M-4,4 L-4,-2 C-4,-5 4,-5 4,-2 L4,4 M0,-5 L0,5 M-5,1 L5,1" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          '</g>';
      }
    } else if (dec.tierNumber === 4) {
      // ชั้นที่ 4 จ.ม. / จ.ช.: ดอกไม้จีบ (Rosette)
      var rosOuter = dec.family === 'crown' ? '#1D4ED8' : '#DC2626';
      var rosMid = dec.family === 'crown' ? '#DC2626' : '#15803D';
      emblem =
        '<g transform="translate(80,24)">' +
        '<circle cx="0" cy="0" r="11" fill="' + rosOuter + '" stroke="#F8FAFC" stroke-width="1.4" stroke-dasharray="3,1.5"/>' +
        '<circle cx="0" cy="0" r="7" fill="' + rosMid + '" stroke="#FDE047" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="3" fill="#FACC15"/>' +
        '</g>';
    } else if (dec.tierNumber === 5) {
      // ชั้นที่ 5 บ.ม. / บ.ช.: มงกุฎเงิน / ตราเงิน
      if (dec.family === 'crown') {
        emblem =
          '<g transform="translate(80,24)">' +
          '<path d="M0,-14 L2.8,-7.5 L8.5,-9 L6.5,-2 L10.5,3 L8,9.5 L-8,9.5 L-10.5,3 L-6.5,-2 L-8.5,-9 L-2.8,-7.5 Z" fill="#F1F5F9" stroke="#334155" stroke-width="1.1"/>' +
          '<rect x="-7" y="7.5" width="14" height="3" rx="1.2" fill="#CBD5E1" stroke="#334155" stroke-width="0.8"/>' +
          '<circle cx="0" cy="1" r="2" fill="#1D4ED8"/>' +
          '</g>';
      } else {
        emblem =
          '<g transform="translate(80,24)">' +
          '<circle cx="0" cy="0" r="11" fill="#E2E8F0" stroke="#334155" stroke-width="1.1"/>' +
          '<circle cx="0" cy="0" r="7.5" fill="#991B1B" stroke="#F8FAFC" stroke-width="0.9"/>' +
          '<circle cx="0" cy="0" r="3" fill="#F8FAFC"/>' +
          '</g>';
      }
    } else if (dec.tierNumber === 6) {
      // ชั้นที่ 6 ร.ท.ม. / ร.ท.ช.: เหรียญทอง
      emblem =
        '<g transform="translate(80,24)">' +
        '<circle cx="0" cy="0" r="10.5" fill="#FBBF24" stroke="#92400E" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="7.2" fill="none" stroke="#FEF08A" stroke-width="1"/>' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#78350F">ท</text>' +
        '</g>';
    } else {
      // ชั้นที่ 7 ร.ง.ม. / ร.ง.ช.: เหรียญเงิน
      emblem =
        '<g transform="translate(80,24)">' +
        '<circle cx="0" cy="0" r="10.5" fill="#E2E8F0" stroke="#475569" stroke-width="1.2"/>' +
        '<circle cx="0" cy="0" r="7.2" fill="none" stroke="#FFFFFF" stroke-width="1"/>' +
        '<text x="0" y="3.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#334155">ง</text>' +
        '</g>';
    }

    return (
      '<span class="ribbon-photo-frame" title="' +
      dec.name +
      ' (' +
      dec.code +
      ')" style="width:' +
      dims.w +
      'px;height:' +
      dims.h +
      'px;">' +
      '<span class="ribbon-bar-frame">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      dims.svgW +
      '" height="' +
      dims.svgH +
      '" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" role="img" aria-label="แพรแถบ ' +
      dec.name +
      '">' +
      '<defs>' +
      '<pattern id="' +
      uid +
      '_weave" width="4" height="4" patternUnits="userSpaceOnUse">' +
      '<line x1="0" y1="0" x2="4" y2="0" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>' +
      '<line x1="0" y1="2" x2="4" y2="2" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>' +
      '</pattern>' +
      '<linearGradient id="' +
      uid +
      '_gloss" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>' +
      '<stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.02"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>' +
      '</linearGradient>' +
      '</defs>' +
      stripes +
      '<rect x="0" y="0" width="' +
      w +
      '" height="' +
      h +
      '" fill="url(#' +
      uid +
      '_weave)"/>' +
      '<rect x="0" y="0" width="' +
      w +
      '" height="' +
      h +
      '" fill="url(#' +
      uid +
      '_gloss)"/>' +
      emblem +
      '</svg>' +
      '</span>' +
      '</span>'
    );
  }

  /**
   * สาระสำคัญของระเบียบสำนักนายกรัฐมนตรีฯ พ.ศ. 2564 สำหรับหน้าคู่มืออ้างอิง
   */
  const REGULATION_SUMMARY = [
    {
      clause: 'ข้อ 11',
      title: 'ลำดับชั้นตราและการห้ามขอปีติดกัน',
      detail:
        'ให้เริ่มจากเครื่องราชอิสริยาภรณ์อันมีเกียรติยศยิ่งมงกุฎไทย และช้างเผือกสลับกันตามลำดับทั้ง 16 ชั้นตรา และห้ามเสนอขอพระราชทานปีติดกัน เว้นแต่มีกำหนดไว้เป็นอย่างอื่นในระเบียบ (เช่น เชี่ยวชาญพิเศษ เงินวิทยฐานะ 13,000 บาท เลื่อนได้ทุกปีจนถึง ป.ม.)',
    },
    {
      clause: 'ข้อ 12',
      title: 'คุณสมบัติและลักษณะต้องห้าม',
      detail:
        'ต้องมีสัญชาติไทย ประพฤติดี ปฏิบัติหน้าที่ด้วยความอุตสาหะซื่อสัตย์ ไม่เคยถูกเรียกคืนเครื่องราชฯ ไม่เคยรับโทษจำคุกถึงที่สุด (เว้นประมาท/ลหุโทษ) และไม่อยู่ระหว่างถูกสอบวินัยอย่างร้ายแรง คดีอาญา หรือการไต่สวน ป.ป.ช./ป.ป.ท.',
    },
    {
      clause: 'ข้อ 13',
      title: 'กำหนดเวลาส่งเอกสารเสนอขอพระราชทาน',
      detail:
        'การเสนอขอประจำปีในโอกาสพระราชพิธีเฉลิมพระชนมพรรษา (28 กรกฎาคม) ให้ส่วนราชการส่งเอกสารให้สำนักเลขาธิการคณะรัฐมนตรี ก่อนวันพระราชพิธีฯ ไม่น้อยกว่า 90 วัน (และกรณีเพิ่มเติมชั้นสายสะพายส่งได้ไม่น้อยกว่า 60 วัน)',
    },
    {
      clause: 'ข้อ 17',
      title: 'การดำรงตำแหน่งในวันพระราชพิธีฯ และผู้เกษียณอายุ',
      detail:
        'ต้องดำรงตำแหน่งอยู่ในวันพระราชพิธีเฉลิมพระชนมพรรษาของปีที่ขอ (28 กรกฎาคม) เว้นแต่ผู้พ้นจากหน้าที่เพราะเกษียณอายุและมีคุณสมบัติครบอยู่ก่อนพ้นหน้าที่ หรือผู้พ้นมลทินตามข้อ 12 (6)',
    },
    {
      clause: 'ข้อ 18',
      title: 'การเพิ่มกำหนดระยะเวลาขอพระราชทาน (+1 ปีต่อกรณี)',
      detail:
        'หากในปีใด (1) ถูกลงโทษทางวินัย หรือ (2) มีผลการประเมินการปฏิบัติราชการ/ปฏิบัติงานต่ำกว่าระดับดี ให้เพิ่มกำหนดระยะเวลาการขอพระราชทานอีกกรณีละ 1 ปี (หากเกณฑ์ระยะเวลาเกิน 5 ปี ให้พิจารณาผลประเมินย้อนหลังในระยะเวลา 5 ปี)',
    },
    {
      clause: 'หมายเหตุบัญชี 16 & 26',
      title: 'เกณฑ์นับอายุราชการ / ปฏิบัติงาน 60 วันก่อนวันเฉลิมฯ',
      detail:
        'วันก่อนวันพระราชพิธีเฉลิมพระชนมพรรษาคือ 27 กรกฎาคม เมื่อนับย้อนหลัง 60 วัน จะตรงกับวันที่ 28 พฤษภาคม ของปีที่จะขอพระราชทาน ดังนั้นต้องรับราชการ/ปฏิบัติงานครบ 5 ปีบริบูรณ์ (หรือ 3 ปีสำหรับพนักงานราชการเชี่ยวชาญพิเศษ) ภายในวันที่ 28 พฤษภาคมของปีนั้น',
    },
  ];

  global.RD_DATA = {
    SALARY_THRESHOLDS: SALARY_THRESHOLDS,
    DECORATIONS: DECORATIONS,
    DECORATION_MAP: DECORATION_MAP,
    ACCOUNTS: ACCOUNTS,
    REGULATION_SUMMARY: REGULATION_SUMMARY,
    getDecorationByCode: getDecorationByCode,
    getDecorationByOrder: getDecorationByOrder,
    renderRibbonSVG: renderRibbonSVG,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = global.RD_DATA;
  }
})(typeof window !== 'undefined' ? window : globalThis);
