import time

from django.contrib.sessions.models import Session
from django.utils import timezone

from .metrics import (
    app_active_users,
    app_concurrent_requests,
    app_requests_total,
    app_request_latency_seconds,
)


class MetricsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        app_concurrent_requests.inc()
        start = time.monotonic()

        response = self.get_response(request)

        duration = time.monotonic() - start
        app_concurrent_requests.dec()
        app_request_latency_seconds.observe(duration)
        app_requests_total.labels(
            method=request.method,
            endpoint=request.path,
            status=response.status_code,
        ).inc()

        try:
            active = Session.objects.filter(expire_date__gte=timezone.now()).count()
            app_active_users.set(active)
        except Exception:
            pass

        return response
