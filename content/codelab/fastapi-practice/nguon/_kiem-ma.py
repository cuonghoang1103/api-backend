"""Check the Python shown to learners and names used in explanations."""
import ast
import json

from pydantic import BaseModel
import re
import sys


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
