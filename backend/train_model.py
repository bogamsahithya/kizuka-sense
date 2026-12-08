import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


# Load dataset
df = pd.read_csv("data/machine_data.csv")

# Features
X = df[
    [
        "machine_type",
        "air_temperature",
        "process_temperature",
        "rotational_speed",
        "torque",
        "tool_wear",
    ]
]

# Target
y = df["failure"]


# Separate categorical and numerical features
categorical_features = ["machine_type"]

numerical_features = [
    "air_temperature",
    "process_temperature",
    "rotational_speed",
    "torque",
    "tool_wear",
]


# Preprocessing
preprocessor = ColumnTransformer(
    transformers=[
        (
            "categorical",
            OneHotEncoder(handle_unknown="ignore"),
            categorical_features,
        ),
        (
            "numerical",
            "passthrough",
            numerical_features,
        ),
    ]
)


# Random Forest model
model = RandomForestClassifier(
    n_estimators=150,
    random_state=42,
    class_weight="balanced",
)


# Complete pipeline
pipeline = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("model", model),
    ]
)


# Train/test split
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y,
)


# Train
pipeline.fit(X_train, y_train)


# Evaluate
predictions = pipeline.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\n==============================")
print("KIZUNA ML MODEL")
print("==============================")

print(f"\nAccuracy: {accuracy * 100:.2f}%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))


# Save model
joblib.dump(
    pipeline,
    "models/failure_model.pkl"
)

print("\nModel saved successfully:")
print("models/failure_model.pkl")