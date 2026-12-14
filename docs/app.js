const t=document.getElementById('themeToggle');if(t)t.addEventListener('click',()=>{const c=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',c);try{localStorage.setItem('theme',c);}catch(e){}});

const STAGES = [
  { id: 'pod', lbl: '1. Pod (01_pod.yaml)', pods: [{ n: 'web-api-pod', img: 'web-api:1.0.0', v2: false }], cmd: '$ kubectl apply -f 01_pod.yaml\n# Single ephemeral Pod—no self-healing if node restarts.' },
  { id: 'rs', lbl: '2. ReplicaSet (02_replicaset.yaml)', pods: [{ n: 'web-rs-a', img: '1.0.0', v2: false }, { n: 'web-rs-b', img: '1.0.0', v2: false }, { n: 'web-rs-c', img: '1.0.0', v2: false }], cmd: '$ kubectl apply -f 02_replicaset.yaml\n# Maintains replicas=3 automatically, but no rollout history.' },
  { id: 'dep', lbl: '3. Deployment (03_deployment.yaml)', pods: [{ n: 'dep-v1-1', img: '1.0.0', v2: false }, { n: 'dep-v1-2', img: '1.0.0', v2: false }, { n: 'dep-v1-3', img: '1.0.0', v2: false }], cmd: '$ kubectl apply -f 03_deployment.yaml\n$ kubectl rollout status deploy/web-api   # Revision 1 ready!' },
  { id: 'upd', lbl: '4. Rollout Update (04_rollout_update.yaml)', pods: [{ n: 'dep-v2-1', img: '2.0.0 (Rolling)', v2: true }, { n: 'dep-v2-2', img: '2.0.0', v2: true }, { n: 'dep-v2-3', img: '2.0.0', v2: true }], cmd: '$ kubectl apply -f 04_deployment_rollout_update.yaml\n$ kubectl set image deploy/web-api api=web-api:2.0.0\n# RollingUpdate (maxSurge: 1, maxUnavailable: 0) -> Revision 2!' },
  { id: 'rb', lbl: '5. Rollback (kubectl rollout undo)', pods: [{ n: 'dep-v1-1', img: '1.0.0 (Restored)', v2: false }, { n: 'dep-v1-2', img: '1.0.0 (Restored)', v2: false }, { n: 'dep-v1-3', img: '1.0.0 (Restored)', v2: false }], cmd: '$ kubectl rollout history deploy/web-api\n$ kubectl rollout undo deploy/web-api --to-revision=1\n# Zero-downtime instant revert to Revision 1!' },
];
let cur = 'dep';
document.getElementById('k8sSteps').innerHTML = STAGES.map((s) => `<button type="button" class="seg-btn ${s.id==='dep'?'active':''}" data-id="${s.id}">${s.lbl}</button>`).join('');
document.getElementById('k8sSteps').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { cur = b.dataset.id; renderK8s(); }));

function renderK8s() {
  document.getElementById('k8sSteps').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === cur));
  const st = STAGES.find((x) => x.id === cur);
  document.getElementById('podsStage').innerHTML = st.pods.map((p) => `<div class="pod ${p.v2 ? 'v2' : ''}"><strong>${p.n}</strong><span>image: ${p.img} · Ready</span></div>`).join('');
  document.getElementById('k8sCmd').textContent = st.cmd;
}

const REPO = 'https://github.com/amirthaganeshp/kubernetes-fundamentals-lab/tree/main';
const MODS = [
  ['00_kubectl_commands_basics', '4-part YAML anatomy, kubectl cheat sheet & template'],
  ['01_pods_deployments_services', '00_namespace -> 01_pod -> 02_rs -> 03_dep -> 04_rollout -> 05_svc -> 06_ingress'],
  ['02_scaling_jobs_and_state', 'HPA autoscaling/v2, CronJob, StatefulSet + PVC'],
  ['03_kustomize_overlays', 'Base + dev/prod replica & resource overlays'],
  ['04_helm_chart_basics', 'Parameterized Chart.yaml + values.yaml + templates'],
  ['05_manifest_audit', 'k8s_audit.py checking probes, limits & runAsNonRoot'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderK8s();
