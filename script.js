// Navigation functionality
const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');

navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    
    // Remove active class from all nav items and pages
    navItems.forEach(nav => nav.classList.remove('active'));
    pages.forEach(page => page.classList.remove('active'));
    
    // Add active class to clicked nav item
    item.classList.add('active');
    
    // Get the page id and show it
    const pageId = item.getAttribute('data-page');
    const activePage = document.getElementById(pageId);
    if (activePage) {
      activePage.classList.add('active');
    }
  });
});

// Initialize charts
function initCharts() {
  // Department Distribution Chart
  const departmentCtx = document.getElementById('departmentChart');
  if (departmentCtx) {
    new Chart(departmentCtx, {
      type: 'doughnut',
      data: {
        labels: ['IT', 'HR', 'Finance', 'Sales', 'Marketing'],
        datasets: [{
          data: [45, 20, 25, 35, 25],
          backgroundColor: [
            '#3498db',
            '#2ecc71',
            '#e74c3c',
            '#f39c12',
            '#9b59b6'
          ],
          borderColor: '#fff',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  // Attendance Trend Chart
  const attendanceCtx = document.getElementById('attendanceChart');
  if (attendanceCtx) {
    new Chart(attendanceCtx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Present',
          data: [145, 148, 142, 150, 145, 140, 135],
          borderColor: '#2ecc71',
          backgroundColor: 'rgba(46, 204, 113, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Absent',
          data: [5, 2, 8, 0, 5, 10, 15],
          borderColor: '#e74c3c',
          backgroundColor: 'rgba(231, 76, 60, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }
}

// Event listeners for buttons
document.addEventListener('DOMContentLoaded', () => {
  initCharts();

  // Add Employee button
  const addEmployeeBtn = document.querySelector('.btn-primary');
  if (addEmployeeBtn) {
    addEmployeeBtn.addEventListener('click', () => {
      alert('Add Employee form would open here');
    });
  }

  // Edit buttons
  const editButtons = document.querySelectorAll('.btn-edit');
  editButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Edit employee details');
    });
  });

  // Delete buttons
  const deleteButtons = document.querySelectorAll('.btn-delete');
  deleteButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Are you sure you want to delete this employee?')) {
        alert('Employee deleted');
      }
    });
  });

  // View buttons
  const viewButtons = document.querySelectorAll('.btn-view');
  viewButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      alert('View payslip details');
    });
  });

  // Search functionality
  const searchBar = document.querySelector('.search-bar input');
  if (searchBar) {
    searchBar.addEventListener('input', (e) => {
      const searchTerm = e.target.value.toLowerCase();
      // Implement search logic here
      console.log('Searching for:', searchTerm);
    });
  }

  // Download report buttons
  const downloadButtons = document.querySelectorAll('.report-card .btn-secondary');
  downloadButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const reportName = e.target.closest('.report-card').querySelector('h3').textContent;
      alert(`Downloading ${reportName}...`);
    });
  });

  // Save settings button
  const settingsSaveBtn = document.querySelectorAll('.settings-section .btn-primary');
  settingsSaveBtn.forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Settings saved successfully!');
    });
  });
});

// Mobile menu toggle functionality
function toggleMobileMenu() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.toggle('active');
}

// Utility function to format dates
function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Utility function to format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Local storage utilities for future backend integration
const storage = {
  get: (key) => JSON.parse(localStorage.getItem(key)),
  set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem(key),
  clear: () => localStorage.clear()
};