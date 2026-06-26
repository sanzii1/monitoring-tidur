import requests
import random
import time
from datetime import datetime

# URL backend Node.js
BACKEND_URL = "http://localhost:3000/api/readings"

print("✅ Simulator terhubung ke Backend Node.js!")
print("🎙️ Simulator dengkuran berjalan... (Ctrl+C untuk stop)\n")

def generate_sound():
    skenario = random.choices(
        ["aman", "dengkuran"],
        weights=[60, 40]
    )[0]
    if skenario == "aman":
        return round(random.uniform(30, 59), 1)
    else:
        return round(random.uniform(60, 95), 1)

while True:
    nilai = generate_sound()
    
    payload = {
        "device_id": "simulator-001",
        "decibel": nilai,
        "lokasi": "Kamar Tidur"
    }
    
    try:
        response = requests.post(BACKEND_URL, json=payload)
        data = response.json()
        
        status = "AMAN" if nilai < 60 else "DENGKURAN!"
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Kirim: {nilai} dB → {status} | Response: {response.status_code}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    
    time.sleep(5)