# 📦 Inventory Management System

A robust, responsive full-stack web application built to fulfill the Web Development 2 project requirements. This application provides real-time client-side interactions paired with secure server-side logic and persistent data storage to manage an active product inventory.

---

## 🚀 Quick Start (Clone & Run)

This application is designed to be clone-ready and run locally on a personal computer with minimal configuration.

### 1. Prerequisites & System Requirements

Ensure you have the following installed on your local machine:

- **Node.js** (v16.x or higher)
- **npm** (comes packaged with Node.js)
- **PostgreSQL** (v14.x or higher)
- A modern web browser (Chrome, Edge, Firefox, Safari)

### 2. Database Environment Setup

1. Open your PostgreSQL administration client (e.g., **pgAdmin**).
2. Create a new database named `inventory_db`.
3. Open the **Query Tool** on your new database and execute the following initialization script to build the required table schema:

```sql
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00
);
```
