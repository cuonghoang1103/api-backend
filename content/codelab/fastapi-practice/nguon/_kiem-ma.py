"""Check the Python shown to learners and names used in explanations."""
import ast
import json
import re
import sys

from pydantic import BaseModel


def fields(node):
    names = {item.name for item in node.body if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef))}
    for item in ast.walk(node):
        if isinstance(item, ast.Name) and isinstance(item.ctx, ast.Store):
            names.add(item.id)
        if isinstance(item, ast.Attribute) and isinstance(item.ctx, ast.Store):
            names.add(item.attr)
    if any(isinstance(base, ast.Name) and base.id == "BaseModel" for base in node.bases):
        names.update(dir(BaseModel))
    return names


def check(exercise):
    classes = {}
    for source in exercise["files"]:
        tree = ast.parse(source)
        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef):
                classes.setdefault(node.name, set()).update(fields(node))
            if isinstance(node, ast.Import):
                for name in node.names:
                    if name.name.split(".")[0] in {"socket", "threading", "subprocess"}:
                        yield name.name
            if isinstance(node, ast.ImportFrom):
                if (node.module or "").split(".")[0] in {"socket", "threading", "subprocess"}:
                    yield node.module
                if node.module == "hashlib":
                    for name in node.names:
                        if name.name in {"scrypt", "pbkdf2_hmac"}:
                            yield name.name
            if isinstance(node, ast.Attribute) and node.attr in {"scrypt", "pbkdf2_hmac"}:
                yield ast.unparse(node)
    # Examples and Python snippets may contain ordinary English words as literals.
    text = exercise["text"]
    prose = re.sub(r"<(?:table|pre)>.*?</(?:table|pre)>", "", text, flags=re.S)
    for word in re.findall(r"(?:<code>|`)(with|for|from|the|to|of|an)(?:</code>|`)", prose):
        yield f"prose marked as code: {word}"
    for word in re.findall(r"(?:<code>|`)(true|false)(?:</code>|`) (?:positive|negative|claim|improvement|result|sense|alarm|promise)\b", prose):
        yield f"prose marked as code: {word}"
    prose = re.sub(r"`[^`]+`", "", prose)
    plain = re.sub(r"<code>.*?</code>", "", prose, flags=re.S)
    for word in re.findall(r"\b(?:remaining|[a-z]+_[a-z_]+)\b", plain):
        if any(re.search(r"\b" + word + r"\b", source) for source in exercise["files"]):
            yield f"unmarked identifier: {word}"
    for word in re.findall(r"(?:hàm|biến|trường|cột|tập|khóa|function|variable|field|column|key) (remaining|active|title|lookup)\b", plain):
        if any(re.search(r"\b" + word + r"\b", source) for source in exercise["files"]):
            yield f"unmarked identifier: {word}"
    for table in re.findall(r"<table>.*?</table>", text, re.S):
        if re.search(r"</code>\s*<code>|\)(?:GET|POST|PATCH|DELETE|PUT) |(?:GET|POST|PATCH|DELETE|PUT) /[^ <]+client\.", table):
            yield "joined requests"
    for code in re.findall(r"<code>(.*?)</code>", exercise["text"], re.S):
        for owner, field in re.findall(r"\b([A-Z]\w*)\.(\w+)", code):
            if owner in classes and field not in classes[owner]:
                yield f"{owner}.{field}"


errors = []
for exercise in json.load(sys.stdin):
    for error in check(exercise):
        errors.append(f"{exercise['title']} - {error}")
if errors:
    sys.exit("\n".join(errors))
