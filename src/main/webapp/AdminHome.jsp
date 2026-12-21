<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String admin = (String) session.getAttribute("admin");
    if (admin == null) {
        response.sendRedirect("AdminLogin.jsp");
        return;
    }
%>
<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VoltPilot | Operator</title><link rel="stylesheet" href="voltpilot/product.css"></head>
<body><header class="vphead"><a class="vplogo" href="AdminHome.jsp">VoltPilot</a>
<nav class="vpnav"><a href="voltpilot/index.html#stations">Station map</a><a href="ManageSlots.jsp">Manage slots</a><a href="LogoutController">Sign out</a></nav></header>
<main class="vpbody" id="workspace"></main>
<script src="voltpilot/dash.js"></script>
<script>dashboard(document.getElementById('workspace'),true,false)</script>
</body></html>
