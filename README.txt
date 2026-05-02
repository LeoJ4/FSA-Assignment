# 🧠 AI Complaint & Issue Tracking System

## 📌 Project Overview

The **AI Complaint & Issue Tracking System** is a full-stack web application designed to streamline the process of submitting, managing, and resolving complaints.

The system combines a **modern user interface**, **secure backend architecture**, and **AI-powered processing** to improve efficiency, reduce manual effort, and ensure structured complaint handling.

---

## 🎯 Objectives

- Simplify complaint submission and tracking
- Provide structured complaint management for administrators
- Automate classification using AI
- Improve clarity of complaint descriptions
- Deliver a responsive and user-friendly experience

---

## 🚀 Key Features

### 👤 User Module

- Secure user registration and login (JWT-based authentication)
- Submit complaints with title and description
- AI-enhanced description for better clarity
- View complaint details including:
  - Category
  - Priority
  - AI summary
- Track complaint status:
  - Pending
  - In Progress
  - Resolved
  - Rejected
- Edit or delete complaints (only while Pending)

---

### 🛠️ Admin Module

- Secure admin login
- View all complaints in centralized dashboard
- Update complaint status
- Add response to complaints
- Delete complaints
- Manage entire complaint lifecycle

---

### 🤖 AI Integration (OpenAI API)

The system integrates **OpenAI API** for intelligent processing:

- AI Description Enhancement  
  Improves grammar, clarity, and structure of user input

- Automatic Classification:
  - Category detection
  - Priority assignment (Low, Medium, High)
  - Summary generation

This reduces manual sorting and ensures consistency.

---

## 🧩 Tech Stack

### Frontend
- React (Vite)
- React Router DOM
- React Icons
- Custom CSS

### Backend
- Node.js
- Express.js
- JWT Authentication

### Database
- MongoDB (Mongoose)

### AI
- OpenAI API

---

## 🏗️ System Architecture
