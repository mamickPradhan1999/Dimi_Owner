"use client";

import {
  Building2,
  CalendarCheck,
  Check,
  CircleDollarSign,
  ClipboardList,
  FileText,
  Home,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import {
  initialAgreements,
  initialProperties,
  initialServices,
} from "./data";
import type { Agreement, Property, ServiceRequest } from "./types";

type View = "dashboard" | "properties" | "rent" | "agreements" | "services" | "settings";

type PropertyDraft = {
  name: string;
  location: string;
  apartments: string;
  rent: string;
  occupied: string;
  manager: string;
  note: string;
};

const emptyDraft: PropertyDraft = {
  name: "",
  location: "",
  apartments: "",
  rent: "",
  occupied: "",
  manager: "",
  note: "",
};

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "rent", label: "Rent", icon: CircleDollarSign },
  { id: "agreements", label: "Agreements", icon: FileText },
  { id: "services", label: "Services", icon: Wrench },
  { id: "settings", label: "Settings", icon: Settings },
] satisfies { id: View; label: string; icon: typeof LayoutDashboard }[];

const serviceTypes = [
  "Repaint Apartment",
  "Zakar Date",
  "Vastu Check",
  "General Maintenance",
  "Plumbing",
  "Electrical",
];

function money(amount: number) {
  return `Nu. ${Number(amount || 0).toLocaleString("en-US")}`;
}

function percent(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function statusTone(value: string) {
  const lower = value.toLowerCase();

  if (lower.includes("completed") || lower.includes("uploaded") || lower.includes("paid")) {
    return "positive";
  }

  if (lower.includes("emergency") || lower.includes("expiring") || lower.includes("overdue")) {
    return "danger";
  }

  if (lower.includes("high") || lower.includes("review") || lower.includes("pending")) {
    return "warning";
  }

  return "neutral";
}

export default function HomePage() {
  const [activeView, setActiveView] = useState<View>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [agreements, setAgreements] = useState<Agreement[]>(initialAgreements);
  const [services, setServices] = useState<ServiceRequest[]>(initialServices);
  const [draft, setDraft] = useState<PropertyDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");

  const stats = useMemo(() => {
    const totalApartments = properties.reduce((sum, item) => sum + item.apartments, 0);
    const occupied = properties.reduce((sum, item) => sum + item.occupied, 0);
    const monthlyPotential = properties.reduce(
      (sum, item) => sum + item.apartments * item.rent,
      0,
    );
    const collected = properties.reduce((sum, item) => sum + item.paid * item.rent, 0);
    const occupiedExpected = properties.reduce(
      (sum, item) => sum + item.occupied * item.rent,
      0,
    );

    return {
      totalProperties: properties.length,
      totalApartments,
      occupancy: percent(occupied, totalApartments),
      monthlyPotential,
      collected,
      pending: Math.max(occupiedExpected - collected, 0),
    };
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return properties;

    return properties.filter((item) =>
      [item.name, item.location, item.manager, item.note]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [properties, query]);

  function showToast(message: string) {
    setToast(message);
    window.clearTimeout(window.dimiToastTimer);
    window.dimiToastTimer = window.setTimeout(() => setToast(""), 2600);
  }

  function openView(view: View) {
    setActiveView(view);
    setMobileNavOpen(false);
  }

  function updateDraft(field: keyof PropertyDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setDraft(emptyDraft);
    setEditingId(null);
  }

  function saveProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const apartments = Number(draft.apartments);
    const rent = Number(draft.rent);
    const occupied = Number(draft.occupied);

    if (occupied > apartments) {
      showToast("Occupied apartments cannot exceed the total apartment count.");
      return;
    }

    const nextProperty: Property = {
      id: editingId ?? Date.now(),
      name: draft.name.trim(),
      location: draft.location.trim(),
      apartments,
      rent,
      occupied,
      paid: editingId
        ? Math.min(properties.find((item) => item.id === editingId)?.paid ?? 0, occupied)
        : 0,
      manager: draft.manager.trim() || "Unassigned",
      note: draft.note.trim() || "No note added.",
    };

    setProperties((current) =>
      editingId
        ? current.map((item) => (item.id === editingId ? nextProperty : item))
        : [nextProperty, ...current],
    );
    resetForm();
    showToast(editingId ? "Property updated." : "Property added.");
  }

  function editProperty(property: Property) {
    setDraft({
      name: property.name,
      location: property.location,
      apartments: String(property.apartments),
      rent: String(property.rent),
      occupied: String(property.occupied),
      manager: property.manager,
      note: property.note,
    });
    setEditingId(property.id);
    openView("properties");
  }

  function deleteProperty(id: number) {
    const property = properties.find((item) => item.id === id);
    setProperties((current) => current.filter((item) => item.id !== id));
    if (property) {
      setServices((current) => current.filter((item) => item.property !== property.name));
      setAgreements((current) => current.filter((item) => item.property !== property.name));
    }
    if (editingId === id) resetForm();
    showToast("Property removed.");
  }

  function markRentPaid(id: number) {
    setProperties((current) =>
      current.map((item) =>
        item.id === id && item.paid < item.occupied
          ? { ...item, paid: item.paid + 1 }
          : item,
      ),
    );

    const selected = properties.find((item) => item.id === id);
    showToast(
      selected && selected.paid >= selected.occupied
        ? "All occupied apartments are already paid."
        : "One rent payment marked as paid.",
    );
  }

  function uploadAgreement(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setAgreements((current) => [
      {
        id: Date.now(),
        file: file.name,
        property: properties[0]?.name ?? "Unassigned",
        tenant: "Pending assignment",
        status: "Uploaded",
        date: new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date()),
      },
      ...current,
    ]);
    event.target.value = "";
    showToast("Agreement added to the local list.");
  }

  function addService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const selectedProperty = String(form.get("property") ?? "");

    if (!selectedProperty || selectedProperty === "No property available") {
      showToast("Add a property before creating a service request.");
      return;
    }

    setServices((current) => [
      {
        id: Date.now(),
        property: selectedProperty,
        type: String(form.get("type") ?? "General Maintenance"),
        priority: String(form.get("priority") ?? "Normal") as ServiceRequest["priority"],
        status: "Pending",
        owner: String(form.get("owner") ?? "Maintenance"),
      },
      ...current,
    ]);

    event.currentTarget.reset();
    showToast("Service request created.");
  }

  function completeService(id: number) {
    setServices((current) =>
      current.map((item) => (item.id === id ? { ...item, status: "Completed" } : item)),
    );
    showToast("Service marked completed.");
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-mark">
          <div className="logo" aria-hidden="true">
            <Home size={22} />
          </div>
          <div>
            <strong>Dimi</strong>
            <span>PropertyCare</span>
          </div>
        </div>

        <nav className="side-nav" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activeView === item.id ? "active" : ""}
                key={item.id}
                onClick={() => openView(item.id)}
                type="button"
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-note">
          <span>API status</span>
          <strong>Frontend mock mode</strong>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <button
            aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
            className="icon-button mobile-only"
            onClick={() => setMobileNavOpen((value) => !value)}
            type="button"
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div>
            <p className="eyebrow">Owner dashboard</p>
            <h1>{navItems.find((item) => item.id === activeView)?.label}</h1>
          </div>

          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Search properties"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search properties, locations, managers"
              value={query}
            />
          </div>
        </header>

        {activeView === "dashboard" && (
          <DashboardView
            filteredProperties={filteredProperties}
            onEdit={editProperty}
            onMarkPaid={markRentPaid}
            stats={stats}
          />
        )}

        {activeView === "properties" && (
          <PropertiesView
            draft={draft}
            editingId={editingId}
            onCancel={resetForm}
            onDelete={deleteProperty}
            onDraftChange={updateDraft}
            onEdit={editProperty}
            onMarkPaid={markRentPaid}
            onSubmit={saveProperty}
            properties={filteredProperties}
          />
        )}

        {activeView === "rent" && (
          <RentView onMarkPaid={markRentPaid} properties={filteredProperties} />
        )}

        {activeView === "agreements" && (
          <AgreementsView agreements={agreements} onUpload={uploadAgreement} />
        )}

        {activeView === "services" && (
          <ServicesView
            onComplete={completeService}
            onSubmit={addService}
            properties={properties}
            services={services}
          />
        )}

        {activeView === "settings" && <SettingsView />}
      </section>

      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}

function DashboardView({
  filteredProperties,
  onEdit,
  onMarkPaid,
  stats,
}: {
  filteredProperties: Property[];
  onEdit: (property: Property) => void;
  onMarkPaid: (id: number) => void;
  stats: {
    totalProperties: number;
    totalApartments: number;
    occupancy: number;
    monthlyPotential: number;
    collected: number;
    pending: number;
  };
}) {
  return (
    <div className="view-stack">
      <section className="summary-band">
        <div>
          <p className="eyebrow">June portfolio</p>
          <h2>Rent, occupancy, and property work in one place.</h2>
        </div>
        <div className="summary-actions">
          <span>{stats.occupancy}% occupied</span>
          <strong>{money(stats.pending)} pending</strong>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard label="Properties" value={String(stats.totalProperties)} note="Buildings managed" />
        <MetricCard label="Apartments" value={String(stats.totalApartments)} note="Across all properties" />
        <MetricCard label="Monthly potential" value={money(stats.monthlyPotential)} note="Full occupancy rent" />
        <MetricCard label="Collected" value={money(stats.collected)} note="Marked paid this month" />
      </section>

      <SectionHeader title="Portfolio Snapshot" subtitle="Properties matching the current search." />
      <PropertyGrid
        emptyText="No properties match the search."
        onEdit={onEdit}
        onMarkPaid={onMarkPaid}
        properties={filteredProperties}
      />
    </div>
  );
}

function PropertiesView({
  draft,
  editingId,
  onCancel,
  onDelete,
  onDraftChange,
  onEdit,
  onMarkPaid,
  onSubmit,
  properties,
}: {
  draft: PropertyDraft;
  editingId: number | null;
  onCancel: () => void;
  onDelete: (id: number) => void;
  onDraftChange: (field: keyof PropertyDraft, value: string) => void;
  onEdit: (property: Property) => void;
  onMarkPaid: (id: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  properties: Property[];
}) {
  return (
    <div className="split-view">
      <section className="tool-panel">
        <SectionHeader
          subtitle="Core fields mirror the original prototype and can map directly to backend models."
          title={editingId ? "Edit Property" : "Add Property"}
        />
        <form className="form-grid" onSubmit={onSubmit}>
          <label>
            Property name
            <input
              onChange={(event) => onDraftChange("name", event.target.value)}
              placeholder="Norzin Residency"
              required
              value={draft.name}
            />
          </label>
          <label>
            Location
            <input
              onChange={(event) => onDraftChange("location", event.target.value)}
              placeholder="Thimphu, Changzamtog"
              required
              value={draft.location}
            />
          </label>
          <div className="form-pair">
            <label>
              Apartments
              <input
                min="1"
                onChange={(event) => onDraftChange("apartments", event.target.value)}
                placeholder="12"
                required
                type="number"
                value={draft.apartments}
              />
            </label>
            <label>
              Occupied
              <input
                min="0"
                onChange={(event) => onDraftChange("occupied", event.target.value)}
                placeholder="10"
                required
                type="number"
                value={draft.occupied}
              />
            </label>
          </div>
          <label>
            Rent per apartment
            <input
              min="0"
              onChange={(event) => onDraftChange("rent", event.target.value)}
              placeholder="15000"
              required
              type="number"
              value={draft.rent}
            />
          </label>
          <label>
            Manager
            <input
              onChange={(event) => onDraftChange("manager", event.target.value)}
              placeholder="Karma Dorji"
              value={draft.manager}
            />
          </label>
          <label>
            Property note
            <textarea
              onChange={(event) => onDraftChange("note", event.target.value)}
              placeholder="Two apartments need repaint before move-in."
              value={draft.note}
            />
          </label>
          <div className="button-row">
            <button className="primary-button" type="submit">
              <Plus size={18} />
              {editingId ? "Save Changes" : "Add Property"}
            </button>
            {editingId && (
              <button className="secondary-button" onClick={onCancel} type="button">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="view-stack">
        <SectionHeader title="Property List" subtitle="Search results use the top search field." />
        <PropertyGrid
          emptyText="No properties found."
          onDelete={onDelete}
          onEdit={onEdit}
          onMarkPaid={onMarkPaid}
          properties={properties}
        />
      </section>
    </div>
  );
}

function RentView({
  onMarkPaid,
  properties,
}: {
  onMarkPaid: (id: number) => void;
  properties: Property[];
}) {
  return (
    <div className="view-stack">
      <SectionHeader title="Rent Collection" subtitle="Expected, collected, and pending totals by property." />
      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Property</th>
              <th>Apartments</th>
              <th>Rent</th>
              <th>Potential</th>
              <th>Collected</th>
              <th>Pending</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((property) => {
              const potential = property.apartments * property.rent;
              const collected = property.paid * property.rent;
              const pending = Math.max(property.occupied * property.rent - collected, 0);
              const collection = percent(property.paid, property.occupied);

              return (
                <tr key={property.id}>
                  <td>
                    <strong>{property.name}</strong>
                    <span>{property.location}</span>
                  </td>
                  <td>{property.apartments}</td>
                  <td>{money(property.rent)}</td>
                  <td>{money(potential)}</td>
                  <td>{money(collected)}</td>
                  <td>{money(pending)}</td>
                  <td>
                    <Badge tone={pending > 0 ? "warning" : "positive"}>
                      {collection}% collected
                    </Badge>
                  </td>
                  <td>
                    <button className="icon-text-button" onClick={() => onMarkPaid(property.id)} type="button">
                      <Check size={16} />
                      Mark paid
                    </button>
                  </td>
                </tr>
              );
            })}
            {!properties.length && (
              <tr>
                <td colSpan={8}>No rent rows available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AgreementsView({
  agreements,
  onUpload,
}: {
  agreements: Agreement[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="view-stack">
      <section className="upload-panel">
        <div>
          <p className="eyebrow">Documents</p>
          <h2>Rental agreements</h2>
        </div>
        <label className="upload-button">
          <Upload size={18} />
          Upload
          <input accept=".pdf,.doc,.docx,.jpg,.png" onChange={onUpload} type="file" />
        </label>
      </section>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Property</th>
              <th>Tenant</th>
              <th>Status</th>
              <th>Uploaded</th>
            </tr>
          </thead>
          <tbody>
            {agreements.map((agreement) => (
              <tr key={agreement.id}>
                <td>
                  <strong>{agreement.file}</strong>
                </td>
                <td>{agreement.property}</td>
                <td>{agreement.tenant}</td>
                <td>
                  <Badge tone={statusTone(agreement.status)}>{agreement.status}</Badge>
                </td>
                <td>{agreement.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ServicesView({
  onComplete,
  onSubmit,
  properties,
  services,
}: {
  onComplete: (id: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  properties: Property[];
  services: ServiceRequest[];
}) {
  return (
    <div className="split-view">
      <section className="tool-panel">
        <SectionHeader title="New Request" subtitle="Track repaint, Zakar, Vastu, and maintenance work." />
        <form className="form-grid" onSubmit={onSubmit}>
          <label>
            Property
            <select name="property">
              {properties.length ? (
                properties.map((property) => (
                  <option key={property.id}>{property.name}</option>
                ))
              ) : (
                <option>No property available</option>
              )}
            </select>
          </label>
          <label>
            Service type
            <select name="type">
              {serviceTypes.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <div className="form-pair">
            <label>
              Priority
              <select name="priority">
                <option>Normal</option>
                <option>High</option>
                <option>Emergency</option>
              </select>
            </label>
            <label>
              Owner
              <select name="owner">
                <option>Maintenance</option>
                <option>Admin</option>
                <option>Vendor</option>
              </select>
            </label>
          </div>
          <button className="primary-button" type="submit">
            <Plus size={18} />
            Add Request
          </button>
        </form>
      </section>

      <section className="view-stack">
        <SectionHeader title="Service Queue" subtitle="Open and recently completed requests." />
        <div className="request-list">
          {services.map((service) => (
            <article className="request-item" key={service.id}>
              <div>
                <div className="request-title">
                  <Wrench size={18} />
                  <strong>{service.type}</strong>
                </div>
                <p>{service.property}</p>
              </div>
              <Badge tone={statusTone(service.priority)}>{service.priority}</Badge>
              <Badge tone={statusTone(service.status)}>{service.status}</Badge>
              <span>{service.owner}</span>
              <button
                aria-label={`Complete ${service.type}`}
                className="icon-button"
                disabled={service.status === "Completed"}
                onClick={() => onComplete(service.id)}
                type="button"
              >
                <Check size={18} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="settings-grid">
      <section className="tool-panel">
        <SectionHeader title="Backend Wiring" subtitle="Prepared endpoints for a future .NET API." />
        <div className="integration-list">
          <IntegrationRow method="GET" path="/api/properties" label="Load portfolio" />
          <IntegrationRow method="POST" path="/api/properties" label="Create property" />
          <IntegrationRow method="PATCH" path="/api/rent/{propertyId}" label="Record rent" />
          <IntegrationRow method="POST" path="/api/agreements" label="Upload agreement" />
          <IntegrationRow method="POST" path="/api/service-requests" label="Create service" />
        </div>
      </section>
      <section className="tool-panel accent-panel">
        <CalendarCheck size={28} />
        <h2>Ready for API mode</h2>
        <p>
          The current state is local to the browser session. Replace the seed data
          calls with fetch requests once the .NET backend is available.
        </p>
      </section>
    </div>
  );
}

function PropertyGrid({
  emptyText,
  onDelete,
  onEdit,
  onMarkPaid,
  properties,
}: {
  emptyText: string;
  onDelete?: (id: number) => void;
  onEdit: (property: Property) => void;
  onMarkPaid: (id: number) => void;
  properties: Property[];
}) {
  if (!properties.length) {
    return <div className="empty-state">{emptyText}</div>;
  }

  return (
    <div className="property-grid">
      {properties.map((property) => {
        const occupancy = percent(property.occupied, property.apartments);
        const collection = percent(property.paid, property.occupied);
        const pending = Math.max(property.occupied * property.rent - property.paid * property.rent, 0);

        return (
          <article className="property-card" key={property.id}>
            <div className="property-card-top">
              <div>
                <h3>{property.name}</h3>
                <p>{property.location}</p>
              </div>
              <Badge tone={occupancy >= 90 ? "positive" : "neutral"}>{occupancy}% occupied</Badge>
            </div>

            <div className="property-facts">
              <Fact label="Units" value={String(property.apartments)} />
              <Fact label="Rent" value={money(property.rent)} />
              <Fact label="Manager" value={property.manager} />
              <Fact label="Pending" value={money(pending)} />
            </div>

            <div className="progress-row">
              <span>Collection</span>
              <strong>{collection}%</strong>
            </div>
            <div className="progress-track">
              <span style={{ width: `${collection}%` }} />
            </div>

            <p className="property-note">{property.note}</p>

            <div className="card-actions">
              <button className="icon-text-button" onClick={() => onMarkPaid(property.id)} type="button">
                <Check size={16} />
                Paid
              </button>
              <button className="icon-text-button" onClick={() => onEdit(property)} type="button">
                <ClipboardList size={16} />
                Edit
              </button>
              {onDelete && (
                <button className="danger-button" onClick={() => onDelete(property.id)} type="button">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function MetricCard({
  label,
  note,
  value,
}: {
  label: string;
  note: string;
  value: string;
}) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function SectionHeader({ subtitle, title }: { subtitle: string; title: string }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Badge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: string;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function IntegrationRow({
  label,
  method,
  path,
}: {
  label: string;
  method: string;
  path: string;
}) {
  return (
    <div className="integration-row">
      <Badge tone="neutral">{method}</Badge>
      <div>
        <strong>{label}</strong>
        <span>{path}</span>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    dimiToastTimer?: number;
  }
}
