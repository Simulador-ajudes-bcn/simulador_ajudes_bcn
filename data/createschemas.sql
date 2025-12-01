-- public.simulations definition

CREATE SCHEMA IF NOT EXISTS simulations;

DROP SCHEMA IF EXISTS lesmevesajudes CASCADE; -- only this as here lives the shared data
CREATE SCHEMA IF NOT EXISTS lesmevesajudes;
