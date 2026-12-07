import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  type Node,
  type Edge
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import type {
  CivicGraphIncident,
  CivicGraphRelationship
} from "../../services/civicgraphApi";

interface Props {
  incidents: CivicGraphIncident[];
  relationships: CivicGraphRelationship[];
}

const colors: Record<string, string> = {
  Roads: "#D97706",
  Waste: "#16A34A",
  Drainage: "#0D9488",
  Streetlights: "#DC2626",
  "Water Infrastructure": "#2563EB",
  "Public Facilities": "#9333EA",
  Unknown: "#64748B"
};

export default function CivicGraphVisualization({
  incidents,
  relationships
}: Props) {

  const linkedIds = new Set(
    relationships.flatMap(r => [
      String(r.source_complaint_id),
      String(r.target_complaint_id)
    ])
  );

  const linkedIncidents = incidents.filter(
    incident => linkedIds.has(String(incident.id))
  );

  const nodes: Node[] = linkedIncidents.map(
    (incident, index) => ({
      id: String(incident.id),
      position: {
        x: (index % 3) * 240,
        y: Math.floor(index / 3) * 150
      },
      data: {
        label: `${incident.category} - ${incident.id}`
      },
      style: {
        background: colors[incident.category] || colors.Unknown,
        color: "#FFFFFF",
        border: "none",
        borderRadius: 12,
        padding: 15,
        width: 200,
        fontWeight: 600
      }
    })
  );

  const edges: Edge[] = relationships.map(
    (relationship, index) => ({
      id: `relationship-${index}`,
      source: String(relationship.source_complaint_id),
      target: String(relationship.target_complaint_id),
      label: `${relationship.distance_meters} m`,
      animated: true,
      markerEnd: {
        type: MarkerType.ArrowClosed
      },
      style: {
        strokeWidth: 2,
        stroke: "#64748B"
      }
    })
  );

  return (
    <section className="rounded-xl border bg-white p-4 space-y-3">
      <h3 className="text-lg font-bold">
        CivicGraph AI
      </h3>

      <p className="text-sm text-gray-500">
        Cross-Infrastructure Intelligence
      </p>

      {nodes.length === 0 ? (
        <p className="text-sm text-gray-500">
          No linked infrastructure complaints detected.
        </p>
      ) : (
        <div style={{ height: 380, width: "100%" }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            fitView
            nodesDraggable={false}
            nodesConnectable={false}
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>
      )}

      <p className="text-xs text-gray-500">
        Potential infrastructure relationships.
        Human verification required.
      </p>
    </section>
  );
}
