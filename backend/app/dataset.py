from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List

from .firewall import build_evidence_passage
from .schemas import EvidencePassage

DATASET_PATH = Path(__file__).resolve().parent.parent / "data" / "market_dataset.json"


def load_dataset_raw() -> dict:
    with open(DATASET_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def get_companies() -> Dict[str, Dict[str, str]]:
    data = load_dataset_raw()
    return data.get("companies", {})


COMPANIES: Dict[str, Dict[str, str]] = get_companies()


def get_initial_passages() -> List[EvidencePassage]:
    data = load_dataset_raw()
    passages: List[EvidencePassage] = []
    for doc in data.get("documents", []):
        passages.append(
            build_evidence_passage(
                passage_id=doc["passage_id"],
                document_id=doc["document_id"],
                company_id=doc["company_id"],
                source_type=doc["source_type"],
                event_time=doc["event_time"],
                text=doc["text"],
            )
        )
    return passages
