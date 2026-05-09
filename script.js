// Employee data storage
let employees = [];
let editingIndex = -1;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  loadEmployees();
  setupEventListeners();
  updateDashboard();
});

// Load employees from localStorage
function loadEmployees() {
  const data = localStorage.getItem('employees');
  employees = data ? JSON.parse(data) : [];
}

// Save employees to localStorage
function saveEmployees() {
  localStorage.setItem('employees', JSON.stringify(employees));
}

// Setup event listeners
function setupEventListeners() {
  // Navigation
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      const pageId = item.getAttribute('data-page');
      const pages = document.querySelectorAll('.page');
      pages.forEach(page => page.classList.remove('active'));
      document.getElementById(pageId).classList.add('active');
      
      // Update page title
      const pageTitle = item.querySelector('span').textContent;
      document.getElementById('pageTitle').textContent = pageTitle;
    });
  });

  // Modal controls
  const modal = document.getElementById('employeeModal');
  const closeBtn = document.querySelector('.close');
  const addEmployeeBtn = document.getElementById('addEmployeeBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const employeeForm = document.getElementById('employeeForm');

  addEmployeeBtn.addEventListener('click', openAddModal);
  closeBtn.addEventListener('click', closeModal);
  cancelBtn.addEventListener('click', closeModal);
  employeeForm.addEventListener('submit', handleFormSubmit);

  // Excel operations
  document.getElementById('importExcelBtn').addEventListener('click', importExcel);
  document.getElementById('exportExcelBtn').addEventListener('click', exportExcel);
  document.getElementById('excelFile').addEventListener('change', handleExcelUpload);

  // Report buttons
  document.getElementById('employeeReportBtn').addEventListener('click', generateEmployeeReport);
  document.getElementById('statusReportBtn').addEventListener('click', generateStatusReport);
  document.getElementById('irReportBtn').addEventListener('click', generateIRReport);

  // Close modal when clicking outside
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });
}

// Open add employee modal
function openAddModal() {
  editingIndex = -1;
  document.getElementById('modalTitle').textContent = 'Add Employee';
  document.getElementById('employeeForm').reset();
  document.getElementById('sno').value = employees.length + 1;
  document.getElementById('date').valueAsDate = new Date();
  document.getElementById('employeeModal').classList.add('show');
}

// Open edit employee modal
function openEditModal(index) {
  editingIndex = index;
  const employee = employees[index];
  
  document.getElementById('modalTitle').textContent = 'Edit Employee';
  document.getElementById('sno').value = index + 1;
  document.getElementById('date').value = employee.date;
  document.getElementById('name').value = employee.name;
  document.getElementById('phone').value = employee.phone;
  document.getElementById('email').value = employee.email;
  document.getElementById('irAmount').value = employee.irAmount;
  document.getElementById('joined').value = employee.joined;
  document.getElementById('status').value = employee.status;
  
  document.getElementById('employeeModal').classList.add('show');
}

// Close modal
function closeModal() {
  document.getElementById('employeeModal').classList.remove('show');
}

// Handle form submission
function handleFormSubmit(e) {
  e.preventDefault();
  
  const employee = {
    date: document.getElementById('date').value,
    name: document.getElementById('name').value,
    phone: document.getElementById('phone').value,
    email: document.getElementById('email').value,
    irAmount: parseFloat(document.getElementById('irAmount').value),
    joined: document.getElementById('joined').value,
    status: document.getElementById('status').value
  };

  if (editingIndex === -1) {
    employees.push(employee);
  } else {
    employees[editingIndex] = employee;
  }

  saveEmployees();
  closeModal();
  renderEmployeeTable();
  updateDashboard();
}

// Delete employee
function deleteEmployee(index) {
  if (confirm('Are you sure you want to delete this employee?')) {
    employees.splice(index, 1);
    saveEmployees();
    renderEmployeeTable();
    updateDashboard();
  }
}

// Render employee table
function renderEmployeeTable() {
  const tbody = document.getElementById('employeeTableBody');
  
  if (employees.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="no-data">No employees added yet. Click "Add Employee" to get started.</td></tr>';
    return;
  }

  tbody.innerHTML = employees.map((emp, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${formatDate(emp.date)}</td>
      <td>${emp.name}</td>
      <td>${emp.phone}</td>
      <td>${emp.email}</td>
      <td>₹${emp.irAmount.toLocaleString()}</td>
      <td>${formatDate(emp.joined)}</td>
      <td><span class="status-badge ${emp.status}">${emp.status}</span></td>
      <td>
        <div class="actions-cell">
          <button class="btn-sm btn-edit" onclick="openEditModal(${index})" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="btn-sm btn-delete" onclick="deleteEmployee(${index})" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Update dashboard
function updateDashboard() {
  const total = employees.length;
  const active = employees.filter(e => e.status === 'Active').length;
  const dropped = employees.filter(e => e.status === 'Dropped').length;
  const pending = employees.filter(e => e.status === 'Pending').length;

  document.getElementById('totalEmployees').textContent = total;
  document.getElementById('activeEmployees').textContent = active;
  document.getElementById('droppedEmployees').textContent = dropped;
  document.getElementById('pendingEmployees').textContent = pending;

  renderCharts();
}

// Render charts
function renderCharts() {
  renderStatusChart();
  renderIRChart();
  renderTrendChart();
}

// Render status distribution chart
function renderStatusChart() {
  const ctx = document.getElementById('statusChart');
  const active = employees.filter(e => e.status === 'Active').length;
  const dropped = employees.filter(e => e.status === 'Dropped').length;
  const pending = employees.filter(e => e.status === 'Pending').length;

  if (window.statusChartInstance) {
    window.statusChartInstance.destroy();
  }

  window.statusChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Active', 'Dropped', 'Pending'],
      datasets: [{
        data: [active, dropped, pending],
        backgroundColor: ['#2ecc71', '#e74c3c', '#f39c12'],
        borderColor: '#fff',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });
}

// Render IR Amount distribution chart
function renderIRChart() {
  const ctx = document.getElementById('irChart');
  
  // Get top 5 employees by IR amount
  const topEmployees = employees
    .slice()
    .sort((a, b) => b.irAmount - a.irAmount)
    .slice(0, 5);

  if (window.irChartInstance) {
    window.irChartInstance.destroy();
  }

  window.irChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: topEmployees.map(e => e.name),
      datasets: [{
        label: 'IR Amount (₹)',
        data: topEmployees.map(e => e.irAmount),
        backgroundColor: '#3498db',
        borderColor: '#2980b9',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      indexAxis: 'y',
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { beginAtZero: true }
      }
    }
  });
}

// Render IR Amount trend chart
function renderTrendChart() {
  const ctx = document.getElementById('trendChart');
  
  // Group by joined month and calculate cumulative IR amount
  const monthlyData = {};
  let cumulative = 0;
  
  employees
    .sort((a, b) => new Date(a.joined) - new Date(b.joined))
    .forEach(emp => {
      const date = new Date(emp.joined);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = 0;
      }
      monthlyData[monthKey] += emp.irAmount;
      cumulative += emp.irAmount;
    });

  if (window.trendChartInstance) {
    window.trendChartInstance.destroy();
  }

  const labels = Object.keys(monthlyData);
  const data = [];
  let sum = 0;
  Object.values(monthlyData).forEach(val => {
    sum += val;
    data.push(sum);
  });

  window.trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels.length > 0 ? labels : ['No Data'],
      datasets: [{
        label: 'Cumulative IR Amount (₹)',
        data: data.length > 0 ? data : [0],
        borderColor: '#3498db',
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#3498db',
        pointBorderColor: '#fff',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { position: 'bottom' }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}

// Excel Import
function importExcel() {
  document.getElementById('excelFile').click();
}

function handleExcelUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = new Uint8Array(event.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet);

      employees = jsonData.map(row => ({
        date: row.Date || row.date || new Date().toISOString().split('T')[0],
        name: row.Name || row.name || '',
        phone: row['Phone No.'] || row['Phone No'] || row.phone || '',
        email: row.Email || row.email || '',
        irAmount: parseFloat(row['IR Amount'] || row.irAmount || 0),
        joined: row.Joined || row.joined || new Date().toISOString().split('T')[0],
        status: row.Status || row.status || 'Pending'
      }));

      saveEmployees();
      renderEmployeeTable();
      updateDashboard();
      alert('Employees imported successfully!');
    } catch (error) {
      alert('Error importing Excel: ' + error.message);
    }
  };
  reader.readAsArrayBuffer(file);
}

// Excel Export
function exportExcel() {
  if (employees.length === 0) {
    alert('No employees to export!');
    return;
  }

  const data = employees.map((emp, index) => ({
    'S. No.': index + 1,
    'Date': emp.date,
    'Name': emp.name,
    'Phone No.': emp.phone,
    'Email': emp.email,
    'IR Amount': emp.irAmount,
    'Joined': emp.joined,
    'Status': emp.status
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Employees');
  XLSX.writeFile(wb, 'employees.xlsx');
}

// Generate reports
function generateEmployeeReport() {
  let html = '<html><head><style>';
  html += 'body { font-family: Arial; margin: 20px; }';
  html += 'h1 { color: #2c3e50; }';
  html += 'table { width: 100%; border-collapse: collapse; margin-top: 20px; }';
  html += 'th, td { border: 1px solid #bdc3c7; padding: 10px; text-align: left; }';
  html += 'th { background-color: #3498db; color: white; }';
  html += 'tr:nth-child(even) { background-color: #ecf0f1; }';
  html += '.date { text-align: right; }';
  html += '</style></head><body>';
  html += '<h1>Employee Report</h1>';
  html += '<p class="date">Generated on: ' + new Date().toLocaleDateString() + '</p>';
  html += '<p>Total Employees: ' + employees.length + '</p>';
  html += '<table><thead><tr>';
  html += '<th>S. No.</th><th>Date</th><th>Name</th><th>Phone</th><th>Email</th><th>IR Amount</th><th>Joined</th><th>Status</th>';
  html += '</tr></thead><tbody>';
  
  employees.forEach((emp, index) => {
    html += '<tr><td>' + (index + 1) + '</td><td>' + formatDate(emp.date) + '</td><td>' + emp.name + '</td>';
    html += '<td>' + emp.phone + '</td><td>' + emp.email + '</td><td>₹' + emp.irAmount.toLocaleString() + '</td>';
    html += '<td>' + formatDate(emp.joined) + '</td><td>' + emp.status + '</td></tr>';
  });
  
  html += '</tbody></table></body></html>';
  downloadReport(html, 'employee-report.html');
}

function generateStatusReport() {
  const active = employees.filter(e => e.status === 'Active').length;
  const dropped = employees.filter(e => e.status === 'Dropped').length;
  const pending = employees.filter(e => e.status === 'Pending').length;
  
  let html = '<html><head><style>';
  html += 'body { font-family: Arial; margin: 20px; }';
  html += 'h1 { color: #2c3e50; }';
  html += '.stat { margin: 20px 0; padding: 15px; border-left: 5px solid #3498db; background-color: #ecf0f1; }';
  html += '.stat h2 { margin: 0 0 10px 0; }';
  html += '</style></head><body>';
  html += '<h1>Employee Status Summary Report</h1>';
  html += '<p>Generated on: ' + new Date().toLocaleDateString() + '</p>';
  html += '<div class="stat"><h2>Total Employees</h2><p>' + employees.length + '</p></div>';
  html += '<div class="stat"><h2>Active</h2><p>' + active + ' (' + ((active/employees.length)*100 || 0).toFixed(1) + '%)</p></div>';
  html += '<div class="stat"><h2>Dropped</h2><p>' + dropped + ' (' + ((dropped/employees.length)*100 || 0).toFixed(1) + '%)</p></div>';
  html += '<div class="stat"><h2>Pending</h2><p>' + pending + ' (' + ((pending/employees.length)*100 || 0).toFixed(1) + '%)</p></div>';
  html += '</body></html>';
  downloadReport(html, 'status-report.html');
}

function generateIRReport() {
  const totalIR = employees.reduce((sum, e) => sum + e.irAmount, 0);
  const avgIR = employees.length > 0 ? (totalIR / employees.length).toFixed(2) : 0;
  
  let html = '<html><head><style>';
  html += 'body { font-family: Arial; margin: 20px; }';
  html += 'h1 { color: #2c3e50; }';
  html += '.stat { margin: 20px 0; padding: 15px; border-left: 5px solid #2ecc71; background-color: #ecf0f1; }';
  html += '.stat h2 { margin: 0 0 10px 0; }';
  html += 'table { width: 100%; border-collapse: collapse; margin-top: 20px; }';
  html += 'th, td { border: 1px solid #bdc3c7; padding: 10px; text-align: left; }';
  html += 'th { background-color: #2ecc71; color: white; }';
  html += '</style></head><body>';
  html += '<h1>IR Amount Report</h1>';
  html += '<p>Generated on: ' + new Date().toLocaleDateString() + '</p>';
  html += '<div class="stat"><h2>Total IR Amount</h2><p>₹' + totalIR.toLocaleString() + '</p></div>';
  html += '<div class="stat"><h2>Average IR Amount</h2><p>₹' + parseFloat(avgIR).toLocaleString() + '</p></div>';
  html += '<div class="stat"><h2>Number of Employees</h2><p>' + employees.length + '</p></div>';
  html += '<table><thead><tr><th>Name</th><th>Phone</th><th>IR Amount</th><th>Status</th></tr></thead><tbody>';
  
  employees
    .sort((a, b) => b.irAmount - a.irAmount)
    .forEach(emp => {
      html += '<tr><td>' + emp.name + '</td><td>' + emp.phone + '</td><td>₹' + emp.irAmount.toLocaleString() + '</td><td>' + emp.status + '</td></tr>';
    });
  
  html += '</tbody></table></body></html>';
  downloadReport(html, 'ir-amount-report.html');
}

function downloadReport(html, filename) {
  const element = document.createElement('a');
  element.href = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

// Utility functions
function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}