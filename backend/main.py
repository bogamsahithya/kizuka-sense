from services.training_engine import (
    generate_training_case,
    get_expert_rule_id
)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib

from services.expert_engine import (
    load_knowledge,
    add_expert_knowledge,
    find_matching_knowledge
)

from services.evaluation_engine import evaluate_trainee


# ============================================================
# KIZUNA FASTAPI APPLICATION
# ============================================================

app = FastAPI(
    title="KIZUNA AI Backend",
    description="Industrial Expertise Transfer AI",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# LOAD TRAINED ML MODEL
# ============================================================

model = joblib.load("models/failure_model.pkl")


# ============================================================
# INPUT MODELS
# ============================================================

class MachineData(BaseModel):
    machine_type: str
    air_temperature: float
    process_temperature: float
    rotational_speed: float
    torque: float
    tool_wear: float


class ExpertKnowledge(BaseModel):
    machine_type: str
    condition: str
    symptoms: list[str]
    fault: str
    action: str
    reasoning: str


class TraineeEvaluation(BaseModel):
    case_id: int
    fault: str
    action: str
    reasoning: str

# ============================================================
# ROOT ENDPOINT
# ============================================================

@app.get("/")
def root():

    return {
        "message": "KIZUNA AI Backend is running!",
        "status": "success"
    }


# ============================================================
# MACHINE FAILURE PREDICTION
# ============================================================

@app.post("/predict")
def predict(machine: MachineData):

    # --------------------------------------------------------
    # Prepare machine data for ML model
    # --------------------------------------------------------

    data = pd.DataFrame([
        {
            "machine_type": machine.machine_type,
            "air_temperature": machine.air_temperature,
            "process_temperature": machine.process_temperature,
            "rotational_speed": machine.rotational_speed,
            "torque": machine.torque,
            "tool_wear": machine.tool_wear
        }
    ])


    # --------------------------------------------------------
    # ML Prediction
    # --------------------------------------------------------

    prediction = model.predict(data)[0]

    probability = model.predict_proba(data)[0][1]

    failure_risk = round(probability * 100, 2)


    # --------------------------------------------------------
    # Determine Fault Type
    # --------------------------------------------------------

    if machine.tool_wear > 180 and machine.torque > 55:

        fault = "Tool Wear Failure"

    elif (
        machine.air_temperature > 303
        and machine.process_temperature > 313
    ):

        fault = "Overheating"

    elif (
        machine.rotational_speed < 1350
        and machine.torque > 55
    ):

        fault = "Bearing Degradation"

    elif prediction == 1:

        fault = "Mechanical Failure"

    else:

        fault = "No Failure"


    # --------------------------------------------------------
    # Determine Risk Level
    # --------------------------------------------------------

    if failure_risk >= 80:

        risk_level = "Critical"

    elif failure_risk >= 60:

        risk_level = "High"

    elif failure_risk >= 30:

        risk_level = "Medium"

    else:

        risk_level = "Low"


    # --------------------------------------------------------
    # Maintenance Recommendation
    # --------------------------------------------------------

    recommendations = {

        "Tool Wear Failure":
            "Inspect and replace the worn cutting tool.",

        "Overheating":
            "Check cooling system and reduce machine load.",

        "Bearing Degradation":
            "Inspect bearing condition and lubrication.",

        "Mechanical Failure":
            "Perform detailed mechanical inspection.",

        "No Failure":
            "Machine operating within normal conditions."
    }

    recommendation = recommendations[fault]


    # --------------------------------------------------------
    # Find Matching Expert Knowledge
    # --------------------------------------------------------

    expert_matches = find_matching_knowledge(

        machine.machine_type,

        machine.air_temperature,

        machine.process_temperature,

        machine.rotational_speed,

        machine.torque,

        machine.tool_wear
    )


    # --------------------------------------------------------
    # Return Prediction
    # --------------------------------------------------------

    return {

        "failure_prediction": int(prediction),

        "failure_risk": failure_risk,

        "risk_level": risk_level,

        "fault": fault,

        "recommendation": recommendation,

        "expert_knowledge_match": expert_matches
    }


# ============================================================
# GET ALL EXPERT KNOWLEDGE
# ============================================================

@app.get("/knowledge")
def get_knowledge():

    knowledge = load_knowledge()

    return {

        "total_rules": len(knowledge),

        "knowledge": knowledge
    }


# ============================================================
# TEACH KIZUNA
# ============================================================

@app.post("/knowledge")
def teach_kizuna(knowledge: ExpertKnowledge):

    saved = add_expert_knowledge(
        knowledge.model_dump()
    )

    return {

        "message": "Expert knowledge added successfully",

        "knowledge": saved
    }


# ============================================================
# TRAINEE EVALUATION
# ============================================================

@app.post("/evaluate")
def evaluate(evaluation: TraineeEvaluation):

    # Find the expert rule that generated this training case
    expert_rule_id = get_expert_rule_id(
        evaluation.case_id
    )

    if expert_rule_id is None:
        return {
            "error": "Training case expired or was not found. Please generate a new case."
        }

    result = evaluate_trainee(
        evaluation.case_id,
        evaluation.fault,
        evaluation.action,
        evaluation.reasoning,
        expert_rule_id
    )

    return result
@app.get("/training-case")
def training_case():

    return generate_training_case()