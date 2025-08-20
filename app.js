const { useState, useEffect } = React;
const { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Cell } = Recharts;
const { motion } = window.FramerMotion;

const ExpenseIncomeTracker = () => {
    const [incomes, setIncomes] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [incomeGoals, setIncomeGoals] = useState([]);
    const [expenseGoals, setExpenseGoals] = useState([]);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

    // Initialize with sample data
    useEffect(() => {
        const sampleIncomes = [
            { id: 1, amount: 3000, source: 'Salary', date: '2024-01-01', category: 'Work' },
            { id: 2, amount: 500, source: 'Freelance', date: '2024-01-05', category: 'Work' },
            { id: 3, amount: 200, source: 'Investment', date: '2024-01-10', category: 'Investment' }
        ];
        
        const sampleExpenses = [
            { id: 1, amount: 800, description: 'Rent', date: '2024-01-01', category: 'Housing' },
            { id: 2, amount: 300, description: 'Groceries', date: '2024-01-03', category: 'Food' },
            { id: 3, amount: 150, description: 'Utilities', date: '2024-01-05', category: 'Utilities' },
            { id: 4, amount: 200, description: 'Entertainment', date: '2024-01-08', category: 'Entertainment' }
        ];

        const sampleIncomeGoals = [
            { id: 1, target: 5000, month: '2024-01', achieved: 3700 }
        ];

        const sampleExpenseGoals = [
            { id: 1, target: 2000, month: '2024-01', achieved: 1450 }
        ];

        setIncomes(sampleIncomes);
        setExpenses(sampleExpenses);
        setIncomeGoals(sampleIncomeGoals);
        setExpenseGoals(sampleExpenseGoals);
    }, []);

    // Calculate totals
    const calculateTotal = (items) => {
        return items.reduce((sum, item) => sum + item.amount, 0);
    };

    const getMonthlyData = (items, month) => {
        return items.filter(item => item.date.startsWith(month));
    };

    const getCurrentMonthIncome = () => {
        const monthData = getMonthlyData(incomes, selectedMonth);
        return calculateTotal(monthData);
    };

    const getCurrentMonthExpense = () => {
        const monthData = getMonthlyData(expenses, selectedMonth);
        return calculateTotal(monthData);
    };

    const getCurrentMonthIncomeGoal = () => {
        const goal = incomeGoals.find(g => g.month === selectedMonth);
        return goal ? goal.target : 0;
    };

    const getCurrentMonthExpenseGoal = () => {
        const goal = expenseGoals.find(g => g.month === selectedMonth);
        return goal ? goal.target : 0;
    };

    const getIncomeProgress = () => {
        const incomeGoal = getCurrentMonthIncomeGoal();
        const currentIncome = getCurrentMonthIncome();
        return incomeGoal > 0 ? Math.min((currentIncome / incomeGoal) * 100, 100) : 0;
    };

    const getExpenseProgress = () => {
        const expenseGoal = getCurrentMonthExpenseGoal();
        const currentExpense = getCurrentMonthExpense();
        return expenseGoal > 0 ? Math.min((currentExpense / expenseGoal) * 100, 100) : 0;
    };

    const getCategoryBreakdown = () => {
        const categories = {};
        expenses.forEach(expense => {
            categories[expense.category] = (categories[expense.category] || 0) + expense.amount;
        });
        return Object.entries(categories).map(([name, amount]) => ({ name, amount }));
    };

    const getMonthlyTrend = () => {
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            const monthStr = date.toISOString().slice(0, 7);
            
            const income = calculateTotal(getMonthlyData(incomes, monthStr));
            const expense = calculateTotal(getMonthlyData(expenses, monthStr));
            
            months.push({
                month: monthStr,
                income,
                expense,
                net: income - expense
            });
        }
        return months;
    };

    const [incomeForm, setIncomeForm] = useState({
        amount: '',
        source: '',
        date: new Date().toISOString().slice(0, 10),
        category: ''
    });

    const [expenseForm, setExpenseForm] = useState({
        amount: '',
        description: '',
        date: new Date().toISOString().slice(0, 10),
        category: ''
    });

    const [incomeGoalForm, setIncomeGoalForm] = useState({
        target: '',
        month: selectedMonth
    });

    const [expenseGoalForm, setExpenseGoalForm] = useState({
        target: '',
        month: selectedMonth
    });

    const handleAddIncome = (e) => {
        e.preventDefault();
        if (incomeForm.amount && incomeForm.source && incomeForm.category) {
            const newIncome = {
                id: Date.now(),
                ...incomeForm,
                amount: parseFloat(incomeForm.amount)
            };
            setIncomes([...incomes, newIncome]);
            setIncomeForm({
                amount: '',
                source: '',
                date: new Date().toISOString().slice(0, 10),
                category: ''
            });
        }
    };

    const handleAddExpense = (e) => {
        e.preventDefault();
        if (expenseForm.amount && expenseForm.description && expenseForm.category) {
            const newExpense = {
                id: Date.now(),
                ...expenseForm,
                amount: parseFloat(expenseForm.amount)
            };
            setExpenses([...expenses, newExpense]);
            setExpenseForm({
                amount: '',
                description: '',
                date: new Date().toISOString().slice(0, 10),
                category: ''
            });
        }
    };

    const handleAddIncomeGoal = (e) => {
        e.preventDefault();
        if (incomeGoalForm.target) {
            const newGoal = {
                id: Date.now(),
                ...incomeGoalForm,
                target: parseFloat(incomeGoalForm.target),
                achieved: 0
            };
            setIncomeGoals([...incomeGoals, newGoal]);
            setIncomeGoalForm({
                target: '',
                month: selectedMonth
            });
        }
    };

    const handleAddExpenseGoal = (e) => {
        e.preventDefault();
        if (expenseGoalForm.target) {
            const newGoal = {
                id: Date.now(),
                ...expenseGoalForm,
                target: parseFloat(expenseGoalForm.target),
                achieved: 0
            };
            setExpenseGoals([...expenseGoals, newGoal]);
            setExpenseGoalForm({
                target: '',
                month: selectedMonth
            });
        }
    };

    const categories = ['Work', 'Investment', 'Business', 'Other'];
    const expenseCategories = ['Housing', 'Food', 'Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Shopping', 'Other'];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4'];

    const dashboardStats = [
        { title: 'Total Income', value: `$${getCurrentMonthIncome().toLocaleString()}`, color: 'text-green-500' },
        { title: 'Total Expense', value: `$${getCurrentMonthExpense().toLocaleString()}`, color: 'text-red-500' },
        { title: 'Net Balance', value: `$${(getCurrentMonthIncome() - getCurrentMonthExpense()).toLocaleString()}`, color: 'text-blue-500' },
        { title: 'Income Goal', value: `$${getCurrentMonthIncomeGoal().toLocaleString()}`, color: 'text-purple-500' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Expense & Income Tracker</h1>
                    <p className="text-gray-600">Manage your finances with ease</p>
                </motion.div>

                {/* Navigation Tabs */}
                <div className="flex justify-center mb-8">
                    <div className="bg-white rounded-lg p-1 shadow-md">
                        {['dashboard', 'income', 'expenses', 'goals'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-6 py-2 rounded-md capitalize transition-all duration-200 ${
                                    activeTab === tab
                                        ? 'bg-blue-500 text-white shadow-md'
                                        : 'text-gray-600 hover:text-blue-500'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {dashboardStats.map((stat, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                                            <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                                        </div>
                                        <div className={`w-8 h-8 ${stat.color}`}>
                                            {stat.title.includes('Income') && <i className="fas fa-trending-up"></i>}
                                            {stat.title.includes('Expense') && <i className="fas fa-trending-down"></i>}
                                            {stat.title.includes('Balance') && <i className="fas fa-dollar-sign"></i>}
                                            {stat.title.includes('Goal') && <i className="fas fa-bullseye"></i>}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Progress Bars */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Income Progress */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-800">Income Goal Progress</h3>
                                    <span className="text-sm text-gray-600">
                                        {getIncomeProgress().toFixed(1)}% Complete
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                                    <div
                                        className="bg-green-500 h-3 rounded-full transition-all duration-500"
                                        style={{ width: `${getIncomeProgress()}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Target: ${getCurrentMonthIncomeGoal().toLocaleString()} | Achieved: ${getCurrentMonthIncome().toLocaleString()}
                                </p>
                            </div>

                            {/* Expense Progress */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-800">Expense Goal Progress</h3>
                                    <span className="text-sm text-gray-600">
                                        {getExpenseProgress().toFixed(1)}% Complete
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                                    <div
                                        className="bg-red-500 h-3 rounded-full transition-all duration-500"
                                        style={{ width: `${getExpenseProgress()}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm text-gray-600">
                                    Target: ${getCurrentMonthExpenseGoal().toLocaleString()} | Achieved: ${getCurrentMonthExpense().toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Monthly Trend Chart */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Trends</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={getMonthlyTrend()}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="month" />
                                            <YAxis />
                                            <Tooltip />
                                            <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2} />
                                            <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Expense Category Breakdown */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Expense Categories</h3>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={getCategoryBreakdown()}
                                                cx="50%"
                                                cy="50%"
                                                labelLine={true}
                                                outerRadius={80}
                                                fill="#8884d8"
                                                dataKey="amount"
                                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                            >
                                                {getCategoryBreakdown().map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Income Tab */}
                {activeTab === 'income' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Add Income Form */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Income</h3>
                                    <form onSubmit={handleAddIncome} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={incomeForm.amount}
                                                onChange={(e) => setIncomeForm({...incomeForm, amount: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
                                            <input
                                                type="text"
                                                value={incomeForm.source}
                                                onChange={(e) => setIncomeForm({...incomeForm, source: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                            <select
                                                value={incomeForm.category}
                                                onChange={(e) => setIncomeForm({...incomeForm, category: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="">Select Category</option>
                                                {categories.map(category => (
                                                    <option key={category} value={category}>{category}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                            <input
                                                type="date"
                                                value={incomeForm.date}
                                                onChange={(e) => setIncomeForm({...incomeForm, date: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 transition-colors duration-200"
                                        >
                                            <i className="fas fa-plus mr-2"></i>Add Income
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Income List */}
                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Income Records</h3>
                                    <div className="space-y-3 max-h-96 overflow-y-auto">
                                        {incomes
                                            .filter(income => income.date.startsWith(selectedMonth))
                                            .map(income => (
                                                <div key={income.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <p className="font-medium text-gray-800">{income.source}</p>
                                                        <p className="text-sm text-gray-600">{income.category} • {income.date}</p>
                                                    </div>
                                                    <p className="text-lg font-semibold text-green-600">${income.amount.toLocaleString()}</p>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Expenses Tab */}
                {activeTab === 'expenses' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Add Expense Form */}
                            <div className="lg:col-span-1">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Add Expense</h3>
                                    <form onSubmit={handleAddExpense} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={expenseForm.amount}
                                                onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <input
                                                type="text"
                                                value={expenseForm.description}
                                                onChange={(e) => setExpenseForm({...expenseForm, description: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                            <select
                                                value={expenseForm.category}
                                                onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="">Select Category</option>
                                                {expenseCategories.map(category => (
                                                    <option key={category} value={category}>{category}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                            <input
                                                type="date"
                                                value={expenseForm.date}
                                                onChange={(e) => setExpenseForm({...expenseForm, date: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            className="w-full bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors duration-200"
                                        >
                                            <i className="fas fa-plus mr-2"></i>Add Expense
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Expense List */}
                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Expense Records</h3>
                                    <div className="space-y-3 max-h-96 overflow-y-auto">
                                        {expenses
                                            .filter(expense => expense.date.startsWith(selectedMonth))
                                            .map(expense => (
                                                <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <p className="font-medium text-gray-800">{expense.description}</p>
                                                        <p className="text-sm text-gray-600">{expense.category} • {expense.date}</p>
                                                    </div>
                                                    <p className="text-lg font-semibold text-red-600">${expense.amount.toLocaleString()}</p>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Goals Tab */}
                {activeTab === 'goals' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Income Goals */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Income Goals</h3>
                                <form onSubmit={handleAddIncomeGoal} className="mb-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Target Amount</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={incomeGoalForm.target}
                                            onChange={(e) => setIncomeGoalForm({...incomeGoalForm, target: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                                        <input
                                            type="month"
                                            value={incomeGoalForm.month}
                                            onChange={(e) => setIncomeGoalForm({...incomeGoalForm, month: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 transition-colors duration-200"
                                    >
                                        <i className="fas fa-bullseye mr-2"></i>Set Income Goal
                                    </button>
                                </form>
                                <div className="space-y-3">
                                    {incomeGoals.map(goal => (
                                        <div key={goal.id} className="p-4 bg-green-50 rounded-lg">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="font-medium text-green-800">{goal.month}</span>
                                                <span className="text-sm text-green-600">Target: ${goal.target.toLocaleString()}</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-green-500 h-2 rounded-full"
                                                    style={{ width: `${Math.min((goal.achieved / goal.target) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-xs text-green-600 mt-1">
                                                Achieved: ${goal.achieved.toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Expense Goals */}
                            <div className="bg-white rounded-xl shadow-lg p-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Expense Goals</h3>
                                <form onSubmit={handleAddExpenseGoal} className="mb-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Target Amount</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={expenseGoalForm.target}
                                            onChange={(e) => setExpenseGoalForm({...expenseGoalForm, target: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                                        <input
                                            type="month"
                                            value={expenseGoalForm.month}
                                            onChange={(e) => setExpenseGoalForm({...expenseGoalForm, month: e.target.value})}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600 transition-colors duration-200"
                                    >
                                        <i className="fas fa-bullseye mr-2"></i>Set Expense Goal
                                    </button>
                                </form>
                                <div className="space-y-3">
                                    {expenseGoals.map(goal => (
                                        <div key={goal.id} className="p-4 bg-red-50 rounded-lg">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="font-medium text-red-800">{goal.month}</span>
                                                <span className="text-sm text-red-600">Target: ${goal.target.toLocaleString()}</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-red-500 h-2 rounded-full"
                                                    style={{ width: `${Math.min((goal.achieved / goal.target) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-xs text-red-600 mt-1">
                                                Achieved: ${goal.achieved.toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

ReactDOM.render(<ExpenseIncomeTracker />, document.getElementById('root'));
