"""
utils/helpers.py
────────────────
Small utility functions shared across the app.
Keeps route and service files clean.
"""
from typing import List


def parse_int_list(value: str) -> List[int]:
    """
    Convert comma-separated string of integers to a Python list.
    "1,2,3" → [1, 2, 3]
    ""       → []
    """
    if not value:
        return []
    return [int(x) for x in value.split(",") if x.strip().isdigit()]


def serialize_int_list(items: List[int]) -> str:
    """[1, 2, 3] → "1,2,3" """
    return ",".join(str(i) for i in sorted(set(items)))


def parse_str_list(value: str) -> List[str]:
    """
    Convert comma-separated string to list of non-empty strings.
    "voter-ready,first-step" → ["voter-ready", "first-step"]
    """
    if not value:
        return []
    return [x.strip() for x in value.split(",") if x.strip()]


def serialize_str_list(items: List[str]) -> str:
    """["voter-ready", "first-step"] → "voter-ready,first-step" """
    return ",".join(items)
