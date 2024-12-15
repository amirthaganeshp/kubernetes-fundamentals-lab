# Kubernetes (`kubectl`, `kustomize`, `helm`) Commands Basics

Quick-reference guide to core Kubernetes CLI commands for inspecting clusters, applying manifests, debugging pods, and managing Kustomize/Helm releases.

## 1. Contexts, Namespaces & Inspection

| Command | Example | Purpose |
|---|---|---|
| `kubectl config` | `kubectl config get-contexts` / `use-context kind-dev` | View or switch cluster contexts |
| `kubectl get` | `kubectl get pods,svc,deploy -n k8s-lab -o wide` | List workloads with node/IP details |
| `kubectl describe` | `kubectl describe pod web-api-xyz -n k8s-lab` | View events, probe failures, and scheduling details |
| `kubectl events` | `kubectl get events -n k8s-lab --sort-by=.lastTimestamp` | Inspect chronological namespace events |
| `kubectl top` | `kubectl top pods -n k8s-lab` | View live pod CPU/memory consumption |
| `kubectl explain` | `kubectl explain deployment.spec.strategy` | Print built-in API schema docs |

## 2. Applying, Scaling & Rollouts

| Command | Example | Purpose |
|---|---|---|
| `kubectl apply` | `kubectl apply -f 01_pods_deployments_services/` | Declaratively create/update manifests |
| `kubectl diff` | `kubectl diff -f 01_pods_deployments_services/` | Preview server-side changes before applying |
| `kubectl rollout` | `kubectl rollout status deploy/web-api -n k8s-lab` | Watch rollout progress until ready |
| `kubectl undo` | `kubectl rollout undo deploy/web-api -n k8s-lab` | Roll back to previous ReplicaSet revision |
| `kubectl scale` | `kubectl scale deploy/web-api --replicas=3 -n k8s-lab` | Imperatively adjust replica count |
| `kubectl delete` | `kubectl delete -f 01_pods_deployments_services/` | Tear down manifest resources |

## 3. Logs, Exec & Port-Forwarding

| Command | Example | Purpose |
|---|---|---|
| `kubectl logs` | `kubectl logs -f deploy/web-api -n k8s-lab --tail=50` | Tail logs from Deployment pods |
| `kubectl logs -p` | `kubectl logs -p web-api-xyz -n k8s-lab` | Inspect logs from previous crashed container |
| `kubectl exec` | `kubectl exec -it deploy/web-api -n k8s-lab -- sh` | Open shell inside a running pod |
| `kubectl port-forward` | `kubectl port-forward svc/web-api 8080:80 -n k8s-lab` | Tunnel local port to a cluster Service |

## 4. Kustomize & Helm

| Command | Example | Purpose |
|---|---|---|
| `kubectl kustomize` | `kubectl kustomize 03_kustomize_overlays/overlays/prod` | Render final YAML without applying |
| `kubectl apply -k` | `kubectl apply -k 03_kustomize_overlays/overlays/dev` | Apply a Kustomize overlay |
| `helm lint` | `helm lint 04_helm_chart_basics/charts/web-api` | Validate Helm chart structure and templates |
| `helm template` | `helm template demo 04_helm_chart_basics/charts/web-api` | Render Helm templates locally |
| `helm upgrade` | `helm upgrade --install demo ./charts/web-api -n k8s-lab --create-namespace` | Install or upgrade a release idempotently |
