document.addEventListener('DOMContentLoaded', () => {
    // Removed: const EXCHANGE_RATE = 83; // 1 USD = 83 INR (approximate)

    const incomeForm = document.getElementById('income-form');
    const expenseForm = document.getElementById('expense-form');
    const categoryBudgetForm = document.getElementById('category-budget-form');
    const incomeList = document.getElementById('income-list');
    const expenseList = document.getElementById('expense-list');
    const totalIncomeSpan = document.getElementById('total-income');
    const totalExpenseSpan = document.getElementById('total-expense');
    const netBalanceSpan = document.getElementById('net-balance');
    const startDateSelect = document.getElementById('start-date-select'); // Changed from monthSelect
    const endDateSelect = document.getElementById('end-date-select');   // New
    const categoryBudgetList = document.getElementById('category-budget-list');
    const currentCategoryBudgetMonthSpan = document.getElementById('current-category-budget-month');

    // New elements for dynamic categories
    const newCategoryNameInput = document.getElementById('new-category-name');
    const addNewCategoryBtn = document.getElementById('add-new-category-btn');
    const expenseCategorySelect = document.getElementById('expense-category');
    const budgetCategorySelect = document.getElementById('budget-category-select');

    let incomes = JSON.parse(localStorage.getItem('incomes')) || [];
    let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
    // monthlyBudgets will now be structured as { 'YYYY-MM': { 'Category': amount, 'Category2': amount } }
    let monthlyBudgets = JSON.parse(localStorage.getItem('monthlyBudgets')) || {};
    // Initialize categories with some defaults if none exist
    let categories = JSON.parse(localStorage.getItem('categories')) || ['Food', 'Housing', 'Transportation', 'Utilities', 'Entertainment', 'Shopping', 'Healthcare', 'Education', 'Other'];

    // Set default dates to current date
    const today = new Date();
    const currentDate = today.toISOString().slice(0, 10); // YYYY-MM-DD
    startDateSelect.value = currentDate;
    endDateSelect.value = currentDate;

    const saveToLocalStorage = () => {
        localStorage.setItem('incomes', JSON.stringify(incomes));
        localStorage.setItem('expenses', JSON.stringify(expenses));
        localStorage.setItem('monthlyBudgets', JSON.stringify(monthlyBudgets));
        localStorage.setItem('categories', JSON.stringify(categories)); // Save categories
    };

    const getFilteredIncomes = () => {
        const startDate = startDateSelect.value;
        const endDate = endDateSelect.value;
        return incomes.filter(income => income.date >= startDate && income.date <= endDate);
    };

    const getFilteredExpenses = () => {
        const startDate = startDateSelect.value;
        const endDate = endDateSelect.value;
        return expenses.filter(expense => expense.date >= startDate && expense.date <= endDate);
    };

    // Function to render category dropdowns
    const renderCategoryDropdowns = () => {
        // Clear existing options except the first "Select Category"
        expenseCategorySelect.innerHTML = '<option value="">Select Category</option>';
        budgetCategorySelect.innerHTML = '<option value="">Select Category</option>';

        categories.forEach(category => {
            const option1 = document.createElement('option');
            option1.value = category;
            option1.textContent = category;
            expenseCategorySelect.appendChild(option1);

            const option2 = document.createElement('option');
            option2.value = category;
            option2.textContent = category;
            budgetCategorySelect.appendChild(option2);
        });
    };

    const renderIncomes = () => {
        incomeList.innerHTML = '';
        getFilteredIncomes().forEach(income => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-3 bg-gray-50 rounded-lg';
            div.innerHTML = `
                <div>
                    <p class="font-medium text-gray-800">${income.source}</p>
                    <p class="text-sm text-gray-600">${income.date} - ₹${income.amount.toFixed(2)}</p>
                </div>
                <button class="text-red-500 hover:text-red-700 delete-income" data-id="${income.id}">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            incomeList.appendChild(div);
        });
        updateSummary();
    };

    const renderExpenses = () => {
        expenseList.innerHTML = '';
        getFilteredExpenses().forEach(expense => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-3 bg-gray-50 rounded-lg';
            div.innerHTML = `
                <div>
                    <p class="font-medium text-gray-800">${expense.description} (${expense.category})</p>
                    <p class="text-sm text-gray-600">${expense.date} - ₹${expense.amount.toFixed(2)}</p>
                </div>
                <button class="text-red-500 hover:text-red-700 delete-expense" data-id="${expense.id}">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            expenseList.appendChild(div);
        });
        updateSummary();
    };

    const renderCategoryBudgets = () => {
        categoryBudgetList.innerHTML = '';
        const selectedMonth = monthSelect.value;
        console.log('Rendering category budgets for month:', selectedMonth);
        console.log('Monthly budgets object:', monthlyBudgets);
        currentCategoryBudgetMonthSpan.textContent = new Date(selectedMonth).toLocaleString('default', { month: 'long', year: 'numeric' });

        // Use the dynamic categories list
        categories.forEach(category => {
            const budgetAmount = (monthlyBudgets[selectedMonth] && monthlyBudgets[selectedMonth][category]) || 0;
            const spentAmount = getFilteredExpenses()
                                .filter(exp => exp.category === category)
                                .reduce((sum, exp) => sum + exp.amount, 0);
            const remaining = budgetAmount - spentAmount;

            console.log(`Category: ${category}, Budget: ${budgetAmount}, Spent: ${spentAmount}, Remaining: ${remaining}`);

            // Calculate progress percentage safely
            let progressPercentage = 0;
            if (budgetAmount > 0) {
                progressPercentage = Math.min((spentAmount / budgetAmount) * 100, 100);
            }

            const div = document.createElement('div');
            div.className = 'p-4 bg-gray-50 rounded-lg';
            div.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="font-medium text-gray-800">${category}</span>
                    <span class="text-sm text-gray-600">Budget: ₹${budgetAmount.toFixed(2)}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 mb-1">
                    <div class="h-2 rounded-full ${remaining < 0 ? 'bg-red-500' : 'bg-blue-500'}" style="width: ${progressPercentage}%"></div>
                </div>
                <p class="text-xs text-gray-600">Spent: ₹${spentAmount.toFixed(2)} | Remaining: <span class="${remaining < 0 ? 'text-red-600' : 'text-blue-600'}">₹${remaining.toFixed(2)}</span></p>
                <button class="text-red-500 hover:text-red-700 delete-category" data-category="${category}">
                    <i class="fas fa-trash"></i> Delete Category
                </button>
            `;
            categoryBudgetList.appendChild(div);
        });
    };

    const updateSummary = () => {
        const currentMonthExpenses = getFilteredExpenses().reduce((sum, expense) => sum + expense.amount, 0);
        const currentMonthIncomes = getFilteredIncomes().reduce((sum, income) => sum + income.amount, 0);
        const netBalance = currentMonthIncomes - currentMonthExpenses;

        totalIncomeSpan.textContent = `₹${currentMonthIncomes.toFixed(2)}`;
        totalExpenseSpan.textContent = `₹${currentMonthExpenses.toFixed(2)}`;
        netBalanceSpan.textContent = `₹${netBalance.toFixed(2)}`;

        if (netBalance < 0) {
            netBalanceSpan.classList.remove('text-blue-600');
            netBalanceSpan.classList.add('text-red-600');
        } else {
            netBalanceSpan.classList.remove('text-red-600');
            netBalanceSpan.classList.add('text-blue-600');
        }

        renderCategoryBudgets(); // Call this to update category budgets
    };

    // Add new category logic
    addNewCategoryBtn.addEventListener('click', () => {
        const categoryName = newCategoryNameInput.value.trim();
        if (categoryName && !categories.includes(categoryName)) {
            categories.push(categoryName);
            saveToLocalStorage();
            renderCategoryDropdowns();
            renderCategoryBudgets(); // Re-render budgets to show new category
            newCategoryNameInput.value = '';
        } else if (categories.includes(categoryName)) {
            alert('Category already exists!');
        }
    });

    // Delete category logic
    categoryBudgetList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-category') || e.target.closest('.delete-category')) {
            const categoryToDelete = e.target.dataset.category || e.target.closest('.delete-category').dataset.category;
            if (confirm(`Are you sure you want to delete the category "${categoryToDelete}"? This will also delete all associated expenses and budgets.`)) {
                // Remove from categories list
                categories = categories.filter(cat => cat !== categoryToDelete);

                // Remove budgets for this category across all months
                for (const month in monthlyBudgets) {
                    if (monthlyBudgets[month][categoryToDelete]) {
                        delete monthlyBudgets[month][categoryToDelete];
                    }
                }

                // Remove expenses with this category
                expenses = expenses.filter(exp => exp.category !== categoryToDelete);

                saveToLocalStorage();
                renderCategoryDropdowns(); // Update dropdowns
                renderCategoryBudgets(); // Update category budget display
                renderExpenses(); // Update expenses list in case some were deleted
            }
        }
    });


    const renderCategoryBudgets = () => {
        categoryBudgetList.innerHTML = '';
        const selectedMonthForBudget = startDateSelect.value.slice(0, 7); // YYYY-MM
        console.log('Rendering category budgets for month:', selectedMonthForBudget);
        console.log('Monthly budgets object:', monthlyBudgets);
        currentCategoryBudgetMonthSpan.textContent = new Date(selectedMonthForBudget).toLocaleString('default', { month: 'long', year: 'numeric' });

        // Use the dynamic categories list
        categories.forEach(category => {
            const budgetAmount = (monthlyBudgets[selectedMonthForBudget] && monthlyBudgets[selectedMonthForBudget][category]) || 0;
            const spentAmount = getFilteredExpenses()
                                .filter(exp => exp.category === category)
                                .reduce((sum, exp) => sum + exp.amount, 0);
            const remaining = budgetAmount - spentAmount;

            console.log(`Category: ${category}, Budget: ${budgetAmount}, Spent: ${spentAmount}, Remaining: ${remaining}`);

            // Calculate progress percentage safely
            let progressPercentage = 0;
            if (budgetAmount > 0) {
                progressPercentage = Math.min((spentAmount / budgetAmount) * 100, 100);
            }

            const div = document.createElement('div');
            div.className = 'p-4 bg-gray-50 rounded-lg';
            div.innerHTML = `
                <div class="flex justify-between items-center mb-1">
                    <span class="font-medium text-gray-800">${category}</span>
                    <span class="text-sm text-gray-600">Budget: ₹${budgetAmount.toFixed(2)}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 mb-1">
                    <div class="h-2 rounded-full ${remaining < 0 ? 'bg-red-500' : 'bg-blue-500'}" style="width: ${progressPercentage}%"></div>
                </div>
                <p class="text-xs text-gray-600">Spent: ₹${spentAmount.toFixed(2)} | Remaining: <span class="${remaining < 0 ? 'text-red-600' : 'text-blue-600'}">₹${remaining.toFixed(2)}</span></p>
                <button class="text-red-500 hover:text-red-700 delete-category" data-category="${category}">
                    <i class="fas fa-trash"></i> Delete Category
                </button>
            `;
            categoryBudgetList.appendChild(div);
        });
    };

    const updateSummary = () => {
        const currentMonthExpenses = getFilteredExpenses().reduce((sum, expense) => sum + expense.amount, 0);
        const currentMonthIncomes = getFilteredIncomes().reduce((sum, income) => sum + income.amount, 0);
        const netBalance = currentMonthIncomes - currentMonthExpenses;

        totalIncomeSpan.textContent = `₹${currentMonthIncomes.toFixed(2)}`;
        totalExpenseSpan.textContent = `₹${currentMonthExpenses.toFixed(2)}`;
        netBalanceSpan.textContent = `₹${netBalance.toFixed(2)}`;

        if (netBalance < 0) {
            netBalanceSpan.classList.remove('text-blue-600');
            netBalanceSpan.classList.add('text-red-600');
        } else {
            netBalanceSpan.classList.remove('text-red-600');
            netBalanceSpan.classList.add('text-blue-600');
        }

        renderCategoryBudgets(); // Call this to update category budgets
    };

    // Add new category logic
    addNewCategoryBtn.addEventListener('click', () => {
        const categoryName = newCategoryNameInput.value.trim();
        if (categoryName && !categories.includes(categoryName)) {
            categories.push(categoryName);
            saveToLocalStorage();
            renderCategoryDropdowns();
            renderCategoryBudgets(); // Re-render budgets to show new category
            newCategoryNameInput.value = '';
        } else if (categories.includes(categoryName)) {
            alert('Category already exists!');
        }
    });

    // Delete category logic
    categoryBudgetList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-category') || e.target.closest('.delete-category')) {
            const categoryToDelete = e.target.dataset.category || e.target.closest('.delete-category').dataset.category;
            if (confirm(`Are you sure you want to delete the category "${categoryToDelete}"? This will also delete all associated expenses and budgets.`)) {
                // Remove from categories list
                categories = categories.filter(cat => cat !== categoryToDelete);

                // Remove budgets for this category across all months
                for (const month in monthlyBudgets) {
                    if (monthlyBudgets[month][categoryToDelete]) {
                        delete monthlyBudgets[month][categoryToDelete];
                    }
                }

                // Remove expenses with this category
                expenses = expenses.filter(exp => exp.category !== categoryToDelete);

                saveToLocalStorage();
                renderCategoryDropdowns(); // Update dropdowns
                renderCategoryBudgets(); // Update category budget display
                renderExpenses(); // Update expenses list in case some were deleted
            }
        }
    });


    incomeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('income-amount').value);
        const source = document.getElementById('income-source').value;
        const date = startDateSelect.value; // Assign to the start date of the selected range
        if (amount && source) {
            const newIncome = { id: Date.now(), amount, source, date };
            incomes.push(newIncome);
            saveToLocalStorage();
            renderIncomes();
            incomeForm.reset();
        }
    });

    expenseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('expense-amount').value);
        const description = document.getElementById('expense-description').value;
        const category = document.getElementById('expense-category').value;
        const date = document.getElementById('expense-date').value;
        if (amount && description && category && date) {
            const newExpense = { id: Date.now(), amount, description, category, date };
            expenses.push(newExpense);
            saveToLocalStorage();
            renderExpenses();
            expenseForm.reset();
        }
    });

    categoryBudgetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const budgetAmount = parseFloat(document.getElementById('category-budget-amount').value);
        const category = document.getElementById('budget-category-select').value;
        const selectedMonth = startDateSelect.value.slice(0, 7); // Use month from start date

        if (budgetAmount && category) {
            // Ensure monthlyBudgets[selectedMonth] is an object, re-initialize if it's not (e.g., from old localStorage data)
            if (typeof monthlyBudgets[selectedMonth] !== 'object' || monthlyBudgets[selectedMonth] === null) {
                monthlyBudgets[selectedMonth] = {};
            }
            monthlyBudgets[selectedMonth][category] = budgetAmount;
            saveToLocalStorage();
            console.log('Adding budget:', { selectedMonth, category, budgetAmount });
            console.log('Current monthlyBudgets after update:', monthlyBudgets);
            renderCategoryBudgets();
            categoryBudgetForm.reset();
        }
    });

    startDateSelect.addEventListener('change', () => {
        renderIncomes();
        renderExpenses();
        renderCategoryBudgets();
    });

    endDateSelect.addEventListener('change', () => {
        renderIncomes();
        renderExpenses();
        renderCategoryBudgets();
    });

    incomeList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-income') || e.target.closest('.delete-income')) {
            const id = parseInt(e.target.dataset.id || e.target.closest('.delete-income').dataset.id);
            incomes = incomes.filter(income => income.id !== id);
            saveToLocalStorage();
            renderIncomes();
        }
    });

    expenseList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-expense') || e.target.closest('.delete-expense')) {
            const id = parseInt(e.target.dataset.id || e.target.closest('.delete-expense').dataset.id);
            expenses = expenses.filter(expense => expense.id !== id);
            saveToLocalStorage();
            renderExpenses();
        }
    });

    // Initial render
    renderCategoryDropdowns(); // Render dropdowns first
    renderIncomes();
    renderExpenses();
    renderCategoryBudgets();
});

    incomeList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-income') || e.target.closest('.delete-income')) {
            const id = parseInt(e.target.dataset.id || e.target.closest('.delete-income').dataset.id);
            incomes = incomes.filter(income => income.id !== id);
            saveToLocalStorage();
            renderIncomes();
        }
    });

    expenseList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-expense') || e.target.closest('.delete-expense')) {
            const id = parseInt(e.target.dataset.id || e.target.closest('.delete-expense').dataset.id);
            expenses = expenses.filter(expense => expense.id !== id);
            saveToLocalStorage();
            renderExpenses();
        }
    });

    // Initial render
    renderCategoryDropdowns(); // Render dropdowns first
    renderIncomes();
    renderExpenses();
    renderCategoryBudgets();
});