# My Finance Tracker Backend Project

Hey! This is the backend server for a Finance Tracker application I built. It was a great project for me to learn how to build a REST API using Node.js, Express, and how to connect to a MongoDB database with Mongoose.

## What It Does 🚀

This server handles all the data and logic for the finance tracker. The main features are:

* **Budget Management:** You can create, read, update, and delete budgets for different categories (like "Food", "Transport", etc.).
* **Expense Tracking:** You can add, view, edit, and delete individual expenses and link them to a specific budget.
* **Data Persistence:** All the budget and expense data is saved in a MongoDB database.
* **Dynamic Views:** It uses EJS to render some pages directly from the server.

## Tech I Used 💻

* **Backend:** Node.js, Express.js
* **Database:** MongoDB (with Mongoose to model the data)
* **Templating:** EJS (Embedded JavaScript) for the views
* **Environment Variables:** `dotenv` to keep my database connection string secret
* **Development:** `nodemon` to automatically restart the server when I make changes

