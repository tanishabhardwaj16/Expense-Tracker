const express = require('express');
const path = require('path');
const connectDB = require('./config/db');
const Budget = require('./models/Budget');
const Expense = require('./models/Expense');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3400;

// Connect to MongoDB
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Format expenses helper function
const formatExpenses = (expenses) => 
    expenses.map(exp => ({
        ...exp._doc,
        date: new Date(exp.date).toLocaleDateString()
    }));

// ---------------- ROUTES ---------------- //
// ---------------- ROUTES ---------------- //

// Home page
const renderHome = async (req, res) => {
    try {
        const budgetData = await Budget.findOne();
        const expenses = await Expense.find();
        const total = expenses.reduce((acc, exp) => acc + exp.amount, 0);
        const remaining = (budgetData?.amount || 0) - total;

        res.render("Home", { 
            budget: budgetData?.amount || 0, 
            expenses: formatExpenses(expenses), 
            total,
            remaining,
            error: null // Always define error
        });
    } catch (err) {
        console.error(err);
        res.render("Home", { budget: 0, expenses: [], total: 0, remaining: 0, error: "Failed to load data" });
    }
};

app.get("/", renderHome);
app.get("/Home", renderHome);

// Budget page
app.get("/budget", async (req, res) => {
    try {
        const budgetData = await Budget.findOne();
        res.render("budget", { 
            budget: budgetData?.amount || 0, 
            error: null // Always define error
        });
    } catch (err) {
        console.error(err);
        res.render("budget", { budget: 0, error: "Failed to load budget" });
    }
});

app.post("/userBudget", async (req, res) => {
    try {
        const budgetAmount = Number(req.body.budget);
        if (!budgetAmount) {
            return res.render("budget", { budget: 0, error: "Budget is required" });
        }

        const existingBudget = await Budget.findOne();
        if (existingBudget) {
            existingBudget.amount = budgetAmount;
            await existingBudget.save();
        } else {
            await Budget.create({ amount: budgetAmount });
        }

        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.render("budget", { budget: 0, error: "Failed to save budget" });
    }
});

// Expense page
app.get("/expense", (req, res) => {
    res.render("expense", { error: null, prefill: {} }); // prefill for keeping form data on error
});

app.post("/userExpense", async (req, res) => {
    try {
        const { amount, category, description } = req.body;

        if (!amount || !category) {
            return res.render("expense", { 
                error: "Amount and category are required", 
                prefill: { amount, category, description } 
            });
        }

        await Expense.create({ amount: Number(amount), category, description });
        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.render("expense", { error: "Failed to save expense", prefill: req.body });
    }
});

// DELETE by MongoDB ID
app.get("/deleteExpense/:id", async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
    } catch (err) {
        console.error(err);
    }
    res.redirect("/summaryExpense");
});

// EDIT expense
app.get("/editExpense/:id", async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);
        if (!expense) return res.redirect("/summaryExpense");

        expense.date = new Date(expense.date).toLocaleDateString();
        res.render("edit-expense", { expense, error: null });
    } catch (err) {
        console.error(err);
        res.redirect("/summaryExpense");
    }
});

app.post("/updateExpense/:id", async (req, res) => {
    try {
        const { amount, category, description } = req.body;
        if (!amount || !category) return res.redirect("/summaryExpense");

        await Expense.findByIdAndUpdate(req.params.id, { 
            amount: Number(amount), 
            category, 
            description 
        });
        res.redirect("/summaryExpense");
    } catch (err) {
        console.error(err);
        res.redirect("/summaryExpense");
    }
});

// Summary page
app.get("/summaryExpense", async (req, res) => {
    try {
        const expenses = await Expense.find();
        const expensesWithIndex = formatExpenses(expenses).map((exp, i) => ({
            ...exp,
            index: i + 1
        }));
        res.render("summary", { userExpense: expensesWithIndex, error: null });
    } catch (err) {
        console.error(err);
        res.render("summary", { userExpense: [], error: "Failed to load expenses" });
    }
});

// Filtered expenses
app.get("/filteredExpense", async (req, res) => {
    try {
        const { startDate, endDate, category } = req.query;
        let query = {};

        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            query.date = { $gte: start, $lte: end };
        }
        
        if (category && category !== 'All') {
            query.category = category;
        }

        const expenses = await Expense.find(query);
        const categories = ['All', ...new Set((await Expense.find()).map(exp => exp.category))];

        res.render("filtered", {
            filteredExpense: formatExpenses(expenses),
            filteredTotal: expenses.reduce((acc, exp) => acc + exp.amount, 0),
            categories,
            selectedCategory: category || 'All',
            startDate: startDate || '',
            endDate: endDate || '',
            error: null
        });
    } catch (err) {
        console.error(err);
        res.render("filtered", { filteredExpense: [], filteredTotal: 0, categories: [], selectedCategory: 'All', startDate: '', endDate: '', error: "Failed to load filtered expenses" });
    }
});

app.listen(port, () => console.log(`✅ Server running on port ${port}`));
