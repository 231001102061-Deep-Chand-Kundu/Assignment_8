
import React, { useEffect, useMemo, useState } from "react";
import {
  Wallet, LayoutDashboard, ArrowUpRight, ArrowDownRight,
  Plus, Search, Download, Trash2, CalendarDays, X,
  TrendingUp, TrendingDown, CreditCard, PiggyBank,
  Utensils, Car, Home, HeartPulse, ShoppingBag,
  Film, Briefcase, MoreHorizontal, Menu
} from "lucide-react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area
} from "recharts";
import "./App.css";

const STORAGE_KEY = "expense_tracker_spa_v1";

const CATEGORIES = [
  "Food", "Transport", "Rent", "Utilities",
  "Entertainment", "Shopping", "Health",
  "Salary", "Freelance", "Other"
];

const COLORS = [
  "#6957e8", "#22a6a1", "#f0a34a", "#e76c86",
  "#4b91db", "#9b72cf", "#64b58a", "#e0bd55"
];

const DEFAULT_TRANSACTIONS = [
  { id: 1, title: "Monthly Salary", amount: 65000, type: "income", category: "Salary", date: "2026-12-01" },
  { id: 2, title: "Apartment Rent", amount: 18000, type: "expense", category: "Rent", date: "2026-12-02" },
  { id: 3, title: "Grocery & Fruits", amount: 3450, type: "expense", category: "Food", date: "2026-12-03" },
  { id: 4, title: "Metro & Cab Pass", amount: 1650, type: "expense", category: "Transport", date: "2026-12-05" },
  { id: 5, title: "Electricity & Fiber Bill", amount: 2400, type: "expense", category: "Utilities", date: "2026-12-07" },
  { id: 6, title: "UI Design Sprint", amount: 12000, type: "income", category: "Freelance", date: "2026-12-08" },
  { id: 7, title: "Dinner & Movie Night", amount: 1950, type: "expense", category: "Entertainment", date: "2026-12-10" },
  { id: 8, title: "Pharmacy & Checkup", amount: 1280, type: "expense", category: "Health", date: "2026-12-11" }
];

const categoryIcons = {
  Food: Utensils,
  Transport: Car,
  Rent: Home,
  Utilities: CreditCard,
  Entertainment: Film,
  Shopping: ShoppingBag,
  Health: HeartPulse,
  Salary: Briefcase,
  Freelance: TrendingUp,
  Other: MoreHorizontal
};

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function getTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  } catch {
    return DEFAULT_TRANSACTIONS;
  }
}

export default function App() {
  const [transactions, setTransactions] = useState(getTransactions);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("all");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: today()
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      console.error("Unable to save transactions.");
    }
  }, [transactions]);

  const monthlyTransactions = useMemo(() => {
    return transactions.filter(
      item => !selectedMonth || item.date.startsWith(selectedMonth)
    );
  }, [transactions, selectedMonth]);

  const summary = useMemo(() => {
    const income = monthlyTransactions
      .filter(item => item.type === "income")
      .reduce((sum, item) => sum + item.amount, 0);

    const expense = monthlyTransactions
      .filter(item => item.type === "expense")
      .reduce((sum, item) => sum + item.amount, 0);

    return {
      income,
      expense,
      balance: income - expense,
      count: monthlyTransactions.length,
      savings: income ? ((income - expense) / income) * 100 : 0
    };
  }, [monthlyTransactions]);

  const filteredTransactions = useMemo(() => {
    return monthlyTransactions.filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      const matchesType =
        typeFilter === "all" || item.type === typeFilter;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [monthlyTransactions, search, categoryFilter, typeFilter]);

  const categoryData = useMemo(() => {
    const map = {};

    monthlyTransactions.forEach(item => {
      if (item.type === "expense") {
        map[item.category] = (map[item.category] || 0) + item.amount;
      }
    });

    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthlyTransactions]);

  const dailyData = useMemo(() => {
    const map = {};

    monthlyTransactions.forEach(item => {
      if (item.type === "expense") {
        map[item.date] = (map[item.date] || 0) + item.amount;
      }
    });

    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, expense]) => ({
        date: date.slice(8),
        expense
      }));
  }, [monthlyTransactions]);

  const comparisonData = [
    { name: "Income", amount: summary.income },
    { name: "Expenses", amount: summary.expense }
  ];

  const handleChange = e => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addTransaction = e => {
    e.preventDefault();

    const amount = Number(form.amount);

    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: form.title.trim(),
      amount,
      type: form.type,
      category: form.category,
      date: form.date
    };

    setTransactions(prev => [newTransaction, ...prev]);

    setForm({
      title: "",
      amount: "",
      type: "expense",
      category: "Food",
      date: today()
    });

    setShowForm(false);
  };

  const deleteTransaction = id => {
    if (window.confirm("Delete this transaction permanently?")) {
      setTransactions(prev => prev.filter(item => item.id !== id));
    }
  };

  const exportCSV = () => {
    const headers = ["ID", "Title", "Type", "Category", "Amount", "Date"];

    const rows = filteredTransactions.map(item => [
      item.id,
      `"${item.title.replace(/"/g, '""')}"`,
      item.type,
      item.category,
      item.amount,
      item.date
    ]);

    const csv = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `expense-report-${selectedMonth || "all"}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetData = () => {
    if (window.confirm("Reset all transactions to the default sample data?")) {
      setTransactions(DEFAULT_TRANSACTIONS);
    }
  };

  const selectedMonthLabel = selectedMonth
    ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
      })
    : "All time";

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Wallet size={23} />
          </div>
          <div>
            <h2>Monetra</h2>
            <span>PERSONAL FINANCE</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="side-label">MENU</div>

        <nav className="side-nav">
          <a className="side-link active" href="#overview">
            <LayoutDashboard size={19} /> Overview
          </a>
          <a className="side-link" href="#analytics">
            <TrendingUp size={19} /> Analytics
          </a>
          <a className="side-link" href="#transactions">
            <CreditCard size={19} /> Transactions
          </a>
        </nav>

        <div className="side-label side-label-spaced">MANAGE</div>

        <button className="side-link side-button" onClick={() => setShowForm(true)}>
          <Plus size={19} /> Add Transaction
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon"><PiggyBank size={23} /></div>
            <h3>Build better habits.</h3>
            <p>Small savings today can make a big difference tomorrow.</p>
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">U</div>
            <div>
              <strong>My Account</strong>
              <span>Personal Workspace</span>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div className="sidebar-backdrop" onClick={() => setMobileMenu(false)} />
      )}

      {/* MAIN CONTENT */}

      <main className="main-content">

        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu size={22} />
          </button>

          <div className="breadcrumb">Workspace <span>/</span> Overview</div>

          <div className="topbar-right">
            <span className="sync-status"><i /> Data saved locally</span>
            <div className="top-user">U</div>
          </div>
        </header>

        <div className="page-content" id="overview">

          {/* PAGE TITLE */}

          <section className="welcome">
            <div>
              <div className="eyebrow">YOUR FINANCIAL OVERVIEW</div>
              <h1>Manage your <span>money.</span></h1>
              <p>Track spending, monitor income and stay in control of your finances.</p>
            </div>

            <button className="btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={18} /> Add Transaction
            </button>
          </section>

          {/* MONTH FILTER */}

          <section className="period-bar">
            <div>
              <CalendarDays size={17} />
              <span>Showing data for <strong>{selectedMonthLabel}</strong></span>
            </div>

            <div className="period-actions">
              <input
                type="month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                aria-label="Select month"
              />
              <button onClick={() => setSelectedMonth(currentMonth())}>
                This month
              </button>
              <button onClick={() => setSelectedMonth("")}>
                All time
              </button>
            </div>
          </section>

          {/* SUMMARY CARDS */}

          <section className="summary-grid">

            <div className="summary-card balance-card">
              <div className="summary-top">
                <span>Total Balance</span>
                <div className="summary-icon balance-icon"><Wallet size={20} /></div>
              </div>
              <h2>{currency(summary.balance)}</h2>
              <div className="summary-bottom">
                <span className="summary-note">Income minus expenses</span>
                <span className="balance-tag">Net balance</span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-top">
                <span>Total Income</span>
                <div className="summary-icon income-icon"><ArrowDownRight size={20} /></div>
              </div>
              <h2 className="income-text">{currency(summary.income)}</h2>
              <div className="summary-bottom">
                <span className="summary-note">Money received</span>
                <span className="trend-positive"><TrendingUp size={13} /> Income</span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-top">
                <span>Total Expenses</span>
                <div className="summary-icon expense-icon"><ArrowUpRight size={20} /></div>
              </div>
              <h2 className="expense-text">{currency(summary.expense)}</h2>
              <div className="summary-bottom">
                <span className="summary-note">Money spent</span>
                <span className="trend-negative"><TrendingDown size={13} /> Expenses</span>
              </div>
            </div>

            <div className="summary-card">
              <div className="summary-top">
                <span>Savings Rate</span>
                <div className="summary-icon savings-icon"><PiggyBank size={20} /></div>
              </div>
              <h2>{summary.savings.toFixed(1)}%</h2>
              <div className="summary-bottom">
                <span className="summary-note">Based on income</span>
                <span className="balance-tag">{summary.count} entries</span>
              </div>
            </div>

          </section>

          {/* CHARTS */}

          <section className="analytics-section" id="analytics">
            <div className="section-heading">
              <div>
                <div className="eyebrow">FINANCIAL INSIGHTS</div>
                <h2>Analytics overview</h2>
                <p>Understand where your money goes.</p>
              </div>
            </div>

            <div className="charts-grid">

              {/* DONUT CHART */}

              <article className="panel category-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Expenses by category</h3>
                    <p>Spending distribution</p>
                  </div>
                  <span className="chart-badge">DONUT</span>
                </div>

                {categoryData.length > 0 ? (
                  <>
                    <div className="donut-container">
                      <ResponsiveContainer width="100%" height={230}>
                        <PieChart>
                          <Pie
                            data={categoryData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={67}
                            outerRadius={94}
                            paddingAngle={4}
                            stroke="none"
                          >
                            {categoryData.map((entry, index) => (
                              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={value => currency(value)} />
                        </PieChart>
                      </ResponsiveContainer>

                      <div className="donut-center">
                        <span>Total spent</span>
                        <strong>{currency(summary.expense)}</strong>
                      </div>
                    </div>

                    <div className="category-legend">
                      {categoryData.map((item, index) => (
                        <div className="legend-row" key={item.name}>
                          <span className="legend-dot" style={{ background: COLORS[index % COLORS.length] }} />
                          <span className="legend-title">{item.name}</span>
                          <strong>{currency(item.value)}</strong>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="chart-empty">No expense data for this period.</div>
                )}
              </article>

              {/* BAR CHART */}

              <article className="panel comparison-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Income vs expenses</h3>
                    <p>Monthly financial comparison</p>
                  </div>
                  <span className="chart-badge">BAR CHART</span>
                </div>

                <div className="comparison-summary">
                  <div>
                    <span>Income</span>
                    <strong className="income-text">{currency(summary.income)}</strong>
                  </div>
                  <div>
                    <span>Expenses</span>
                    <strong className="expense-text">{currency(summary.expense)}</strong>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={comparisonData} barSize={58}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={value => `₹${value / 1000}k`}
                      fontSize={10}
                    />
                    <Tooltip formatter={value => currency(value)} />
                    <Bar dataKey="amount" radius={[7, 7, 0, 0]}>
                      <Cell fill="#20a47b" />
                      <Cell fill="#e87979" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </article>

              {/* AREA CHART */}

              <article className="panel trend-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Daily spending trend</h3>
                    <p>How your expenses change over time</p>
                  </div>
                  <span className="chart-badge">AREA CHART</span>
                </div>

                {dailyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={dailyData}>
                      <defs>
                        <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6957e8" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#6957e8" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={value => `₹${value}`}
                        fontSize={10}
                      />
                      <Tooltip formatter={value => currency(value)} />
                      <Area
                        type="monotone"
                        dataKey="expense"
                        stroke="#6957e8"
                        strokeWidth={3}
                        fill="url(#expenseGradient)"
                        activeDot={{ r: 6 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="chart-empty">Add expenses to view the spending trend.</div>
                )}
              </article>

            </div>
          </section>

          {/* TRANSACTION TABLE */}

          <section className="panel transaction-panel" id="transactions">

            <div className="transaction-heading">
              <div>
                <div className="eyebrow">YOUR ACTIVITY</div>
                <h2>Recent transactions</h2>
                <p>View and manage your financial activity.</p>
              </div>

              <button className="export-button" onClick={exportCSV} disabled={!filteredTransactions.length}>
                <Download size={16} /> Export CSV
              </button>
            </div>

            <div className="filter-toolbar">
              <div className="search-field">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="All">All categories</option>
                {CATEGORIES.map(category => (
                  <option key={category}>{category}</option>
                ))}
              </select>

              <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                <option value="all">All types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div className="table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>TRANSACTION</th>
                    <th>CATEGORY</th>
                    <th>DATE</th>
                    <th>TYPE</th>
                    <th>AMOUNT</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map(item => {
                    const Icon = categoryIcons[item.category] || MoreHorizontal;

                    return (
                      <tr key={item.id}>
                        <td>
                          <div className="transaction-name">
                            <div className={`transaction-icon ${item.type}`}>
                              <Icon size={18} />
                            </div>
                            <strong>{item.title}</strong>
                          </div>
                        </td>
                        <td><span className="category-chip">{item.category}</span></td>
                        <td className="date-cell">{formatDate(item.date)}</td>
                        <td>
                          <span className={`type-badge ${item.type}`}>
                            {item.type}
                          </span>
                        </td>
                        <td className={`amount-cell ${item.type}`}>
                          {item.type === "income" ? "+" : "-"}{currency(item.amount)}
                        </td>
                        <td>
                          <button
                            className="delete-button"
                            onClick={() => deleteTransaction(item.id)}
                            title="Delete transaction"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredTransactions.length === 0 && (
                <div className="empty-table">
                  <CreditCard size={30} />
                  <strong>No transactions found</strong>
                  <span>Try changing your filters or add a transaction.</span>
                </div>
              )}
            </div>

            <div className="table-footer">
              <span>Showing {filteredTransactions.length} transactions</span>
              <button onClick={resetData}>Reset sample data</button>
            </div>

          </section>

          <footer className="footer">
            <span>© 2026 Monetra Finance</span>
            <span>Manage money. Build your future.</span>
          </footer>

        </div>
      </main>

      {/* ADD TRANSACTION MODAL */}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="transaction-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-heading">
              <div>
                <span className="eyebrow">FINANCIAL RECORD</span>
                <h2>Add transaction</h2>
                <p>Enter the details of your transaction.</p>
              </div>

              <button className="modal-close" onClick={() => setShowForm(false)}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={addTransaction}>

              <div className="transaction-toggle">
                <button
                  type="button"
                  className={form.type === "expense" ? "selected expense-selected" : ""}
                  onClick={() => setForm(prev => ({ ...prev, type: "expense", category: "Food" }))}
                >
                  <ArrowUpRight size={17} /> Expense
                </button>

                <button
                  type="button"
                  className={form.type === "income" ? "selected income-selected" : ""}
                  onClick={() => setForm(prev => ({ ...prev, type: "income", category: "Salary" }))}
                >
                  <ArrowDownRight size={17} /> Income
                </button>
              </div>

              <div className="modal-field">
                <label>Description</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Grocery shopping"
                  required
                />
              </div>

              <div className="modal-field">
                <label>Amount (INR)</label>
                <div className="amount-input">
                  <span>₹</span>
                  <input
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="modal-two-columns">
                <div className="modal-field">
                  <label>Category</label>
                  <select name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.filter(category =>
                      form.type === "income"
                        ? ["Salary", "Freelance", "Other"].includes(category)
                        : !["Salary", "Freelance"].includes(category)
                    ).map(category => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div className="modal-field">
                  <label>Date</label>
                  <input name="date" type="date" value={form.date} onChange={handleChange} required />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Plus size={17} /> Save transaction
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
