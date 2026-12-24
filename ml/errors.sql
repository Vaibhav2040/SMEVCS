WITH bands AS (
    SELECT CASE WHEN target <= 80 THEN '65-80%'
                WHEN target <= 90 THEN '81-90%'
                ELSE '91-100%' END AS band,
           ABS(actual - formula) AS baseline_error,
           ABS(actual - regression) AS model_error
    FROM results
)
SELECT band, COUNT(*) AS sessions,
       AVG(baseline_error) AS formula_mae,
       AVG(model_error) AS model_mae,
       MAX(model_error) AS worst_miss
FROM bands
GROUP BY band
ORDER BY band;
