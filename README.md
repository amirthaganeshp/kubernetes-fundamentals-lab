# Kubernetes Fundamentals Lab

Hands-on Kubernetes fundamentals covering core workload manifests, autoscaling & stateful storage, `Kustomize` `dev`/`prod` overlays, a starter `Helm` chart, automated manifest policy checks, and `kubeconform` + `helm lint` CI.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/kubernetes-fundamentals-lab/

## Modules

| Module | Contents | Focus |
|---|---|---|
| `00_kubectl_commands_basics` | [README.md](00_kubectl_commands_basics/README.md), [manifest_template.yaml](00_kubectl_commands_basics/manifest_template.yaml) | K8s cluster & 4-part YAML anatomy, `kubectl`/`kustomize`/`helm` cheat sheet & template |
| `01_pods_deployments_services` | `00_namespace_and_config.yaml`, `01_pod.yaml`, `02_replicaset.yaml`, `03_deployment.yaml`, `04_deployment_rollout_update.yaml`, `05_services.yaml`, `06_ingress.yaml` + [README.md](01_pods_deployments_services/README.md) | Ordered progression: Pod → ReplicaSet → Deployment → Rollout/Update → Rollback → Services & Ingress |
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
