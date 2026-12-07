import {
  Building2,
  Camera,
  CheckCircle2,
  CloudRain,
  Construction,
  Droplets,
  GitBranch,
  Lightbulb,
  Network,
  ScanEye,
  SearchCheck,
  Send,
  ShieldCheck,
  Trash2,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import catDrainageImg from "../assets/images/cat-drainage.jpg";
import catFacilitiesImg from "../assets/images/cat-facilities.jpg";
import catRoadsImg from "../assets/images/cat-roads.jpg";
import catStreetlightsImg from "../assets/images/cat-streetlights.jpg";
import catWasteImg from "../assets/images/cat-waste.jpg";
import catWaterImg from "../assets/images/cat-water.jpg";
import complaintDrainageImg from "../assets/images/complaint-drainage.jpg";
import complaintPotholeImg from "../assets/images/complaint-pothole.jpg";
import complaintStreetlightImg from "../assets/images/complaint-streetlight.jpg";

export type InfrastructureCategoryName =
  | "Roads"
  | "Waste"
  | "Drainage"
  | "Streetlights"
  | "Water Infrastructure"
  | "Public Facilities" | "Unknown";

export interface InfrastructureCategory {
  name: InfrastructureCategoryName;
  icon: LucideIcon;
  openCount: number;
  image: string;
  landingAlt: string;
  dashboardAlt: string;
  landingDescription: string;
  dashboardSubtitle: string;
}

export const INFRASTRUCTURE_CATEGORIES: InfrastructureCategory[] = [
  {
    name: "Roads",
    icon: Construction,
    openCount: 12,
    image: catRoadsImg,
    landingAlt: "Modern Indian urban asphalt road",
    dashboardAlt: "Roads infrastructure",
    landingDescription: "Potholes, sub-base fatigue, and lane markings.",
    dashboardSubtitle: "Potholes & paving",
  },
  {
    name: "Waste",
    icon: Trash2,
    openCount: 7,
    image: catWasteImg,
    landingAlt: "Urban municipal waste segregation bins",
    dashboardAlt: "Waste management infrastructure",
    landingDescription: "Smart bins, collection delays, and illegal dumping.",
    dashboardSubtitle: "Bins & collection",
  },
  {
    name: "Drainage",
    icon: CloudRain,
    openCount: 9,
    image: catDrainageImg,
    landingAlt: "Urban stormwater drainage grate and curb channel",
    dashboardAlt: "Drainage infrastructure",
    landingDescription: "Stormwater grates, culverts, and monsoon pooling.",
    dashboardSubtitle: "Stormwater & grates",
  },
  {
    name: "Streetlights",
    icon: Lightbulb,
    openCount: 5,
    image: catStreetlightsImg,
    landingAlt: "Modern LED streetlamps along an Indian city avenue",
    dashboardAlt: "Streetlights infrastructure",
    landingDescription: "Crosswalk lighting, transformer relays, and poles.",
    dashboardSubtitle: "Outages & poles",
  },
  {
    name: "Water Infrastructure",
    icon: Droplets,
    openCount: 4,
    image: catWaterImg,
    landingAlt: "Municipal water utility valve station",
    dashboardAlt: "Water infrastructure",
    landingDescription: "Distribution mains, pressure drops, and hydrants.",
    dashboardSubtitle: "Mains & hydrants",
  },
  {
    name: "Public Facilities",
    icon: Building2,
    openCount: 3,
    image: catFacilitiesImg,
    landingAlt: "Modern Indian city transit shelter and public park",
    dashboardAlt: "Public facilities infrastructure",
    landingDescription: "Parks, bus shelters, footpaths, and civic plazas.",
    dashboardSubtitle: "Parks & transit stops",
  },
];

export const CATEGORY_THUMBNAIL_MAP: Record<InfrastructureCategoryName, string> = {
  Roads: complaintPotholeImg,
  Waste: catWasteImg,
  Drainage: complaintDrainageImg,
  Streetlights: complaintStreetlightImg,
  "Water Infrastructure": catWaterImg,
  "Public Facilities": catFacilitiesImg, Unknown: "",
};

export type CivicGraphNodeId =
  | "symptom-1"
  | "symptom-2"
  | "symptom-3"
  | "root-cause"
  | "resolution";

export interface CivicGraphNodeDetail {
  id: CivicGraphNodeId;
  tag: string;
  title: string;
  desc: string;
  evidence: string;
}

export const CIVIC_GRAPH_NODES: Record<CivicGraphNodeId, CivicGraphNodeDetail> = {
  "symptom-1": {
    id: "symptom-1",
    tag: "Citizen Report · CF-2048",
    title: "Elm Blvd Stormwater Pooling",
    desc: "Simulated citizen report with photo evidence at 08:15 AM showing standing water near Curb Inlet #4, grouped into Culvert #D-14.",
    evidence: "CF-2048 (08:15 AM, Elm Blvd) linked upstream to Ward 4 Culvert #D-14.",
  },
  "symptom-2": {
    id: "symptom-2",
    tag: "Citizen Report · CF-2041",
    title: "14th St Asphalt Sub-Base Crack",
    desc: "Simulated pavement fatigue report 40m downstream indicating sub-base saturation from blocked storm runoff.",
    evidence: "CF-2041 (Yesterday, 14th St) correlated with the same Ward 4 drainage basin.",
  },
  "symptom-3": {
    id: "symptom-3",
    tag: "Transit Sensor · CF-2052",
    title: "Metro Gate 2 Seepage",
    desc: "Simulated pedestrian underpass moisture alert correlated with the Ward 4 Culvert #D-14 drainage basin.",
    evidence: "CF-2052 (Metro Gate 2 sensor) shares upstream hydraulic load with CF-2048.",
  },
  "root-cause": {
    id: "root-cause",
    tag: "Root Cause Hub",
    title: "Blocked Storm Culvert #D-14",
    desc: "Instead of dispatching three separate crews for surface water, road cracking, and seepage, CivicGraph models the shared hydraulic bottleneck for one permanent hydro-jetting fix.",
    evidence: "CF-2048 (08:15 AM, Elm Blvd), CF-2041 (Yesterday, 14th St), CF-2052 (Metro Gate 2 sensor).",
  },
  resolution: {
    id: "resolution",
    tag: "Coordinated Dispatch",
    title: "Single Hydro-Jetting Crew Assigned",
    desc: "Simulated unified work order #WO-884 routed to Stormwater & Roads teams in this demo scenario.",
    evidence: "Work Order #WO-884 consolidates 3 demo tickets into 1 coordinated dispatch.",
  },
};

export interface PlatformFeature {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: "teal" | "sky";
  colSpanClass: string;
}

export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    title: "Multimodal Issue Intake",
    description:
      "Designed for citizens to submit photos, voice notes, or brief text with location context for structured classification and GPS verification.",
    icon: ScanEye,
    accent: "teal",
    colSpanClass: "md:col-span-7",
  },
  {
    title: "Root-Cause Investigation",
    description:
      "CivicGraph links spatial clusters and historical maintenance logs to highlight potential upstream infrastructure faults.",
    icon: GitBranch,
    accent: "sky",
    colSpanClass: "md:col-span-5",
  },
  {
    title: "Intelligent Coordination",
    description:
      "Routes unified work orders across Roads, Water, and Electrical departments so crews avoid redundant street excavation.",
    icon: Workflow,
    accent: "sky",
    colSpanClass: "md:col-span-5",
  },
  {
    title: "Verified Resolution & Transparency",
    description:
      "Every closed ticket is structured around before-and-after photo verification and citizen sign-off across wards.",
    icon: ShieldCheck,
    accent: "teal",
    colSpanClass: "md:col-span-7",
  },
];

export interface WorkflowStep {
  title: string;
  description: string;
  icon: LucideIcon;
  accent: "teal" | "sky";
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    title: "1. Detect",
    description: "Citizen snaps a photo or logs an issue with one tap.",
    icon: Camera,
    accent: "teal",
  },
  {
    title: "2. Connect",
    description: "CivicGraph links nearby reports and utility maps.",
    icon: Network,
    accent: "teal",
  },
  {
    title: "3. Investigate",
    description: "Root-cause clustering isolates shared upstream bottlenecks.",
    icon: SearchCheck,
    accent: "sky",
  },
  {
    title: "4. Coordinate",
    description: "Single multi-department crew dispatched with full context.",
    icon: Send,
    accent: "sky",
  },
  {
    title: "5. Resolve",
    description: "Photo proof and citizen confirmation close the loop.",
    icon: CheckCircle2,
    accent: "teal",
  },
];

export type MapFilterOption = "all" | "Drainage" | "Roads" | "Streetlights";

export interface MapPinItem {
  id: string;
  category: "Drainage" | "Roads" | "Streetlights";
  positionClass: string;
  title: string;
  meta: string;
  status: "AI Triaging" | "In Progress" | "Urgent";
}

export const MAP_PINS: MapPinItem[] = [
  {
    id: "CF-2048",
    category: "Drainage",
    positionClass: "top-[35%] left-[27%]",
    title: "CF-2048 · Blocked Storm Culvert (Elm Blvd & 14th St)",
    meta: "Demo Scenario: 3 nearby pooling reports linked to Culvert #D-14 sediment buildup.",
    status: "AI Triaging",
  },
  {
    id: "CF-2041",
    category: "Roads",
    positionClass: "top-[50%] left-[60%]",
    title: "CF-2041 · Deep Asphalt Pothole (Oakridge Ave)",
    meta: "Demo Scenario: Sub-base moisture fatigue flagged along bus lane; Crew #R-07 assigned.",
    status: "In Progress",
  },
  {
    id: "CF-2035",
    category: "Streetlights",
    positionClass: "top-[20%] left-[66%]",
    title: "CF-2035 · Crosswalk Streetlight Outage (14th St North)",
    meta: "Demo Scenario: Transformer relay #L-09 fault affecting 2 adjacent poles.",
    status: "Urgent",
  },
];

export interface ComplaintItem {
  id: string;
  category: InfrastructureCategoryName;
  title: string;
  meta: string;
  status: "AI Triaging" | "In Progress" | "Urgent" | "Resolved" | "Under Review" | "Assigned" | "Pending Verification" | "Reopened" | "Rejected";
  thumbnail: string;
  thumbnailAlt: string;
  detailLabel: string;
  detailText: string;
}

export const DEMO_COMPLAINTS: ComplaintItem[] = [
  {
    id: "CF-2048",
    category: "Drainage",
    title: "Stormwater pooling at Elm Blvd & 14th",
    meta: "Drainage · Demo 2h ago · Linked to Culvert #D-14",
    status: "AI Triaging",
    thumbnail: complaintDrainageImg,
    thumbnailAlt: "Stormwater pooling near Elm Blvd drain",
    detailLabel: "CivicGraph Root Cause (Demo)",
    detailText:
      "Clustered with 2 nearby demo reports (#CF-2046, #CF-2047). Upstream Storm Culvert #D-14 requires hydro-jetting rather than surface pumping.",
  },
  {
    id: "CF-2041",
    category: "Roads",
    title: "Deep asphalt pothole on Oakridge Ave",
    meta: "Roads · Demo yesterday · Crew #R-07 assigned",
    status: "In Progress",
    thumbnail: complaintPotholeImg,
    thumbnailAlt: "Asphalt pothole on Oakridge Ave",
    detailLabel: "Dispatch Note (Demo)",
    detailText:
      "Sub-base moisture fatigue flagged in simulated intake. Crew #R-07 scheduled with hot-mix asphalt and sealant.",
  },
  {
    id: "CF-2035",
    category: "Streetlights",
    title: "Crosswalk streetlight outage at 14th North",
    meta: "Streetlights · Demo 2d ago · Transformer relay fault",
    status: "Urgent",
    thumbnail: complaintStreetlightImg,
    thumbnailAlt: "Unlit streetlight at 14th North crosswalk",
    detailLabel: "Electrical Telemetry (Demo)",
    detailText:
      "Transformer Relay #L-09 fault affects 2 adjacent crosswalk poles in Ward 4 demo scenario. Escalated to night-safety queue.",
  },
  {
    id: "CF-2019",
    category: "Water Infrastructure",
    title: "Hydrant valve leak near Pine Park",
    meta: "Water Infrastructure · Resolved Nov 28 (Demo) · Seal replaced",
    status: "Resolved",
    thumbnail: catWaterImg,
    thumbnailAlt: "Hydrant valve near Pine Park",
    detailLabel: "Verification (Demo)",
    detailText:
      "Gasket replaced by Water Crew #W-03 in simulated history and closed with photo confirmation.",
  },
];

export const AI_DIAGNOSTIC_PROMPTS = [
  {
    label: "Why does Elm Blvd flood?",
    prompt: "Why does Elm Blvd flood after light rain?",
  },
  {
    label: "ETA for CF-2041?",
    prompt: "What is the crew ETA for CF-2041?",
  },
  {
    label: "14th North outage scope?",
    prompt: "Are other streetlights out near 14th North?",
  },
];

export const AI_DEMO_ANSWERS: Record<string, string> = {
  "Why does Elm Blvd flood after light rain?":
    "Demo scenario: 3 drainage complaints on Elm Blvd point to a shared upstream cause—sediment buildup at Storm Culvert #D-14—highlighting hydro-jetting instead of surface-only patching.",
  "What is the crew ETA for CF-2041?":
    "Demo scenario: Crew #R-07 is assigned to Oakridge Ave (CF-2041) for cold-patch and sub-base sealing in the next morning maintenance window.",
  "Are other streetlights out near 14th North?":
    "Demo scenario: Transformer Relay #L-09 affects 2 adjacent crosswalk poles on 14th North, grouped under ticket CF-2035 for single-dispatch repair.",
};

