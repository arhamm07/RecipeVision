import sqlite3

conn = sqlite3.connect('instance/recipevision.db')


c = conn.cursor()
c.execute('Select * FROM USER')

row = c.fetchall()

print(row)