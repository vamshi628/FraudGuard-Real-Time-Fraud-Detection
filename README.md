
# FraudGuard – Real-Time Fraud Detection Platform

FraudGuard is a full-stack machine learning application designed to detect potentially fraudulent financial transactions in real time.

The platform combines a Random Forest machine learning model with a Flask API, React frontend, and MySQL database to predict transaction fraud and provide an interactive monitoring dashboard.

## Features

- Real-time transaction fraud prediction
- Random Forest machine learning model
- Fraud probability calculation
- User registration and login
- JWT-based authentication
- Secure password hashing
- Transaction history and filtering
- Dashboard with fraud statistics
- Analytics and visualizations
- MySQL transaction storage

## Technology Stack

### Machine Learning
- Python
- Pandas
- Scikit-learn
- Random Forest
- PaySim dataset

### Backend
- Flask
- Flask-JWT-Extended
- Flask-Bcrypt
- MySQL
- Flask-CORS

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- Chart.js
- React Router

## Project Structure

```text
real-time-fraud-detection/
│
├── app.py
├── .gitignore
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
│
└── notebooks/
    ├── 01_exploratory_data_analysis.ipynb
    └── fraud_detection_model.pkl
```

## Machine Learning Model

FraudGuard uses a Random Forest classifier trained on the PaySim synthetic financial transaction dataset.

The model evaluates transaction information such as:
- Transaction amount
- Original account balance
- Destination account balance
- Transaction type
- Engineered transaction features

A configurable classification threshold is used to determine whether a transaction is classified as fraudulent or legitimate.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/myusername/FraudGuard-Real-Time-Fraud-Detection.git
cd FraudGuard-Real-Time-Fraud-Detection
```

### 2. Backend setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Install the required Python packages:

```bash
pip install flask flask-cors flask-bcrypt flask-jwt-extended pandas scikit-learn joblib mysql-connector-python
```

Configure the following environment variables:

```text
MYSQL_PASSWORD=your_mysql_password
JWT_SECRET_KEY=your_generated_secret
```

Create a MySQL database named `fraud_detection` and configure the required `users` and `transactions` tables.

Start the Flask backend:

```bash
python app.py
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed by Vite.

## Security

- Passwords are hashed using Flask-Bcrypt.
- JWT authentication uses HTTP-only cookies.
- Protected API endpoints require authentication.
- Backend transaction inputs are validated.

## Disclaimer

This project is an educational and portfolio application. The model was trained using synthetic PaySim data and its performance should not be interpreted as proof of real-world fraud detection effectiveness.

## Author

Developed as a machine learning and full-stack development portfolio project.

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Fraud Detection
![Fraud Detection](screenshots/fraud-detection.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Analytics
![Analytics](screenshots/analytics.png)