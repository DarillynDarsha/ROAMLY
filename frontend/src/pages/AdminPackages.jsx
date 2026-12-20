import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  MapPin,
  Pencil,
  Trash2,
  X,
  Star,
  Image,
  Clock3,
  IndianRupee,
  PlusCircle,
  MinusCircle,
  AlertCircle,
  Package,
} from "lucide-react";

import api from "../services/api";
import "./AdminPackages.css";

const initialForm = {
  slug: "",
  title: "",
  destinationId: "",
  destinationName: "",
  country: "",
  region: "",
  category: "",
  image: "",
  description: "",
  tag: "Explore",
  featured: false,
  durations: [{ duration: "", pricePerPerson: "" }],
  highlights: "",
  inclusions: "",
  exclusions: "",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price || 0));

function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const [packageResponse, destinationResponse] =
        await Promise.all([
          api.get("/admin/packages"),
          api.get("/admin/destinations"),
        ]);

      setPackages(
        Array.isArray(packageResponse.data)
          ? packageResponse.data
          : []
      );

      setDestinations(
        Array.isArray(destinationResponse.data)
          ? destinationResponse.data
          : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredPackages = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return packages;

    return packages.filter((item) =>
      [
        item.title,
        item.slug,
        item.destinationName,
        item.country,
        item.region,
        item.category,
        item.tag,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        )
    );
  }, [packages, search]);

  const featuredCount = packages.filter(
    (item) => item.featured
  ).length;

  const totalDurations = packages.reduce(
    (total, item) => total + (item.durations?.length || 0),
    0
  );

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleDestinationChange = (value) => {
    const destination = destinations.find(
      (item) => String(item.id) === value
    );

    setForm((previous) => ({
      ...previous,
      destinationId: value,
      destinationName: destination?.name || "",
      country: destination?.country || "",
      region: destination?.region || "",
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);

    const matchingDestination = destinations.find(
      (destination) =>
        destination.name === item.destinationName
    );

    setForm({
      slug: item.slug || "",
      title: item.title || "",
      destinationId: matchingDestination
        ? String(matchingDestination.id)
        : "",
      destinationName: item.destinationName || "",
      country: item.country || "",
      region: item.region || "",
      category: item.category || "",
      image: item.image || "",
      description: item.description || "",
      tag: item.tag || "Explore",
      featured: Boolean(item.featured),

      durations: Array.isArray(item.durations) &&
        item.durations.length > 0
        ? item.durations.map((duration) => ({
            duration: duration.duration ?? "",
            pricePerPerson: duration.pricePerPerson ?? "",
          }))
        : [{ duration: "", pricePerPerson: "" }],

      highlights: Array.isArray(item.highlights)
        ? item.highlights
            .map((highlight) =>
              typeof highlight === "string"
                ? highlight
                : highlight.highlight
            )
            .join("\n")
        : "",

      inclusions: Array.isArray(item.inclusions)
        ? item.inclusions
            .map((inclusion) =>
              typeof inclusion === "string"
                ? inclusion
                : inclusion.inclusion
            )
            .join("\n")
        : "",

      exclusions: Array.isArray(item.exclusions)
        ? item.exclusions
            .map((exclusion) =>
              typeof exclusion === "string"
                ? exclusion
                : exclusion.exclusion
            )
            .join("\n")
        : "",
    });

    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
  };

  const addDuration = () => {
    setForm((previous) => ({
      ...previous,
      durations: [
        ...previous.durations,
        { duration: "", pricePerPerson: "" },
      ],
    }));
  };

  const updateDuration = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      durations: previous.durations.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const removeDuration = (index) => {
    setForm((previous) => ({
      ...previous,
      durations: previous.durations.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const convertLines = (value, fieldName) =>
    value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item, index) => ({
        [fieldName]: item,
        displayOrder: index + 1,
      }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (
      !form.slug.trim() ||
      !form.title.trim() ||
      !form.destinationId ||
      !form.category.trim()
    ) {
      setFormError(
        "Please complete all required package information."
      );
      return;
    }

    if (!form.image.trim()) {
      setFormError("Please enter a package image URL.");
      return;
    }

    if (form.durations.length === 0) {
      setFormError("Add at least one package duration.");
      return;
    }

    const validDurations = form.durations.every(
      (item) =>
        Number.isInteger(Number(item.duration)) &&
        Number(item.duration) >= 1 &&
        Number(item.duration) <= 30 &&
        item.pricePerPerson !== "" &&
        Number(item.pricePerPerson) > 0
    );

    if (!validDurations) {
      setFormError(
        "Each duration must be between 1 and 30 days with a valid positive price."
      );
      return;
    }

    const durationValues = form.durations.map(
      (item) => Number(item.duration)
    );

    if (new Set(durationValues).size !== durationValues.length) {
      setFormError("Duplicate package durations are not allowed.");
      return;
    }

    const destination = destinations.find(
      (item) => String(item.id) === form.destinationId
    );

    if (!destination) {
      setFormError("Please select a valid destination.");
      return;
    }

    const payload = {
      slug: form.slug.trim().toLowerCase(),
      title: form.title.trim(),
      destinationId: Number(form.destinationId),
      destinationName: destination.name,
      country: destination.country || form.country.trim(),
      region: destination.region || form.region.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      description: form.description.trim(),
      featured: form.featured,
      tag: form.tag.trim() || "Explore",

      durations: form.durations.map((item, index) => ({
        duration: Number(item.duration),
        pricePerPerson: Number(item.pricePerPerson),
        displayOrder: index + 1,
      })),

      highlights: convertLines(
        form.highlights,
        "highlight"
      ),

      inclusions: convertLines(
        form.inclusions,
        "inclusion"
      ),

      exclusions: convertLines(
        form.exclusions,
        "exclusion"
      ),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(
          `/admin/packages/${editingId}`,
          payload
        );
      } else {
        await api.post("/admin/packages", payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/admin/packages/${item.id}`);

      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const getStartingPrice = (item) => {
    if (!Array.isArray(item.durations) || !item.durations.length) {
      return 0;
    }

    return Math.min(
      ...item.durations.map((duration) =>
        Number(duration.pricePerPerson || 0)
      )
    );
  };

  return (
    <div className="admin-packages">
      {/* HEADER */}

      <div className="admin-packages-header">
        <div>
          <span className="admin-eyebrow">
            CONTENT MANAGEMENT
          </span>
          <h1>Packages</h1>
          <p>
            Create and manage travel packages available on ROAMLY.
          </p>
        </div>

        <button
          className="package-primary-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add Package
        </button>
      </div>

      {/* STATISTICS */}

      <div className="package-stats">
        <div className="package-stat-card">
          <div className="package-stat-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Total Packages</span>
            <h2>{packages.length}</h2>
          </div>
        </div>

        <div className="package-stat-card">
          <div className="package-stat-icon featured">
            <Star size={20} />
          </div>
          <div>
            <span>Featured Packages</span>
            <h2>{featuredCount}</h2>
          </div>
        </div>

        <div className="package-stat-card">
          <div className="package-stat-icon duration">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Available Durations</span>
            <h2>{totalDurations}</h2>
          </div>
        </div>
      </div>

      {/* PACKAGE LIST */}

      <section className="package-list-section">
        <div className="package-list-header">
          <div>
            <h2>All Packages</h2>
            <p>
              View, search and manage your travel packages.
            </p>
          </div>

          <button
            className="package-refresh-btn"
            onClick={() => fetchData(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "package-spinning" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="package-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by package, destination, country or region..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        {error && (
          <div className="package-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="package-state">
            <RefreshCw
              size={25}
              className="package-spinning"
            />
            <p>Loading packages...</p>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="package-state">
            <Package size={30} />
            <h3>
              {search
                ? "No matching packages"
                : "No packages yet"}
            </h3>
            <p>
              {search
                ? "Try another search keyword."
                : "Add your first travel package to get started."}
            </p>
          </div>
        ) : (
          <div className="admin-package-grid">
            {filteredPackages.map((item) => (
              <article
                className="admin-package-card"
                key={item.id}
              >
                <div className="admin-package-image">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                    />
                  ) : (
                    <div className="package-image-placeholder">
                      <Image size={35} />
                    </div>
                  )}

                  {item.featured && (
                    <span className="package-featured-badge">
                      <Star size={13} />
                      Featured
                    </span>
                  )}
                </div>

                <div className="admin-package-content">
                  <div className="admin-package-title">
                    <div>
                      <h3>{item.title}</h3>
                      <p>
                        <MapPin size={13} />
                        {item.destinationName},{" "}
                        {item.country}
                      </p>
                    </div>
                  </div>

                  <div className="admin-package-meta">
                    <span>{item.category}</span>
                    <span>{item.tag || "Explore"}</span>
                  </div>

                  <div className="admin-package-price">
                    <div>
                      <span>Starting from</span>
                      <strong>
                        {formatPrice(getStartingPrice(item))}
                      </strong>
                    </div>

                    <span>
                      <Clock3 size={14} />
                      {item.durations?.length || 0} options
                    </span>
                  </div>

                  <div className="admin-package-actions">
                    <button
                      className="package-edit-btn"
                      onClick={() => openEditForm(item)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      className="package-delete-btn"
                      onClick={() => handleDelete(item)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div className="package-modal-overlay">
          <div className="package-modal">
            <div className="package-modal-header">
              <div>
                <span className="admin-eyebrow">
                  PACKAGE MANAGEMENT
                </span>
                <h2>
                  {editingId ? "Edit Package" : "Add Package"}
                </h2>
                <p>
                  Configure package information, pricing and inclusions.
                </p>
              </div>

              <button
                className="package-modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="package-form-body">
                {/* BASIC INFORMATION */}

                <h3>Basic Information</h3>

                <div className="package-form-grid">
                  <label>
                    Package Title *
                    <input
                      value={form.title}
                      onChange={(e) =>
                        updateField("title", e.target.value)
                      }
                      placeholder="e.g. Manali Mountain Escape"
                      required
                    />
                  </label>

                  <label>
                    Package Slug *
                    <input
                      value={form.slug}
                      onChange={(e) =>
                        updateField(
                          "slug",
                          e.target.value
                            .toLowerCase()
                            .replace(/\s+/g, "-")
                        )
                      }
                      placeholder="e.g. manali-mountain-escape"
                      required
                    />
                  </label>

                  <label>
                    Destination *
                    <select
                      value={form.destinationId}
                      onChange={(e) =>
                        handleDestinationChange(e.target.value)
                      }
                      required
                    >
                      <option value="">
                        Select destination
                      </option>

                      {destinations.map((destination) => (
                        <option
                          value={destination.id}
                          key={destination.id}
                        >
                          {destination.name},{" "}
                          {destination.country}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Category *
                    <input
                      value={form.category}
                      onChange={(e) =>
                        updateField("category", e.target.value)
                      }
                      placeholder="e.g. Mountain"
                      required
                    />
                  </label>

                  <label>
                    Region
                    <input
                      value={form.region}
                      readOnly
                      placeholder="Selected destination region"
                    />
                  </label>

                  <label>
                    Country
                    <input
                      value={form.country}
                      readOnly
                      placeholder="Selected destination country"
                    />
                  </label>

                  <label>
                    Package Tag
                    <input
                      value={form.tag}
                      onChange={(e) =>
                        updateField("tag", e.target.value)
                      }
                      placeholder="e.g. Best Seller"
                    />
                  </label>
                </div>

                <label className="package-full-field">
                  Package Image URL *
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      updateField("image", e.target.value)
                    }
                    placeholder="https://example.com/package-image.jpg"
                    required
                  />
                </label>

                <label className="package-full-field">
                  Description
                  <textarea
                    rows="4"
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Describe this travel experience..."
                  />
                </label>

                <label className="package-featured-toggle">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      updateField("featured", e.target.checked)
                    }
                  />
                  <span>
                    <strong>Featured Package</strong>
                    <small>
                      Highlight this package on the website.
                    </small>
                  </span>
                </label>

                {/* DURATIONS */}

                <div className="package-section-heading">
                  <div>
                    <h3>Duration & Pricing</h3>
                    <p>
                      Set individual prices for each trip duration.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addDuration}
                  >
                    <PlusCircle size={16} />
                    Add Duration
                  </button>
                </div>

                <div className="package-duration-list">
                  {form.durations.map((item, index) => (
                    <div
                      className="package-duration-item"
                      key={index}
                    >
                      <div className="package-duration-number">
                        Option {index + 1}
                      </div>

                      <div className="package-form-grid">
                        <label>
                          Duration (Days) *
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={item.duration}
                            onChange={(e) =>
                              updateDuration(
                                index,
                                "duration",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 5"
                            required
                          />
                        </label>

                        <label>
                          Price Per Person (INR) *
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            value={item.pricePerPerson}
                            onChange={(e) =>
                              updateDuration(
                                index,
                                "pricePerPerson",
                                e.target.value
                              )
                            }
                            placeholder="e.g. 24999"
                            required
                          />
                        </label>
                      </div>

                      {form.durations.length > 1 && (
                        <button
                          type="button"
                          className="package-remove-duration"
                          onClick={() =>
                            removeDuration(index)
                          }
                        >
                          <MinusCircle size={16} />
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* HIGHLIGHTS */}

                <h3>Package Highlights</h3>

                <label className="package-full-field">
                  Highlights
                  <textarea
                    rows="4"
                    value={form.highlights}
                    onChange={(e) =>
                      updateField("highlights", e.target.value)
                    }
                    placeholder={
                      "Enter one highlight per line\nMountain sightseeing\nLocal cultural experiences"
                    }
                  />
                  <small>
                    Enter each highlight on a separate line.
                  </small>
                </label>

                {/* INCLUSIONS */}

                <h3>Package Inclusions</h3>

                <label className="package-full-field">
                  Inclusions
                  <textarea
                    rows="4"
                    value={form.inclusions}
                    onChange={(e) =>
                      updateField("inclusions", e.target.value)
                    }
                    placeholder={
                      "Enter one inclusion per line\nAccommodation\nDaily breakfast"
                    }
                  />
                  <small>
                    Enter each inclusion on a separate line.
                  </small>
                </label>

                {/* EXCLUSIONS */}

                <h3>Package Exclusions</h3>

                <label className="package-full-field">
                  Exclusions
                  <textarea
                    rows="4"
                    value={form.exclusions}
                    onChange={(e) =>
                      updateField("exclusions", e.target.value)
                    }
                    placeholder={
                      "Enter one exclusion per line\nPersonal expenses\nTravel insurance"
                    }
                  />
                  <small>
                    Enter each exclusion on a separate line.
                  </small>
                </label>
              </div>

              {formError && (
                <div className="package-form-error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="package-modal-footer">
                <button
                  type="button"
                  className="package-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="package-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPackages;
