# 05 · Kubernetes Manifest Policy Audit (`kubeconform` + `k8s_audit.py`)

Catch missing health probes, missing CPU/memory limits, `:latest` tags, and root containers before manifests reach a cluster.

## Guides & Code
- **[01_policy_auditing_probes_and_security.md](01_policy_auditing_probes_and_security.md)** — Why `livenessProbe` vs `readinessProbe`, `resources.limits`, and `runAsNonRoot: true` matter.
- Code & Tests: [k8s_audit.py](k8s_audit.py) · [test_k8s_manifests.py](../tests/test_k8s_manifests.py)
