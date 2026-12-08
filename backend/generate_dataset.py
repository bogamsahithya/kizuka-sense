import pandas as pd
import numpy as np

np.random.seed(42)

rows = 1000

data = {
    "machine_type": np.random.choice(["L", "M", "H"], rows),
    "air_temperature": np.round(np.random.normal(300, 2, rows), 2),
    "process_temperature": np.round(np.random.normal(310, 2, rows), 2),
    "rotational_speed": np.round(np.random.normal(1500, 120, rows), 0),
    "torque": np.round(np.random.normal(40, 8, rows), 2),
    "tool_wear": np.round(np.random.uniform(0, 250, rows), 0),
}

df = pd.DataFrame(data)

# Create a realistic failure rule for our prototype
failure_score = (
    (df["air_temperature"] > 303).astype(int)
    + (df["process_temperature"] > 313).astype(int)
    + (df["torque"] > 55).astype(int)
    + (df["tool_wear"] > 180).astype(int)
    + (df["rotational_speed"] < 1350).astype(int)
)

df["failure"] = (failure_score >= 2).astype(int)

def determine_failure(row):
    if row["failure"] == 0:
        return "No Failure"

    if row["tool_wear"] > 180 and row["torque"] > 55:
        return "Tool Wear Failure"

    if row["air_temperature"] > 303 and row["process_temperature"] > 313:
        return "Overheating"

    if row["rotational_speed"] < 1350 and row["torque"] > 55:
        return "Bearing Degradation"

    return "Mechanical Failure"


df["failure_type"] = df.apply(determine_failure, axis=1)

df.to_csv("data/machine_data.csv", index=False)

print("Dataset created successfully!")
print(f"Total records: {len(df)}")
print("\nFailure distribution:")
print(df["failure"].value_counts())

print("\nFirst 5 rows:")
print(df.head())