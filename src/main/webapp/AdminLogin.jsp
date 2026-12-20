<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - Admin Login</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="AdminLogin">
    <div class="container">
        <h2>🔐 Admin Portal</h2>
        <p class="subtitle">VoltPilot Administration</p>
        <div class="admin-badge">⚠️ Restricted Access - Admins Only</div>
        <form action="AdminLoginController" method="post">
            <div class="form-group">
                <label>Admin Email</label>
                <input type="email" name="email" placeholder="Enter admin email" required/>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" placeholder="Enter admin password" required/>
            </div>
            <button type="submit" class="btn">Login as Admin</button>
        </form>
        <div class="links">
            <p><a href="UserLogin.jsp">← Back to User Login</a></p>
        </div>
    </div>
</body>
</html>