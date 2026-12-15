# 05.1 · Probes, Resource Quotas & Pod Security Policies ([`k8s_audit.py`](k8s_audit.py))

## What They Mean & Why We Need Them
In shared Kubernetes clusters, one misconfigured Pod without memory limits (`resources.limits`) can trigger **OOMKilled cascading node evictions**, while deploying Pods without a `readinessProbe` routes live user traffic into an app still loading its config!

---

## 1. Visual Safety Checks Enforced in CI

| Audit Check (`k8s_audit.py`) | Why Required in Production | Bad Manifest | Clean Fix |
|---|---|---|---|
| **Pinned Image Tag** | `:latest` makes rollbacks non-deterministic | `image: web-api:latest` | `image: web-api:1.2.0` |
| **`readinessProbe` + `livenessProbe`** | Readiness pauses Service traffic until ready; Liveness restarts hung containers | Zero probes defined | HTTP `/healthz` + `/ready` probes |
| **`resources.requests` & `limits`** | Lets Scheduler place Pods accurately & blocks noisy-neighbor OOM crashes | Omitted `resources:` | Set `requests.cpu`/`memory` & `limits` |
| **`securityContext.runAsNonRoot: true`** | Blocks root execution inside container namespaces | Container runs UID 0 | `runAsNonRoot: true`, `allowPrivilegeEscalation: false` |
