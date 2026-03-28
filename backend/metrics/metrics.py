from prometheus_client import Counter, Gauge, Histogram

app_active_users = Gauge(
    'app_active_users',
    'Number of active user sessions',
)

app_concurrent_requests = Gauge(
    'app_concurrent_requests',
    'Number of concurrent requests being processed',
)

app_requests_total = Counter(
    'app_requests_total',
    'Total number of HTTP requests',
    ['method', 'endpoint', 'status'],
)

app_request_latency_seconds = Histogram(
    'app_request_latency_seconds',
    'HTTP request latency in seconds',
    buckets=[0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1.0, 2.5, 5.0, 10.0],
)
