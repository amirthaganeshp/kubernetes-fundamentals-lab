# Workloads Progression: Pod → ReplicaSet → Deployment → Rollout/Update → Rollback → Services

Apply these manifests in exact sequence to understand how Kubernetes builds reliability and zero-downtime updates layer by layer.

## Step 0: Namespace & Config
```bash
kubectl apply -f 00_namespace_and_config.yaml
```

## Step 1: Standalone Pod ([01_pod.yaml](01_pod.yaml))
Runs one container directly. If the pod is deleted or its node fails, nothing recreates it.
```bash
kubectl apply -f 01_pod.yaml
kubectl get pods -n k8s-lab
```

## Step 2: ReplicaSet ([02_replicaset.yaml](02_replicaset.yaml))
Ensures `replicas: 2` pods matching `app: web-api-rs` stay running, but does not orchestrate rolling image upgrades.
```bash
kubectl apply -f 02_replicaset.yaml
kubectl get rs,pods -n k8s-lab
```

## Step 3: Deployment v1 ([03_deployment.yaml](03_deployment.yaml))
Manages ReplicaSets declaratively with `RollingUpdate` (`maxSurge: 1`, `maxUnavailable: 0`) and keeps `revisionHistoryLimit: 5`.
```bash
kubectl apply -f 03_deployment.yaml
kubectl rollout status deploy/web-api -n k8s-lab
kubectl rollout history deploy/web-api -n k8s-lab
```

## Step 4: Rollout & Update v2 ([04_deployment_rollout_update.yaml](04_deployment_rollout_update.yaml))
Triggers a zero-downtime rolling update from `1.2.0` → `1.3.0` (either by applying the v2 YAML or via `kubectl set image`).
```bash
# Option A: declarative YAML apply
kubectl apply -f 04_deployment_rollout_update.yaml

# Option B: imperative image update
# kubectl set image deploy/web-api web-api=ghcr.io/amirthaganeshp/web-api:1.3.0 -n k8s-lab

kubectl rollout status deploy/web-api -n k8s-lab
kubectl rollout history deploy/web-api -n k8s-lab
```

## Step 5: Rollback (Pause, Resume & Undo)
If v2 (`1.3.0`) fails readiness checks or introduces a regression, roll back immediately to revision 1 (`1.2.0`):
```bash
# Inspect specific revision details
kubectl rollout history deploy/web-api --revision=1 -n k8s-lab

# Roll back to the previous revision (or --to-revision=1)
kubectl rollout undo deploy/web-api -n k8s-lab
kubectl rollout undo deploy/web-api --to-revision=1 -n k8s-lab

# Optional: canary pause & resume mid-rollout
kubectl rollout pause deploy/web-api -n k8s-lab
kubectl rollout resume deploy/web-api -n k8s-lab
```

## Step 6: Services & Ingress ([05_services.yaml](05_services.yaml), [06_ingress.yaml](06_ingress.yaml))
Exposes the `Deployment` pods (`selector: app: web-api`) via `ClusterIP` (internal DNS), `NodePort` (`:30080`), `LoadBalancer`, and HTTP `Ingress`:
```bash
kubectl apply -f 05_services.yaml
kubectl apply -f 06_ingress.yaml
kubectl get svc,endpoints,ingress -n k8s-lab
```
