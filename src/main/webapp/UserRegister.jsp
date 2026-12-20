<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VoltPilot - Register</title>
    
    <link rel="stylesheet" href="shell.css">
</head>
<body class="UserRegister">
    <div class="bg-animation"></div>
    <div class="grid-overlay"></div>
    <div class="orb orb1"></div>
    <div class="orb orb2"></div>
    <div class="container">
        <div class="logo-section">
            <div class="logo-icon">⚡</div>
            <h1>VoltPilot</h1>
            <p>Smart EV Charging Station Management</p>
        </div>
        <div class="card">
            <h2>Create Account</h2>
            <p class="subtitle">Join VoltPilot to start managing your EV charging</p>
            <form action="UserRegistrationController" method="post">
                <p class="section-title">👤 Personal Information</p>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Full Name</label>
                        <div class="input-wrapper">
                            <span class="input-icon">👤</span>
                            <input type="text" name="name" placeholder="Your full name" required/>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Mobile Number</label>
                        <div class="input-wrapper">
                            <span class="input-icon">📱</span>
                            <input type="text" name="mobile_no" placeholder="Mobile number" required/>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Email Address</label>
                        <div class="input-wrapper">
                            <span class="input-icon">📧</span>
                            <input type="email" name="email" placeholder="Email address" required/>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <div class="input-wrapper">
                            <span class="input-icon">🔒</span>
                            <input type="password" name="password" placeholder="Create password" required/>
                        </div>
                    </div>
                    <div class="form-group full">
                        <label>Address</label>
                        <div class="input-wrapper">
                            <span class="input-icon">📍</span>
                            <input type="text" name="address" placeholder="Your full address" required/>
                        </div>
                    </div>
                </div>
                <p class="section-title">🚗 Vehicle Information</p>
                <div class="form-grid">
                    <div class="form-group">
                        <label>Vehicle Number</label>
                        <div class="input-wrapper">
                            <span class="input-icon">🔢</span>
                            <input type="text" name="vehicle_no" placeholder="e.g. MH12AB1234" required/>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Vehicle Name</label>
                        <div class="input-wrapper">
                            <span class="input-icon">🚗</span>
                            <input type="text" name="vehicle_name" placeholder="e.g. Tata Nexon EV" required/>
                        </div>
                    </div>
                    <div class="form-group full">
                        <label>Vehicle Owner Name</label>
                        <div class="input-wrapper">
                            <span class="input-icon">👤</span>
                            <input type="text" name="vehicle_owner_name" placeholder="Owner's full name" required/>
                        </div>
                    </div>
                </div>
                <button type="submit" class="btn">Create Account →</button>
            </form>
            <div class="links">
                <p>Already have an account? <a href="UserLogin.jsp">Sign in here</a></p>
            </div>
        </div>
    </div>
</body>
</html>
