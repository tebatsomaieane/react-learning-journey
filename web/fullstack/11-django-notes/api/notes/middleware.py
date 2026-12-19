import time

from django.conf import settings


class RequestTimingMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.perf_counter()
        response = self.get_response(request)
        duration_ms = (time.perf_counter() - start) * 1000
        response["X-Request-Duration-ms"] = f"{duration_ms:.2f}"
        if settings.DEBUG:
            print(f"[timing] {request.method} {request.path} {duration_ms:.2f}ms")
        return response
