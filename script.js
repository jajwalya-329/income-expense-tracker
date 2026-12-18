
// ======================================
// INCOME & EXPENSE TRACKER
// ======================================

// 1. Selecting HTML elements

const form = document.getElementById("transactionForm");

const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");

const filterType = document.getElementById("filterType");
const searchInput = document.getElementById("searchInput");


// 2. Initializing transactions

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let editingId = null;


// 3. Set today's date automatically

date.value = new Date().toISOString().split("T")[0];


// 4. Save transactions in localStorage

function saveData() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}


// 5. Add or update a transaction

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);

    // Form validation

    if (
        descriptionValue === "" ||
        amount.value === "" ||
        !Number.isFinite(amountValue) ||
        amountValue <= 0 ||
        category.value === "" ||
        date.value === ""
    ) {

        alert("Please enter all details correctly!");
        return;

    }

    // Create transaction object

    const transaction = {

        id: editingId !== null
            ? editingId
            : Date.now() + Math.random(),

        description: descriptionValue,
        amount: amountValue,
        type: type.value,
        category: category.value,
        date: date.value

    };


    // Check whether editing or adding

    if (editingId !== null) {

        transactions = transactions.map(function(item) {

            return item.id === editingId
                ? transaction
                : item;

        });

        editingId = null;

    }

    else {

        transactions.push(transaction);

    }


    // Save and refresh

    saveData();

    updateDashboard();

    displayTransactions();

    // Reset form

    form.reset();

    date.value = new Date().toISOString().split("T")[0];

});


// 6. Calculate income, expenses and balance

function updateDashboard() {

    let income = 0;

    let expenses = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {

            income += item.amount;

        }

        else {

            expenses += item.amount;

        }

    });


    // Update summary cards

    totalIncome.textContent = "₹" + income.toFixed(2);

    totalExpenses.textContent = "₹" + expenses.toFixed(2);

    balance.textContent = "₹" + (income - expenses).toFixed(2);

}


// 7. Display transactions

function displayTransactions() {

    const searchValue = searchInput.value.toLowerCase();

    const selectedType = filterType.value;


    // Apply search and filter

    const filteredTransactions = transactions
        .filter(function(item) {

            return selectedType === "all" ||
                   item.type === selectedType;

        })

        .filter(function(item) {

            return item.description.toLowerCase().includes(searchValue) ||
                   item.category.toLowerCase().includes(searchValue);

        })

        .sort(function(a, b) {

            return b.date.localeCompare(a.date);

        });


    // Display empty message

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = "<p>No transactions found.</p>";

        return;

    }


    // Display transaction details

    transactionList.innerHTML = filteredTransactions.map(function(item) {

        return `

            <div class="transaction ${item.type}">

                <div>

                    <strong>${escapeHTML(item.description)}</strong>

                    <p>${escapeHTML(item.category)} | ${item.date}</p>

                </div>

                <div>

                    <strong>

                        ${item.type === "income" ? "+" : "-"}₹${item.amount.toFixed(2)}

                    </strong>

                    <button
                        type="button"
                        data-action="edit"
                        data-id="${item.id}">

                        Edit

                    </button>

                    <button
                        type="button"
                        data-action="delete"
                        data-id="${item.id}">

                        Delete

                    </button>

                </div>

            </div>

        `;

    }).join("");

}


// 8. Safely display user-entered text

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, function(character) {

        return {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"

        }[character];

    });

}


// 9. Edit and delete transactions

transactionList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const transaction = transactions.find(function(item) {

        return item.id === id;

    });

    if (!transaction) return;


    // Delete transaction

    if (button.dataset.action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) return;

        transactions = transactions.filter(function(item) {

            return item.id !== id;

        });

        if (editingId === id) {

            editingId = null;

            form.reset();

            date.value = new Date().toISOString().split("T")[0];

        }

    }


    // Edit transaction

    if (button.dataset.action === "edit") {

        description.value = transaction.description;

        amount.value = transaction.amount;

        type.value = transaction.type;

        category.value = transaction.category;

        date.value = transaction.date;

        editingId = id;

    }


    saveData();

    updateDashboard();

    displayTransactions();

});


// 10. Search transactions

searchInput.addEventListener("input", function() {

    displayTransactions();

});


// 11. Filter transactions

filterType.addEventListener("change", function() {

    displayTransactions();

});


// 12. Initial application display

updateDashboard();

displayTransactions();
