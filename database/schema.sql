CREATE DATABASE SMEVCS;
USE SMEVCS;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  address VARCHAR(255),
  mobile_no VARCHAR(15),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(100),
  vehicle_no VARCHAR(50),
  vehicle_name VARCHAR(100),
  vehicle_owner_name VARCHAR(100)
);

CREATE TABLE admin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) UNIQUE,
  password VARCHAR(100)
);

CREATE TABLE slots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slotname VARCHAR(100),
  slotaddress VARCHAR(255),
  slotarea VARCHAR(100),
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100)
);

CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100),
  vehicle_no VARCHAR(50),
  slotname VARCHAR(100),
  amount VARCHAR(50),
  payment_date VARCHAR(50)
);
