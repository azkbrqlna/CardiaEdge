import time
from typing import Dict, List
from fastapi import HTTPException, Request, status


class InMemoryRateLimiter:
    def __init__(self, requests_per_minute: int):
        self.rate_limit = requests_per_minute
        self.window = 60  # seconds
        self.history: Dict[str, List[float]] = {}

    def get_client_ip(self, request: Request) -> str:
        # Periksa X-Forwarded-For untuk reverse proxy (Render / HF Spaces)
        forwarded_for = request.headers.get("x-forwarded-for")
        if forwarded_for:
            # Ambil IP klien pertama jika ada daftar IP
            return forwarded_for.split(",")[0].strip()
        if request.client and request.client.host:
            return request.client.host
        return "127.0.0.1"

    def check(self, request: Request):
        ip = self.get_client_ip(request)
        now = time.time()
        timestamps = self.history.get(ip, [])

        # Hapus timestamp di luar window 60 detik
        valid_timestamps = [t for t in timestamps if now - t < self.window]

        if len(valid_timestamps) >= self.rate_limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail={
                    "error": {
                        "code": "RATE_LIMITED",
                        "message": "Terlalu banyak permintaan. Silakan tunggu beberapa saat.",
                    }
                },
            )

        valid_timestamps.append(now)
        self.history[ip] = valid_timestamps
