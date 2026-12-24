"""Milestone 7. Your own checks: uv run check.py mine

One yield for each check: a name, and a function that raises if something is wrong.
"""


def checks():
    def example() -> None:
        raise NotImplementedError("milestone 7")

    yield "my first check", example
