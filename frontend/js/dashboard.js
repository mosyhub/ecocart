document.addEventListener("DOMContentLoaded", async () => {
  try {
    console.log('Loading enhanced dashboard data...');
    
    // Show loading state for all cards
    document.getElementById("total-revenue").textContent = "Revenue: Loading...";
    document.getElementById("total-users").textContent = "Users: Loading...";
    document.getElementById("total-products").textContent = "Products: Loading...";
    document.getElementById("completed-orders").textContent = "Completed Orders: Loading...";
    document.getElementById("pending-orders").textContent = "Pending Orders: Loading...";
    document.getElementById("low-stock").textContent = "Low Stock Items: Loading...";

    const res = await fetch("http://localhost:4000/api/v1/dashboard/overview", {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    console.log('Enhanced dashboard data received:', data);

    // Update all summary cards
    document.getElementById("total-revenue").textContent = `Revenue: ₱${(data.totalRevenue || 0).toFixed(2)}`;
    document.getElementById("total-users").textContent = `Users: ${data.totalUsers || 0}`;
    document.getElementById("total-products").textContent = `Products: ${data.totalProducts || 0}`;
    document.getElementById("completed-orders").textContent = `Completed Orders: ${data.completedOrders || 0}`;
    document.getElementById("pending-orders").textContent = `Pending Orders: ${data.pendingOrders || 0}`;
    document.getElementById("low-stock").textContent = `Low Stock Items: ${data.lowStockProducts || 0}`;

    // Create all charts
    createUsersChart(data);
    createProductsChart(data);
    createOrdersChart(data);
    createTopProductsChart(data);
    createStatusChart(data);
    createRevenueChart(data);
    updateRecentOrdersTable(data);

    // Load admin header
    const adminHeader = $('#adminheader');
    if (adminHeader.length > 0) {
      adminHeader.load('./adminheader.html', function(response, status, xhr) {
        if (status === "error") {
          console.warn('Could not load admin header:', xhr.status, xhr.statusText);
        }
      });
    }

  } catch (error) {
    console.error('Error loading dashboard:', error);
    showErrorState();
  }
});

// Users by Address Bar Chart
function createUsersChart(data) {
  const canvas = document.getElementById("barChart");
  if (!canvas || !data.usersByAddress || data.usersByAddress.length === 0) return;

  new Chart(canvas, {
    type: "bar",
    data: {
      labels: data.usersByAddress.map(u => u.address || 'Unknown'),
      datasets: [{
        label: "Users",
        data: data.usersByAddress.map(u => u.count || 0),
        backgroundColor: "#4CAF50",
        borderColor: "#388e3c",
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Users by Address' }
      },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
}

// Products by Category Pie Chart
function createProductsChart(data) {
  const canvas = document.getElementById("pieChart");
  if (!canvas || !data.productsByCategory || data.productsByCategory.length === 0) return;

  new Chart(canvas, {
    type: "pie",
    data: {
      labels: data.productsByCategory.map(p => p.category || 'Unknown'),
      datasets: [{
        data: data.productsByCategory.map(p => p.count || 0),
        backgroundColor: ["#66bb6a", "#81c784", "#a5d6a7", "#c8e6c9", "#e8f5e8"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Products by Category' },
        legend: { position: 'bottom' }
      }
    }
  });
}

// Orders Over Time Line Chart
function createOrdersChart(data) {
  const canvas = document.getElementById("lineChart");
  if (!canvas || !data.ordersOverTime || data.ordersOverTime.length === 0) return;

  new Chart(canvas, {
    type: "line",
    data: {
      labels: data.ordersOverTime.map(o => new Date(o.date).toLocaleDateString()),
      datasets: [{
        label: "Completed Orders",
        data: data.ordersOverTime.map(o => o.count || 0),
        borderColor: "#388e3c",
        backgroundColor: "rgba(56, 142, 60, 0.1)",
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Completed Orders Over Time' }
      },
      scales: {
        y: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
}

// Top Selling Products Chart
function createTopProductsChart(data) {
  const canvas = document.getElementById("topProductsChart");
  if (!canvas || !data.topSellingProducts || data.topSellingProducts.length === 0) return;

  new Chart(canvas, {
    type: "horizontalBar",
    data: {
      labels: data.topSellingProducts.map(p => p.product_name || 'Unknown'),
      datasets: [{
        label: "Units Sold",
        data: data.topSellingProducts.map(p => p.total_sold || 0),
        backgroundColor: "#FF9800",
        borderColor: "#F57C00",
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Top Selling Products' }
      },
      scales: {
        x: { beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  });
}

// Order Status Distribution Chart
function createStatusChart(data) {
  const canvas = document.getElementById("statusChart");
  if (!canvas || !data.orderStatusDistribution || data.orderStatusDistribution.length === 0) return;

  new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: data.orderStatusDistribution.map(s => s.status || 'Unknown'),
      datasets: [{
        data: data.orderStatusDistribution.map(s => s.count || 0),
        backgroundColor: ["#4CAF50", "#FF9800", "#2196F3", "#9C27B0"]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Order Status Distribution' },
        legend: { position: 'bottom' }
      }
    }
  });
}

// Monthly Revenue Chart
function createRevenueChart(data) {
  const canvas = document.getElementById("revenueChart");
  if (!canvas || !data.monthlyRevenue || data.monthlyRevenue.length === 0) return;

  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", 
                     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  new Chart(canvas, {
    type: "line",
    data: {
      labels: data.monthlyRevenue.map(r => `${monthNames[r.month - 1]} ${r.year}`),
      datasets: [{
        label: "Revenue (₱)",
        data: data.monthlyRevenue.map(r => r.revenue || 0),
        borderColor: "#9C27B0",
        backgroundColor: "rgba(156, 39, 176, 0.1)",
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Monthly Revenue Trend' }
      },
      scales: {
        y: { 
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return '₱' + value.toFixed(2);
            }
          }
        }
      }
    }
  });
}

// Update Recent Orders Table
function updateRecentOrdersTable(data) {
  const tableBody = document.querySelector("#recentOrdersTable tbody");
  if (!tableBody || !data.recentOrders) return;

  tableBody.innerHTML = '';

  data.recentOrders.forEach(order => {
    const row = document.createElement('tr');
    
    const statusClass = `status-${order.status || 'unknown'}`;
    const formattedDate = order.Date ? new Date(order.Date).toLocaleDateString() : 'N/A';
    const amount = order.total_amount ? `₱${parseFloat(order.total_amount).toFixed(2)}` : '₱0.00';
    
    row.innerHTML = `
      <td>${order.Name || 'Unknown'}</td>
      <td>${formattedDate}</td>
      <td><span class="status-badge ${statusClass}">${order.status || 'Unknown'}</span></td>
      <td>${amount}</td>
    `;
    
    tableBody.appendChild(row);
  });
}

// Show error state
function showErrorState() {
  const cards = ['total-revenue', 'total-users', 'total-products', 'completed-orders', 'pending-orders', 'low-stock'];
  cards.forEach(cardId => {
    const element = document.getElementById(cardId);
    if (element) {
      element.textContent = element.textContent.split(':')[0] + ': Error loading data';
    }
  });

  const errorDiv = document.createElement('div');
  errorDiv.style.cssText = 'background: #ffebee; color: #c62828; padding: 16px; margin: 16px; border-radius: 4px; border-left: 4px solid #c62828;';
  errorDiv.innerHTML = `
    <strong>Dashboard Error:</strong> Unable to load dashboard data. 
    <br><small>Check if the server is running on http://localhost:4000</small>
  `;
  document.body.insertBefore(errorDiv, document.querySelector('.summary-cards'));
}