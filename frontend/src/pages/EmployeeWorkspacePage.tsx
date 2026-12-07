import { useState } from "react";
import {
  useDemoComplaints,
  updateDemoComplaint, type DemoComplaint,
} from "../services/demoComplaintStore";
import { Link } from "react-router-dom";

function RepairSubmission({
  task,
  employee,
}: {
  task: DemoComplaint;
  employee: string;
}) {
  const [image, setImage] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const allowed =
    task.assigned_employee === employee &&
    task.status === "In Progress";

  function uploadImage(file?: File) {
    if (!file || !allowed) return;

    setImage("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Select a JPEG, PNG or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      return;
    }

    setLoading(true);

    const reader = new FileReader();

    reader.onload = () => {
      setImage(String(reader.result));
      setLoading(false);
      setMessage("Repair evidence ready.");
    };

    reader.onerror = () => {
      setLoading(false);
      setMessage("Image upload failed.");
    };

    reader.readAsDataURL(file);
  }

  function submitRepair() {
    if (!allowed || !image || !notes.trim() || loading) return;

    updateDemoComplaint(task.id, {
      after_image: image,
      resolution_notes: notes.trim(),
      status: "Pending Verification",
      approved_at: undefined,
    });

    setMessage("Repair completed. Awaiting official approval.");
  }

  return (
    <section className="border rounded-lg p-4 space-y-4">

      <h3 className="font-bold text-lg">
        Repair Completion
      </h3>

      {allowed && (
        <>
          <label className="block font-semibold">
            Upload Rectified Image
          </label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={loading}
            onChange={e => uploadImage(e.target.files?.[0])}
          />

          {image && (
            <img
              src={image}
              alt="Repair evidence preview"
              className="w-full max-h-64 object-contain rounded"
            />
          )}

          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            maxLength={2000}
            placeholder="Describe the repair work completed..."
            className="w-full border rounded p-3 min-h-24"
          />

          <button
            disabled={!image || !notes.trim() || loading}
            onClick={submitRepair}
            className="bg-emerald-600 text-white rounded px-5 py-3 font-semibold disabled:opacity-40"
          >
            Mark as Repaired and Submit for Approval
          </button>
        </>
      )}

      {task.status === "Pending Verification" && (
        <p className="text-emerald-700 font-semibold">
          Repaired - Awaiting Official Approval
        </p>
      )}

      {task.status === "Resolved" && (
        <p className="text-emerald-700 font-semibold">
          Repaired and Approved
        </p>
      )}

      {task.after_image && (
        <img
          src={task.after_image}
          alt="Submitted repair evidence"
          className="w-full max-h-64 object-contain rounded"
        />
      )}

      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}

    </section>
  );
}

export default function EmployeeWorkspacePage() {
  const complaints = useDemoComplaints();
  const [employee, setEmployee] = useState("");

  const employees = Array.from(
    new Set(
      complaints
        .map(c => c.assigned_employee)
        .filter((name): name is string => Boolean(name))
    )
  );

  const tasks = complaints.filter(
    c => employee && c.assigned_employee === employee
  );

  return (
    <main className="min-h-screen bg-slate-50 p-6 text-slate-900">

      <div className="max-w-6xl mx-auto space-y-6">

        <header className="bg-slate-950 text-white rounded-lg p-6">
          <Link to="/demo-government" className="text-cyan-400">
            Back to Government Portal
          </Link>

          <h1 className="text-3xl font-bold mt-4">
            CivicFix AI - Employee Workspace
          </h1>

          <p className="text-slate-400 mt-2">
            Demonstration Mode - Assigned Repair Tasks
          </p>
        </header>

        <section className="bg-white border rounded-lg p-5">
          <label className="block font-semibold mb-2">
            Select Demo Employee
          </label>

          <select
            value={employee}
            onChange={e => setEmployee(e.target.value)}
            className="w-full border rounded p-3"
          >
            <option value="">Select employee</option>

            {employees.map(name => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </section>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ["Assigned Tasks", tasks.length],
            ["In Progress", tasks.filter(c => c.status === "In Progress").length],
            ["Awaiting Approval", tasks.filter(c => c.status === "Pending Verification").length],
            ["Resolved", tasks.filter(c => c.status === "Resolved").length],
          ].map(([label, count]) => (
            <div key={label} className="bg-white border rounded-lg p-5">
              <p className="text-sm text-slate-500">{label}</p>
              <p className="text-3xl font-bold mt-2">{count}</p>
            </div>
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="bg-white border rounded-lg p-8 text-center">
            No assigned tasks for the selected employee.
          </div>
        )}

        {tasks.map(task => (
          <article
            key={task.id}
            className="bg-white border rounded-lg p-6 space-y-4"
          >
            <div className="flex justify-between flex-wrap gap-3">
              <h2 className="text-xl font-bold">{task.title}</h2>

              <span className="bg-slate-100 rounded px-3 py-1">
                {task.status}
              </span>
            </div>

            <p>{task.description}</p>

            <div className="text-sm space-y-2">
              <p>Location: {task.location_name}</p>
              <p>Department: {task.assigned_department}</p>
              <p>Priority: {task.priority}</p>
              <p>Deadline: {task.due_date}</p>
              <p>Instructions: {task.assignment_instructions}</p>
            </div>

            <button
              disabled={!["Assigned", "Reopened"].includes(task.status)}
              onClick={() =>
                updateDemoComplaint(task.id, {
                  status: "In Progress",
                })
              }
              className="bg-blue-600 text-white rounded px-5 py-3 disabled:opacity-40"
            >
              Start Repair Work
            </button>

            <RepairSubmission
              key={`${task.id}-${employee}`}
              task={task}
              employee={employee}
            />
          </article>
        ))}

      </div>
    </main>
  );
}

