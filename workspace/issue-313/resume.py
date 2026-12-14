import subprocess, json, time, os, threading

env = dict(os.environ)
env["HOME"] = "/tmp/agyhome"
env["AGY_LLM_GATEWAY_URL"] = "http://127.0.0.1:8801"
env["AGY_LLM_GATEWAY_API_KEY"] = "dummy"
env["AGY_LLM_GATEWAY_WIRE_PROTOCOL"] = "openai"
AGY = "/home/runner/work/_temp/antigravity-bin/agy"

def run_turn(conv=None, text="say hi"):
    args = [AGY, "--input-format", "stream-json", "--output-format", "stream-json"]
    if conv:
        args += ["--conversation", conv]
    p = subprocess.Popen(args, cwd="/tmp", env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1)
    lines = []
    def reader():
        for line in p.stdout:
            lines.append(line.rstrip())
    threading.Thread(target=reader, daemon=True).start()
    time.sleep(2.5)
    p.stdin.write(json.dumps({"event": "user", "message": {"content": text}}) + "\n")
    p.stdin.flush()
    time.sleep(4)
    p.stdin.write(json.dumps({"event": "user", "message": {"content": text + " again"}}) + "\n")
    p.stdin.flush()
    time.sleep(3)
    p.kill()
    try: p.communicate(timeout=5)
    except Exception: pass
    time.sleep(0.3)
    out = []
    for l in lines:
        try: o = json.loads(l)
        except Exception: continue
        if o.get("event") == "result":
            out.append((o["result"].get("status"), o["result"].get("num_turns"), o["result"].get("usage")))
        if o.get("event") == "init":
            out.append(("init", o.get("conversation_id")))
    return out

print("=== process 1 (new conversation), two turns")
r1 = run_turn()
for x in r1: print(x)
conv = next((x[1] for x in r1 if x[0] == "init"), None)
print("conversation:", conv)
print("=== process 2 (resume with --conversation), two turns")
r2 = run_turn(conv)
for x in r2: print(x)
