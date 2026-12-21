<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="com.bean.User" %>
<%@ page import="com.dao.UserDao" %>
<%
    String name = (String) session.getAttribute("name");
    String email = (String) session.getAttribute("email");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
    UserDao dao = new UserDao();
    User user = dao.CheckUser(email, (String) session.getAttribute("password"));
%>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>VoltPilot - My Profile</title>
    <link rel="stylesheet" href="shell.css">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="ViewInformation">
    <div class="navbar">
        <h1>VoltPilot</h1>
        <div>
            <a href="UserHome.jsp">Home</a>
            <a href="LogoutController">Logout</a>
        </div>
    </div>
    <div class="content">
        <a href="UserHome.jsp" class="back-btn">← Back to Home</a>
        <div class="profile-header">
            <div class="avatar">👤</div>
            <h2><%= session.getAttribute("name") %></h2>
            <p><%= email %></p>
        </div>
        <div class="info-card">
            <h3>👤 Personal Information</h3>
            <div class="info-row">
                <span class="label">Full Name</span>
                <span class="value"><%= session.getAttribute("name") %></span>
            </div>
            <div class="info-row">
                <span class="label">Email</span>
                <span class="value"><%= email %></span>
            </div>
            <div class="info-row">
                <span class="label">Mobile</span>
                <span class="value"><%= user.getMobile_no() != null ? user.getMobile_no() : "N/A" %></span>
            </div>
            <div class="info-row">
                <span class="label">Address</span>
                <span class="value"><%= user.getAddress() != null ? user.getAddress() : "N/A" %></span>
            </div>
        </div>
        <div class="info-card">
            <h3>🚗 Vehicle Information</h3>
            <div class="info-row">
                <span class="label">Vehicle Number</span>
                <span class="value"><%= session.getAttribute("vehicleno") %></span>
            </div>
            <div class="info-row">
                <span class="label">Vehicle Name</span>
                <span class="value"><%= user.getVehicle_name() != null ? user.getVehicle_name() : "N/A" %></span>
            </div>
            <div class="info-row">
                <span class="label">Owner Name</span>
                <span class="value"><%= user.getVehicle_owner_name() != null ? user.getVehicle_owner_name() : "N/A" %></span>
            </div>
        </div>
    </div>
</body>
</html>