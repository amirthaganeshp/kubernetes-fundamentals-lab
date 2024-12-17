# 00 · Kubernetes Cluster & Manifest Anatomy + `kubectl` Basics

Start here before `01_pods_deployments_services`. This guide explains Kubernetes cluster architecture, the 4-section anatomy of every YAML manifest, how workloads layer from Pod → ReplicaSet → Deployment → Rollout/Rollback → Services, and provides a copy-ready `manifest_template.yaml`.

---

## 1. Anatomy of a Kubernetes Cluster & YAML Manifest

### Cluster Architecture
```text
Control Plane                              Worker Node(s)
├── kube-apiserver (REST / YAML gateway)   ├── kubelet (runs/monitors Pods)
├── etcd (cluster state store)             ├── kube-proxy (Service IP/port rules)
├── kube-scheduler (picks node for Pods)   └── Container Runtime (containerd)
└── controller-manager (Deployment/RS loops)    └── Pods -> Containers
```

### Anatomy of Any Kubernetes YAML Manifest
Every Kubernetes resource has **4 top-level keys**:

```yaml
apiVersion: apps/v1     # 1. API group & version (v1, apps/v1, networking.k8s.io/v1)
kind: Deployment        # 2. Resource type (Pod, ReplicaSet, Deployment, Service, Ingress)
metadata:               # 3. Identity: name, namespace, labels, annotations
  name: web-api
  namespace: k8s-lab
spec:                   # 4. Desired state (replicas, selector, pod template, ports)
  replicas: 2
  ...
```

### Workload Progression (Why Each Layer Exists)
1. **Pod** (`01_pod.yaml`) — smallest deployable unit; ephemeral (not recreated if deleted).
2. **ReplicaSet** (`02_replicaset.yaml`) — maintains `N` identical Pods via `selector.matchLabels`.
3. **Deployment** (`03_deployment.yaml`) — manages ReplicaSets for declarative **rolling updates** and **rollbacks**.
4. **Rollout / Update / Rollback** (`04_deployment_rollout_update.yaml`) — zero-downtime image upgrade (`maxSurge`/`maxUnavailable`) and instant `kubectl rollout undo`.
5. **Service** (`05_services.yaml`) — stable virtual IP & DNS name across ephemeral Pod IPs (`ClusterIP`, `NodePort`, `LoadBalancer`).

---

## 2. Core `kubectl`, `kustomize` & `helm` Cheat Sheet

| Task | Command |
|---|---|
| Inspect cluster & pods | `kubectl get pods,rs,deploy,svc -n k8s-lab -o wide` |
| Debug failing pod | `kubectl describe pod <name> -n k8s-lab` & `kubectl logs -p <name> -n k8s-lab` |
| Apply / diff YAML | `kubectl diff -f file.yaml` → `kubectl apply -f file.yaml` |
| Watch rollout & history | `kubectl rollout status deploy/web-api -n k8s-lab` / `rollout history` |
| Roll back bad release | `kubectl rollout undo deploy/web-api --to-revision=1 -n k8s-lab` |
| Port-forward locally | `kubectl port-forward svc/web-api 8080:80 -n k8s-lab` |
| Render Kustomize / Helm | `kubectl kustomize overlays/prod` / `helm lint charts/web-api` |

---

## 3. Starter Manifest Template

Copy [manifest_template.yaml](manifest_template.yaml) when creating a new hardened `Deployment` + `Service` pair.
