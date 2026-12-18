# 06.1 · GKE Commands & Architecture Deep Dive (`gcloud container` + `kubectl`)

**Google Kubernetes Engine (GKE)** runs a **Google-managed Control Plane** (freeing you from managing `etcd` or API Server upgrades) integrated directly with GCP networking, IAM, Artifact Registry, and Cloud Monitoring.

```mermaid
flowchart LR
  CLI["Your Terminal\ngcloud + kubectl"] -- "get-credentials" --> GCP["GKE Managed Control Plane\n(API Server, etcd, Autoscaler)"]
  AR["Artifact Registry\nus-central1-docker.pkg.dev"] -- "containerd pulls image" --> NODE["GKE Worker Nodes\n(Autopilot or Standard Node Pool)"]
  GCP --> NODE
  IAM["GCP IAM Service Account\n(Workload Identity)"] -. "Keyless Pod auth" .- NODE
  NET["Cloud Load Balancer / GKE Ingress"] --> NODE
```

---

## 1. Autopilot vs Standard Mode (Creating a GKE Cluster)

| Mode | Who Manages Nodes? | Pricing Model | Best For |
|---|---|---|---|
| **GKE Autopilot (`Recommended`)** | **Google manages nodes, scaling, OS patches & security defaults** | Pay **per Pod CPU/RAM request** | Most web APIs, batch jobs, microservices (minimal ops overhead) |
| **GKE Standard** | **You configure Node Pools**, machine types, GPUs & autoscaling limits | Pay **per underlying Compute Engine VM** | Custom GPUs, DaemonSets needing root/host tweaks, exact VM sizing |

```bash
# A. Create an Autopilot cluster (Google manages nodes + scales per Pod automatically)
gcloud container clusters create-auto prod-autopilot \
  --region=us-central1 \
  --project=my-gcp-project

# B. Create a Standard cluster with custom machine type & node autoscaling
gcloud container clusters create dev-standard \
  --zone=us-central1-a \
  --machine-type=e2-standard-4 \
  --num-nodes=2 \
  --enable-autoscaling --min-nodes=1 --max-nodes=5 \
  --workload-pool=my-gcp-project.svc.id.goog
```

---

## 2. Connecting `kubectl` & Switching Contexts

Every time you create or access a GKE cluster, download short-lived OAuth kubeconfig credentials using `get-credentials`:

```bash
# 1. Fetch cluster endpoint & write kubeconfig entry for kubectl
gcloud container clusters get-credentials prod-autopilot \
  --region=us-central1 \
  --project=my-gcp-project

# 2. Verify active Kubernetes context (prevents applying dev YAML to prod!)
kubectl config current-context
kubectl config get-contexts
kubectl config use-context gke_my-gcp-project_us-central1_prod-autopilot

# 3. Inspect GKE clusters & node pools via gcloud
gcloud container clusters list
gcloud container clusters describe prod-autopilot --region=us-central1
```

---

## 3. Artifact Registry: Build, Tag & Push Images to GKE

GKE pulls images smoothly from regional **Artifact Registry** (`<region>-docker.pkg.dev`):

```bash
# 1. Create a Docker repository in Artifact Registry (one-time)
gcloud artifacts repositories create web-apps \
  --repository-format=docker \
  --location=us-central1

# 2. Authenticate local Docker CLI with GCP Artifact Registry
gcloud auth configure-docker us-central1-docker.pkg.dev

# 3. Tag & push immutable versioned image (never :latest!)
docker build -t us-central1-docker.pkg.dev/my-gcp-project/web-apps/api:1.2.0 .
docker push us-central1-docker.pkg.dev/my-gcp-project/web-apps/api:1.2.0
```

---

## 4. Workload Identity (Keyless Access to BigQuery / GCS / Pub/Sub)

Never mount static JSON service-account keys as Kubernetes `Secret`s! Bind a **Kubernetes ServiceAccount (`KSA`)** cleanly to a **GCP ServiceAccount (`GSA`)**:

```bash
# 1. Allow KSA 'api-ksa' in namespace 'prod' to impersonate GCP SA 'api-gsa'
gcloud iam service-accounts add-iam-policy-binding \
  api-gsa@my-gcp-project.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="serviceAccount:my-gcp-project.svc.id.goog[prod/api-ksa]"

# 2. Annotate the Kubernetes ServiceAccount
kubectl annotate serviceaccount api-ksa \
  --namespace=prod \
  iam.gke.io/gcp-service-account=api-gsa@my-gcp-project.iam.gserviceaccount.com
```

---

## 5. GKE Exposure, Upgrades & Live Debugging Commands

| Task | Command & What It Explains |
|---|---|
| **Expose via GKE Cloud Load Balancer / Ingress** | `kubectl apply -f 05_services.yaml` (`type: LoadBalancer` provisions external GCP L4 IP; `06_ingress.yaml` creates L7 HTTP(S) LB) |
| **Inspect external IP / Ingress rules** | `kubectl get svc,ingress -w` (watch `<pending>` turn into a `34.x.x.x` public IP) |
| **Inspect Pod CPU/RAM vs Node capacity** | `kubectl top nodes` and `kubectl top pods -n prod` |
| **Debug stuck Pending / ImagePullBackOff** | `kubectl describe pod <pod>` & `kubectl get events --sort-by=.lastTimestamp` |
| **Upgrade or delete GKE cluster safely** | `gcloud container clusters upgrade prod-autopilot --region=us-central1` · `gcloud container clusters delete prod-autopilot --region=us-central1` |
