--
-- PostgreSQL database dump
--

\restrict cstK96ZwIXZGoJTWiM4828aixhFtf1d7biUHqIISperUBspk1zjBlAsjOJfc0ff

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
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: assignments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.assignments (
    id bigint NOT NULL,
    complaint_id bigint NOT NULL,
    department_id integer NOT NULL,
    assigned_to bigint NOT NULL,
    assigned_by bigint NOT NULL,
    instructions text,
    status character varying(30) DEFAULT 'Assigned'::character varying NOT NULL,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL,
    due_at timestamp with time zone,
    started_at timestamp with time zone,
    completed_at timestamp with time zone,
    work_notes text,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT assignments_status_check CHECK (((status)::text = ANY ((ARRAY['Assigned'::character varying, 'Accepted'::character varying, 'In Progress'::character varying, 'Repair Completed'::character varying, 'Cancelled'::character varying, 'Reassigned'::character varying])::text[])))
);


--
-- Name: assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.assignments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.assignments_id_seq OWNED BY public.assignments.id;


--
-- Name: complaint_images; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.complaint_images (
    id bigint NOT NULL,
    complaint_id bigint NOT NULL,
    uploaded_by bigint,
    image_type character varying(20) NOT NULL,
    image_url text NOT NULL,
    caption text,
    verification_status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    verified_by bigint,
    verification_notes text,
    verified_at timestamp with time zone,
    uploaded_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT complaint_images_image_type_check CHECK (((image_type)::text = ANY ((ARRAY['Before'::character varying, 'After'::character varying, 'Additional'::character varying])::text[]))),
    CONSTRAINT complaint_images_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['Pending'::character varying, 'Verified'::character varying, 'Rejected'::character varying])::text[])))
);


--
-- Name: complaint_images_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.complaint_images_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: complaint_images_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.complaint_images_id_seq OWNED BY public.complaint_images.id;


--
-- Name: complaints; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.complaints (
    id bigint NOT NULL,
    citizen_id bigint,
    department_id integer,
    category character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    description text NOT NULL,
    location_name text,
    latitude double precision NOT NULL,
    longitude double precision NOT NULL,
    geom public.geography(Point,4326) GENERATED ALWAYS AS ((public.st_setsrid(public.st_makepoint(longitude, latitude), 4326))::public.geography) STORED,
    priority character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    status character varying(30) DEFAULT 'AI Triaging'::character varying NOT NULL,
    ai_classification_score double precision,
    ai_suggested_issue text,
    root_cause_hypothesis text,
    resolution_notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    resolved_at timestamp with time zone,
    CONSTRAINT complaints_ai_classification_score_check CHECK (((ai_classification_score >= (0)::double precision) AND (ai_classification_score <= (100)::double precision))),
    CONSTRAINT complaints_category_check CHECK (((category)::text = ANY ((ARRAY['Roads'::character varying, 'Waste'::character varying, 'Drainage'::character varying, 'Streetlights'::character varying, 'Water Infrastructure'::character varying, 'Public Facilities'::character varying, 'Unknown'::character varying])::text[]))),
    CONSTRAINT complaints_latitude_check CHECK (((latitude >= ('-90'::integer)::double precision) AND (latitude <= (90)::double precision))),
    CONSTRAINT complaints_longitude_check CHECK (((longitude >= ('-180'::integer)::double precision) AND (longitude <= (180)::double precision))),
    CONSTRAINT complaints_priority_check CHECK (((priority)::text = ANY ((ARRAY['Pending'::character varying, 'Low'::character varying, 'Medium'::character varying, 'High'::character varying, 'Critical'::character varying])::text[]))),
    CONSTRAINT complaints_status_check CHECK (((status)::text = ANY ((ARRAY['AI Triaging'::character varying, 'Under Review'::character varying, 'Assigned'::character varying, 'In Progress'::character varying, 'Pending Verification'::character varying, 'Resolved'::character varying, 'Reopened'::character varying, 'Rejected'::character varying])::text[])))
);


--
-- Name: complaints_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.complaints_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: complaints_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.complaints_id_seq OWNED BY public.complaints.id;


--
-- Name: departments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.departments (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: departments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.departments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: departments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.departments_id_seq OWNED BY public.departments.id;


--
-- Name: incident_relationships; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incident_relationships (
    id bigint NOT NULL,
    source_complaint_id bigint NOT NULL,
    target_complaint_id bigint NOT NULL,
    relationship_type character varying(30) NOT NULL,
    ai_score double precision,
    distance_meters double precision,
    reasoning text,
    evidence jsonb DEFAULT '{}'::jsonb NOT NULL,
    verification_status character varying(20) DEFAULT 'Pending'::character varying NOT NULL,
    reviewed_by bigint,
    review_notes text,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT incident_relationships_ai_score_check CHECK (((ai_score >= (0)::double precision) AND (ai_score <= (100)::double precision))),
    CONSTRAINT incident_relationships_check CHECK ((source_complaint_id <> target_complaint_id)),
    CONSTRAINT incident_relationships_distance_meters_check CHECK ((distance_meters >= (0)::double precision)),
    CONSTRAINT incident_relationships_relationship_type_check CHECK (((relationship_type)::text = ANY ((ARRAY['Duplicate'::character varying, 'Related'::character varying, 'Possible Root Cause'::character varying, 'Dependency'::character varying, 'Recurring'::character varying])::text[]))),
    CONSTRAINT incident_relationships_verification_status_check CHECK (((verification_status)::text = ANY ((ARRAY['Pending'::character varying, 'Confirmed'::character varying, 'Rejected'::character varying])::text[])))
);


--
-- Name: incident_relationships_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.incident_relationships_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: incident_relationships_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.incident_relationships_id_seq OWNED BY public.incident_relationships.id;


--
-- Name: status_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.status_history (
    id bigint NOT NULL,
    complaint_id bigint NOT NULL,
    changed_by bigint,
    previous_status character varying(30),
    new_status character varying(30) NOT NULL,
    change_source character varying(20) DEFAULT 'System'::character varying NOT NULL,
    notes text,
    changed_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT status_history_change_source_check CHECK (((change_source)::text = ANY ((ARRAY['Citizen'::character varying, 'Employee'::character varying, 'Official'::character varying, 'AI'::character varying, 'System'::character varying])::text[])))
);


--
-- Name: status_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.status_history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: status_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.status_history_id_seq OWNED BY public.status_history.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    full_name character varying(150) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash text NOT NULL,
    role character varying(20) DEFAULT 'citizen'::character varying NOT NULL,
    department_id integer,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['citizen'::character varying, 'employee'::character varying, 'official'::character varying])::text[])))
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: assignments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments ALTER COLUMN id SET DEFAULT nextval('public.assignments_id_seq'::regclass);


--
-- Name: complaint_images id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaint_images ALTER COLUMN id SET DEFAULT nextval('public.complaint_images_id_seq'::regclass);


--
-- Name: complaints id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints ALTER COLUMN id SET DEFAULT nextval('public.complaints_id_seq'::regclass);


--
-- Name: departments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments ALTER COLUMN id SET DEFAULT nextval('public.departments_id_seq'::regclass);


--
-- Name: incident_relationships id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships ALTER COLUMN id SET DEFAULT nextval('public.incident_relationships_id_seq'::regclass);


--
-- Name: status_history id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.status_history ALTER COLUMN id SET DEFAULT nextval('public.status_history_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: assignments assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_pkey PRIMARY KEY (id);


--
-- Name: complaint_images complaint_images_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaint_images
    ADD CONSTRAINT complaint_images_pkey PRIMARY KEY (id);


--
-- Name: complaints complaints_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_pkey PRIMARY KEY (id);


--
-- Name: departments departments_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_key UNIQUE (name);


--
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- Name: incident_relationships incident_relationships_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships
    ADD CONSTRAINT incident_relationships_pkey PRIMARY KEY (id);


--
-- Name: incident_relationships incident_relationships_source_complaint_id_target_complaint_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships
    ADD CONSTRAINT incident_relationships_source_complaint_id_target_complaint_key UNIQUE (source_complaint_id, target_complaint_id, relationship_type);


--
-- Name: status_history status_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.status_history
    ADD CONSTRAINT status_history_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: assignments_complaint_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX assignments_complaint_idx ON public.assignments USING btree (complaint_id);


--
-- Name: assignments_employee_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX assignments_employee_idx ON public.assignments USING btree (assigned_to);


--
-- Name: complaint_images_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaint_images_idx ON public.complaint_images USING btree (complaint_id);


--
-- Name: complaints_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_category_idx ON public.complaints USING btree (category);


--
-- Name: complaints_geom_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_geom_idx ON public.complaints USING gist (geom);


--
-- Name: complaints_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX complaints_status_idx ON public.complaints USING btree (status);


--
-- Name: relationships_source_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX relationships_source_idx ON public.incident_relationships USING btree (source_complaint_id);


--
-- Name: relationships_target_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX relationships_target_idx ON public.incident_relationships USING btree (target_complaint_id);


--
-- Name: status_history_complaint_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX status_history_complaint_idx ON public.status_history USING btree (complaint_id, changed_at);


--
-- Name: assignments assignments_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.users(id);


--
-- Name: assignments assignments_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id);


--
-- Name: assignments assignments_complaint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_complaint_id_fkey FOREIGN KEY (complaint_id) REFERENCES public.complaints(id);


--
-- Name: assignments assignments_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assignments
    ADD CONSTRAINT assignments_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- Name: complaint_images complaint_images_complaint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaint_images
    ADD CONSTRAINT complaint_images_complaint_id_fkey FOREIGN KEY (complaint_id) REFERENCES public.complaints(id);


--
-- Name: complaint_images complaint_images_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaint_images
    ADD CONSTRAINT complaint_images_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: complaint_images complaint_images_verified_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaint_images
    ADD CONSTRAINT complaint_images_verified_by_fkey FOREIGN KEY (verified_by) REFERENCES public.users(id);


--
-- Name: complaints complaints_citizen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_citizen_id_fkey FOREIGN KEY (citizen_id) REFERENCES public.users(id);


--
-- Name: complaints complaints_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.complaints
    ADD CONSTRAINT complaints_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- Name: incident_relationships incident_relationships_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships
    ADD CONSTRAINT incident_relationships_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(id);


--
-- Name: incident_relationships incident_relationships_source_complaint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships
    ADD CONSTRAINT incident_relationships_source_complaint_id_fkey FOREIGN KEY (source_complaint_id) REFERENCES public.complaints(id);


--
-- Name: incident_relationships incident_relationships_target_complaint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incident_relationships
    ADD CONSTRAINT incident_relationships_target_complaint_id_fkey FOREIGN KEY (target_complaint_id) REFERENCES public.complaints(id);


--
-- Name: status_history status_history_changed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.status_history
    ADD CONSTRAINT status_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES public.users(id);


--
-- Name: status_history status_history_complaint_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.status_history
    ADD CONSTRAINT status_history_complaint_id_fkey FOREIGN KEY (complaint_id) REFERENCES public.complaints(id);


--
-- Name: users users_department_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_department_id_fkey FOREIGN KEY (department_id) REFERENCES public.departments(id);


--
-- PostgreSQL database dump complete
--

\unrestrict cstK96ZwIXZGoJTWiM4828aixhFtf1d7biUHqIISperUBspk1zjBlAsjOJfc0ff

