-- ============================================================
-- Indian Tech & Data Job Market: Fresher Trends (2026)
-- SQL Analysis Script (MySQL 8+)
-- Tables (star schema linked on job_id):
--   jobs       <- cleaned_jobs_master.csv (21,123 unique rows)
--   job_skills <- cleaned_job_skills.csv  (140,551 rows: job_id, skill)
-- ============================================================

CREATE DATABASE IF NOT EXISTS job_market_db;
USE job_market_db;

-- 1. Role-wise Total Openings, Fresher Share % & Disclosed Salary (LPA)
SELECT
    clean_role,
    COUNT(*) AS total_jobs,
    SUM(CASE WHEN is_fresher_friendly = 1 THEN 1 ELSE 0 END) AS fresher_jobs,
    ROUND(100.0 * SUM(CASE WHEN is_fresher_friendly = 1 THEN 1 ELSE 0 END) / COUNT(*), 2) AS fresher_share_pct,
    SUM(CASE WHEN salary_disclosed = 1 THEN 1 ELSE 0 END) AS disclosed_jobs,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_salary_lpa
FROM jobs
GROUP BY clean_role
ORDER BY total_jobs DESC;

-- 2. Actual Top 7 Hiring Cities (overall) & Average Disclosed Salary
--    Note: Hyderabad is under-sampled in source scraped_city (70 cleaned / 80 raw direct scrapes).
SELECT
    clean_city,
    COUNT(*) AS job_count,
    SUM(CASE WHEN is_fresher_friendly = 1 THEN 1 ELSE 0 END) AS fresher_jobs,
    SUM(CASE WHEN salary_disclosed = 1 THEN 1 ELSE 0 END) AS disclosed_jobs,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_salary_lpa
FROM jobs
GROUP BY clean_city
ORDER BY job_count DESC
LIMIT 7;

-- 3. Top 7 Cities Specifically for Freshers (0 Yrs & Internships)
SELECT
    clean_city,
    COUNT(*) AS fresher_jobs,
    SUM(CASE WHEN salary_disclosed = 1 THEN 1 ELSE 0 END) AS paid_disclosed_jobs,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_fresher_lpa
FROM jobs
WHERE is_fresher_friendly = 1
GROUP BY clean_city
ORDER BY fresher_jobs DESC
LIMIT 7;

-- 4. Experience Entry Barrier & Salary Growth (Logical Career Order)
SELECT
    exp_sort_order,
    experience_tier,
    COUNT(*) AS total_jobs,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER(), 2) AS share_pct,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_lpa
FROM jobs
GROUP BY exp_sort_order, experience_tier
ORDER BY exp_sort_order ASC;

-- 5. Fresher Salary Reality: Paid vs. Unpaid vs. Undisclosed
SELECT
    CASE
        WHEN salary_tier = 'Unpaid' THEN 'Unpaid'
        WHEN salary_disclosed = 1 THEN 'Paid (Disclosed)'
        ELSE 'Undisclosed'
    END AS pay_status,
    COUNT(*) AS fresher_jobs,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER(), 2) AS share_pct
FROM jobs
WHERE is_fresher_friendly = 1
GROUP BY pay_status
ORDER BY fresher_jobs DESC;

-- 6. Work Mode Comparison: Freshers vs. Experienced
SELECT
    CASE WHEN is_fresher_friendly = 1 THEN 'Fresher (0 Yrs / Intern)' ELSE 'Experienced (1+ Yrs)' END AS candidate_type,
    work_mode,
    COUNT(*) AS total_openings,
    ROUND(
        100.0 * COUNT(*) / SUM(COUNT(*)) OVER(PARTITION BY is_fresher_friendly),
        2
    ) AS pct_within_group
FROM jobs
GROUP BY is_fresher_friendly, candidate_type, work_mode
ORDER BY is_fresher_friendly DESC, total_openings DESC;

-- 7. Top 10 In-Demand Skills for Data Analyst / BI Freshers (Star-Schema JOIN)
SELECT
    s.skill,
    COUNT(DISTINCT s.job_id) AS fresher_demand_count
FROM job_skills s
JOIN jobs j ON s.job_id = j.job_id
WHERE j.is_fresher_friendly = 1
  AND j.clean_role = 'Data Analyst / BI'
GROUP BY s.skill
ORDER BY fresher_demand_count DESC
LIMIT 10;

-- 8. Top 10 Highest-Paying Roles Across Top Cities (Window Function, min 10 disclosed)
WITH CityRoleRank AS (
    SELECT
        clean_city,
        clean_role,
        COUNT(*) AS disclosed_jobs,
        ROUND(AVG(salary_midpoint_lpa), 2) AS avg_lpa,
        DENSE_RANK() OVER(PARTITION BY clean_city ORDER BY AVG(salary_midpoint_lpa) DESC) AS rnk
    FROM jobs
    WHERE salary_disclosed = 1
      AND clean_city IN ('Mumbai', 'Bangalore', 'Pune', 'Chennai', 'Noida', 'Gurgaon')
    GROUP BY clean_city, clean_role
    HAVING COUNT(*) >= 10
)
SELECT clean_city, clean_role, disclosed_jobs, avg_lpa, rnk
FROM CityRoleRank
WHERE rnk <= 3
ORDER BY clean_city, rnk;

-- 9. Top 12 Companies Hiring Freshers
SELECT
    company_name,
    COUNT(*) AS fresher_openings
FROM jobs
WHERE is_fresher_friendly = 1
GROUP BY company_name
ORDER BY fresher_openings DESC
LIMIT 12;

-- 10. Top 10 Highest-Paying Skills Overall (min 30 disclosed postings)
SELECT
    s.skill,
    COUNT(DISTINCT s.job_id) AS disclosed_jobs,
    ROUND(AVG(j.salary_midpoint_lpa), 2) AS avg_salary_lpa
FROM job_skills s
JOIN jobs j ON s.job_id = j.job_id
WHERE j.salary_disclosed = 1
GROUP BY s.skill
HAVING COUNT(DISTINCT s.job_id) >= 30
ORDER BY avg_salary_lpa DESC
LIMIT 10;
