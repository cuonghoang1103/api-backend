# All component names, versions and advisory labels are fictional.
inventory = [
    ("web", "image-A", "renderer", "1.0"),
    ("worker", "image-B", "renderer", "1.0"),
    ("batch", "image-C", "parser", "3.0"),
]
advisories = {
    ("renderer", "1.0"): ("notice-A", 7.1, True),
    ("parser", "3.0"): ("notice-B", 9.2, False),
}
def review(rows):
    findings = []
    for service, image, package, version in rows:
        notice = advisories.get((package, version))
        if notice:
            ref, score, exploited = notice
            findings.append((exploited, score, ref, service, image))
    for exploited, score, ref, service, image in sorted(findings, reverse=True):
        print(ref, service, image, "listed", exploited, "score", score)
    return len(findings)

print("before", review(inventory))
inventory[0] = ("web", "image-D", "renderer", "1.1")
print("partial", review(inventory))
inventory[1] = ("worker", "image-E", "renderer", "1.1")
print("after", review(inventory))
