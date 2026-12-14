import subprocess, json, time, sys, os, threading

env = dict(os.environ)
env["HOME"] = "/tmp/agyhome"
env["AGY_LLM_GATEWAY_URL"] = "http://127.0.0.1:8801"
env["AGY_LLM_GATEWAY_API_KEY"] = "dummy"
env["AGY_LLM_GATEWAY_WIRE_PROTOCOL"] = "openai"

args = ["/home/runner/work/_temp/antigravity-bin/agy", "--input-format", "stream-json", "--output-format", "stream-json"]
p = subprocess.Popen(args, cwd="/tmp", env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1)

lines = []
def reader():
    for line in p.stdout:
        lines.append(line.rstrip())
threading.Thread(target=reader, daemon=True).start()

time.sleep(3)
p.stdin.write(json.dumps({"event": "user", "message": {"content": "say hi"}}) + "\n"); p.stdin.flush()
time.sleep(5)
p.stdin.write(json.dumps({"event": "user", "message": {"content": "say hi again"}}) + "\n"); p.stdin.flush()
time.sleep(5)
p.kill()
try:
    out, err = p.communicate(timeout=5)
except Exception:
    err = ""
time.sleep(0.5)
print("=== LINES ===")
for l in lines:
    if '"event":"result"' in l or '"event":"init"' in l:
        print(l)
print("=== result usages ===")
for l in lines:
    try:
        o = json.loads(l)
    except Exception:
        continue
    if o.get("event") == "result":
        print(json.dumps(o["result"].get("usage")), o["result"].get("status"), o["result"].get("num_turns"))
print("=== stderr tail ===")
print(err[-800:] if err else "(none)")
