import http.server, json
N = {"n": 0}
class H(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def do_POST(self):
        N["n"] += 1
        n = int(self.headers.get('content-length') or 0)
        body = self.rfile.read(n)
        try: req = json.loads(body)
        except Exception: req = {}
        open("/tmp/req-%d.json" % N["n"], "wb").write(body)
        stream = bool(req.get("stream"))
        model = req.get("model", "m")
        usage = {"prompt_tokens": 1200, "completion_tokens": 34, "total_tokens": 1234,
                 "prompt_tokens_details": {"cached_tokens": 800},
                 "completion_tokens_details": {"reasoning_tokens": 12}}
        if stream:
            self.send_response(200)
            self.send_header("content-type", "text/event-stream")
            self.send_header("cache-control", "no-cache")
            self.send_header("connection", "close")
            self.end_headers()
            def ev(o):
                self.wfile.write(b"data: " + json.dumps(o).encode() + b"\n\n")
                self.wfile.flush()
            ev({"id": "c1", "object": "chat.completion.chunk", "created": 0, "model": model,
                "choices": [{"index": 0, "delta": {"role": "assistant", "content": "hello"}, "finish_reason": None}]})
            ev({"id": "c1", "object": "chat.completion.chunk", "created": 0, "model": model,
                "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}], "usage": usage})
            self.wfile.write(b"data: [DONE]\n\n")
            self.wfile.flush()
        else:
            out = {"id": "c1", "object": "chat.completion", "created": 0, "model": model,
                   "choices": [{"index": 0, "message": {"role": "assistant", "content": "hello"}, "finish_reason": "stop"}],
                   "usage": usage}
            b = json.dumps(out).encode()
            self.send_response(200)
            self.send_header("content-type", "application/json")
            self.send_header("content-length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)
    def log_message(self, *a): pass
http.server.HTTPServer(('127.0.0.1', 8801), H).serve_forever()
