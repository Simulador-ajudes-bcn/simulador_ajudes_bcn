-- public.simulations definition

-- Drop table

-- DROP TABLE simulations;

CREATE SCHEMA IF NOT EXISTS simulations;

-- ALTER TABLE IF EXISTS simulations SET SCHEMA simulations;
-- 
-- CREATE TABLE IF NOT EXISTS simulations.simulations (
-- 	id varchar NOT NULL,
-- 	accepted_result bool NULL,
-- 	created_at timestamp NULL DEFAULT CURRENT_TIMESTAMP,
-- 	"result" jsonb NULL,
-- 	id_parent varchar NULL,
-- 	simulation jsonb NULL,
-- 	CONSTRAINT simulation_reports_pk PRIMARY KEY (id)
-- );
