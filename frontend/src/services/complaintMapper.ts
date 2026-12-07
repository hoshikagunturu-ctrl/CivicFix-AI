import type { StoredComplaint } from "./complaintApi";
import type {
  ComplaintItem,
  InfrastructureCategoryName
} from "../data/civicfixData";
import type { GeoPin } from "../components/dashboard/InfrastructureMapSection";

export function toComplaintItem(row: StoredComplaint): ComplaintItem {
  return {
    id: `CF-DB-${row.id}`,
    category: row.category as InfrastructureCategoryName,
    title: row.title,
    meta: `${row.category} · Database report`,
    status: row.status as ComplaintItem["status"],
    thumbnail: "",
    thumbnailAlt: "No stored photograph",
    detailLabel: "Submitted Description",
    detailText: row.description,
  };
}

export function toGeoPin(row: StoredComplaint): GeoPin {
  return {
    id: `CF-DB-${row.id}`,
    category: row.category as InfrastructureCategoryName,
    coordinates: [row.latitude, row.longitude],
    title: row.title,
    meta: row.description,
    status: row.status,
    submitted: true,
  };
}
