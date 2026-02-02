// Copyright (c) 2025, Tin and contributors
// For license information, please see license.txt

frappe.ui.form.on("K2 Database Configuration", {
	refresh(frm) {
	},

	btn_test_connection(frm) {
		frm.set_value("result_connection", "Testing...");

		frappe.call({
			doc: frm.doc,
			method: "test_connection",
			args: {
				name: frm.doc.name
			},
			callback: function(r) {
				if (r.message.status === "success") {
					frm.set_value("result_connection", "Connection OK");
					console.log("Test rows:", r.message.rows);
					if (r.message.rows.length > 0) {
						console.log("First row:", r.message.rows[0]);
					}
				} else {
					frm.set_value("result_connection", "Error: " + r.message.message);
				}
			}
		});
	}

});