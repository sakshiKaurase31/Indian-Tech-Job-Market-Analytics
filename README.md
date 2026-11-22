📊 Indian Tech & Data Job Market Analytics (2026)

![Power BI Dashboard](dashboard_preview.png)

📌 Project Overview
An end-to-end Data Analytics portfolio project analyzing **23,000+ Indian tech and data job postings** using **Python, MySQL, and Power BI** to uncover hiring demand, compensation benchmarks, and top technical skills.

🔄 End-to-End Workflow
1. **Data Cleaning & Feature Engineering (Python - Pandas):**
   - Removed duplicate job postings across overlapping locations (`23,201` → `22,725` clean records).
   - Fixed role misclassifications by extracting true job roles (`Data Analyst`, `Data Scientist`, `Data Engineer`, `Business Analyst`, `AI/ML`) from raw titles.
   - Resolved salary anomalies where unpaid internships were mislabeled with high LPA figures and corrected senior roles tagged as fresher-friendly.
   - Normalized comma-separated skills into a separate relational table for multi-dimensional analysis.
2. **Exploratory Data Analysis (Python - Matplotlib & Seaborn):**
   - Visualized skill demand distributions, median compensation across roles, and top hiring cities.
3. **SQL Business Analysis (MySQL):**
   - Executed analytical queries using `CTE`s, `CASE` statements, aggregations, and window functions (`DENSE_RANK()`) to evaluate city-wise hiring, work-mode share, and salary growth.
4. **Interactive Executive Dashboard (Power BI):**
   - Designed a 1-page interactive dashboard with custom DAX measures (`Total Jobs`, `Avg Salary (LPA)`, `Fresher Friendly %`) and dynamic slicers.

🔍 Key Insights
- **Top Demanded Skills:** `Python`, `SQL`, `Data Analysis`, `Machine Learning`, and `Power BI` lead technical skill demand.
- **Compensation:** Overall disclosed average salary is **15.46 LPA**, with **14.67%** of openings being fresher-friendly.
- **Hiring Hubs & Work Mode:** **Mumbai, Bangalore, Chennai, Pune, and Noida** drive maximum openings, while **On-site (80.67%)** leads over **Hybrid (9.86%)** and **Remote (9.47%)**.

🛠️ Tech Stack
- **Python:** `pandas`, `numpy`, `matplotlib`, `seaborn`, `sqlalchemy`
- **Database:** MySQL Workbench
- **Visualization:** Microsoft Power BI (DAX, Data Modeling)
