document.addEventListener("DOMContentLoaded", () => {
  const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
if (!currentUser) {
  window.location.href = "login.html";
}

const userNameEl = document.getElementById("userName");
if (userNameEl) {
  userNameEl.innerText = currentUser.name;
}





// ================== CHART VARIABLES ==================
let incomeExpenseChart = null;
let categoryChart = null;

// ================== DOM ELEMENTS ==================
const themeToggle = document.getElementById("themeToggle");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const list = document.getElementById("list");
const addBtn = document.getElementById("addBtn");

const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const filterCategory = document.getElementById("filterCategory");
const monthFilter = document.getElementById("monthFilter");
const budgetCategory = document.getElementById("budgetCategory");
const budgetAmount = document.getElementById("budgetAmount");
const saveBudgetBtn = document.getElementById("saveBudgetBtn");
const budgetStatus = document.getElementById("budgetStatus");



// ================== EVENT LISTENERS ==================
addBtn.addEventListener("click", addTransaction);
filterCategory.addEventListener("change", init);
monthFilter.addEventListener("change", init);
saveBudgetBtn.addEventListener("click", saveBudget);



// ================== DATA ==================
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ================== ADD TRANSACTION ==================
function addTransaction() {
  const text = textInput.value.trim();
  const amount = +amountInput.value;
  const category = categoryInput.value;

  if (text === "" || amount === 0) {
    alert("Please enter valid description and amount");
    return;
  }

  const transaction = {
  id: Date.now(),
  text,
  amount,
  category,
  date: new Date().toISOString() // 👈 ADD THIS
};

  transactions.push(transaction);
  updateLocalStorage();
  init();

  textInput.value = "";
  amountInput.value = "";
}

// ================== ADD TO DOM ==================
function addTransactionToDOM(transaction) {
  const sign = transaction.amount < 0 ? "-" : "+";

  const item = document.createElement("li");
  item.classList.add(transaction.amount < 0 ? "minus" : "plus");

  item.innerHTML = `
    ${transaction.text} (${transaction.category})
    <span>${sign}₹${Math.abs(transaction.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">❌</button>
  `;

  list.appendChild(item);
}

// ================== UPDATE BALANCE ==================
function updateValues() {
  const amounts = transactions.map(t => t.amount);

  const total = amounts.reduce((acc, val) => acc + val, 0);
  const income = amounts.filter(val => val > 0).reduce((a, v) => a + v, 0);
  const expense = amounts.filter(val => val < 0).reduce((a, v) => a + v, 0);

  balanceEl.innerText = `₹${total}`;
  incomeEl.innerText = `₹${income}`;
  expenseEl.innerText = `₹${Math.abs(expense)}`;
}

// ================== REMOVE ==================
function removeTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateLocalStorage();
  init();
}

// ================== LOCAL STORAGE ==================
function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function saveBudget() {
  const category = budgetCategory.value;
  const amount = +budgetAmount.value;

  if (amount <= 0) {
    alert("Enter a valid budget amount");
    return;
  }

  const budgets = JSON.parse(localStorage.getItem("budgets")) || {};
  budgets[category] = amount;

  localStorage.setItem("budgets", JSON.stringify(budgets));
  budgetAmount.value = "";

  checkBudgets();
}

function checkBudgets() {
  const budgets = JSON.parse(localStorage.getItem("budgets")) || {};
  const selectedMonth = monthFilter.value;

  let message = "";

  Object.keys(budgets).forEach(category => {
    const spent = transactions
      .filter(t => {
        if (t.amount >= 0) return false;
        if (t.category !== category) return false;

        if (selectedMonth) {
          const txMonth = new Date(t.date).toISOString().slice(0, 7);
          return txMonth === selectedMonth;
        }
        return true;
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    if (spent > budgets[category]) {
      message += `<span class="budget-warning">⚠️ ${category}: Exceeded by ₹${spent - budgets[category]}</span><br>`;
    } else {
      message += `✅ ${category}: ₹${budgets[category] - spent} remaining<br>`;
    }
  });

  budgetStatus.innerHTML = message || "No budgets set";
}

// ================== INIT ==================
function init() {
  list.innerHTML = "";

  const selectedCategory = filterCategory.value;
const selectedMonth = monthFilter.value; // yyyy-mm

let filteredData = transactions;

// Filter by category
if (selectedCategory !== "All") {
  filteredData = filteredData.filter(
    t => t.category === selectedCategory
  );
}

// Filter by month
if (selectedMonth) {
  filteredData = filteredData.filter(t => {
    const txDate = new Date(t.date);
    const txMonth = txDate.toISOString().slice(0, 7); // yyyy-mm
    return txMonth === selectedMonth;
  });
}


  filteredData.forEach(addTransactionToDOM);

  updateValues();
  updateCharts(filteredData);
  checkBudgets();
}

// ================== CHARTS ==================
function updateCharts(data = []) {
  // If no data, safely destroy charts
  if (data.length === 0) {
    if (incomeExpenseChart instanceof Chart) incomeExpenseChart.destroy();
    if (categoryChart instanceof Chart) categoryChart.destroy();
    return;
  }

  const amounts = data.map(t => t.amount);
  const income = amounts.filter(a => a > 0).reduce((a, v) => a + v, 0);
  const expense = amounts.filter(a => a < 0).reduce((a, v) => a + v, 0) * -1;

  if (incomeExpenseChart instanceof Chart) incomeExpenseChart.destroy();
  if (categoryChart instanceof Chart) categoryChart.destroy();

  

  // PIE CHART
  const ctx1 = document.getElementById("incomeExpenseChart").getContext("2d");
  incomeExpenseChart = new Chart(ctx1, {
  type: "pie",
  data: {
    labels: ["Income", "Expense"],
    datasets: [{
      data: [income, expense],
      backgroundColor: ["#4caf50", "#f44336"]
    }]
  },
  options: {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 1,
  animation: {
    duration: 800,
    easing: "easeOutQuart"
  },
  plugins: {
    legend: {
      position: "top"
    }
  }
}

});



  // CATEGORY BAR CHART
  const categories = {};
  data.forEach(t => {
    if (t.amount < 0) {
      categories[t.category] =
        (categories[t.category] || 0) + Math.abs(t.amount);
    }
  });

  const ctx2 = document.getElementById("categoryChart").getContext("2d");
  categoryChart = new Chart(ctx2, {
    type: "bar",
    data: {
      labels: Object.keys(categories),
      datasets: [{
        label: "Expenses by Category",
        data: Object.values(categories),
        backgroundColor: "#6c63ff"
      }]
    }
  });
}

// ================== START APP ==================
init();
// ================== THEME TOGGLE ==================
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    themeToggle.textContent = "☀️";
  } else {
    localStorage.setItem("theme", "light");
    themeToggle.textContent = "🌙";
  }
});

monthFilter.value = new Date().toISOString().slice(0, 7);


// ================== LOGOUT ==================
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
  window.location.href = "login.html";
});



});



