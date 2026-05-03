import sqlite3
import os

db_path = 'd:/election-assistant (1)/election-assistant/backend/election.db'
if not os.path.exists(db_path):
    print(f"Database not found at {db_path}")
else:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute("SELECT id, email, full_name FROM users;")
        users = cursor.fetchall()
        print(f"Users found: {len(users)}")
        for u in users:
            print(u)
    except Exception as e:
        print(f"Error: {e}")
    conn.close()
