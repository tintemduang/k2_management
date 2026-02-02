# Copyright (c) 2025, Tin and contributors
# For license information, please see license.txt

import frappe
import pyodbc
from frappe.model.document import Document

class K2DatabaseConfiguration(Document):
    server = '10.204.11.114'
    database = 'LOAN_DEV'
    username = 'LoanDev'
    password = 'LD123456*'
    driver = '{ODBC Driver 18 for SQL Server}'

    @frappe.whitelist()
    def test_connection(self):
        try:
            conn_str = (
                f"DRIVER={self.driver};"
                f"SERVER={self.server};"
                f"DATABASE={self.database};"
                f"UID={self.username};PWD={self.password};"
                f"TrustServerCertificate=yes"
            )
            with pyodbc.connect(conn_str, timeout=5) as conn:
                cursor = conn.cursor()
                cursor.execute("SELECT TOP 1 * FROM TB_USER_DATA")
                rows = cursor.fetchall()
                columns = [c[0] for c in cursor.description]

                result = [dict(zip(columns, row)) for row in rows]
            return {
                "status": "success",
                "rows": result
            }
        except Exception as e:
            return {
                "status": "error",
                "message": str(e)
            }