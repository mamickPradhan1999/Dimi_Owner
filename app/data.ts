import type { Agreement, Property, ServiceRequest } from "./types";

export const initialProperties: Property[] = [
  {
    id: 1,
    name: "Norzin Residency",
    location: "Thimphu, Changzamtog",
    apartments: 12,
    rent: 15000,
    occupied: 10,
    paid: 8,
    manager: "Karma Dorji",
    note: "Two apartments available. One needs repaint before move-in.",
  },
  {
    id: 2,
    name: "Blue Pine Apartments",
    location: "Paro Town",
    apartments: 8,
    rent: 13000,
    occupied: 7,
    paid: 6,
    manager: "Pema Choden",
    note: "Good occupancy. One rent collection pending.",
  },
  {
    id: 3,
    name: "Lungta Homes",
    location: "Thimphu, Babesa",
    apartments: 16,
    rent: 18000,
    occupied: 14,
    paid: 12,
    manager: "Sonam Wangdi",
    note: "Schedule plumbing inspection for block B.",
  },
];

export const initialAgreements: Agreement[] = [
  {
    id: 1,
    file: "Norzin_Agreement_Karma.pdf",
    property: "Norzin Residency",
    tenant: "Karma Lhamo",
    status: "Uploaded",
    date: "09 Jun 2026",
  },
  {
    id: 2,
    file: "BluePine_Renewal_Tshering.docx",
    property: "Blue Pine Apartments",
    tenant: "Tshering Dema",
    status: "Review due",
    date: "12 Jun 2026",
  },
];

export const initialServices: ServiceRequest[] = [
  {
    id: 1,
    property: "Norzin Residency",
    type: "Repaint Apartment",
    priority: "High",
    status: "Pending",
    owner: "Maintenance",
  },
  {
    id: 2,
    property: "Blue Pine Apartments",
    type: "Zakar Date",
    priority: "Normal",
    status: "Scheduled",
    owner: "Admin",
  },
  {
    id: 3,
    property: "Lungta Homes",
    type: "Plumbing",
    priority: "Emergency",
    status: "Pending",
    owner: "Vendor",
  },
];
