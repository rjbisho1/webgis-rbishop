-- Exercise 1, Question 1: Hydration stations in Phoenix
SELECT COUNT(*) AS hydration_stations
FROM cooling_centers
WHERE city = 'Phoenix'
  AND kind = 'Hydration Station';
-- Exercise 1, Question 2: Mesa sites that allow pets
SELECT name
FROM cooling_centers
WHERE city = 'Mesa'
  AND pets = 'Yes';
-- Exercise 1, Question 3: Scottsdale sites alphabetically
SELECT name
FROM cooling_centers
WHERE city = 'Scottsdale'
ORDER BY name;
-- Exercise 1, Question 4: Number of sites in Tempe
SELECT COUNT(*) AS tempe_sites
FROM cooling_centers
WHERE city = 'Tempe';
-- Exercise 2, Question 1: Rail stations per city, biggest count first
SELECT city, COUNT(*) AS station_count
FROM rail_stations
GROUP BY city
ORDER BY station_count DESC;
-- Exercise 2, Question 2: Sites in cities with fewer than 50,000 people
SELECT cooling_centers.name, cooling_centers.city, cities.pop_2020
FROM cooling_centers
JOIN cities ON cooling_centers.city = cities.name
WHERE cities.pop_2020 < 50000;
-- Exercise 2, Question 3: Maricopa County cities with a library site
SELECT DISTINCT cities.name
FROM cities
JOIN cooling_centers ON cities.name = cooling_centers.city
WHERE cities.county = 'Maricopa'
  AND cooling_centers.name LIKE '%Library%'
ORDER BY cities.name;
-- Exercise 2, Question 4: Average population of cities with at least one site
SELECT AVG(pop_2020) AS average_population
FROM cities
WHERE name IN (
    SELECT city
    FROM cooling_centers
);
-- Exercise 3, Question 1: Hydration stations within 400 m of light rail
SELECT COUNT(DISTINCT cooling_centers.id) AS hydration_stations
FROM cooling_centers
JOIN rail_stations
  ON ST_DWithin(
      cooling_centers.geom::geography,
      rail_stations.geom::geography,
      400
  )
WHERE cooling_centers.kind = 'Hydration Station'
  AND rail_stations.service = 'Light Rail';
  -- Exercise 3, Question 2: Streetcar stations by city
SELECT city, COUNT(*) AS streetcar_stations
FROM rail_stations
WHERE service = 'StreetCar'
GROUP BY city
ORDER BY city;
-- Exercise 3, Question 3: Nearest station to Burton Barr Central Library
SELECT rail_stations.name,
       ST_Distance(
           cooling_centers.geom::geography,
           rail_stations.geom::geography
       ) AS distance_meters
FROM cooling_centers
CROSS JOIN rail_stations
WHERE cooling_centers.name = 'Burton Barr Central Library'
ORDER BY distance_meters
LIMIT 1;