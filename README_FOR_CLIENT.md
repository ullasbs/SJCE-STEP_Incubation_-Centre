# HR Management System - Client Instructions

## Quick Start (Easiest Method)

1. **Double-click `START_APPLICATION.bat`**
   - This will automatically start the backend server and open the application in your browser
   - A separate window will open showing the server is running
   - **IMPORTANT**: Keep the server window open while using the application!

2. **Login to the application**
   - The login page will open automatically in your browser
   - Or navigate to `Frontend/login.html` in your browser

3. **When finished:**
   - Close the server window (or press Ctrl+C in it) to stop the application

---

## Alternative Method: Manual Start

If the automatic launcher doesn't work, follow these steps:

### Step 1: Start the Backend Server
1. Double-click `START_SERVER.bat`
2. A command window will open showing "Server is running on port 8000"
3. **Keep this window open!** Do not close it while using the application

### Step 2: Open the Application
1. Open your web browser (Chrome, Firefox, Edge, etc.)
2. Navigate to the `Frontend` folder
3. Double-click `login.html` to open it in your browser
4. Login with your credentials

### Step 3: Stop the Application
1. When you're done, close the server window
2. Or press Ctrl+C in the server window

---

## Prerequisites (One-time setup)

Before using the application for the first time, ensure:

1. **Node.js is installed**
   - Download from: https://nodejs.org/
   - Install the LTS (Long Term Support) version
   
2. **MongoDB is installed and running**
   - Download from: https://www.mongodb.com/try/download/community
   - The MongoDB service should be running
   
3. **Dependencies are installed**
   - Open Command Prompt in the HR folder
   - Run: `npm install`

---

## Troubleshooting

### Problem: "Server failed to start" or "Cannot connect to database"
**Solution:** Make sure MongoDB is running
- Press Windows + R
- Type: `services.msc`
- Find "MongoDB Server" in the list
- Right-click and select "Start" if it's not running

### Problem: "node is not recognized as a command"
**Solution:** Node.js is not installed or not in PATH
- Install Node.js from https://nodejs.org/
- During installation, make sure to check "Add to PATH"
- Restart your computer after installation

### Problem: "Cannot find module" errors
**Solution:** Install dependencies
- Open Command Prompt in the HR folder
- Run: `npm install`

### Problem: Browser shows "Cannot connect to server"
**Solution:** Make sure the backend server is running
- Check if the server window is still open
- The server window should show "Server is running on port 8000"
- If not, double-click `START_SERVER.bat` again

### Problem: Login redirects to wrong page
**Solution:** This has been fixed. Make sure you're using the latest version of the files.

---

## Important Notes

1. **Always keep the server window open** while using the application
2. The server must be running for the application to work
3. If you close the server window, the application will stop working
4. To restart, simply run `START_APPLICATION.bat` again
5. The server runs on port 8000 - make sure no other application is using this port

---

## For Advanced Users

If you want the server to start automatically with Windows:

### Option 1: Add to Startup Folder
1. Press Windows + R
2. Type: `shell:startup` and press Enter
3. Create a shortcut to `START_SERVER.bat` in this folder

### Option 2: Use Task Scheduler
1. Open Task Scheduler
2. Create a new task
3. Set trigger: "At system startup"
4. Set action: Run `START_SERVER.bat`
5. Configure for your user account

---

## Support

If you encounter any issues not covered here, please contact your IT support or the application developer.
