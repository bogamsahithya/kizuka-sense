import joblib
import pandas as pd


# Load trained model
model = joblib.load("models/failure_model.pkl")


# Create a test machine
machine = pd.DataFrame([
    {
        "machine_type": "M",
        "air_temperature": 305,
        "process_temperature": 315,
        "rotational_speed": 1300,
        "torque": 60,
        "tool_wear": 200,
    }
])


# Make prediction
prediction = model.predict(machine)[0]
probability = model.predict_proba(machine)[0][1]


print("==============================")
print("KIZUNA MACHINE TEST")
print("==============================")

print(f"Failure prediction: {prediction}")
print(f"Failure probability: {probability * 100:.2f}%")