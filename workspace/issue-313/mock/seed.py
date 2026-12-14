import json, datetime, os, sys
ws = sys.argv[1] if len(sys.argv) > 1 else "/tmp/ws4"
now = datetime.datetime.now()
def key(agent, rt): return agent + "\u0000" + rt
tally = lambda inp, cost=0: {"cost": cost, "input": inp, "output": int(inp/4), "cacheRead": inp*2, "cacheWrite": 0}
# 実物に近い配役：秘書（claude-code）・調査（antigravity）・実装（codex）・運用（antigravity）
plan = [
  ("秘書", "claude-code",  [0, 1200, 2400, 900, 1500, 2800, 3100], True),
  ("調査", "antigravity",  [0, 5200, 6100, 4100, 7300, 8800, 9400], False),
  ("実装", "codex",        [0, 2100, 1200, 3100, 900, 1600, 2200], False),
  ("運用", "antigravity",  [0, 700, 400, 1200, 600, 300, 900], False),
]
days, slots = {}, {}
for agent, rt, per_day, cost in plan:
    for i, inp in enumerate(per_day):
        if not inp: continue
        d = (now - datetime.timedelta(days=6-i)).strftime("%Y-%m-%d")
        days.setdefault(d, {})[key(agent, rt)] = tally(inp, 0)
slot0 = (int(now.timestamp()) // 600) * 600 * 1000
hourly = [("秘書","claude-code",320,True),("調査","antigravity",900,False),("実装","codex",260,False),("運用","antigravity",120,False)]
for h in range(0, 24):
    base = slot0 - h*3600*1000
    for j,(agent,rt,inp,cost) in enumerate(hourly):
        if (h + j) % 5 == 4: continue   # 所々あける
        b = slots.setdefault(str(base + j*600*1000), {})
        b[key(agent,rt)] = tally(inp, 0)
limits = []
for i in range(48):
    t = now - datetime.timedelta(hours=47-i)
    limits.append({"at": t.isoformat(), "f": round(min(96, 30 + i*1.4 + (i%5)*2), 1), "w": round(12 + i*0.5, 1)})
store = {"days": days, "slots": slots, "slotsFrom": (now - datetime.timedelta(hours=26)).isoformat(), "limits": limits, "seen": {}}
os.makedirs(ws + "/data", exist_ok=True)
open(ws + "/data/spend.json", "w").write(json.dumps(store))
print("days", len(days), "slots", len(slots), "limits", len(limits))
