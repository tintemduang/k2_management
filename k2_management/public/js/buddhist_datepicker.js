frappe.provide('buddhist_datepicker');

buddhist_datepicker.setup = function(frm, html_field, target_date_field) {
    const picker_id = `buddhist-picker-ui-${html_field}`;

    frm.set_df_property(html_field, 'options',
        `<input type="text" id="${picker_id}" class="form-control" placeholder="เลือกวันที่ (พ.ศ.)">`
    );

    setTimeout(() => {
        const $picker = $(`#${picker_id}`);
        if (!$picker.length) return;

        let initialized = false;

        $picker.on('focus click', function () {
            if (initialized) return;
            initialized = true;

            $picker.datepicker({
                format: 'dd/mm/yyyy',
                language: 'th',
                thaiyear: true,
                autoclose: true,
                container: 'body',
                orientation: 'bottom auto'
            }).on('changeDate', function () {
                const val = $picker.val();
                if (!val) return;

                const [day, month, year_be] = val.split('/');
                const year_ce = parseInt(year_be, 10) - 543;
                frm.set_value(target_date_field, `${year_ce}-${month}-${day}`);
            });

            // force show หลัง init
            $picker.datepicker('show');
        });

        // set ค่าเดิม
        if (frm.doc[target_date_field]) {
            const d = frappe.datetime.str_to_obj(frm.doc[target_date_field]);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear() + 543;
            $picker.val(`${day}/${month}/${year}`);
        }

    }, 300);
};
