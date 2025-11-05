import mysql.connector
import csv

# === Update these ===
DB_HOST = "localhost"
DB_USER = "root"
DB_PASSWORD = "2004"   # replace with your MariaDB password
DB_NAME = "driver_portal"
CSV_FILE = "drivers.csv"       # replace with your CSV file path
# ==================

conn = mysql.connector.connect(
    host=DB_HOST,
    user=DB_USER,
    password=DB_PASSWORD,
    database=DB_NAME
)
cur = conn.cursor()

with open(CSV_FILE, newline='', encoding='utf-8') as csvfile:
    reader = csv.DictReader(csvfile)
    for row in reader:
        cur.execute("""
            INSERT INTO drivers (driver_code, driver_name, type, phone, status)
            VALUES (%s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
              driver_name=VALUES(driver_name),
              type=VALUES(type),
              phone=VALUES(phone),
              status=VALUES(status)
        """, (row['driver_code'], row['driver_name'], row['type'], row['phone'], row['status']))

conn.commit()
conn.close()
print("CSV Imported Successfully!")
