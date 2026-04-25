import socket
import os
import psutil

def get_all_ips():
    ips = []
    for interface, snics in psutil.net_if_addrs().items():
        for snic in snics:
            if snic.family == socket.AF_INET:
                ips.append((interface, snic.address))
    return ips

def get_best_ip():
    all_ips = get_all_ips()
    # Prioritize 192.x, 10.x, or 172.x addresses that aren't loopback
    for name, ip in all_ips:
        if not ip.startswith('127.') and (ip.startswith('192.168.') or ip.startswith('10.') or ip.startswith('172.')):
            # Ignore common WSL2/VirtualBox defaults if there's a better one
            if "WSL" not in name and "Virtual" not in name:
                return ip
    return all_ips[0][1] if all_ips else '127.0.0.1'

# Diagnostics endpoint
@app.get("/api/network-status")
async def network_status():
    return {
        "status": "online",
        "primary_ip": get_best_ip(),
        "all_interfaces": get_all_ips(),
        "port": 8000,
        "advice": "Ensure your phone is on the SAME WiFi network and Windows Firewall rule 'ORIA MOTORI' is enabled for Port 8000."
    }

# Update the IP on start
current_ip = get_best_ip()
print(f"\n=========================================")
print(f"📡 SERVER DISCOVERY PROTOCOL INITIALIZED")
print(f"=========================================")
print(f"LOCAL:   http://localhost:8000")
print(f"MOBILE:  http://{current_ip}:8000")
print(f"-----------------------------------------")
print(f"If the mobile link fails, check these IPs:")
for name, ip in get_all_ips():
    if not ip.startswith('127.'):
        print(f"  - {name}: http://{ip}:8000")
print(f"=========================================\n")
