<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VoltPilot - User Login</title>
    
    <link rel="stylesheet" href="shell.css">
</head>
<body class="UserLogin">
    <div class="bg-animation"></div>
    <div class="grid-overlay"></div>
    <div class="floating-orbs">
        <div class="orb orb1"></div>
        <div class="orb orb2"></div>
        <div class="orb orb3"></div>
    </div>
    <div class="container">
        <div class="logo-section">
            <div class="logo-icon">⚡</div>
            <h1>VoltPilot</h1>
            <p>Smart EV Charging Station Management</p>
        </div>
        <div class="card">
            <h2>Welcome back</h2>
            <p class="subtitle">Sign in to your account to continue</p>
            <form action="UserLoginController" method="post">
                <div class="form-group">
                    <label>Email Address</label>
                    <div class="input-wrapper">
                        <span class="input-icon">📧</span>
                        <input type="email" name="email" placeholder="Enter your email" required/>
                    </div>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <div class="input-wrapper">
                        <span class="input-icon">🔒</span>
                        <input type="password" name="password" placeholder="Enter your password" required/>
                    </div>
                </div>
                <button type="submit" class="btn">Sign In →</button>
            </form>
            <div class="divider"><span>or</span></div>
            <div class="links">
                <p>Don't have an account? <a href="UserRegister.jsp">Create one free</a></p>
                <a href="AdminLogin.jsp" class="admin-link">🔐 Admin Portal</a>
            </div>
        </div>
    </div>
</body>
</html>