# Kubernetes Fundamentals Lab

Hands-on Kubernetes fundamentals covering core workload manifests, autoscaling & stateful storage, `Kustomize` `dev`/`prod` overlays, a starter `Helm` chart, automated manifest policy checks, and `kubeconform` + `helm lint` CI.

## Modules

| Module | Contents | Focus |
|---|---|---|
| `00_kubectl_commands_basics` | [README.md](00_kubectl_commands_basics/README.md) | Core `kubectl`, `kustomize`, and `helm` CLI cheat sheet |
| `01_pods_deployments_services` | `namespace.yaml`, `configmap-secret.yaml`, `deployment.yaml`, `service.yaml`, `ingress.yaml` | Non-root `securityContext`, probes, resource bounds, `ClusterIP`, `Ingress` |
| `02_scaling_jobs_and_state` | `hpa.yaml`, `cronjob.yaml`, `statefulset-pvc.yaml` | `autoscaling/v2` HPA, `batch/v1` `CronJob`, `StatefulSet` with `volumeClaimTemplates` |
| `03_kustomize_overlays` | `base/`, `overlays/dev/`, `overlays/prod/` | Environment-specific replica and resource patches with Kustomize |
| `04_helm_chart_basics` | `charts/web-api/` | Parameterized `Chart.yaml`, `values.yaml`, and Go template manifests |
| `05_manifest_audit` | [k8s_audit.py](05_manifest_audit/k8s_audit.py) | Policy validator enforcing probes, limits, pinned image tags, and `runAsNonRoot` |

## Verification

```bash
uv sync
uv run ruff check .
uv run pytest -v
```
