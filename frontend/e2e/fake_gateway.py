"""A tiny stand-in for SSLCommerz, so browser tests can pay without the internet."""

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

sessions = {}


class Handler(BaseHTTPRequestHandler):
    def reply(self, body, kind="application/json"):
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.end_headers()
        self.wfile.write(body.encode())

    def do_POST(self):
        fields = parse_qs(self.rfile.read(int(self.headers["Content-Length"])).decode())
        session = {name: values[0] for name, values in fields.items()}
        sessions[session["tran_id"]] = session
        page = f"http://{self.headers['Host']}/pay?id={session['tran_id']}"
        self.reply(json.dumps({"status": "SUCCESS", "GatewayPageURL": page}))

    def do_GET(self):
        query = parse_qs(urlparse(self.path).query)
        if "val_id" in query:
            session = sessions[query["val_id"][0]]
            answer = {
                "status": "VALID",
                "tran_id": session["tran_id"],
                "currency_type": session["currency"],
                "currency_amount": session["total_amount"],
                "bank_tran_id": "test",
                "risk_level": "0",
            }
            self.reply(json.dumps(answer))
            return
        if "id" not in query:
            self.send_error(404)  # the browser asks for a favicon
            return
        session = sessions[query["id"][0]]
        self.reply(
            f"""<h1>Test payment of {session['total_amount']} {session['currency']}</h1>
            <form method="post" action="{session['success_url']}">
            <button name="val_id" value="{session['tran_id']}">Pay</button></form>
            <form method="post" action="{session['cancel_url']}"><button>Go back</button></form>""",
            "text/html",
        )

    def log_message(self, *args):
        pass


def serve_in_background(port):
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
