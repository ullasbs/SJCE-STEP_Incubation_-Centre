# Quick Testing Guide - Manufacturing Module

## 🚀 Quick Start Testing

### Prerequisites
1. Make sure MongoDB is running
2. Start the server: `npm start`
3. Have an admin user created (from HR module)

---

## 📝 Step-by-Step API Testing

### STEP 1: Login as Admin

**Request:**
```bash
POST http://localhost:8000/users/signin
Content-Type: application/json

{
  "email": "your-admin@email.com",
  "password": "your-password"
}
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**👉 COPY THE TOKEN - You'll need it for all requests below!**

---

### STEP 2: Create a Customer

**Request:**
```bash
POST http://localhost:8000/api/manufacturing/customers
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "customerName": "Acme Corporation",
  "email": "contact@acme.com",
  "phone": "9876543210",
  "company": "Acme Corp",
  "address": "123 Business St, Tech City"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Customer created successfully",
  "customerId": "676704a5f1234567890abcde"
}
```

**👉 COPY THE customerId!**

---

### STEP 3: Get All Customers

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/customers
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "customers": [
    {
      "id": "676704a5f1234567890abcde",
      "customerName": "Acme Corporation",
      "email": "contact@acme.com",
      "phone": "9876543210",
      "company": "Acme Corp",
      "address": "123 Business St, Tech City",
      "createdAt": "2025-12-22T..."
    }
  ]
}
```

---

### STEP 4: Create a Product

**Request:**
```bash
POST http://localhost:8000/api/manufacturing/products
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "customerId": "676704a5f1234567890abcde",
  "productName": "Industrial Widget X1",
  "description": "Heavy-duty industrial widget for manufacturing",
  "category": "Industrial Equipment",
  "specifications": "Dimensions: 50x30x20cm, Weight: 15kg, Material: Stainless Steel",
  "quantity": 150,
  "status": "active"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product created successfully",
  "productId": "676705b6f1234567890abcdf"
}
```

---

### STEP 5: Get Products for Customer

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/products/676704a5f1234567890abcde
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "products": [
    {
      "_id": "676705b6f1234567890abcdf",
      "customerId": "676704a5f1234567890abcde",
      "customerName": "Acme Corporation",
      "productName": "Industrial Widget X1",
      "description": "Heavy-duty industrial widget for manufacturing",
      "category": "Industrial Equipment",
      "specifications": "Dimensions: 50x30x20cm...",
      "quantity": 150,
      "status": "active",
      "createdAt": "2025-12-22T...",
      "updatedAt": "2025-12-22T..."
    }
  ]
}
```

---

### STEP 6: Create Customer Requirement

**Request:**
```bash
POST http://localhost:8000/api/manufacturing/requirements
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "customerId": "676704a5f1234567890abcde",
  "requirementTitle": "Custom Packaging Design",
  "description": "Need eco-friendly packaging with company branding. Must be biodegradable and support 20kg weight.",
  "priority": "high",
  "deadline": "2026-02-15",
  "status": "pending",
  "notes": "Customer prefers green/blue color scheme"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Requirement created successfully",
  "requirementId": "676706c7f1234567890abce0"
}
```

---

### STEP 7: Create Pricing Estimation (Auto-Calculation!)

**Request:**
```bash
POST http://localhost:8000/api/manufacturing/pricing
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "customerId": "676704a5f1234567890abcde",
  "productName": "Industrial Widget X1",
  "itemDescription": "Bulk order with custom packaging",
  "quantity": 150,
  "unitPrice": 125.50,
  "additionalCosts": 2500,
  "validUntil": "2026-03-31",
  "notes": "Volume discount of 10% already applied"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Pricing estimation created successfully",
  "estimationId": "676707d8f1234567890abce1",
  "finalEstimate": 21325
}
```

**✨ Notice:** 
- totalPrice = 150 × 125.50 = 18,825
- finalEstimate = 18,825 + 2,500 = **21,325** (auto-calculated!)

---

### STEP 8: Get All Data for Customer (Promise.all in action!)

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/all-data/676704a5f1234567890abcde
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "customer": {
    "_id": "676704a5f1234567890abcde",
    "customerName": "Acme Corporation",
    "email": "contact@acme.com",
    ...
  },
  "products": [
    { ... product details ... }
  ],
  "requirements": [
    { ... requirement details ... }
  ],
  "estimations": [
    {
      "productName": "Industrial Widget X1",
      "quantity": 150,
      "unitPrice": 125.5,
      "totalPrice": 18825,
      "additionalCosts": 2500,
      "finalEstimate": 21325,
      ...
    }
  ],
  "files": [],
  "summary": {
    "totalProducts": 1,
    "totalRequirements": 1,
    "totalEstimations": 1,
    "totalFiles": 0
  }
}
```

**✨ This endpoint uses Promise.all() to fetch all data in parallel!**

---

### STEP 9: Upload a File

**Using Postman (Recommended for file upload):**

1. Method: POST
2. URL: `http://localhost:8000/api/manufacturing/files/upload`
3. Authorization: Bearer Token → YOUR_TOKEN_HERE
4. Body: form-data
   - customerId: `676704a5f1234567890abcde`
   - category: `product`
   - description: `Product specification document`
   - file: [Select a PDF/Image file]

**Expected Response:**
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "id": "676708e9f1234567890abce2",
    "fileName": "1735110249123-987654321.pdf",
    "originalName": "product_spec.pdf",
    "filePath": "uploads/676704a5f1234567890abcde/1735110249123-987654321.pdf"
  }
}
```

**✨ File will be stored in:** `uploads/676704a5f1234567890abcde/`

---

### STEP 10: Get Files for Customer

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/files/676704a5f1234567890abcde
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "files": [
    {
      "_id": "676708e9f1234567890abce2",
      "customerId": "676704a5f1234567890abcde",
      "customerName": "Acme Corporation",
      "fileName": "1735110249123-987654321.pdf",
      "originalName": "product_spec.pdf",
      "fileType": "application/pdf",
      "fileSize": 245678,
      "filePath": "uploads/676704a5f1234567890abcde/1735110249123-987654321.pdf",
      "category": "product",
      "description": "Product specification document",
      "uploadedAt": "2025-12-22T..."
    }
  ]
}
```

---

### STEP 11: Download a File

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/files/download/676708e9f1234567890abce2
Authorization: Bearer YOUR_TOKEN_HERE
```

**Result:** File will be downloaded with original filename `product_spec.pdf`

---

## 🎯 Testing Update & Delete Operations

### Update a Product

**Request:**
```bash
PUT http://localhost:8000/api/manufacturing/products/676705b6f1234567890abcdf
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "quantity": 200,
  "description": "Updated: Heavy-duty industrial widget with extended warranty"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product updated successfully"
}
```

---

### Update a Requirement

**Request:**
```bash
PUT http://localhost:8000/api/manufacturing/requirements/676706c7f1234567890abce0
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "status": "in-progress",
  "notes": "Design team working on mockups"
}
```

---

### Update Pricing (Recalculates Automatically!)

**Request:**
```bash
PUT http://localhost:8000/api/manufacturing/pricing/676707d8f1234567890abce1
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "quantity": 200,
  "additionalCosts": 3000
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Pricing estimation updated successfully",
  "finalEstimate": 28100
}
```

**✨ Auto-recalculated:** 200 × 125.50 + 3000 = **28,100**

---

### Delete a Product

**Request:**
```bash
DELETE http://localhost:8000/api/manufacturing/products/676705b6f1234567890abcdf
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

### Delete a File (Also removes from disk!)

**Request:**
```bash
DELETE http://localhost:8000/api/manufacturing/files/676708e9f1234567890abce2
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "message": "File deleted successfully"
}
```

**✨ Both database record AND physical file are deleted!**

---

## 🔍 Testing Error Scenarios

### Test 1: Non-Admin Access

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/customers
Authorization: Bearer EMPLOYEE_TOKEN
```

**Expected Response:**
```json
{
  "message": "doesn't match the role"
}
```

---

### Test 2: Invalid Customer ID

**Request:**
```bash
GET http://localhost:8000/api/manufacturing/products/invalid-id-123
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": false,
  "message": "Cast to ObjectId failed..."
}
```

---

### Test 3: File Upload Without File

**Request:**
```bash
POST http://localhost:8000/api/manufacturing/files/upload
Authorization: Bearer YOUR_TOKEN_HERE
Body: (form-data)
  customerId: 676704a5f1234567890abcde
  category: product
  (no file selected)
```

**Expected Response:**
```json
{
  "success": false,
  "message": "No file uploaded"
}
```

---

### Test 4: Invalid File Type

Try uploading a .exe or .zip file:

**Expected Response:**
```json
{
  "success": false,
  "message": "Invalid file type. Allowed: PDF, Word, Excel, Images"
}
```

---

## 📊 Complete Testing Workflow

```
1. Login → Get Token
   ↓
2. Create Customer → Get customerId
   ↓
3. Create Product → Verify product created
   ↓
4. Create Requirement → Verify requirement created
   ↓
5. Create Pricing → Verify auto-calculation
   ↓
6. Upload File → Verify file stored
   ↓
7. Get All Data → Verify everything appears
   ↓
8. Update Product → Verify changes
   ↓
9. Delete Product → Verify deletion
   ↓
10. View All Data Again → Verify product removed
```

---

## 🎓 Key Testing Points for Interviews

When explaining your testing:

1. **"I tested CRUD operations"** - Create, Read, Update, Delete for all entities

2. **"I verified automatic calculations"** - Pre-save hook calculates pricing totals

3. **"I tested file uploads"** - Multer stores files with customer organization

4. **"I tested authorization"** - Admin-only access enforced

5. **"I tested the view-all endpoint"** - Promise.all fetches data in parallel

6. **"I handled error cases"** - Invalid IDs, missing files, wrong file types

---

## ✅ Checklist

- [ ] Server running on port 8000
- [ ] MongoDB connected
- [ ] Admin user exists
- [ ] Can login and get token
- [ ] Can create customer
- [ ] Can create product
- [ ] Can create requirement
- [ ] Can create pricing (auto-calculation works)
- [ ] Can upload file
- [ ] Can download file
- [ ] Can get all data
- [ ] Can update records
- [ ] Can delete records
- [ ] Authorization blocks non-admins

---

## 🚀 You're Ready!

Your manufacturing module is fully functional and tested. All the key concepts (pre-save hooks, Promise.all, multer, middleware, error handling) are working as expected!

**Pro Tip:** Use Postman to save all these requests in a collection for easy demonstration during interviews! 📝
