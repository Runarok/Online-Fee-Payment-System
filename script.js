// ============================================================================
// STORAGE AND SESSION MANAGEMENT
// ============================================================================

// Initialize localStorage with default data
function initializeStorage() {
  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([]))
  }
  if (!localStorage.getItem("feeRecords")) {
    localStorage.setItem("feeRecords", JSON.stringify([]))
  }
}

// Get user from sessionStorage (current logged-in user)
function getCurrentUser() {
  const user = sessionStorage.getItem("currentUser")
  return user ? JSON.parse(user) : null
}

// Set current user in sessionStorage
function setCurrentUser(user) {
  sessionStorage.setItem("currentUser", JSON.stringify(user))
}

// Get all users from localStorage
function getAllUsers() {
  return JSON.parse(localStorage.getItem("users") || "[]")
}

// Save users to localStorage
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users))
}

// Get all fee records
function getAllFeeRecords() {
  return JSON.parse(localStorage.getItem("feeRecords") || "[]")
}

// Save fee records
function saveFeeRecords(records) {
  localStorage.setItem("feeRecords", JSON.stringify(records))
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

// Login functionality
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault()
  const email = document.getElementById("loginEmail").value
  const password = document.getElementById("loginPassword").value

  const users = getAllUsers()
  const user = users.find((u) => u.email === email && u.password === password)

  if (user) {
    setCurrentUser(user)
    if (user.role === "admin") {
      document.getElementById("authContainer").classList.add("hidden")
      document.getElementById("adminDashboard").classList.remove("hidden")
      initializeAdminDashboard()
    } else {
      document.getElementById("authContainer").classList.add("hidden")
      document.getElementById("studentDashboard").classList.remove("hidden")
      initializeStudentDashboard()
    }
  } else {
    alert("Invalid email or password")
  }
})

// Signup functionality
document.getElementById("signupForm").addEventListener("submit", (e) => {
  e.preventDefault()
  const name = document.getElementById("signupName").value
  const email = document.getElementById("signupEmail").value
  const role = document.getElementById("signupRole").value
  const password = document.getElementById("signupPassword").value
  const rollNumber = document.getElementById("signupRollNumber").value || ""
  const studentClass = document.getElementById("signupClass").value || ""

  const users = getAllUsers()

  // Check if user already exists
  if (users.find((u) => u.email === email)) {
    alert("Email already registered")
    return
  }

  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    role,
    password,
    rollNumber,
    class: studentClass,
    registrationDate: new Date().toLocaleDateString(),
  }

  users.push(newUser)
  saveUsers(users)

  alert("Signup successful! Please login.")
  switchAuthPage("login")
  document.getElementById("loginForm").reset()
  document.getElementById("signupForm").reset()
})

// Toggle between login and signup pages
document.getElementById("toSignupBtn").addEventListener("click", (e) => {
  e.preventDefault()
  switchAuthPage("signup")
})

document.getElementById("toLoginBtn").addEventListener("click", (e) => {
  e.preventDefault()
  switchAuthPage("login")
})

function switchAuthPage(page) {
  document.querySelectorAll(".auth-page").forEach((p) => p.classList.remove("active"))
  if (page === "login") {
    document.getElementById("loginPage").classList.add("active")
  } else {
    document.getElementById("signupPage").classList.add("active")
  }
}

// Show/hide roll number and class fields based on role
document.getElementById("signupRole").addEventListener("change", function () {
  const rollGroup = document.getElementById("rollNumberGroup")
  const classGroup = document.getElementById("classGroup")
  if (this.value === "student") {
    rollGroup.style.display = "block"
    classGroup.style.display = "block"
  } else {
    rollGroup.style.display = "none"
    classGroup.style.display = "none"
  }
})

// Logout functionality
document.getElementById("logoutAdminBtn")?.addEventListener("click", logout)
document.getElementById("logoutStudentBtn")?.addEventListener("click", logout)

function logout() {
  sessionStorage.removeItem("currentUser")
  document.getElementById("authContainer").classList.remove("hidden")
  document.getElementById("adminDashboard").classList.add("hidden")
  document.getElementById("studentDashboard").classList.add("hidden")
  document.getElementById("loginForm").reset()
  switchAuthPage("login")
}

// ============================================================================
// ADMIN DASHBOARD
// ============================================================================

function initializeAdminDashboard() {
  const user = getCurrentUser()
  document.getElementById("adminWelcome").textContent = `Welcome, ${user.name}!`
  updateAdminStats()
  renderStudentsList()
  setupAdminNavigation()
  setupAdminForms()
}

function setupAdminNavigation() {
  document.querySelectorAll(".nav-btn[data-page]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const page = this.getAttribute("data-page")
      switchDashboardPage("admin", page)
    })
  })
}

function switchDashboardPage(role, page) {
  // Hide all pages
  document.querySelectorAll(".dashboard-page").forEach((p) => {
    p.classList.remove("active")
  })

  // Show selected page
  document.getElementById(page).classList.add("active")

  // Update active nav button
  document.querySelectorAll(".nav-btn[data-page]").forEach((btn) => {
    btn.classList.remove("active")
    if (btn.getAttribute("data-page") === page) {
      btn.classList.add("active")
    }
  })

  // Refresh data on page switch
  if (page === "viewFees") {
    renderFeeRecordsTable()
  } else if (page === "students") {
    renderStudentsList()
  } else if (page === "adminDash") {
    updateAdminStats()
  }
}

function setupAdminForms() {
  // Add fee record
  document.getElementById("addFeeForm").addEventListener("submit", function (e) {
    e.preventDefault()

    const feeRecord = {
      id: Date.now().toString(),
      name: document.getElementById("feeStudentName").value,
      rollNumber: document.getElementById("feeRollNumber").value,
      class: document.getElementById("feeClass").value,
      feeType: document.getElementById("feeType").value,
      amountDue: Number.parseFloat(document.getElementById("amountDue").value),
      amountPaid: Number.parseFloat(document.getElementById("amountPaid").value),
      createdDate: new Date().toLocaleDateString(),
    }

    const records = getAllFeeRecords()
    records.push(feeRecord)
    saveFeeRecords(records)

    alert("Fee record added successfully")
    this.reset()
    document.getElementById("navViewFees").click()
  })
}

function updateAdminStats() {
  const records = getAllFeeRecords()
  const users = getAllUsers().filter((u) => u.role === "student")

  let totalDue = 0
  let totalPaid = 0
  let totalPending = 0

  records.forEach((record) => {
    totalDue += record.amountDue
    totalPaid += record.amountPaid
    if (record.amountPaid < record.amountDue) {
      totalPending++
    }
  })

  document.getElementById("totalStudents").textContent = users.length
  document.getElementById("totalPending").textContent = totalPending
  document.getElementById("totalDue").textContent = "₹" + totalDue.toFixed(2)
  document.getElementById("totalCollected").textContent = "₹" + totalPaid.toFixed(2)
}

function renderFeeRecordsTable() {
  const records = getAllFeeRecords()
  const searchTerm = document.getElementById("searchFees").value.toLowerCase()
  const statusFilter = document.getElementById("filterStatus").value

  const filteredRecords = records.filter((record) => {
    const matchSearch =
      record.name.toLowerCase().includes(searchTerm) || record.rollNumber.toLowerCase().includes(searchTerm)
    const balance = record.amountDue - record.amountPaid
    const status = balance === 0 ? "Paid" : "Pending"
    const matchStatus = !statusFilter || status === statusFilter
    return matchSearch && matchStatus
  })

  const tbody = document.getElementById("feesTableBody")
  tbody.innerHTML = ""

  filteredRecords.forEach((record) => {
    const balance = record.amountDue - record.amountPaid
    const status = balance === 0 ? "Paid" : "Pending"
    const statusClass = status === "Paid" ? "text-success" : "text-danger"

    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${record.name}</td>
            <td>${record.rollNumber}</td>
            <td>${record.class}</td>
            <td>${record.feeType}</td>
            <td>₹${record.amountDue.toFixed(2)}</td>
            <td>₹${record.amountPaid.toFixed(2)}</td>
            <td>₹${balance.toFixed(2)}</td>
            <td><span class="${statusClass}">${status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit-btn" onclick="editFeeRecord('${record.id}')">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteFeeRecord('${record.id}')">Delete</button>
                </div>
            </td>
        `
    tbody.appendChild(row)
  })
}

function editFeeRecord(recordId) {
  const records = getAllFeeRecords()
  const record = records.find((r) => r.id === recordId)

  if (record) {
    document.getElementById("editAmountDue").value = record.amountDue
    document.getElementById("editAmountPaid").value = record.amountPaid
    document.getElementById("editFeeModal").classList.remove("hidden")

    // Handle save
    document.getElementById("saveEditBtn").onclick = () => {
      record.amountDue = Number.parseFloat(document.getElementById("editAmountDue").value)
      record.amountPaid = Number.parseFloat(document.getElementById("editAmountPaid").value)
      saveFeeRecords(records)
      document.getElementById("editFeeModal").classList.add("hidden")
      renderFeeRecordsTable()
      updateAdminStats()
    }
  }
}

function deleteFeeRecord(recordId) {
  if (confirm("Are you sure you want to delete this fee record?")) {
    let records = getAllFeeRecords()
    records = records.filter((r) => r.id !== recordId)
    saveFeeRecords(records)
    renderFeeRecordsTable()
    updateAdminStats()
  }
}

function renderStudentsList() {
  const users = getAllUsers().filter((u) => u.role === "student")
  const tbody = document.getElementById("studentsTableBody")
  tbody.innerHTML = ""

  users.forEach((user) => {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.rollNumber || "-"}</td>
            <td>${user.class || "-"}</td>
            <td>${user.registrationDate}</td>
        `
    tbody.appendChild(row)
  })
}

// Sort table functionality
function sortTable(tableId, columnIndex) {
  const table = document.getElementById(tableId)
  const tbody = table.querySelector("tbody")
  const rows = Array.from(tbody.querySelectorAll("tr"))

  rows.sort((a, b) => {
    const aVal = a.cells[columnIndex].textContent.trim()
    const bVal = b.cells[columnIndex].textContent.trim()
    return aVal.localeCompare(bVal, undefined, { numeric: true })
  })

  tbody.innerHTML = ""
  rows.forEach((row) => tbody.appendChild(row))
}

// Search and filter functionality
document.getElementById("searchFees")?.addEventListener("input", renderFeeRecordsTable)
document.getElementById("filterStatus")?.addEventListener("change", renderFeeRecordsTable)

// Modal close functionality
document.querySelectorAll(".modal-close").forEach((btn) => {
  btn.addEventListener("click", function () {
    this.closest(".modal").classList.add("hidden")
  })
})

document.querySelectorAll(".modal-close-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    this.closest(".modal").classList.add("hidden")
  })
})

// ============================================================================
// STUDENT DASHBOARD
// ============================================================================

function initializeStudentDashboard() {
  const user = getCurrentUser()
  document.getElementById("studentWelcome").textContent = `Welcome, ${user.name}!`
  setupStudentNavigation()
  setupStudentForms()
  updateStudentStats()
  renderStudentFees()
  populateProfileForm()
}

function setupStudentNavigation() {
  document.querySelectorAll("#studentDashboard .nav-btn[data-page]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const page = this.getAttribute("data-page")
      switchStudentPage(page)
    })
  })
}

function switchStudentPage(page) {
  document.querySelectorAll(".dashboard-page").forEach((p) => p.classList.remove("active"))
  document.getElementById(page).classList.add("active")

  document.querySelectorAll("#studentDashboard .nav-btn[data-page]").forEach((btn) => {
    btn.classList.remove("active")
    if (btn.getAttribute("data-page") === page) {
      btn.classList.add("active")
    }
  })

  if (page === "receipt") {
    populateReceiptData()
  } else if (page === "feeDetails") {
    renderStudentFees()
  }
}

function getStudentFeeRecords() {
  const user = getCurrentUser()
  const records = getAllFeeRecords()
  return records.filter((r) => r.name === user.name && r.rollNumber === user.rollNumber)
}

function updateStudentStats() {
  const records = getStudentFeeRecords()

  let totalDue = 0
  let totalPaid = 0

  records.forEach((record) => {
    totalDue += record.amountDue
    totalPaid += record.amountPaid
  })

  const balance = totalDue - totalPaid
  const status = balance === 0 ? "Paid" : "Pending"

  document.getElementById("studentTotalDue").textContent = "₹" + totalDue.toFixed(2)
  document.getElementById("studentTotalPaid").textContent = "₹" + totalPaid.toFixed(2)
  document.getElementById("studentBalance").textContent = "₹" + balance.toFixed(2)
  document.getElementById("studentStatus").textContent = status
  document.getElementById("paymentBalance").textContent = "₹" + balance.toFixed(2)
}

function renderStudentFees() {
  const records = getStudentFeeRecords()
  const tbody = document.getElementById("studentFeesBody")
  tbody.innerHTML = ""

  records.forEach((record) => {
    const balance = record.amountDue - record.amountPaid
    const status = balance === 0 ? "Paid" : "Pending"
    const statusClass = status === "Paid" ? "text-success" : "text-danger"

    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${record.feeType}</td>
            <td>₹${record.amountDue.toFixed(2)}</td>
            <td>₹${record.amountPaid.toFixed(2)}</td>
            <td>₹${balance.toFixed(2)}</td>
            <td><span class="${statusClass}">${status}</span></td>
        `
    tbody.appendChild(row)
  })
}

function setupStudentForms() {
  // Payment form
  document.getElementById("paymentForm").addEventListener("submit", (e) => {
    e.preventDefault()

    const amount = Number.parseFloat(document.getElementById("paymentAmount").value)
    const method = document.getElementById("paymentMethod").value
    const totalBalance = Number.parseFloat(document.getElementById("paymentBalance").textContent.replace("₹", ""))

    if (amount <= 0) {
      alert("Please enter a valid amount")
      return
    }

    if (amount > totalBalance) {
      alert("Payment amount cannot exceed outstanding balance")
      return
    }

    // Show confirmation modal
    document.getElementById("confirmAmount").textContent = "₹" + amount.toFixed(2)
    document.getElementById("paymentModal").classList.remove("hidden")

    document.getElementById("confirmPaymentBtn").onclick = function () {
      // Process payment
      const records = getStudentFeeRecords()
      let remainingAmount = amount

      for (const record of records) {
        if (remainingAmount <= 0) break

        const balance = record.amountDue - record.amountPaid
        if (balance > 0) {
          const paymentForThisRecord = Math.min(balance, remainingAmount)
          record.amountPaid += paymentForThisRecord
          remainingAmount -= paymentForThisRecord
        }
      }

      saveFeeRecords(getAllFeeRecords())
      document.getElementById("paymentModal").classList.add("hidden")
      alert("Payment successful! Amount paid: ₹" + amount.toFixed(2))
      this.onclick = null
      document.getElementById("paymentForm").reset()
      updateStudentStats()
      renderStudentFees()
    }
  })

  // Profile form
  document.getElementById("profileForm")?.addEventListener("submit", (e) => {
    e.preventDefault()

    const user = getCurrentUser()
    user.name = document.getElementById("profileName").value
    user.rollNumber = document.getElementById("profileRoll").value
    user.class = document.getElementById("profileClass").value

    const users = getAllUsers()
    const userIndex = users.findIndex((u) => u.id === user.id)
    users[userIndex] = user
    saveUsers(users)
    setCurrentUser(user)

    alert("Profile updated successfully")
  })
}

function populateProfileForm() {
  const user = getCurrentUser()
  document.getElementById("profileName").value = user.name
  document.getElementById("profileEmail").value = user.email
  document.getElementById("profileRoll").value = user.rollNumber || ""
  document.getElementById("profileClass").value = user.class || ""
}

function populateReceiptData() {
  const user = getCurrentUser()
  const records = getStudentFeeRecords()

  let totalDue = 0
  let totalPaid = 0

  records.forEach((record) => {
    totalDue += record.amountDue
    totalPaid += record.amountPaid
  })

  const balance = totalDue - totalPaid
  const status = balance === 0 ? "Paid" : "Pending"

  document.getElementById("receiptName").textContent = user.name
  document.getElementById("receiptRoll").textContent = user.rollNumber || "-"
  document.getElementById("receiptClass").textContent = user.class || "-"
  document.getElementById("receiptAmountDue").textContent = "₹" + totalDue.toFixed(2)
  document.getElementById("receiptAmountPaid").textContent = "₹" + totalPaid.toFixed(2)
  document.getElementById("receiptBalance").textContent = "₹" + balance.toFixed(2)
  document.getElementById("receiptStatus").textContent = status
  document.getElementById("receiptDate").textContent = new Date().toLocaleDateString()

  // Populate fee details
  let feesList = ""
  records.forEach((record) => {
    feesList += `
            <div class="receipt-row">
                <span>${record.feeType}</span>
                <span>₹${record.amountDue.toFixed(2)}</span>
            </div>
        `
  })
  document.getElementById("receiptFeesList").innerHTML = feesList
}

// Download/Print receipt
document.getElementById("downloadReceiptBtn")?.addEventListener("click", () => {
  const printWindow = window.open("", "", "height=600,width=800")
  const receiptHTML = document.getElementById("receiptContent").innerHTML
  printWindow.document.write("<html><head><title>Fee Receipt</title>")
  printWindow.document.write("<style>")
  printWindow.document.write("body { font-family: Arial, sans-serif; margin: 20px; }")
  printWindow.document.write(".receipt-container { max-width: 600px; }")
  printWindow.document.write("</style>")
  printWindow.document.write("</head><body>")
  printWindow.document.write(receiptHTML)
  printWindow.document.write("</body></html>")
  printWindow.document.close()
  printWindow.print()
})

// Cancel payment modal
document.getElementById("cancelPaymentBtn")?.addEventListener("click", () => {
  document.getElementById("paymentModal").classList.add("hidden")
})

// Initialize app on load
document.addEventListener("DOMContentLoaded", () => {
  initializeStorage()
})
