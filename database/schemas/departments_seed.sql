--
-- PostgreSQL database dump
--

\restrict CNqSfFOjo8dPxbcskHXW2zfPaDELmUt0c0EYem9wTmW35qMGfNBu5bUIn3uHakU

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.departments (id, name, description, created_at) VALUES (1, 'Road Maintenance', 'Roads and potholes', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (2, 'Sanitation', 'Waste management', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (3, 'Drainage Maintenance', 'Drainage infrastructure', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (4, 'Electrical Maintenance', 'Public streetlights', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (5, 'Water Supply', 'Water infrastructure', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (6, 'Public Works', 'Public facilities', '2026-12-06 15:34:53.667908+05:30');
INSERT INTO public.departments (id, name, description, created_at) VALUES (7, 'Manual Review', 'Unknown or unclassified complaints', '2026-12-06 15:34:53.667908+05:30');


--
-- Name: departments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.departments_id_seq', 7, true);


--
-- PostgreSQL database dump complete
--

\unrestrict CNqSfFOjo8dPxbcskHXW2zfPaDELmUt0c0EYem9wTmW35qMGfNBu5bUIn3uHakU

