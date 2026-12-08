import json
from pathlib import Path


KNOWLEDGE_FILE = Path("expert_knowledge.json")


def load_knowledge():
    if not KNOWLEDGE_FILE.exists():
        return []

    with open(KNOWLEDGE_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def save_knowledge(knowledge):
    with open(KNOWLEDGE_FILE, "w", encoding="utf-8") as file:
        json.dump(knowledge, file, indent=4)


def add_expert_knowledge(new_knowledge):
    knowledge = load_knowledge()

    new_knowledge["id"] = len(knowledge) + 1

    knowledge.append(new_knowledge)

    save_knowledge(knowledge)

    return new_knowledge


def find_matching_knowledge(
    machine_type,
    air_temperature,
    process_temperature,
    rotational_speed,
    torque,
    tool_wear
):

    knowledge = load_knowledge()

    matches = []

    for item in knowledge:

        fault = item["fault"]

        if (
            fault == "Tool Wear Failure"
            and tool_wear > 180
            and torque > 55
        ):
            matches.append(item)

        elif (
            fault == "Overheating"
            and air_temperature > 303
            and process_temperature > 313
        ):
            matches.append(item)

        elif (
            fault == "Bearing Degradation"
            and rotational_speed < 1350
            and torque > 55
        ):
            matches.append(item)

    return matches