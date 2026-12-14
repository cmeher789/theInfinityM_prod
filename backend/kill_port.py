import os
import signal
import subprocess

try:
    pid_bytes = subprocess.check_output(["lsof", "-t", "-i:5000"])
    pids = pid_bytes.decode().strip().split("\n")
    for pid in pids:
        if pid.strip():
            os.kill(int(pid.strip()), signal.SIGKILL)
            print(f"Killed process {pid.strip()} on port 5000")
except Exception as e:
    print("No process found on port 5000 or error:", e)
