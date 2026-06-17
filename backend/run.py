from app import create_app

app = create_app()

if __name__ == "__main__":
    # Running on all interfaces for testing; adjust as needed
    app.run(host="0.0.0.0", port=5000, debug=True)
