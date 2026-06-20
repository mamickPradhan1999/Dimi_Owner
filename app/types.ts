export type Property = {
  id: number;
  name: string;
  location: string;
  apartments: number;
  rent: number;
  occupied: number;
  paid: number;
  manager: string;
  note: string;
};

export type Agreement = {
  id: number;
  file: string;
  property: string;
  tenant: string;
  status: "Uploaded" | "Review due" | "Expiring";
  date: string;
};

export type ServiceRequest = {
  id: number;
  property: string;
  type: string;
  priority: "Normal" | "High" | "Emergency";
  status: "Pending" | "Scheduled" | "Completed";
  owner: string;
};
