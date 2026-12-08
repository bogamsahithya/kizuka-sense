import re
from difflib import SequenceMatcher
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from services.expert_engine import load_knowledge


# ---------------------------------------------------------
# TEXT NORMALIZATION
# ---------------------------------------------------------

def normalize_text(text):
    """Clean text before comparison."""
    if not text:
        return ""

    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()

    return text


# ---------------------------------------------------------
# TEXT SIMILARITY
# ---------------------------------------------------------

def calculate_similarity(expert_text, trainee_text):
    """
    Combines word similarity and TF-IDF similarity.
    Returns a score between 0 and 100.
    """

    expert_text = normalize_text(expert_text)
    trainee_text = normalize_text(trainee_text)

    if not expert_text or not trainee_text:
        return 0

    # Character/sequence similarity
    sequence_score = SequenceMatcher(
        None,
        expert_text,
        trainee_text
    ).ratio()

    # TF-IDF similarity
    try:
        vectorizer = TfidfVectorizer(
            stop_words="english"
        )

        vectors = vectorizer.fit_transform(
            [expert_text, trainee_text]
        )

        tfidf_score = cosine_similarity(
            vectors[0:1],
            vectors[1:2]
        )[0][0]

    except Exception:
        tfidf_score = 0

    # Combine both methods
    similarity = (
        sequence_score * 0.4
        + tfidf_score * 0.6
    )

    return round(similarity * 100, 2)


# ---------------------------------------------------------
# FAULT / DECISION MATCH
# ---------------------------------------------------------

def calculate_decision_match(expert_fault, trainee_fault):
    """
    Diagnosis is the most important decision.
    Exact normalized match = 100.
    Otherwise use similarity for closely related wording.
    """

    expert_fault = normalize_text(expert_fault)
    trainee_fault = normalize_text(trainee_fault)

    if not expert_fault or not trainee_fault:
        return 0

    if expert_fault == trainee_fault:
        return 100

    similarity = calculate_similarity(
        expert_fault,
        trainee_fault
    )

    # Only accept reasonably similar diagnoses
    if similarity >= 75:
        return similarity

    return 0


# ---------------------------------------------------------
# MAIN EVALUATION ENGINE
# ---------------------------------------------------------

def evaluate_trainee(
    case_id,
    fault,
    action,
    reasoning,
    expert_rule_id
):
    knowledge = load_knowledge()

    if not knowledge:
        return {
            "error": "No expert knowledge available"
        }

    # Find the expert rule used to create this case
    expert = None

    for item in knowledge:
        if item["id"] == expert_rule_id:
            expert = item
            break

    if expert is None:
        return {
            "error": "Expert rule for this case was not found"
        }

    # -----------------------------------------------------
    # CALCULATE MATCHES
    # -----------------------------------------------------

    decision_match = calculate_decision_match(
        expert["fault"],
        fault
    )

    action_match = calculate_similarity(
        expert["action"],
        action
    )

    reasoning_match = calculate_similarity(
        expert["reasoning"],
        reasoning
    )

    # -----------------------------------------------------
    # EXPERTISE ALIGNMENT SCORE
    # -----------------------------------------------------

    alignment_score = round(
        (
            decision_match * 0.40
            + action_match * 0.30
            + reasoning_match * 0.30
        ),
        2
    )

    # -----------------------------------------------------
    # PERFORMANCE LEVEL
    # -----------------------------------------------------

    if alignment_score >= 85:
        level = "Expert-Aligned"

    elif alignment_score >= 70:
        level = "Strong"

    elif alignment_score >= 50:
        level = "Developing"

    else:
        level = "Needs Training"

    # -----------------------------------------------------
    # STRENGTHS AND KNOWLEDGE GAPS
    # -----------------------------------------------------

    strengths = []
    gaps = []

    # Decision
    if decision_match >= 80:
        strengths.append(
            "Correct fault identified."
        )
    else:
        gaps.append(
            "Fault diagnosis does not match expert diagnosis."
        )

    # Action
    if action_match >= 70:
        strengths.append(
            "Maintenance action is aligned with expert practice."
        )
    elif action_match >= 45:
        strengths.append(
            "Maintenance action is partially aligned."
        )
        gaps.append(
            "Maintenance action could be more closely aligned with expert practice."
        )
    else:
        gaps.append(
            "Maintenance action needs improvement."
        )

    # Reasoning
    if reasoning_match >= 70:
        strengths.append(
            "Reasoning captures important expert decision factors."
        )
    elif reasoning_match >= 45:
        strengths.append(
            "Reasoning shows partial understanding of the expert approach."
        )
        gaps.append(
            "Reasoning could include more of the expert decision factors."
        )
    else:
        gaps.append(
            "Reasoning is missing important expert decision factors."
        )

    # -----------------------------------------------------
    # TRAINING RECOMMENDATION
    # -----------------------------------------------------

    if alignment_score >= 85:

        recommendation = (
            "The trainee demonstrates strong alignment with "
            "expert diagnostic practice. Continue with more "
            "complex machine scenarios."
        )

    elif alignment_score >= 70:

        recommendation = (
            "The trainee has a strong understanding but should "
            "strengthen maintenance actions and reasoning."
        )

    elif alignment_score >= 50:

        recommendation = (
            "The trainee shows developing knowledge. Practice "
            "connecting machine symptoms with the correct fault "
            "and maintenance action."
        )

    else:

        recommendation = (
            "Additional training is recommended. Focus on "
            "recognizing machine symptoms, identifying the "
            "correct fault, and explaining the reasoning behind "
            "maintenance decisions."
        )

    # -----------------------------------------------------
    # FINAL RESULT
    # -----------------------------------------------------

    return {
        "case_id": case_id,

        "expert_fault": expert["fault"],
        "expert_action": expert["action"],
        "expert_reasoning": expert["reasoning"],

        "decision_match": decision_match,
        "action_match": action_match,
        "reasoning_match": reasoning_match,

        "expertise_alignment_score": alignment_score,

        "level": level,

        "strengths": strengths,
        "knowledge_gaps": gaps,

        "training_recommendation": recommendation
    }