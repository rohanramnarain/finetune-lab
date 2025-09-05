import json, os

def main():
    params = json.loads(os.environ.get("NODE_PARAMS", "{}"))
    print("Starting LoRA fine-tune with params:", params)
    os.makedirs("artifacts", exist_ok=True)
    with open("artifacts/metrics.json", "w") as f:
        json.dump({"train_loss": 1.23, "val_loss": 1.11}, f)
    print("Done.")

if __name__ == "__main__":
    main()
PY