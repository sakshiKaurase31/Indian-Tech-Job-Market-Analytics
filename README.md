# Indian Tech & Data Job Market: Fresher Trends (2026)

An end-to-end **Data Analytics & Power BI** project built from a **fresher's perspective** to answer practical career questions using **21,123 unique Indian tech and data job postings**:

- *How many openings are genuinely open to freshers (`0 Yrs` / Internships)?*
- *Which core data role offers the best entry point?*
- *What salary can freshers realistically expect (Paid vs. Unpaid)?*
- *Which skills and cities should freshers prioritize first?*

---

## Dashboard Previews

### Page 1: Market Overview
![Market Overview Dashboard](Dashboard_preview1.png)

### Page 2: Fresher Insights Playbook *(0 Yrs & Internships Only)*
![Fresher Insights Dashboard](Dashboard_preview2.png)

**Live interactive demo:** `https://sakshiKaurase31.github.io/Indian-Tech-Job-Market-Analytics/` *(GitHub Pages, served from `/docs`)*  
**1-click proof:** [03_sql_analysis.sql](03_sql_analysis.sql) | [dax_measures.md](dax_measures.md) | [Fresher_Job_Market_Analytics.pbix](Fresher_Job_Market_Analytics.pbix)

---

## Key Insights (Verified From Cleaned Dataset)

| Metric | Value | Notes |
| --- | :---: | --- |
| **Raw Postings → Unique Jobs** | `23,201` → **`21,123`** | `2,078` duplicate multi-city `job_url` rows removed |
| **Hiring Companies** | **`6,944`** | Case-normalized distinct employer count |
| **Fresher-Friendly Jobs** | **`1,595` (`7.55%`)** | Strictly `0 Yrs` min experience or Internship |
| **Overall Disclosed Salary** | **`13.50 LPA`** median / `15.06 LPA` mean | Disclosed only (`2,208` / `10.45%`) |
| **Fresher Paid Median Salary** | **`3.00 LPA`** (IQR: `2.25–4.50 LPA`) | Paid disclosed (`208` / `13.04%` of freshers) |
| **Unpaid Fresher Postings** | **`271` (`17.0%`)** | Separated cleanly from paid salaries |
| **Fresher Work Mode** | **`88.0%`** On-site / `10.5%` Remote / `1.5%` Hybrid | Freshers face a higher on-site requirement than experienced hires (`80.1%`) |

### Best vs. Hardest Core Roles for Freshers
- **Best core entry role:** **`Data Analyst / BI`** (`154` fresher jobs, **`10.03%`** fresher share, **`3.50 LPA`** median)
  - Top entry stack: **`Power BI`, `SQL`, `Excel`, `Python`, `MIS Reporting`, `Data Visualization`**
- **Hardest direct entry roles:** **`Data Engineer`** (**`1.53%`** fresher share) and **`Data Scientist`** (**`2.81%`** fresher share)
- **Top Fresher Cities:** **Mumbai (`289`)**, **Noida (`228`)**, **Remote (`161`, lowest median `1.80 LPA`)**, **Gurgaon (`159`)**, **Ahmedabad (`154`, highest fresher share `11.53%`)**

---

## EDA Charts

| Top 10 In-Demand Skills | Median Salary by Role | Top 7 Cities: Total vs. Fresher |
| :---: | :---: | :---: |
| ![Top Skills](chart1_top_skills.png) | ![Salary by Role](chart2_role_salary.png) | ![Top Cities](chart3_top_cities.png) |

---

## Tech Stack & Pipeline

1. **Data Cleaning (`01_data_cleaning.ipynb`, Python, Pandas, Regex)**
   - Deduplicated by `job_url` (removed `2,078` multi-city duplicates)
   - Fixed salary parsing (`/month` × 12, mixed ranges like `50,000-15 Lacs PA` and `70 Lacs-1 Cr PA`, `Unpaid` tier, outlier exclusion)
   - Fixed internship durations (`6 months duration` → `Internship`), date-corrupted strings (`13 Jun` → `Unspecified`), and `10–15 Yrs` min-year clamping; added `exp_sort_order` for logical Power BI sorting
   - Built a **2-column star-schema skills bridge table** (`cleaned_job_skills.csv`: `job_id`, `skill`), shrinking file size by **91%** (`29.25 MB` → **`2.57 MB`**) and preventing double-counting
2. **EDA & Visualization (`02_eda_visualization.ipynb`, Matplotlib, Seaborn)**
   - Regenerated clean visuals aligned to the star-schema tables with zero deprecation warnings
3. **SQL Analysis (`03_sql_analysis.sql`, MySQL 8+)**
   - 10 analytical queries including star-schema `JOIN`s, fresher share %, paid vs. unpaid breakdown, work-mode comparison, and window functions (`DENSE_RANK()`)
4. **Power BI Dashboard (`Fresher_Job_Market_Analytics.pbix`)**
   - 2 interactive pages (`Market Overview` + `Fresher Insights`) with dedicated `_Measures` DAX table, logical experience sorting, cross-filtering slicers, and `TopN` charts

---

## Project Structure

```text
Job_Market_Analytics/
├── README.md
├── requirements.txt
├── .gitignore
├── 01_data_cleaning.ipynb             # Raw -> clean star-schema CSVs
├── 02_eda_visualization.ipynb         # Fresher-focused EDA & chart generation
├── 03_sql_analysis.sql                # 10 MySQL analytical queries (with JOINs & window functions)
├── Fresher_Job_Market_Analytics.pbix  # 2-page interactive Power BI dashboard
├── Dashboard_preview1.png             # Page 1: Market Overview
├── Dashboard_preview2.png             # Page 2: Fresher Insights Playbook
├── chart1_top_skills.png              # EDA: Top 10 skills
├── chart2_role_salary.png             # EDA: Median salary by role
├── chart3_top_cities.png              # EDA: Top 7 cities (Total vs. Fresher)
├── indian_tech_jobs_2026.csv          # Raw scraped Naukri.com dataset (23,201 rows)
├── cleaned_jobs_master.csv            # Cleaned master jobs table (21,123 rows)
└── cleaned_job_skills.csv             # Normalized star-schema bridge table (140,551 rows)
```

---

## Data Limitations (Disclosed Transparently)
- **Salary disclosure:** Only **~10.5%** of overall postings (`13.0%` of fresher postings) disclose paid salary on Naukri.com. Sample sizes (`n`) are shown alongside salary benchmarks, and **median** is prioritized over mean due to right-skew.
- **Hyderabad sampling:** `scraped_city` contained only **70 direct Hyderabad scrapes in the cleaned dataset (80 in raw)** compared to `1,388 to 3,623` for other major metros, so Hyderabad appears lower than its true market share.
- **Scrape timestamp:** Source `scraped_at` reads `2025-06-10`, while most `job_url` suffixes carry `2026` dates.

---

## How to Run Locally

```bash
pip install -r requirements.txt
```
1. Open and run `01_data_cleaning.ipynb` to regenerate `cleaned_jobs_master.csv` and `cleaned_job_skills.csv`.
2. Open and run `02_eda_visualization.ipynb` to regenerate the 3 EDA charts (set `MYSQL_PASSWORD` env var if importing to MySQL).
3. Run `03_sql_analysis.sql` in MySQL Workbench.
4. Open `Fresher_Job_Market_Analytics.pbix` in Power BI Desktop. *(If refreshing locally, point the master CSV source to `cleaned_jobs_master.csv` under Transform Data → Data Source Settings.)*
