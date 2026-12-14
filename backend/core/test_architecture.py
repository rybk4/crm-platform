import ast
from importlib.util import resolve_name
from pathlib import Path

from django.test import SimpleTestCase


BACKEND = Path(__file__).resolve().parents[1]
DOMAINS = ("accounts", "core", "operations", "organizations", "professions", "services", "staff", "users", "work_schedule")
LOWER_LAYER = {"models", "commands", "services", "selectors", "tokens", "gateways", "media", "domain"}
HTTP_LAYER = {"api", "api_urls", "serializers", "views", "authentication"}


def imports_in(path):
    package = ".".join(path.relative_to(BACKEND).parts[:-1])
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"), filename=str(path))):
        if isinstance(node, ast.Import):
            yield from ((alias.name, node.lineno) for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            module = node.module or ""
            if node.level:
                module = resolve_name("." * node.level + module, package)
            yield module, node.lineno
            for alias in node.names:
                yield f"{module}.{alias.name}", node.lineno


class ArchitectureTests(SimpleTestCase):
    def test_domain_and_data_do_not_import_http(self):
        violations = []
        for domain in DOMAINS:
            for path in (BACKEND / domain).rglob("*.py"):
                parts = path.relative_to(BACKEND).parts
                if len(parts) < 2 or Path(parts[1]).stem not in LOWER_LAYER:
                    continue
                for target, line in imports_in(path):
                    dependency = target.split(".")
                    if (
                        dependency[0] == "rest_framework"
                        or target in {"django.http", "django.views"}
                        or target.startswith(("django.http.", "django.views."))
                        or len(dependency) >= 2
                        and dependency[0] in DOMAINS
                        and dependency[1] in HTTP_LAYER
                    ):
                        violations.append(f"{path.relative_to(BACKEND)}:{line}: {target}")
        self.assertEqual(violations, [])
