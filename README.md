# 🏙️ CivicConnect

[![CI](https://github.com/harshith1432/CivicConnect/actions/workflows/ci.yml/badge.svg)](https://github.com/harshith1432/CivicConnect/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Python](https://img.shields.io/badge/python-3.12-blue.svg)

**Empowering Communities through Social Accountability**

CivicConnect is a modern web application designed to bridge the gap between citizens and local authorities. It combines the engagement of a social network with the utility of a civic reporting tool, allowing users to report local issues, track their progress, and interact with their community.

---

## ✨ Features

### 📢 For Citizens
- **Issue Reporting:** Upload photos of civic issues (potholes, garbage, streetlights) with location tagging and department selection.
- **Social Feed:** Stay updated with community reports. Like and comment on posts to prioritize issues.
- **Real-time Status Tracking:** Monitor the progress of your reports (Pending ⏳, In Progress 🛠️, Resolved ✅).
- **Social Networking:** Follow other active citizens and build a community of change-makers.
- **Stories:** Share quick updates or community events through a 24-hour story feature.

### 🛡️ For Administrators
- **Resolution Dashboard:** A dedicated space for officials to view reported issues.
- **Action Management:** Update issue status and provide detailed resolution reports.
- **Resolution Proof:** Upload photos and descriptions once an issue is fixed to close the loop.

---

## 🛠️ Tech Stack

- **Backend:** Flask (Python)
- **Database:** PostgreSQL (Optimized for Neon DB)
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Authentication:** Flask-Login
- **Database ORM:** Flask-SQLAlchemy
- **Styling:** Glassmorphism & Modern UI Design

---

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- PostgreSQL database (Recommended: [Neon.tech](https://neon.tech))

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/harshith1432/CivicConnect.git
   cd CivicConnect
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration:**
   Create a `.env` file in the root directory and add:
   ```env
   SECRET_KEY=your_secret_key_here
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```

5. **Initialize the Database:**
   ```bash
   # Tables are automatically created on first run in app.py
   python app.py
   ```

---

## 📸 Screen Previews

*Coming Soon!* (Use `generate_image` or actual screenshots here)

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

**Built with ❤️ for a better community.**
