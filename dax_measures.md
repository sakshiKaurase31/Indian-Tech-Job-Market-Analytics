# Power BI DAX Measures (`_Measures` table)

All measures live in a dedicated `_Measures` table inside `Fresher_Job_Market_Analytics.pbix` and aggregate over `cleaned_jobs_master` (`21,123` unique postings) linked 1-to-Many on `job_id` to `cleaned_job_skills` (`140,551` normalized skill rows).

Keeping KPI measures out of the exploded skills table prevents averages from skewing toward jobs that list more skills.

```dax
Total Jobs =
COUNTROWS(cleaned_jobs_master)

Fresher Jobs =
CALCULATE(
    COUNTROWS(cleaned_jobs_master),
    cleaned_jobs_master[is_fresher_friendly] = TRUE()
)

Fresher Share % =
DIVIDE([Fresher Jobs], [Total Jobs], 0)

Hiring Companies =
DISTINCTCOUNT(cleaned_jobs_master[company_name])

Avg Salary (LPA) =
CALCULATE(
    AVERAGE(cleaned_jobs_master[salary_midpoint_lpa]),
    cleaned_jobs_master[salary_disclosed] = TRUE()
)

Median Salary (LPA) =
CALCULATE(
    MEDIAN(cleaned_jobs_master[salary_midpoint_lpa]),
    cleaned_jobs_master[salary_disclosed] = TRUE()
)

Disclosed Jobs =
CALCULATE(
    COUNTROWS(cleaned_jobs_master),
    cleaned_jobs_master[salary_disclosed] = TRUE()
)

Unpaid Fresher % =
DIVIDE(
    CALCULATE(
        COUNTROWS(cleaned_jobs_master),
        cleaned_jobs_master[is_fresher_friendly] = TRUE(),
        cleaned_jobs_master[salary_tier] = "Unpaid"
    ),
    [Fresher Jobs],
    0
)

Fresher On-site % =
DIVIDE(
    CALCULATE(
        COUNTROWS(cleaned_jobs_master),
        cleaned_jobs_master[is_fresher_friendly] = TRUE(),
        cleaned_jobs_master[work_mode] = "On-site"
    ),
    [Fresher Jobs],
    0
)

Skill Mentions =
DISTINCTCOUNT(cleaned_job_skills[job_id])
```

## Notes
- `experience_tier` is sorted by the numeric helper column `exp_sort_order` (`1` = Internship through `7` = Unspecified) using **Sort by column**.
- `salary_disclosed = TRUE()` excludes `Undisclosed`, `Unpaid` (`271` fresher rows), `0 PA`, and the `9.5 Cr` source typo.
