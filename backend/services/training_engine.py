import random
from services.expert_engine import load_knowledge


# Stores the relationship:
# training case ID -> expert rule ID
CASE_RULE_MAP = {}


def generate_training_case():
    knowledge = load_knowledge()

    if not knowledge:
        return {
            "error": "No expert knowledge available"
        }

    expert = random.choice(knowledge)

    case_id = random.randint(1000, 9999)

    # Remember which expert rule created this case
    CASE_RULE_MAP[case_id] = expert["id"]

    return {
        "case_id": case_id,
        "machine_type": expert["machine_type"],
        "scenario": (
            f"A {expert['machine_type']}-type industrial machine "
            f"is experiencing the following condition: "
            f"{expert['condition']}."
        ),
        "symptoms": expert["symptoms"],
        "question": (
            "What would you inspect first, "
            "what fault do you suspect, and why?"
        )
    }


def get_expert_rule_id(case_id):
    return CASE_RULE_MAP.get(case_id)