"""Tests for Kubernetes manifests, Kustomize overlays, and Helm chart metadata."""

from __future__ import annotations

import importlib.util
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]


def _load_audit():
    spec = importlib.util.spec_from_file_location(
        "k8s_audit", ROOT / "05_manifest_audit" / "k8s_audit.py"
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


audit_mod = _load_audit()


def test_all_manifests_pass_policy_audit() -> None:
    assert audit_mod.main(["--root", str(ROOT)]) == 0


def test_ordered_workload_progression_manifests() -> None:
    base = ROOT / "01_pods_deployments_services"
    pod = yaml.safe_load((base / "01_pod.yaml").read_text(encoding="utf-8"))
    rs = yaml.safe_load((base / "02_replicaset.yaml").read_text(encoding="utf-8"))
    dep_v1 = yaml.safe_load((base / "03_deployment.yaml").read_text(encoding="utf-8"))
    dep_v2 = yaml.safe_load(
        (base / "04_deployment_rollout_update.yaml").read_text(encoding="utf-8")
    )
    svcs = list(yaml.safe_load_all((base / "05_services.yaml").read_text(encoding="utf-8")))

    assert pod["kind"] == "Pod"
    assert rs["kind"] == "ReplicaSet"
    assert dep_v1["kind"] == "Deployment"
    assert dep_v1["spec"]["strategy"]["type"] == "RollingUpdate"
    assert dep_v1["spec"]["template"]["spec"]["containers"][0]["image"].endswith(":1.2.0")
    assert dep_v2["spec"]["template"]["spec"]["containers"][0]["image"].endswith(":1.3.0")
    assert [s["spec"]["type"] for s in svcs] == ["ClusterIP", "NodePort", "LoadBalancer"]


def test_kustomize_overlays_differ_in_replicas_and_namespace() -> None:
    dev_kust = yaml.safe_load(
        (ROOT / "03_kustomize_overlays/overlays/dev/kustomization.yaml").read_text(encoding="utf-8")
    )
    prod_kust = yaml.safe_load(
        (ROOT / "03_kustomize_overlays/overlays/prod/kustomization.yaml").read_text(
            encoding="utf-8"
        )
    )
    dev_patch = yaml.safe_load(
        (ROOT / "03_kustomize_overlays/overlays/dev/replicas-patch.yaml").read_text(
            encoding="utf-8"
        )
    )
    prod_patch = yaml.safe_load(
        (ROOT / "03_kustomize_overlays/overlays/prod/replicas-patch.yaml").read_text(
            encoding="utf-8"
        )
    )
    assert dev_kust["namespace"] == "web-api-dev"
    assert prod_kust["namespace"] == "web-api-prod"
    assert dev_patch["spec"]["replicas"] == 1
    assert prod_patch["spec"]["replicas"] == 4


def test_helm_chart_and_values_pinned() -> None:
    chart = yaml.safe_load(
        (ROOT / "04_helm_chart_basics/charts/web-api/Chart.yaml").read_text(encoding="utf-8")
    )
    values = yaml.safe_load(
        (ROOT / "04_helm_chart_basics/charts/web-api/values.yaml").read_text(encoding="utf-8")
    )
    assert chart["apiVersion"] == "v2"
    assert chart["name"] == "web-api"
    assert values["image"]["tag"] != "latest"
    assert values["resources"]["limits"]["cpu"]
