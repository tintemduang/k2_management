frappe.ui.form.on("Custom Date", {
    onload_post_render(frm) {
        frappe.require([
            "/assets/k2_management/js/thai_datepicker.js",
            "/assets/k2_management/css/custom.css"
        ], () => {
            ThaiDatepicker.init(frm, {
                html_field: "date_of_birth_html",
                target_field: "date_of_birth",
                label: "Date of Birth"
            });
        });
    }
});
