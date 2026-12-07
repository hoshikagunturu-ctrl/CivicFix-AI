import { Link } from "react-router-dom";
import { useState } from "react";
import {
  useDemoComplaints,
  updateDemoComplaint,
  type DemoComplaint,
} from "../../services/demoComplaintStore";

const DEPARTMENT_TEAMS: Record<string, string[]> = {
  "Road Maintenance": ["Road Engineer 01", "Road Technician 02"],
  "Sanitation": ["Sanitation Worker 01", "Sanitation Supervisor 02"],
  "Drainage Maintenance": ["Drainage Technician 01", "Drainage Engineer 02"],
  "Electrical Maintenance": ["Electrical Technician 01", "Electrical Engineer 02"],
  "Water Supply": ["Water Technician 01", "Water Engineer 02"],
  "Public Works": ["Maintenance Worker 01", "Public Works Engineer 02"],
  "Manual Review": ["Inspection Officer 01"],
};

const CATEGORY_DEPARTMENT: Record<string, string> = {
  Roads: "Road Maintenance",
  Waste: "Sanitation",
  Drainage: "Drainage Maintenance",
  Streetlights: "Electrical Maintenance",
  Water: "Water Supply",
  "Public Facilities": "Public Works",
  Unknown: "Manual Review",
};

function AssignmentPanel({ complaint }: { complaint: DemoComplaint }) {
  const [department, setDepartment] = useState(
    complaint.assigned_department ??
    CATEGORY_DEPARTMENT[complaint.category] ??
    "Manual Review"
  );

  const [employee, setEmployee] = useState(
    complaint.assigned_employee ?? ""
  );

  const [deadline, setDeadline] = useState(
    complaint.due_date ?? ""
  );

  const [instructions, setInstructions] = useState(
    complaint.assignment_instructions ?? ""
  );

  const [message, setMessage] = useState("");

  const locked = ["Resolved", "Pending Verification"].includes(
    complaint.status
  );

  const assignWork = () => {
    if (locked || !employee || !deadline || !instructions.trim()) {
      return;
    }

    updateDemoComplaint(complaint.id, {
      assigned_department: department,
      assigned_employee: employee,
      assigned_at: new Date().toISOString(),
      due_date: deadline,
      assignment_instructions: instructions.trim(),
      status: "Assigned",
      after_image: undefined,
      approved_at: undefined,
      resolution_notes: undefined,
    });

    setMessage("Repair work assigned successfully.");
  };

  return (
    <section className="border border-slate-200 rounded-lg bg-slate-50 p-4 space-y-4">

      <h4 className="font-bold text-slate-900">
        Department and Employee Assignment
      </h4>

      <div className="grid sm:grid-cols-2 gap-3">

        <label className="flex flex-col gap-2 text-sm font-semibold">
          Department

          <select
            value={department}
            disabled={locked}
            onChange={e => {
              setDepartment(e.target.value);
              setEmployee("");
              setMessage("");
            }}
            className="border rounded p-3 bg-white"
          >
            {Object.keys(DEPARTMENT_TEAMS).map(name => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold">
          Assigned Employee

          <select
            value={employee}
            disabled={locked}
            onChange={e => setEmployee(e.target.value)}
            className="border rounded p-3 bg-white"
          >
            <option value="">Select employee</option>

            {(DEPARTMENT_TEAMS[department] ?? []).map(name => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

      </div>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Repair Deadline

        <input
          type="date"
          value={deadline}
          disabled={locked}
          onChange={e => setDeadline(e.target.value)}
          className="border rounded p-3 bg-white"
        />
      </label>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Work Instructions

        <textarea
          value={instructions}
          disabled={locked}
          maxLength={2000}
          onChange={e => setInstructions(e.target.value)}
          placeholder="Enter repair instructions..."
          className="border rounded p-3 bg-white min-h-20"
        />
      </label>

      <button
        type="button"
        disabled={
          locked ||
          !employee ||
          !deadline ||
          !instructions.trim()
        }
        onClick={assignWork}
        className="px-5 py-3 rounded bg-blue-600 text-white font-semibold disabled:opacity-40"
      >
        {complaint.assigned_employee ? "Reassign Work" : "Assign Work"}
      </button>

      {complaint.assigned_employee && (
        <div className="bg-white border rounded p-3 text-sm space-y-1">
          <p>Department: {complaint.assigned_department}</p>
          <p>Employee: {complaint.assigned_employee}</p>
          <p>Deadline: {complaint.due_date}</p>
        </div>
      )}

      {message && (
        <p role="status" className="text-sm text-emerald-700">
          {message}
        </p>
      )}

    </section>
  );
}

function ComplaintEditor({ complaint }: { complaint: DemoComplaint }) {
  const [notes, setNotes] = useState(complaint.resolution_notes ?? "");
  const [message, setMessage] = useState("");
  

  const resolved = complaint.status === "Resolved";

  return (
    <article className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 shadow-sm">

      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            CF-DEMO-{complaint.id}
          </p>

          <h3 className="text-lg font-bold text-slate-900">
            {complaint.title}
          </h3>

          <p className="text-sm text-slate-500">
            {complaint.location_name}
          </p>
        </div>

        <span className="h-fit px-3 py-1 rounded-full bg-slate-100 text-sm font-semibold">
          {complaint.status}
        </span>
      </div>

      <p className="text-sm text-slate-600">
        {complaint.description}
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Work Status

          <select
            value={complaint.status}
            disabled={resolved}
            onChange={e =>
              updateDemoComplaint(complaint.id, {
                status: ["AI Triaging", "Under Review"].includes(complaint.status) && e.target.value === "Under Review" ? "Under Review" : complaint.status,
              })
            }
            className="border border-slate-300 rounded p-3 bg-white"
          >
            {[
              "AI Triaging",
              "Under Review",
              "Assigned",
              "In Progress",
              "Pending Verification",
              "Reopened",
              ...(resolved ? ["Resolved"] : []),
            ].map(status => (
              <option
  key={status}
  disabled={
    status !== complaint.status &&
    !(
      ["AI Triaging", "Under Review"].includes(complaint.status) &&
      ["AI Triaging", "Under Review"].includes(status)
    )
  }
>
  {status}
</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-semibold">
          Priority

          <select
            value={complaint.priority}
            disabled={resolved}
            onChange={e =>
              updateDemoComplaint(complaint.id, {
                priority: e.target.value,
              })
            }
            className="border border-slate-300 rounded p-3 bg-white"
          >
            {["Pending", "Low", "Medium", "High", "Critical"].map(priority => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-3">
        <AssignmentPanel complaint={complaint} />

        <h4 className="font-semibold">Employee Repair Evidence</h4>
<p className="text-sm text-slate-500">
  Only the assigned employee can submit repair evidence.
</p>

        {complaint.after_image ? (
          <img
            src={complaint.after_image}
            alt="Uploaded repair evidence"
            className="w-full max-h-72 object-contain rounded-lg bg-slate-100"
          />
        ) : (
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center text-slate-500">
            Awaiting repair evidence from assigned employee
          </div>
        )}

        
      </div>

      <label className="flex flex-col gap-2 text-sm font-semibold">
        Resolution Notes

        <textarea
          value={notes}
          disabled={resolved}
          maxLength={2000}
          onChange={e => setNotes(e.target.value)}
          placeholder="Describe the repair work completed..."
          className="border border-slate-300 rounded p-3 min-h-24"
        />
      </label>

      <div className="flex flex-wrap gap-3">

        <button
          disabled={resolved}
          onClick={() => {
            updateDemoComplaint(complaint.id, {
              resolution_notes: notes.trim(),
            });
            setMessage("Resolution notes saved.");
          }}
          className="px-4 py-2 rounded border border-slate-300 font-semibold disabled:opacity-40"
        >
          Save Update
        </button>

        <button
          disabled={
            resolved ||
            
            !complaint.after_image ||
            !notes.trim() ||
            complaint.status !== "Pending Verification"
          }
          onClick={() => {
            updateDemoComplaint(complaint.id, {
              status: "Resolved",
              resolution_notes: notes.trim(),
              approved_at: new Date().toISOString(),
            });
            setMessage("Work approved successfully.");
          }}
          className="px-4 py-2 rounded bg-emerald-600 text-white font-semibold disabled:opacity-40"
        >
          Approve Work
        </button>

        <button
          disabled={
            
            complaint.status !== "Pending Verification" ||
            !notes.trim()
          }
          onClick={() => {
            updateDemoComplaint(complaint.id, {
              status: "Reopened",
              resolution_notes: notes.trim(),
              after_image: undefined,
              approved_at: undefined,
            });
            setMessage("Work rejected. Complaint reopened.");
          }}
          className="px-4 py-2 rounded bg-red-600 text-white font-semibold disabled:opacity-40"
        >
          Reject Work
        </button>

      </div>

      {message && (
        <p role="status" className="text-sm font-medium text-slate-700">
          {message}
        </p>
      )}

      {complaint.approved_at && resolved && (
        <p className="text-sm text-emerald-700">
          Approved: {new Date(complaint.approved_at).toLocaleString()}
        </p>
      )}

    </article>
  );
}

export function GovernmentManagementPanel() {
  const complaints = useDemoComplaints();

  return (
    <section className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-5">

      <div>
        <Link
  to="/demo-employee"
  className="inline-flex mb-4 px-5 py-3 rounded bg-slate-900 text-white font-semibold"
>
  Open Employee Workspace
</Link>

<h2 className="text-2xl font-bold text-slate-900">
          Government Complaint Management
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Demonstration workspace - review, update and approve repair work.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["Total Reports", complaints.length],
          ["In Progress", complaints.filter(c => c.status === "In Progress").length],
          ["Pending Verification", complaints.filter(c => c.status === "Pending Verification").length],
          ["Resolved", complaints.filter(c => c.status === "Resolved").length],
        ].map(([label, count]) => (
          <div key={label} className="bg-white border rounded-lg p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold">{count}</p>
          </div>
        ))}
      </div>

      {complaints.length === 0 ? (
        <div className="bg-white rounded-lg border p-8 text-center text-slate-500">
          No submitted demo complaints yet.
          Submit a complaint through the Citizen Dashboard first.
        </div>
      ) : (
        complaints.map(complaint => (
          <ComplaintEditor key={complaint.id} complaint={complaint} />
        ))
      )}

    </section>
  );
}


