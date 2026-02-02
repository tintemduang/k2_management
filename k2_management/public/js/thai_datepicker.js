window.ThaiDatepicker = (function () {

    function load_jquery_ui(callback) {
        if ($.datepicker) {
            callback();
            return;
        }

        frappe.require([
            "https://code.jquery.com/ui/1.13.2/jquery-ui.min.js",
            "https://code.jquery.com/ui/1.13.2/themes/smoothness/jquery-ui.css"
        ], callback);
    }

    function setup_thai_locale() {
        $.datepicker.regional['th'] = {
            closeText: 'ปิด',
            prevText: 'ก่อนหน้า',
            nextText: 'ถัดไป',
            currentText: 'วันนี้',
            monthNames: [
                'มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน',
                'กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'
            ],
            monthNamesShort: [
                'ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.',
                'ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'
            ],
            dayNames: ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'],
            dayNamesShort: ['อา','จ','อ','พ','พฤ','ศ','ส'],
            dayNamesMin: ['อา','จ','อ','พ','พฤ','ศ','ส'],
            dateFormat: 'dd/mm/yy',
            isBE: true
        };
        $.datepicker.setDefaults($.datepicker.regional['th']);
    }

    function convert_year_to_be() {
        $('.ui-datepicker-year option').each(function () {
            const year = parseInt($(this).val());
            if (year < 2500) {
                $(this).text(year + 543);
            }
        });

        const yearText = $('.ui-datepicker-year').text();
        if (yearText && parseInt(yearText) < 2500) {
            $('.ui-datepicker-year').text(parseInt(yearText) + 543);
        }
    }

    function init(frm, options) {
        const {
            html_field,
            target_field,
            label = 'Date',
            placeholder = 'วัน/เดือน/ปี (พ.ศ.)'
        } = options;

        const wrapper = frm.fields_dict[html_field]?.$wrapper;
        if (!wrapper) return;

        wrapper.html(`
            <div class="form-group">
                <label class="control-label">${label}</label>
                <input type="text" class="form-control thai-datepicker">
            </div>
        `);

        const input = wrapper.find('.thai-datepicker');

        load_jquery_ui(() => {
            setup_thai_locale();

            input.datepicker({
                changeMonth: true,
                changeYear: true,
                yearRange: '-100:+10',
                beforeShow: function () {
                    if (frm.doc[target_field]) {
                        $(this).datepicker('setDate', new Date(frm.doc[target_field]));
                    }
                    setTimeout(convert_year_to_be, 0);
                },
                onChangeMonthYear: () => setTimeout(convert_year_to_be, 0),
                onSelect: function (dateText) {
                    let [d, m, y] = dateText.split('/');
                    let ad_year = parseInt(y);
                    let ad_date = `${ad_year}-${m}-${d}`;
                    frm.set_value(target_field, ad_date);

                    const be_year = ad_year + 543;
                    $(this).val(`${d}/${m}/${be_year}`);
                    $(this).blur();
                }
            });

            input.on('input change blur', function () {
                if (!$(this).val()) {
                    frm.set_value(target_field, null);
                }
            });

            if (frm.doc[target_field]) {
                const d = new Date(frm.doc[target_field]);
                input.val(
                    `${String(d.getDate()).padStart(2,'0')}/` +
                    `${String(d.getMonth()+1).padStart(2,'0')}/` +
                    `${d.getFullYear() + 543}`
                );
            }
        });
    }

    return {
        init
    };

})();
