// Bank Management System - JavaScript Logic

// Database (Using LocalStorage)
const users = JSON.parse(localStorage.getItem('bankUsers')) || {};
let currentUser = null;

// Initialize Demo Data (Optional - Remove after testing)
function initializeDemoData() {
    if (Object.keys(users).length === 0) {
        const demoUser = {
            username: 'demo',
            password: 'demo123',
            fullName: 'John Doe',
            email: 'john@example.com',
            phone: '9876543210',
            balance: 50000,
            accountNumber: generateAccountNumber(),
            createdDate: new Date().toLocaleDateString(),
            transactions: [
                { type: 'Opening Balance', amount: 50000, date: new Date().toLocaleDateString(), time: new Date().toLocaleTimeString() }
            ]
        };
        users['demo'] = demoUser;
        localStorage.setItem('bankUsers', JSON.stringify(users));
    }
}

// Generate Unique Account Number
function generateAccountNumber() {
    return 'ACC' + Date.now() + Math.floor(Math.random() * 1000);
}

// Generate Current Date-Time
function getCurrentDateTime() {
    const now = new Date();
    return {
        date: now.toLocaleDateString('en-IN'),
        time: now.toLocaleTimeString('en-IN')
    };
}

// Show Alert Message
function showAlert(message, type = 'success') {
    const alertBox = document.getElementById('alertBox');
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    alertBox.appendChild(alert);
    
    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 5000);
}

// Toggle between Login and Register
function toggleAuth() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    loginForm.classList.toggle('active');
    registerForm.classList.toggle('active');
}

// Register New User
function register() {
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const email = document.getElementById('regEmail').value;
    const phone = document.getElementById('regPhone').value;
    const initialDeposit = parseFloat(document.getElementById('initialDeposit').value) || 0;

    // Validation
    if (!username || !password || !email || !phone) {
        showAlert('Please fill all fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showAlert('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters', 'error');
        return;
    }

    if (users[username]) {
        showAlert('Username already exists', 'error');
        return;
    }

    if (initialDeposit < 0) {
        showAlert('Initial deposit cannot be negative', 'error');
        return;
    }

    // Create new user
    const newUser = {
        username: username,
        password: password,
        fullName: username,
        email: email,
        phone: phone,
        balance: initialDeposit,
        accountNumber: generateAccountNumber(),
        createdDate: new Date().toLocaleDateString('en-IN'),
        transactions: []
    };

    if (initialDeposit > 0) {
        newUser.transactions.push({
            type: 'Opening Balance',
            amount: initialDeposit,
            date: new Date().toLocaleDateString('en-IN'),
            time: new Date().toLocaleTimeString('en-IN')
        });
    }

    users[username] = newUser;
    localStorage.setItem('bankUsers', JSON.stringify(users));

    showAlert('Account created successfully! Please login.', 'success');
    
    // Clear form
    document.getElementById('regUsername').value = '';
    document.getElementById('regPassword').value = '';
    document.getElementById('regConfirmPassword').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPhone').value = '';
    document.getElementById('initialDeposit').value = '';

    // Switch to login
    toggleAuth();
}

// Login User
function login() {
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        showAlert('Please enter username and password', 'error');
        return;
    }

    if (!users[username]) {
        showAlert('Username not found', 'error');
        return;
    }

    if (users[username].password !== password) {
        showAlert('Incorrect password', 'error');
        return;
    }

    // Successful login
    currentUser = {
        username: username,
        ...users[username]
    };

    showAlert(`Welcome back, ${currentUser.fullName}!`, 'success');
    
    // Clear login form
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';

    // Switch to dashboard
    switchToDashboard();
}

// Switch to Dashboard
function switchToDashboard() {
    document.getElementById('authSection').classList.remove('active');
    document.getElementById('dashboardSection').classList.add('active');
    updateDashboard();
}

// Update Dashboard Display
function updateDashboard() {
    document.getElementById('userName').textContent = currentUser.fullName;
    document.getElementById('balanceDisplay').textContent = currentUser.balance.toFixed(2);
    document.getElementById('accountNumberDisplay').textContent = currentUser.accountNumber;
    document.getElementById('fullNameDisplay').textContent = currentUser.fullName;
    document.getElementById('emailDisplay').textContent = currentUser.email;
    document.getElementById('phoneDisplay').textContent = currentUser.phone;

    displayTransactions();
    updateAccountSummary();
}

// Display Transactions
function displayTransactions() {
    const transactionList = document.getElementById('transactionList');
    
    if (!currentUser.transactions || currentUser.transactions.length === 0) {
        transactionList.innerHTML = '<p class="no-transactions">No transactions yet</p>';
        return;
    }

    transactionList.innerHTML = '';
    
    // Sort transactions by date (latest first)
    const sortedTransactions = [...currentUser.transactions].reverse();
    
    sortedTransactions.forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction-item';

        const amountClass = transaction.type === 'Deposit' || transaction.type === 'Transfer Received' || transaction.type === 'Opening Balance' ? 'credit' : 'debit';
        const amountSymbol = amountClass === 'credit' ? '+' : '-';

        item.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-type">${transaction.type}</div>
                <div class="transaction-date">${transaction.date} ${transaction.time}</div>
            </div>
            <div class="transaction-amount ${amountClass}">
                ${amountSymbol}₹ ${Math.abs(transaction.amount).toFixed(2)}
            </div>
        `;
        
        transactionList.appendChild(item);
    });
}

// Update Account Summary
function updateAccountSummary() {
    const transactionCount = currentUser.transactions.length;
    const totalDeposited = currentUser.transactions
        .filter(t => t.type === 'Deposit' || t.type === 'Opening Balance' || t.type === 'Transfer Received')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalWithdrawn = currentUser.transactions
        .filter(t => t.type === 'Withdrawal' || t.type === 'Transfer Sent')
        .reduce((sum, t) => sum + t.amount, 0);

    const summary = `
        <strong>Account Holder:</strong> ${currentUser.fullName}<br>
        <strong>Account Number:</strong> ${currentUser.accountNumber}<br>
        <strong>Account Created:</strong> ${currentUser.createdDate}<br>
        <strong>Total Transactions:</strong> ${transactionCount}<br>
        <strong>Total Deposited:</strong> ₹ ${totalDeposited.toFixed(2)}<br>
        <strong>Total Withdrawn:</strong> ₹ ${totalWithdrawn.toFixed(2)}<br>
        <strong>Current Balance:</strong> ₹ ${currentUser.balance.toFixed(2)}
    `;
    
    document.getElementById('accountSummary').innerHTML = summary;
}

// Check Balance
function checkBalance() {
    const message = `Your current balance is: ₹ ${currentUser.balance.toFixed(2)}`;
    document.getElementById('balanceMessage').textContent = message;
    showAlert(message, 'info');
}

// Deposit Money
function deposit() {
    const amount = parseFloat(document.getElementById('depositAmount').value);

    if (!amount || amount <= 0) {
        showAlert('Please enter a valid amount', 'error');
        return;
    }

    currentUser.balance += amount;
    const dateTime = getCurrentDateTime();
    
    currentUser.transactions.push({
        type: 'Deposit',
        amount: amount,
        date: dateTime.date,
        time: dateTime.time
    });

    // Update in localStorage
    users[currentUser.username] = currentUser;
    localStorage.setItem('bankUsers', JSON.stringify(users));

    showAlert(`₹ ${amount.toFixed(2)} deposited successfully!`, 'success');
    document.getElementById('depositAmount').value = '';
    
    updateDashboard();
}

// Withdraw Money
function withdraw() {
    const amount = parseFloat(document.getElementById('withdrawAmount').value);

    if (!amount || amount <= 0) {
        showAlert('Please enter a valid amount', 'error');
        return;
    }

    if (amount > currentUser.balance) {
        showAlert('Insufficient balance!', 'error');
        return;
    }

    currentUser.balance -= amount;
    const dateTime = getCurrentDateTime();
    
    currentUser.transactions.push({
        type: 'Withdrawal',
        amount: amount,
        date: dateTime.date,
        time: dateTime.time
    });

    // Update in localStorage
    users[currentUser.username] = currentUser;
    localStorage.setItem('bankUsers', JSON.stringify(users));

    showAlert(`₹ ${amount.toFixed(2)} withdrawn successfully!`, 'success');
    document.getElementById('withdrawAmount').value = '';
    
    updateDashboard();
}

// Transfer Money
function transfer() {
    const recipientAccount = document.getElementById('transferAccountNumber').value;
    const amount = parseFloat(document.getElementById('transferAmount').value);

    if (!recipientAccount || !amount || amount <= 0) {
        showAlert('Please enter recipient account and valid amount', 'error');
        return;
    }

    if (amount > currentUser.balance) {
        showAlert('Insufficient balance for transfer!', 'error');
        return;
    }

    // Find recipient
    let recipientFound = false;
    for (let username in users) {
        if (users[username].accountNumber === recipientAccount) {
            recipientFound = true;
            const recipient = users[username];

            // Deduct from sender
            currentUser.balance -= amount;
            const dateTime = getCurrentDateTime();
            
            currentUser.transactions.push({
                type: 'Transfer Sent',
                amount: amount,
                date: dateTime.date,
                time: dateTime.time,
                recipient: recipientAccount
            });

            // Add to recipient
            recipient.balance += amount;
            recipient.transactions.push({
                type: 'Transfer Received',
                amount: amount,
                date: dateTime.date,
                time: dateTime.time,
                sender: currentUser.accountNumber
            });

            // Update localStorage
            users[currentUser.username] = currentUser;
            users[username] = recipient;
            localStorage.setItem('bankUsers', JSON.stringify(users));

            showAlert(`₹ ${amount.toFixed(2)} transferred successfully to ${recipientAccount}!`, 'success');
            document.getElementById('transferAccountNumber').value = '';
            document.getElementById('transferAmount').value = '';
            
            updateDashboard();
            break;
        }
    }

    if (!recipientFound) {
        showAlert('Recipient account not found!', 'error');
    }
}

// Logout
function logout() {
    currentUser = null;
    document.getElementById('dashboardSection').classList.remove('active');
    document.getElementById('authSection').classList.add('active');
    
    // Clear dashboard
    document.getElementById('balanceMessage').textContent = '';
    
    showAlert('You have been logged out successfully!', 'success');
}

// Initialize on Page Load
window.addEventListener('load', function() {
    initializeDemoData();
});
