// Copyright (c) 2025, Tin and contributors
// For license information, please see license.txt

frappe.ui.form.on("Custom Control", {
    onload(frm) {
        // frappe.require([
        //     "/assets/k2_management/css/bootstrap-datepicker.min.css",
        //     "/assets/k2_management/js/bootstrap-datepicker.min.js",
        //     "/assets/k2_management/js/bootstrap-datepicker-thai.js",
        //     "/assets/k2_management/js/buddhist_datepicker.js",
        // ], () => {

        //     // เรียกของเดิม
        //     buddhist_datepicker.setup(frm, 'thai_date_html', 'real_date');

        //     // override หลัง setup (เฉพาะ popup)
        //     setTimeout(() => {
        //         const $input = $(frm.fields_dict.thai_date_html.$wrapper)
        //             .find('input');

        //         // destroy ก่อนกันซ้อน
        //         $input.datepicker('destroy');

        //         // init ใหม่ด้วย option ที่ถูกกับ Frappe
        //         $input.datepicker({
        //             format: 'dd/mm/yyyy',
        //             autoclose: true,
        //             container: 'body',
        //             orientation: 'bottom auto'
        //         });

        //         // fix ตำแหน่ง (เจาะ popup เท่านั้น)
        //         $input.on('show', function () {
        //             const offset = $(this).offset();
        //             setTimeout(() => {
        //                 $('.datepicker-dropdown').css({
        //                     left: offset.left,
        //                     top: offset.top + $(this).outerHeight()
        //                 });
        //             }, 0);
        //         });
        //     }, 0);

        // });

        const field = frappe.ui.form.make_control({
            parent: frm.fields_dict.thai_date_html.$wrapper,
            df: {
                fieldtype: 'Date',
                fieldname: 'thai_date_ui',
                label: 'วันที่ (พ.ศ.)'
            },
            render_input: true
        });

        field.refresh();

        field.$input.on('change', () => {
            const val = field.get_value(); // yyyy-mm-dd
            if (!val) return;

            const d = frappe.datetime.str_to_obj(val);
            const be = d.getFullYear() + 543;

            frappe.msgprint(
                `${String(d.getDate()).padStart(2,'0')}-` +
                `${String(d.getMonth()+1).padStart(2,'0')}-` +
                `${be}`
            );
        });
    },

	refresh(frm) {
        default_calendar_be(frm);
        custom_date_be(frm);
        pickadate(frm);

        const control = frm.fields_dict.date_of_vehicle_possession;

        // ตรวจสอบว่ามี datepicker และไลบรารี Air Datepicker พร้อมใช้งาน
        if (control && control.datepicker) {
            const datepicker_instance = control.datepicker;

            // กำหนด function เพื่อปรับแต่งการแสดงผลเซลล์ปฏิทิน
            // เราจะปรับแต่งแค่ส่วนที่เป็น Month/Year Header
            datepicker_instance.update({
                onRenderCell: function(date, cellType) {
                    if (cellType === 'nav-title') {
                        // datepicker.update() จะรับ Options
                        // ในส่วนนี้เราจะเปลี่ยนการแสดงผลของเดือนและปีที่ส่วนหัว
                        
                        let current_year_ad = date.getFullYear();
                        let current_year_be = current_year_ad + 543;
                        
                        // สร้าง string สำหรับแสดงผลในรูปแบบ พ.ศ.
                        // เช่น 'ตุลาคม 2568'
                        let month_name = frappe.utils.get_month_names()[date.getMonth()];
                        let new_title = `${month_name} ${current_year_be}`;
                        
                        return {
                            html: new_title
                        };
                    }
                }
            });
            // หมายเหตุ: การแปลงปีบน 'วัน' (day cells) โดยตรงนั้นซับซ้อนกว่า
            // วิธีนี้จะช่วยให้ส่วนหัวของปฏิทินแสดงเป็น พ.ศ.
        }

        // setup_thai_locale();
        // render_thai_datepicker(frm);
	},

    btn_convert_date: function(frm) {
        let d = new frappe.ui.Dialog({
            title: 'แปลงปี พ.ศ. ↔ ค.ศ.',
            fields: [
                {
                    label: 'ปี พ.ศ.',
                    fieldname: 'be_year',
                    fieldtype: 'Int'
                },
                {
                    label: 'ปี ค.ศ.',
                    fieldname: 'ad_year',
                    fieldtype: 'Int'
                }
            ],
            primary_action_label: 'แปลง',
            primary_action(values) {
                // ตัวอย่างการแปลง
                if (values.be_year) {
                    d.set_value('ad_year', values.be_year - 543);
                } else if (values.ad_year) {
                    d.set_value('be_year', values.ad_year + 543);
                }
            }
        });

        d.show();
    },

    date_of_vehicle_possession_3: function(frm) {
        let date = frm.doc.date_of_vehicle_possession_3;
        if (date) {
            let d = new Date(date);
            if (d.getFullYear() > 2500) {
                return;
            }
            let convert_to_be = d.getFullYear() + 543;
            let be_format = `${convert_to_be}-${(d.getMonth()+1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
            frm.set_value('date_of_vehicle_possession_3', be_format);
        }
    },
});

function default_calendar_be(frm) {
    if (!frm.doc.date_of_vehicle_possession_2) {
        let date = new Date();
        date.setFullYear(date.getFullYear() + 543);
        date.setMonth(0);
        date.setDate(1);
        frm.set_value('date_of_vehicle_possession_2', frappe.datetime.obj_to_str(date));
        
        setTimeout(() => {
            frm.set_value('date_of_vehicle_possession_2', "");
        }, 200);
    }
}

function custom_date_be(frm) {
    frm.fields_dict.date_of_vehicle_possession_4.$wrapper.html(`
        <label style="font-size: 13px;">วันที่ครอบครองรถ</label>
        <input type="date" id="custom-date" class="form-control">
    `);

    $('#custom-date').on('change', function() {
        let selectedDate = this.value;
        console.log('Custom HTML Date:', selectedDate);
    });
}

function pickadate(frm) {
    frm.fields_dict.date_of_vehicle_possession_5.$wrapper.html(`
        <input type="text" id="custom_pickadate" class="form-control" placeholder="เลือกวันที่">
    `);
    frappe.require([
        "/assets/k2_management/pickadate.js-3.6.2/lib/themes/default.css",
        "/assets/k2_management/pickadate.js-3.6.2/lib/themes/default.date.css",
        "/assets/k2_management/pickadate.js-3.6.2/lib/picker.js",
        "/assets/k2_management/pickadate.js-3.6.2/lib/picker.date.js",
    ], function() {
        $('#custom_pickadate').pickadate({
            max: true, //ไม่สามารถเลือกวันเดือนปี เกินวันที่ปัจจุบันได้
            monthsFull: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'],
            monthsShort: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
            weekdaysFull: ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'],
            weekdaysShort: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'],
            today: 'วันนี้',
            clear: 'ลบ',
            format: 'dd-mm-yyyy',
            formatSubmit: 'dd-mm-yyyy',
            selectMonths: true, //เลือกเดือนได้
            selectYears: 100, //เลือกปีได้ 100ปี (true, ค่าเริ่มต้น 10ปี )
            onRender: function () {
                var yearDropdown = this.$root.find('.picker__select--year');
                if (yearDropdown.length > 0) {
                    yearDropdown.find('option').each(function () {
                        var westernYear = parseInt($(this).text());
                        var buddhistYear = westernYear + 543; // แปลงเป็น พ.ศ.
                        $(this).text(buddhistYear);
                    });
                }
            },
            onClose: function () {
                var selectedDate = this.get('select', 'dd-mm-yyyy'); // รับวันที่เลือก
                var parts = selectedDate.split('-'); // แยกส่วนวันที่
                var buddhistYear = parseInt(parts[2]) + 543; // แปลงเป็น พ.ศ. (เนื่องจากค่าใน input จะยังเป็น ค.ศ. จึงต้องแปลงอีกรอบ)
                var formattedDate = parts[0] + '-' + parts[1] + '-' + buddhistYear; // จัดวันที่ใหม่
                this.$node.val(formattedDate); // อัปเดตค่าอินพุต
            }
        });
    });
}