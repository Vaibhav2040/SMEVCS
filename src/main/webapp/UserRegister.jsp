<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMEVCS - Register</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            background: #0a0a0a;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            position: relative;
            overflow-x: hidden;
        }
        .bg-animation {
            position: fixed;
            inset: 0;
            z-index: 0;
            background: radial-gradient(ellipse at 20% 50%, #1a1f6e22 0%, transparent 50%),
                        radial-gradient(ellipse at 80% 20%, #6e1a5a22 0%, transparent 50%),
                        radial-gradient(ellipse at 50% 80%, #1a6e3a22 0%, transparent 50%);
        }
        .grid-overlay {
            position: fixed;
            inset: 0;
            z-index: 0;
            background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
            background-size: 50px 50px;
        }
        .orb {
            position: fixed;
            border-radius: 50%;
            filter: blur(80px);
            opacity: 0.15;
            animation: float 8s ease-in-out infinite;
            z-index: 0;
        }
        .orb1 { width: 400px; height: 400px; background: #4f6ef7; top: -100px; left: -100px; }
        .orb2 { width: 300px; height: 300px; background: #f7c44f; bottom: -50px; right: -50px; animation-delay: 3s; }
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-30px); }
        }
        .container {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 600px;
        }
        .logo-section {
            text-align: center;
            margin-bottom: 30px;
        }
        .logo-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #4f6ef7, #a44ff7);
            border-radius: 16px;
            font-size: 28px;
            margin-bottom: 12px;
            box-shadow: 0 0 40px rgba(79,110,247,0.4);
        }
        .logo-section h1 { color: white; font-size: 24px; font-weight: 700; letter-spacing: 2px; }
        .logo-section p { color: rgba(255,255,255,0.5); font-size: 13px; margin-top: 5px; }
        .card {
            background: rgba(255,255,255,0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 24px;
            padding: 40px;
        }
        .card h2 { color: white; font-size: 20px; font-weight: 600; margin-bottom: 5px; }
        .card .subtitle { color: rgba(255,255,255,0.4); font-size: 13px; margin-bottom: 25px; }
        .section-title {
            color: rgba(255,255,255,0.6);
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            margin: 20px 0 15px;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        .form-group { margin-bottom: 5px; }
        .form-group.full { grid-column: span 2; }
        label {
            display: block;
            color: rgba(255,255,255,0.5);
            font-size: 12px;
            font-weight: 500;
            margin-bottom: 6px;
        }
        .input-wrapper { position: relative; }
        .input-icon {
            position: absolute;
            left: 13px;
            top: 50%;
            transform: translateY(-50%);
            font-size: 14px;
            opacity: 0.4;
        }
        input {
            width: 100%;
            padding: 11px 12px 11px 38px;
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            color: white;
            font-size: 13px;
            font-family: 'Inter', sans-serif;
            transition: all 0.3s;
        }
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:focus {
            outline: none;
            border-color: #4f6ef7;
            background: rgba(79,110,247,0.1);
            box-shadow: 0 0 0 3px rgba(79,110,247,0.15);
        }
        .btn {
            width: 100%;
            padding: 14px;
            background: linear-gradient(135deg, #4f6ef7, #a44ff7);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            font-family: 'Inter', sans-serif;
            margin-top: 20px;
        }
        .btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 10px 30px rgba(79,110,247,0.4);
        }
        .links {
            text-align: center;
            margin-top: 20px;
            font-size: 13px;
            color: rgba(255,255,255,0.4);
        }
        .links a { color: #4f6ef7; text-decoration: none; font-weight: 500; }
        .links a:hover { color: #a44ff7; }
    </style>
</head>
<body>
    <div class="bg-animation"></div>
    <div class="grid-overlay"></div>
    <div class="orb orb1"></div>
    <div class="orb orb2"></div>
    <div class="container">
        <div class="logo-section">
            <div class="logo-icon">⚡</div>
            <h1>SMEVCS</h1>
            <p>Smart EV Charging Station Management</p>
        </div>
        <div class="card">
            <h2>Create Account</h2>
            <p class="subtitle">Join SMEVCS to start managing your EV charging</p>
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
