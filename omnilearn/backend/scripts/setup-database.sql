-- Create database if not exists
CREATE DATABASE IF NOT EXISTS omnilearn_db;

-- Create user if not exists and grant privileges
DO
$do$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_catalog.pg_roles
      WHERE  rolname = 'omnilearn') THEN
      CREATE USER omnilearn WITH PASSWORD 'omnilearn_password';
   END IF;
END
$do$;

-- Grant all privileges on database
GRANT ALL PRIVILEGES ON DATABASE omnilearn_db TO omnilearn;

-- Connect to the database
\c omnilearn_db;

-- Grant schema permissions
GRANT ALL ON SCHEMA public TO omnilearn;