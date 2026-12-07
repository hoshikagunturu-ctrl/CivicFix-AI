export interface CityConfig {
  name: string;
  state: string;
  center: [number, number];
  zoom: number;
  areas: string[];
}

export const CITIES: CityConfig[] = [
  {
    name: "Vijayawada",
    state: "Andhra Pradesh",
    center: [16.5062, 80.6480],
    zoom: 13,
    areas: [
      "Benz Circle",
      "One Town",
      "Ajit Singh Nagar",
      "MG Road",
      "Patamata",
      "Governorpet"
    ]
  },
  {
    name: "Hyderabad",
    state: "Telangana",
    center: [17.3850, 78.4867],
    zoom: 13,
    areas: [
      "Ameerpet",
      "Kukatpally",
      "Begumpet",
      "Abids",
      "Madhapur",
      "Secunderabad"
    ]
  },
  {
    name: "Tirupati",
    state: "Andhra Pradesh",
    center: [13.6288, 79.4192],
    zoom: 13,
    areas: [
      "AIR Bypass Road",
      "Korlagunta",
      "Renigunta Road",
      "KT Road",
      "Balaji Colony",
      "Gandhi Road"
    ]
  },
  {
    name: "Visakhapatnam",
    state: "Andhra Pradesh",
    center: [17.6868, 83.2185],
    zoom: 12,
    areas: [
      "MVP Colony",
      "Gajuwaka",
      "Dwaraka Nagar",
      "Beach Road",
      "Madhurawada",
      "Jagadamba Junction"
    ]
  },
  {
    name: "Bengaluru",
    state: "Karnataka",
    center: [12.9716, 77.5946],
    zoom: 12,
    areas: [
      "Whitefield",
      "Koramangala",
      "Bellandur",
      "MG Road",
      "Indiranagar",
      "Jayanagar"
    ]
  },
  {
    name: "Mumbai",
    state: "Maharashtra",
    center: [19.0760, 72.8777],
    zoom: 12,
    areas: [
      "Andheri",
      "Dadar",
      "Kurla",
      "Bandra",
      "Powai",
      "Chembur"
    ]
  },
  {
    name: "Delhi",
    state: "Delhi",
    center: [28.6139, 77.2090],
    zoom: 12,
    areas: [
      "Dwarka",
      "Rohini",
      "Laxmi Nagar",
      "Connaught Place",
      "Saket",
      "Karol Bagh"
    ]
  }
];

export const DEFAULT_CITY = CITIES[0];
