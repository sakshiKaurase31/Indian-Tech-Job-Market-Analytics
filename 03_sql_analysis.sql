CREATE DATABASE job_market_db;
USE job_market_db;
USE job_market_db;

-- 1. Role-wise Total Openings & Average Disclosed Salary (LPA)
SELECT 
    clean_role,
    COUNT(*) AS total_jobs,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_salary_lpa
FROM jobs
GROUP BY clean_role
ORDER BY total_jobs DESC;

-- 2. Top 7 Hiring Cities & Their Average Salary
SELECT 
    clean_city,
    COUNT(*) AS job_count,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_salary_lpa
FROM jobs
WHERE clean_city IN ('Bangalore', 'Mumbai', 'Pune', 'Hyderabad', 'Delhi', 'Gurgaon', 'Noida')
GROUP BY clean_city
ORDER BY job_count DESC;

-- 3. Top 10 Most Demanded Skills for Data Analysts
SELECT 
    skill,
    COUNT(*) AS demand_count
FROM job_skills
WHERE clean_role = 'Data Analyst'
GROUP BY skill
ORDER BY demand_count DESC
LIMIT 10;

-- 4. Work Mode Distribution (On-site vs Hybrid vs Remote)
SELECT 
    work_mode,
    COUNT(*) AS total_openings,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) AS percentage_share
FROM jobs
GROUP BY work_mode
ORDER BY total_openings DESC;

-- 5. Experience Tier vs. Salary Growth
SELECT 
    experience_tier,
    COUNT(*) AS total_jobs,
    ROUND(AVG(CASE WHEN salary_disclosed = 1 THEN salary_midpoint_lpa END), 2) AS avg_lpa
FROM jobs
WHERE experience_tier IS NOT NULL AND experience_tier != ''
GROUP BY experience_tier
ORDER BY avg_lpa ASC;

-- 6. Top 3 Highest-Paying Roles in Major Cities (Window Function)
WITH CityRoleRank AS (
    SELECT 
        clean_city,
        clean_role,
        ROUND(AVG(salary_midpoint_lpa), 2) AS avg_lpa,
        DENSE_RANK() OVER(PARTITION BY clean_city ORDER BY AVG(salary_midpoint_lpa) DESC) AS rnk
    FROM jobs
    WHERE salary_disclosed = 1 
      AND clean_city IN ('Bangalore', 'Pune', 'Mumbai', 'Hyderabad')
    GROUP BY clean_city, clean_role
)
SELECT clean_city, clean_role, avg_lpa
FROM CityRoleRank
WHERE rnk <= 3;
