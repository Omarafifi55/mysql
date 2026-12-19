
const express = require("express");
const mysql2 = require("mysql2/promise");

const app = express();
const port = 3000;

app.use(express.json());

const db = mysql2.createPool({
  host: "localhost",
  user: "root",
  port: 3306,
  password: "",
  database: "retailstore",
  connectionLimit: 4,
  waitForConnections: true,
  queueLimit: 0,
});

app.listen(port, () => {
  console.log("server is running port " + port);
});

// ===================== PRODUCTS =====================

//________________ Add Product______________________
app.post("/product", async (req, res) => {
  const { name, price, quantity, supplierid } = req.body;

  const query = `
    INSERT INTO products
    (P_name, P_price, StockQuantity, SU_id)
    VALUES (?, ?, ?, ?)
  `;

  const [result] = await db.execute(query, [
    name,
    price,
    quantity,
    supplierid,
  ]);

  if (result.affectedRows === 0) {
    return res.status(400).json({ message: "fail add product" });
  }

  res.status(201).json({ message: "done" });
});

//__________________- Get All Products____________________-
app.get("/product", async (req, res) => {
  const query = `
    SELECT P_name, P_price, StockQuantity, SU_id
    FROM products
  `;

  const [result] = await db.execute(query);

  res.json({ message: "done", data: result });
});

// Add Category
app.post("/product/category", async (req, res) => {
  const query = `
    ALTER TABLE products
    ADD COLUMN Category VARCHAR(100)
  `;

  await db.execute(query);

  res.status(200).json({
    message: "Category column added successfully",
  });
});

// _______________Remove Category___________________
app.delete("/product/category", async (req, res) => {
  const query = `
    ALTER TABLE products
    DROP COLUMN Category
  `;

  await db.execute(query);

  res.status(200).json({
    message: "Category column removed successfully",
  });
});

// __________Add NOT NULL constraint to ProductName______________
app.patch("/product/name", async (req, res) => {
  const query = `
    ALTER TABLE products
    MODIFY COLUMN P_name VARCHAR(100) NOT NULL
  `;

  await db.execute(query);

  res.status(200).json({
    message: "P_name is now NOT NULL",
  });
});

// _______________Update Bread Price________
app.patch("/product/bread/price", async (req, res) => {
  const query = `
    UPDATE products
    SET P_price = ?
    WHERE P_name = ?
  `;

  const [result] = await db.execute(query, [25.00, "Bread"]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Bread not found" });
  }

  res.status(200).json({
    message: "Bread price updated successfully",
    newPrice: 25.00,
  });
});

//_______________ Delete Eggs___________________
app.delete("/product/eggs", async (req, res) => {
  const query = `
    DELETE FROM products
    WHERE P_name = ?
  `;

  const [result] = await db.execute(query, ["Eggs"]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Eggs not found" });
  }

  res.status(200).json({
    message: "Eggs deleted successfully",
  });
});

// Get Product By ID
app.get("/product/:id", async (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT P_name, P_price, StockQuantity, SU_id
    FROM products
    WHERE P_id = ?
  `;

  const [result] = await db.execute(query, [id]);

  if (!result.length) {
    return res.status(404).json({ message: "product not found" });
  }

  res.json({ message: "done", data: result });
});

// Update Product
app.patch("/product/:id", async (req, res) => {
  const { id } = req.params;

  const findQuery = `
    SELECT P_name FROM products WHERE P_id = ?
  `;

  const [resultFind] = await db.execute(findQuery, [id]);

  if (!resultFind.length) {
    return res.status(404).json({ message: "product not found" });
  }

  const { name, price, quantity, supplierid } = req.body;

  let clothes = [];
  let values = [];

  if (name !== undefined) {
    clothes.push("P_name = ?");
    values.push(name);
  }

  if (price !== undefined) {
    clothes.push("P_price = ?");
    values.push(price);
  }

  if (quantity !== undefined) {
    clothes.push("StockQuantity = ?");
    values.push(quantity);
  }

  if (supplierid !== undefined) {
    clothes.push("SU_id = ?");
    values.push(supplierid);
  }

  if (clothes.length === 0) {
    return res.status(400).json({ message: "No data to update" });
  }

  const query = `
    UPDATE products
    SET ${clothes.join(", ")}
    WHERE P_id = ?
  `;

  values.push(id);

  await db.execute(query, values);

  res.json({ message: "update product successfully" });
});

// Delete Product By ID
app.delete("/product/:id", async (req, res) => {
  const { id } = req.params;

  const query = `
    DELETE FROM products WHERE P_id = ?
  `;

  const [result] = await db.execute(query, [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "product not found" });
  }

  res.status(204).end();
});


// ===================== SUPPLIERS =====================


app.post("/supplier", async (req, res) => {
  const { name, number } = req.body;

  const findQuery = `
    SELECT ContactNumber
    FROM suppliers
    WHERE ContactNumber = ?
  `;

  const [resultFind] = await db.execute(findQuery, [number]);

  if (resultFind.length) {
    return res.status(409).json({
      message: "supplier already exists",
    });
  }

  const query = `
    INSERT INTO suppliers (SU_name, ContactNumber)
    VALUES (?, ?)
  `;

  const [result] = await db.execute(query, [name, number]);

  if (result.affectedRows === 0) {
    return res.status(400).json({ message: "fail add supplier" });
  }

  res.status(201).json({ message: "done" });
});

app.get("/supplier", async (req, res) => {
  const query = `
    SELECT SU_name, ContactNumber
    FROM suppliers
  `;

  const [result] = await db.execute(query);

  res.json({ message: "done", data: result });
});

// __________________Change ContactNumber to VARCHAR(15)___________________
app.patch("/supplier/contact", async (req, res) => {
  const query = `
    ALTER TABLE suppliers
    MODIFY COLUMN ContactNumber VARCHAR(15)
  `;

  await db.execute(query);

  res.status(200).json({
    message: "ContactNumber changed successfully",
  });
});

// ________________-Update Supplier________________
app.patch("/supplier/:id", async (req, res) => {
  const { id } = req.params;

  const findQuery = `
    SELECT SU_name
    FROM suppliers
    WHERE SUP_id = ?
  `;

  const [resultFind] = await db.execute(findQuery, [id]);

  if (!resultFind.length) {
    return res.status(404).json({ message: "supplier not found" });
  }

  const { name, number } = req.body;

  let clothes = [];
  let values = [];

  if (number !== undefined) {
    const findNumber = `
      SELECT ContactNumber
      FROM suppliers
      WHERE ContactNumber = ?
      AND NOT SUP_id = ?
    `;

    const [result] = await db.execute(findNumber, [number, id]);

    if (result.length) {
      return res.status(409).json({
        message: "number already exists",
      });
    }

    clothes.push("ContactNumber = ?");
    values.push(number);
  }

  if (name !== undefined) {
    clothes.push("SU_name = ?");
    values.push(name);
  }

  if (clothes.length === 0) {
    return res.status(400).json({ message: "No data to update" });
  }

  const query = `
    UPDATE suppliers
    SET ${clothes.join(", ")}
    WHERE SUP_id = ?
  `;

  values.push(id);

  await db.execute(query, values);

  res.json({ message: "update supplier successfully" });
});

app.delete("/supplier/:id", async (req, res) => {
  const { id } = req.params;

  const query = `
    DELETE FROM suppliers WHERE SUP_id = ?
  `;

  const [result] = await db.execute(query, [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "supplier not found" });
  }

  res.status(204).end();
});


// ===================== SALES ====================


app.post("/sales", async (req, res) => {
  const { prID, QuantitySold } = req.body;

  if (!prID || !QuantitySold || QuantitySold <= 0) {
    return res.status(400).json({ message: "Invalid data" });
  }

  const query = `
    INSERT INTO sales (Pr_id, Q_sold, S_date)
    VALUES (?, ?, CURDATE())
  `;

  const [result] = await db.execute(query, [
    prID,
    QuantitySold,
  ]);

  res.status(201).json({
    message: "Recorded sale successfully",
    saleId: result.insertId,
  });
});

//_________________ Initialize Data___________________
app.post("/initialize-data", async (req, res) => {
  const addSupplier = `
    INSERT INTO suppliers (SU_name, ContactNumber)
    VALUES (?, ?)
  `;

  const [supplierResult] = await db.execute(addSupplier, [
    "FreshFoods",
    "01001234567",
  ]);

  const supplierId = supplierResult.insertId;

  const addProduct = `
    INSERT INTO products (P_name, P_price, StockQuantity, SU_id)
    VALUES (?, ?, ?, ?)
  `;

  const [milk] = await db.execute(addProduct, [
    "Milk", 15.00, 50, supplierId,
  ]);

  await db.execute(addProduct, [
    "Bread", 10.00, 30, supplierId,
  ]);

  await db.execute(addProduct, [
    "Eggs", 20.00, 40, supplierId,
  ]);

  const addSale = `
    INSERT INTO sales (Pr_id, Q_sold, S_date)
    VALUES (?, ?, ?)
  `;

  await db.execute(addSale, [
    milk.insertId,
    2,
    "2025-05-20",
  ]);

  res.status(201).json({
    message: "All data inserted successfully",
  });
});


app.get("/sales", async (req, res) => {
  const query = `
    SELECT Pr_id, Q_sold, S_date
    FROM sales
  `;

  const [result] = await db.execute(query);

  res.json({ message: "done", data: result });
});

app.get("/sales/product/:id", async (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT Pr_id, Q_sold, S_date
    FROM sales
    WHERE Pr_id = ?
  `;

  const [result] = await db.execute(query, [id]);

  if (!result.length) {
    return res.status(404).json({
      message: "No sales found for this product",
    });
  }

  res.status(200).json({
    message: "Product sales",
    data: result,
  });
});




// _______________Total Quantity Sold For Each Product_________________
app.get("/reports/total-sold", async (req, res) => {
  const query = `
    SELECT
      products.P_name,
      COALESCE(SUM(sales.Q_sold), 0) AS TotalSold
    FROM products
    LEFT JOIN sales
    ON products.P_id = sales.Pr_id
    GROUP BY products.P_id, products.P_name
  `;

  const [result] = await db.execute(query);

  res.status(200).json({
    message: "Total quantity sold",
    data: result,
  });
});

// _________________Product With Highest Stock________________
app.get("/reports/highest-stock", async (req, res) => {
  const query = `
    SELECT P_name, StockQuantity
    FROM products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `;

  const [result] = await db.execute(query);

  res.status(200).json({ data: result });
});

//_______________ Suppliers Names Start With F________________
app.get("/reports/suppliers-f", async (req, res) => {
  const query = `
    SELECT *
    FROM suppliers
    WHERE SU_name LIKE 'F%'
  `;

  const [result] = await db.execute(query);

  res.status(200).json({ data: result });
});

// _________________ Products Never Sold_____________
app.get("/reports/never-sold", async (req, res) => {
  const query = `
    SELECT products.*
    FROM products
    LEFT JOIN sales
    ON products.P_id = sales.Pr_id
    WHERE sales.Pr_id IS NULL
  `;

  const [result] = await db.execute(query);

  res.status(200).json({ data: result });
});

//________________ All Sales Using JOIN_______________
app.get("/reports/all-sales", async (req, res) => {
  const query = `
    SELECT
      products.P_name,
      sales.Q_sold,
      sales.S_date
    FROM sales
    INNER JOIN products
    ON sales.Pr_id = products.P_id
  `;

  const [result] = await db.execute(query);

  res.status(200).json({ data: result });
});








//__________________________________SQL_________
async function createStoreManager() {
  const createQuery = `
    CREATE USER IF NOT EXISTS 'store_manager'@'localhost'
    IDENTIFIED BY 'Store@2026Secure'
  `;

  await db.execute(createQuery);

  const grantQuery = `
    GRANT SELECT, INSERT, UPDATE
    ON retailstore.*
    TO 'store_manager'@'localhost'
  `;

  await db.execute(grantQuery);

  console.log("User created and permissions granted");
}
async function revokeUpdate() {
  const query = `
    REVOKE UPDATE
    ON retailstore.*
    FROM 'store_manager'@'localhost'
  `;

  await db.execute(query);

  console.log("UPDATE permission revoked");
}
async function grantDeleteSales() {
  const query = `
    GRANT DELETE
    ON retailstore.sales
    TO 'store_manager'@'localhost'
  `;

  await db.execute(query);

  console.log("DELETE permission granted on Sales");
}
async function setupPermissions() {
  await createStoreManager();
  await revokeUpdate();
  await grantDeleteSales();

  console.log("All permissions completed");
}

setupPermissions();




// ===================== GLOBAL ERROR HANDLER =====================

app.use((err, req, res, next) => {
  console.log(err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: err.message,
  });
});


// _____________________________POSTMAN____-
// https://www.postman.com/satellite-technologist-50911513-s-team/workspace/ass4-db/folder/42582881-0bcf4be7-bf8f-4aaa-a87d-2712ab203eac?action=share&creator=60653986&ctx=documentation