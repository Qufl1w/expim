-- Values in kopecks. Receipts precede sales on the same day.
-- Each lot and sale spans a half-open interval of unit numbers.
CREATE TEMP VIEW allocations AS
WITH lots AS (
 SELECT *, sum(qty) OVER (PARTITION BY product ORDER BY date,id) AS hi FROM receipts
), orders AS (
 SELECT *, sum(qty) OVER (PARTITION BY product ORDER BY date,id) AS hi FROM sales
)
SELECT s.id AS sale, r.id AS lot, r.date, r.price,
 min(s.hi,r.hi)-max(s.hi-s.qty,r.hi-r.qty) AS qty
FROM orders s JOIN lots r ON r.product=s.product AND r.date<=s.date
 AND s.hi>r.hi-r.qty AND r.hi>s.hi-s.qty;

-- Report
WITH costs AS (
 SELECT sale,sum(price*qty) cost FROM allocations GROUP BY sale
), period AS (
 SELECT s.*,s.qty*s.price revenue,c.cost FROM sales s JOIN costs c ON c.sale=s.id
 WHERE date BETWEEN @start AND @end
), dimensions AS (
 SELECT 'product' kind,product name,* FROM period
 UNION ALL SELECT 'market',market,* FROM period
 UNION ALL SELECT 'day',date,* FROM period
 UNION ALL SELECT 'total','all',* FROM period
), grouped AS (
 SELECT kind,name,sum(qty) units,sum(revenue) revenue,sum(cost) cost,
 sum(commission) commission,sum(logistics) logistics,sum(ads) ads,
 sum(commission+logistics+ads) expenses,
 sum(revenue-cost-commission-logistics-ads) profit
 FROM dimensions GROUP BY kind,name
)
SELECT *,round(100.0*profit/nullif(revenue,0),2) margin FROM grouped ORDER BY kind,name;