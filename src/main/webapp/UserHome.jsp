<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String name = (String) session.getAttribute("name");
    if (name == null) {
        response.sendRedirect("UserLogin.jsp");
        return;
    }
%>
<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VoltPilot | Driver</title><link rel="stylesheet" href="voltpilot/product.css"></head>
<body><header class="vphead"><a class="vplogo" href="UserHome.jsp">VoltPilot</a>
<nav class="vpnav"><a href="voltpilot/index.html#stations">Station map</a><a href="ViewInformation.jsp">Profile</a><a href="LogoutController">Sign out</a></nav></header>
<main class="vpbody" id="workspace"></main>
<script src="voltpilot/dash.js"></script>
<script>dashboard(document.getElementById('workspace'),false,false)</script>
</body></html>
