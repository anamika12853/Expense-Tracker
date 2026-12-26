
// GET HTML ELEMENTS

const expenseForm = document.getElementById("expenseForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const expenseList = document.getElementById("expenseList");

const totalExpense = document.getElementById("totalExpense");
const monthlyExpense = document.getElementById("monthlyExpense");
const yearlyExpense = document.getElementById("yearlyExpense");

const monthFilter = document.getElementById("monthFilter");
const yearFilter = document.getElementById("yearFilter");
const categoryFilter = document.getElementById("categoryFilter");
const searchInput = document.getElementById("searchInput");

const filterTotal = document.getElementById("filterTotal");


// DATE AND CURRENCY

function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getToday();
dateInput.max = getToday();

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

function formatMoney(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}


// LOAD SAVED EXPENSES

let expenses = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("studentExpenses") || "[]"
    );

    if (Array.isArray(savedData)) {
        expenses = savedData.filter(expense => {
            return expense &&
                typeof expense.title === "string" &&
                typeof expense.amount === "number" &&
                Number.isFinite(expense.amount) &&
                expense.amount > 0 &&
                typeof expense.category === "string" &&
                typeof expense.date === "string" &&
                /^\d{4}-\d{2}-\d{2}$/.test(expense.date) &&
                Number.isFinite(Date.parse(expense.date + "T00:00:00"));
        });
    }

} catch (error) {
    expenses = [];
}


// SAVE EXPENSES

function saveExpenses() {
    try {
        localStorage.setItem(
            "studentExpenses",
            JSON.stringify(expenses)
        );
    } catch (error) {
        alert("Unable to save data. Please check browser storage.");
    }
}


// ADD NEW EXPENSE

expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !category ||
        !date
    ) {
        alert("Please enter all valid expense details!");
        return;
    }

    if (date > getToday()) {
        alert("Future dates are not allowed!");
        return;
    }

    const validCategories = [
        "Food",
        "Travel",
        "Education",
        "Shopping",
        "Entertainment",
        "Other"
    ];

    if (!validCategories.includes(category)) {
        alert("Please select a valid category!");
        return;
    }

    const expense = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        title: title,
        amount: amount,
        category: category,
        date: date
    };

    expenses.push(expense);

    saveExpenses();

    expenseForm.reset();

    dateInput.value = getToday();

    renderAll();

    alert("Expense added successfully!");

});


// DISPLAY EXPENSES

function displayExpenses() {

    expenseList.innerHTML = "";

    let filteredExpenses = expenses.filter(expense => {

        const expenseDate = new Date(
            expense.date + "T00:00:00"
        );

        const monthMatch =
            monthFilter.value === "all" ||
            expenseDate.getMonth() === Number(monthFilter.value);

        const yearMatch =
            yearFilter.value === "all" ||
            expenseDate.getFullYear() === Number(yearFilter.value);

        const categoryMatch =
            categoryFilter.value === "all" ||
            expense.category === categoryFilter.value;

        const searchMatch =
            expense.title.toLowerCase().includes(
                searchInput.value.trim().toLowerCase()
            );

        return monthMatch && yearMatch &&
            categoryMatch && searchMatch;

    });

    // Latest expenses first

    filteredExpenses.sort((a, b) =>
        b.date.localeCompare(a.date)
    );

    let filteredTotal = 0;

    if (filteredExpenses.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No expenses found!";
        cell.className = "empty-message";

        row.appendChild(cell);
        expenseList.appendChild(row);

    } else {

        filteredExpenses.forEach(expense => {

            filteredTotal += expense.amount;

            const row = document.createElement("tr");

            // Expense Name

            const titleCell = document.createElement("td");
            titleCell.textContent = expense.title;

            // Category

            const categoryCell = document.createElement("td");

            const tag = document.createElement("span");
            tag.className = "category-tag";
            tag.textContent = expense.category;

            categoryCell.appendChild(tag);

            // Amount

            const amountCell = document.createElement("td");
            amountCell.textContent = formatMoney(expense.amount);

            // Date

            const dateCell = document.createElement("td");

            dateCell.textContent = new Date(
                expense.date + "T00:00:00"
            ).toLocaleDateString("en-IN");

            // Delete Button

            const actionCell = document.createElement("td");

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function() {
                deleteExpense(expense.id);
            });

            actionCell.appendChild(deleteButton);

            row.append(
                titleCell,
                categoryCell,
                amountCell,
                dateCell,
                actionCell
            );

            expenseList.appendChild(row);

        });

    }

    filterTotal.textContent =
        "Filtered Total: " + formatMoney(filteredTotal);

}


// CALCULATE DASHBOARD TOTALS

function calculateTotals() {

    const now = new Date();

    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    // Total Expenses

    const total = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    // Monthly Expenses

    const monthly = expenses
        .filter(expense => {

            const d = new Date(expense.date + "T00:00:00");

            return d.getMonth() === currentMonth &&
                d.getFullYear() === currentYear;

        })
        .reduce((sum, expense) => sum + expense.amount, 0);

    // Yearly Expenses

    const yearly = expenses
        .filter(expense => {

            const d = new Date(expense.date + "T00:00:00");

            return d.getFullYear() === currentYear;

        })
        .reduce((sum, expense) => sum + expense.amount, 0);

    totalExpense.textContent = formatMoney(total);
    monthlyExpense.textContent = formatMoney(monthly);
    yearlyExpense.textContent = formatMoney(yearly);

}


// DELETE EXPENSE

function deleteExpense(id) {

    if (confirm("Are you sure you want to delete this expense?")) {

        expenses = expenses.filter(
            expense => expense.id !== id
        );

        saveExpenses();

        renderAll();

    }

}


// CREATE YEAR FILTER

function createYearFilter() {

    const selectedYear = yearFilter.value;

    const years = new Set([
        new Date().getFullYear(),
        ...expenses.map(expense =>
            new Date(expense.date + "T00:00:00").getFullYear()
        )
    ]);

    yearFilter.innerHTML =
        '<option value="all">All Years</option>';

    [...years].sort((a, b) => b - a).forEach(year => {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        yearFilter.appendChild(option);

    });

    if ([...years].includes(Number(selectedYear))) {
        yearFilter.value = selectedYear;
    }

}


// CHART VARIABLES

let monthlyChart = null;
let categoryChart = null;


// UPDATE GRAPHS

function updateCharts() {

    // Check if Chart.js is loaded

    if (typeof Chart === "undefined") {
        console.warn("Chart.js could not be loaded.");
        return;
    }

    // MONTHLY BAR CHART

    const months = [];
    const monthlyData = [];

    const today = new Date();

    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const month = date.getMonth();
        const year = date.getFullYear();

        months.push(
            date.toLocaleString("en-IN", {
                month: "short"
            }) + " " + year
        );

        let total = 0;

        expenses.forEach(expense => {

            const d = new Date(
                expense.date + "T00:00:00"
            );

            if (
                d.getMonth() === month &&
                d.getFullYear() === year
            ) {
                total += expense.amount;
            }

        });

        monthlyData.push(total);

    }

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: "bar",

            data: {
                labels: months,

                datasets: [{
                    label: "Monthly Expenses (₹)",
                    data: monthlyData,

                    backgroundColor: [
                        "#a69dff",
                        "#9185ff",
                        "#8072f5",
                        "#7465eb",
                        "#6757df",
                        "#5545ce"
                    ],

                    borderRadius: 7,
                    borderSkipped: false
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );


    // CATEGORY DOUGHNUT CHART

    const categories = [
        "Food",
        "Travel",
        "Education",
        "Shopping",
        "Entertainment",
        "Other"
    ];

    const categoryData = categories.map(category => {

        return expenses
            .filter(expense => expense.category === category)
            .reduce(
                (sum, expense) => sum + expense.amount,
                0
            );

    });

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(
        document.getElementById("categoryChart"),
        {
            type: "doughnut",

            data: {
                labels: categories,

                datasets: [{
                    data: categoryData,

                    backgroundColor: [
                        "#6258e8",
                        "#36a2eb",
                        "#36b99a",
                        "#ffbd59",
                        "#a477e8",
                        "#f16b82"
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff",

                    hoverOffset: 8
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );

}


// FILTER EVENTS

monthFilter.addEventListener("change", displayExpenses);

yearFilter.addEventListener("change", displayExpenses);

categoryFilter.addEventListener("change", displayExpenses);

searchInput.addEventListener("input", displayExpenses);


// REFRESH EVERYTHING

function renderAll() {

    createYearFilter();

    calculateTotals();

    displayExpenses();

    updateCharts();

}


// INITIAL WEBSITE LOAD

renderAll();
