from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity,
    set_access_cookies,
    unset_jwt_cookies
)

import joblib
import pandas as pd
import mysql.connector
import os
import math
import re


app = Flask(__name__)

# JWT configuration
app.config["JWT_SECRET_KEY"] = os.environ["JWT_SECRET_KEY"]
app.config["JWT_TOKEN_LOCATION"] = ["cookies"]
app.config["JWT_COOKIE_SECURE"] = False
app.config["JWT_COOKIE_SAMESITE"] = "Lax"
app.config["JWT_COOKIE_CSRF_PROTECT"] = True

jwt = JWTManager(app)
bcrypt = Bcrypt(app)

# CORS configuration
CORS(
    app,
    resources={r"/*": {"origins": "http://localhost:5173"}},
    supports_credentials=True
)


# Load ML model
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

model_path = os.path.join(
    BASE_DIR,
    "notebooks",
    "fraud_detection_model.pkl"
)

model_data = joblib.load(model_path)

model = model_data["model"]
threshold = model_data["threshold"]
features = model_data["features"]


# Database connection
def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.environ["MYSQL_PASSWORD"],
        database="fraud_detection"
    )


# User registration
@app.route("/register", methods=["POST"])
def register():
    connection = None
    cursor = None

    try:
        data = request.get_json()
        if not data:
            return jsonify({
                "error": "Request body is required"
            }), 400

        username = data.get("username", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not username or not email or not password:
            return jsonify({
                "error": "Username, email and password are required"
            }), 400

        if len(username) < 3 or len(username) > 50:
            return jsonify({
                "error": "Username must be between 3 and 50 characters"
            }), 400

        if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
            return jsonify({
                "error": "Invalid email address"
            }), 400

        if len(email) > 100:
            return jsonify({
                "error": "Email is too long"
            }), 400

        if len(password) < 8 or len(password) > 72:
            return jsonify({
                "error": "Password must be between 8 and 72 characters"
            }), 400

        password_hash = bcrypt.generate_password_hash(
            password
        ).decode("utf-8")

        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
            INSERT INTO users (username, email, password_hash)
            VALUES (%s, %s, %s)
        """

        cursor.execute(sql, (username, email, password_hash))
        connection.commit()

        return jsonify({
            "message": "User registered successfully",
            "user_id": cursor.lastrowid,
            "username": username
        }), 201

    except mysql.connector.IntegrityError:
        return jsonify({
            "error": "Username or email already exists"
        }), 409

    except mysql.connector.Error:
        app.logger.exception("Registration database error")
        return jsonify({
            "error": "Registration failed due to a database error"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# User login
@app.route("/login", methods=["POST"])
def login():
    connection = None
    cursor = None

    try:
        data = request.get_json()

        if not data:
            return jsonify({
                "error": "Request body is required"
            }), 400

        username = data.get("username", "").strip()
        password = data.get("password", "")

        if not username or not password:
            return jsonify({
                "error": "Username and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, username, email, password_hash
            FROM users
            WHERE username = %s
            """,
            (username,)
        )

        user = cursor.fetchone()

        if not user or not bcrypt.check_password_hash(
            user["password_hash"], password
        ):
            return jsonify({
                "error": "Invalid username or password"
            }), 401

        access_token = create_access_token(
            identity=str(user["id"])
        )

        response = jsonify({
            "message": "Login successful",
            "user": {
                "id": user["id"],
                "username": user["username"],
                "email": user["email"]
            }
        })

        set_access_cookies(response, access_token)

        return response, 200

    except mysql.connector.Error:
        app.logger.exception("Login database error")
        return jsonify({
            "error": "Login failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# Check authentication
@app.route("/check-auth", methods=["GET"])
@jwt_required()
def check_auth():
    user_id = get_jwt_identity()

    return jsonify({
        "authenticated": True,
        "user_id": user_id
    }), 200


# User logout
@app.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    response = jsonify({
        "message": "Logout successful"
    })

    unset_jwt_cookies(response)

    return response, 200


# API status
@app.route("/")
def home():
    return "Real-Time Fraud Detection API is Running!"


# Fraud prediction
@app.route("/predict", methods=["POST"])
@jwt_required()
def predict():

    if not request.is_json:
        return jsonify({
            "error": "Request must contain JSON data"
        }), 400

    data = request.get_json()
    user_id = get_jwt_identity()

    if not isinstance(data, dict):
        return jsonify({
            "error": "JSON must be an object"
        }), 400

    missing_features = [
        feature for feature in features
        if feature not in data
    ]

    if missing_features:
        return jsonify({
            "error": "Missing required fields",
            "missing_fields": missing_features
        }), 400

    try:
        values = [
            float(data[feature])
            for feature in features
        ]

    except (ValueError, TypeError):
        return jsonify({
            "error": "All transaction values must be numeric"
        }), 400

    if not all(math.isfinite(value) for value in values):
        return jsonify({
            "error": "Values must be finite numbers"
        }), 400

    transaction = pd.DataFrame(
        [values],
        columns=features
    )

    # Validate non-negative values
    numeric_columns = [
        "step",
        "amount",
        "oldbalanceOrg",
        "oldbalanceDest"
    ]

    if (transaction[numeric_columns] < 0).any().any():
        return jsonify({
            "error": "Transaction values cannot be negative"
        }), 400

    # Validate transaction type
    type_columns = [
        "type_CASH_IN",
        "type_CASH_OUT",
        "type_DEBIT",
        "type_PAYMENT",
        "type_TRANSFER"
    ]

    type_values = transaction[type_columns].iloc[0]

    if (
        not type_values.isin([0, 1]).all()
        or type_values.sum() != 1
    ):
        return jsonify({
            "error": "Exactly one transaction type must be selected"
        }), 400

    # Predict fraud probability
    probability = model.predict_proba(transaction)[0][1]

    prediction = (
        "Fraud"
        if probability >= threshold
        else "Legitimate"
    )

    fraud_probability = round(float(probability), 4)

    transaction_type = (
        type_values[type_values == 1]
        .index[0]
        .replace("type_", "")
    )

    # Save transaction to database
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        sql = """
            INSERT INTO transactions
            (
                user_id,
                step,
                amount,
                transaction_type,
                fraud_probability,
                prediction
            )
            VALUES (%s, %s, %s, %s, %s, %s)
        """

        cursor.execute(sql, (
            user_id,
            int(transaction["step"].iloc[0]),
            float(transaction["amount"].iloc[0]),
            transaction_type,
            fraud_probability,
            prediction
        ))

        connection.commit()

        transaction_id = cursor.lastrowid

    except mysql.connector.Error:
        if connection and connection.is_connected():
            connection.rollback()

        app.logger.exception("MySQL transaction storage failed")

        return jsonify({
            "error": "Prediction completed but database storage failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

    return jsonify({
        "transaction_id": transaction_id,
        "prediction": prediction,
        "fraud_probability": fraud_probability,
        "transaction_type": transaction_type,
        "database_status": "Saved successfully"
    }), 200


# Get transaction history
@app.route("/transactions", methods=["GET"])
@jwt_required()
def get_transactions():

    connection = None
    cursor = None

    try:
        prediction_filter = request.args.get("prediction")
        user_id = get_jwt_identity()

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        if prediction_filter:
            if prediction_filter not in ["Fraud", "Legitimate"]:
                return jsonify({
                    "error": "Invalid prediction filter. Use Fraud or Legitimate."
                }), 400

            sql = """
                SELECT *
                FROM transactions
                WHERE user_id = %s AND prediction = %s
                ORDER BY created_at ASC
            """

            cursor.execute(sql, (user_id, prediction_filter))

        else:
            sql = """
                SELECT *
                FROM transactions
                WHERE user_id = %s
                ORDER BY created_at ASC
            """

            cursor.execute(sql, (user_id,))

        transactions = cursor.fetchall()

        return jsonify({
            "total_transactions": len(transactions),
            "filter": prediction_filter or "All",
            "transactions": transactions
        }), 200

    except mysql.connector.Error:
        app.logger.exception("Failed to retrieve transactions")

        return jsonify({
            "error": "Database retrieval failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# Dashboard statistics
@app.route("/stats", methods=["GET"])
@jwt_required()
def get_stats():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        user_id = get_jwt_identity()

        sql = """
            SELECT
                COUNT(*) AS total_transactions,
                SUM(prediction = 'Fraud') AS fraud_count,
                SUM(prediction = 'Legitimate') AS legitimate_count
            FROM transactions
            WHERE user_id = %s
        """

        cursor.execute(sql, (user_id,))
        stats = cursor.fetchone()

        total = stats["total_transactions"]
        fraud = int(stats["fraud_count"] or 0)
        legitimate = int(stats["legitimate_count"] or 0)

        fraud_percentage = (
            fraud / total * 100
            if total > 0
            else 0
        )

        return jsonify({
            "total_transactions": total,
            "fraud_count": fraud,
            "legitimate_count": legitimate,
            "fraud_percentage": round(fraud_percentage, 2)
        }), 200

    except mysql.connector.Error:
        app.logger.exception("Failed to retrieve statistics")

        return jsonify({
            "error": "Statistics retrieval failed"
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


if __name__ == "__main__":
    app.run(debug=True)
