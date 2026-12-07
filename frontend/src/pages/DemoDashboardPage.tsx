import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Landmark,
  ArrowLeft,
  ClipboardList,
  Camera,
  MapPin,
  ShieldCheck,
  Network,
  ImageUp,
} from "lucide-react";

export default function DemoDashboardPage() {
  const [portal, setPortal] = useState<"citizen" | "government">("citizen");

  const citizen = portal === "citizen";

  const features = citizen
    ? [
        { icon: Camera, title: "Report Issue", description: "Submit civic infrastructure complaints." },
        { icon: MapPin, title: "Infrastructure Map", description: "Explore reported infrastructure issues." },
        { icon: ClipboardList, title: "Track Complaints", description: "Monitor complaint progress." },
        { icon: ShieldCheck, title: "Resolution Evidence", description: "Review completed repair work." },
      ]
    : [
        { icon: ClipboardList, title: "Manage Complaints", description: "Review and assign citizen complaints." },
        { icon: Network, title: "CivicGraph AI", description: "Explore connected infrastructure incidents." },
        { icon: ImageUp, title: "Repair Evidence", description: "Upload rectified infrastructure images." },
        { icon: ShieldCheck, title: "Verification", description: "Review and approve completed repairs." },
      ];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900 p-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-2xl font-bold">
              CivicFix <span className="text-cyan-400">AI</span>
            </h1>
            <span className="text-xs text-amber-400">
              DEMO MODE - Sample data only
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setPortal("citizen")}
              aria-pressed={citizen}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
                citizen
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              <Users className="w-5 h-5" />
              Citizen Portal
            </button>

            <button
              onClick={() => setPortal("government")}
              aria-pressed={!citizen}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg ${
                !citizen
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              <Landmark className="w-5 h-5" />
              Government Portal
            </button>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>

        </div>
      </header>

      <section className="max-w-7xl mx-auto p-6 lg:p-10">

        <h2 className="text-3xl font-bold">
          {citizen ? "Citizen Dashboard" : "Government Dashboard"}
        </h2>

        <p className="text-slate-400 mt-2 mb-8">
          {citizen
            ? "Report, monitor and track civic infrastructure issues."
            : "Manage, coordinate and verify infrastructure repairs."}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            ["Total Complaints", "12"],
            ["In Progress", "5"],
            ["Resolved", "7"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <p className="text-slate-400">{label}</p>
              <p className="text-4xl font-bold text-cyan-400 mt-3">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <Icon className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="text-slate-400 mt-2">{description}</p>
              <p className="text-xs text-slate-500 mt-4">
                Demo feature - integration pending
              </p>
            </div>
          ))}
        </div>

      </section>
    </main>
  );
}
