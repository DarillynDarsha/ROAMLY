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
} from "lucide-react";

import api from "../services/api";
import "./AdminDestinations.css";

const initialForm = {
  name: "",
  country: "",
  region: "",
  category: "",
  image: "",
  price: "",
  duration: "",
  description: "",
  highlights: "",
  featured: false,
  places: [],
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

function AdminDestinations() {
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

  const fetchDestinations = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await api.get("/admin/destinations");
      setDestinations(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  const filteredDestinations = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return destinations;

    return destinations.filter((destination) =>
      [
        destination.name,
        destination.country,
        destination.region,
        destination.category,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [destinations, search]);

  const featuredCount = destinations.filter(
    (destination) => destination.featured
  ).length;

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (destination) => {
    setEditingId(destination.id);

    setForm({
      name: destination.name || "",
      country: destination.country || "",
      region: destination.region || "",
      category: destination.category || "",
      image: destination.image || "",
      price: destination.price ?? "",
      duration: destination.duration || "",
      description: destination.description || "",
      highlights: Array.isArray(destination.highlights)
        ? destination.highlights.join("\n")
        : "",
      featured: Boolean(destination.featured),
      places: Array.isArray(destination.places)
        ? destination.places.map((place, index) => ({
            name: place.name || "",
            image: place.image || "",
            description: place.description || "",
            displayOrder: place.displayOrder ?? index + 1,
          }))
        : [],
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

  const addPlace = () => {
    setForm((previous) => ({
      ...previous,
      places: [
        ...previous.places,
        {
          name: "",
          image: "",
          description: "",
          displayOrder: previous.places.length + 1,
        },
      ],
    }));
  };

  const updatePlace = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      places: previous.places.map((place, placeIndex) =>
        placeIndex === index
          ? { ...place, [field]: value }
          : place
      ),
    }));
  };

  const removePlace = (index) => {
    setForm((previous) => ({
      ...previous,
      places: previous.places
        .filter((_, placeIndex) => placeIndex !== index)
        .map((place, placeIndex) => ({
          ...place,
          displayOrder: placeIndex + 1,
        })),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (
      !form.name.trim() ||
      !form.country.trim() ||
      !form.region.trim() ||
      !form.category.trim()
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setFormError("Please enter a valid destination price.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      country: form.country.trim(),
      region: form.region.trim(),
      category: form.category.trim(),
      image: form.image.trim(),
      price: Number(form.price),
      duration: form.duration.trim(),
      description: form.description.trim(),
      highlights: form.highlights
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      featured: form.featured,
      places: form.places
        .filter((place) => place.name.trim())
        .map((place, index) => ({
          name: place.name.trim(),
          image: place.image.trim(),
          description: place.description.trim(),
          displayOrder: index + 1,
        })),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/admin/destinations/${editingId}`, payload);
      } else {
        await api.post("/admin/destinations", payload);
      }

      closeForm();
      await fetchDestinations();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (destination) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${destination.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/admin/destinations/${destination.id}`);
      await fetchDestinations();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price || 0));

  return (
    <div className="admin-destinations">
      <div className="admin-destinations-header">
        <div>
          <span className="admin-eyebrow">CONTENT MANAGEMENT</span>
          <h1>Destinations</h1>
          <p>Manage the destinations available on your travel website.</p>
        </div>

        <button className="destination-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Destination
        </button>
      </div>

      {/* STATISTICS */}

      <div className="destination-stats">
        <div className="destination-stat-card">
          <div className="destination-stat-icon">
            <MapPin size={20} />
          </div>
          <div>
            <span>Total Destinations</span>
            <h2>{destinations.length}</h2>
          </div>
        </div>

        <div className="destination-stat-card">
          <div className="destination-stat-icon featured">
            <Star size={20} />
          </div>
          <div>
            <span>Featured Destinations</span>
            <h2>{featuredCount}</h2>
          </div>
        </div>

        <div className="destination-stat-card">
          <div className="destination-stat-icon places">
            <Image size={20} />
          </div>
          <div>
            <span>Total Places</span>
            <h2>
              {destinations.reduce(
                (total, destination) =>
                  total + (destination.places?.length || 0),
                0
              )}
            </h2>
          </div>
        </div>
      </div>

      {/* DESTINATION LIST */}

      <section className="destination-list-section">
        <div className="destination-list-header">
          <div>
            <h2>All Destinations</h2>
            <p>View and manage your destination collection.</p>
          </div>

          <button
            className="destination-refresh-btn"
            onClick={() => fetchDestinations(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spinning" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="destination-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by destination, country or region..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && (
          <div className="destination-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="destination-state">
            <RefreshCw size={25} className="spinning" />
            <p>Loading destinations...</p>
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="destination-state">
            <MapPin size={30} />
            <h3>
              {search ? "No matching destinations" : "No destinations yet"}
            </h3>
            <p>
              {search
                ? "Try searching with another keyword."
                : "Add your first destination to get started."}
            </p>
          </div>
        ) : (
          <div className="destination-grid">
            {filteredDestinations.map((destination) => (
              <article
                className="destination-admin-card"
                key={destination.id}
              >
                <div className="destination-card-image">
                  {destination.image ? (
                    <img
                      src={destination.image}
                      alt={destination.name}
                    />
                  ) : (
                    <div className="destination-image-placeholder">
                      <Image size={35} />
                    </div>
                  )}

                  {destination.featured && (
                    <span className="destination-featured-badge">
                      <Star size={13} />
                      Featured
                    </span>
                  )}
                </div>

                <div className="destination-card-content">
                  <div className="destination-card-title">
                    <div>
                      <h3>{destination.name}</h3>
                      <p>
                        {destination.region}, {destination.country}
                      </p>
                    </div>

                    <span className="destination-category">
                      {destination.category}
                    </span>
                  </div>

                  <div className="destination-card-info">
                    <span>
                      <IndianRupee size={15} />
                      {formatPrice(destination.price)}
                    </span>

                    <span>
                      <Clock3 size={15} />
                      {destination.duration || "Duration not set"}
                    </span>

                    <span>
                      <MapPin size={15} />
                      {destination.places?.length || 0} places
                    </span>
                  </div>

                  <div className="destination-card-actions">
                    <button
                      className="destination-edit-btn"
                      onClick={() => openEditForm(destination)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      className="destination-delete-btn"
                      onClick={() => handleDelete(destination)}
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
        <div className="destination-modal-overlay">
          <div className="destination-modal">
            <div className="destination-modal-header">
              <div>
                <span className="admin-eyebrow">
                  DESTINATION MANAGEMENT
                </span>
                <h2>
                  {editingId ? "Edit Destination" : "Add Destination"}
                </h2>
                <p>
                  Enter destination information and manage its places.
                </p>
              </div>

              <button
                className="destination-modal-close"
                onClick={closeForm}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="destination-form-body">
                <h3>Basic Information</h3>

                <div className="destination-form-grid">
                  <label>
                    Destination Name *
                    <input
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Manali"
                      required
                    />
                  </label>

                  <label>
                    Country *
                    <input
                      value={form.country}
                      onChange={(e) => updateField("country", e.target.value)}
                      placeholder="e.g. India"
                      required
                    />
                  </label>

                  <label>
                    Region *
                    <input
                      value={form.region}
                      onChange={(e) => updateField("region", e.target.value)}
                      placeholder="e.g. Himachal Pradesh"
                      required
                    />
                  </label>

                  <label>
                    Category *
                    <input
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      placeholder="e.g. Mountain"
                      required
                    />
                  </label>

                  <label>
                    Starting Price (INR) *
                    <input
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(e) => updateField("price", e.target.value)}
                      placeholder="e.g. 15000"
                      required
                    />
                  </label>

                  <label>
                    Duration
                    <input
                      value={form.duration}
                      onChange={(e) => updateField("duration", e.target.value)}
                      placeholder="e.g. 5 Days / 4 Nights"
                    />
                  </label>
                </div>

                <label className="destination-full-field">
                  Destination Image URL
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) => updateField("image", e.target.value)}
                    placeholder="https://example.com/image.jpg"
                  />
                </label>

                <label className="destination-full-field">
                  Description
                  <textarea
                    rows="4"
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    placeholder="Describe this destination..."
                  />
                </label>

                <label className="destination-full-field">
                  Highlights
                  <textarea
                    rows="4"
                    value={form.highlights}
                    onChange={(e) =>
                      updateField("highlights", e.target.value)
                    }
                    placeholder={"Enter one highlight per line\nMountain views\nAdventure activities\nLocal culture"}
                  />
                  <small>Enter each highlight on a separate line.</small>
                </label>

                <label className="destination-featured-toggle">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      updateField("featured", e.target.checked)
                    }
                  />
                  <span>
                    <strong>Featured Destination</strong>
                    <small>Highlight this destination on the website.</small>
                  </span>
                </label>

                {/* PLACES */}

                <div className="destination-places-header">
                  <div>
                    <h3>Places to Visit</h3>
                    <p>Add individual attractions within this destination.</p>
                  </div>

                  <button type="button" onClick={addPlace}>
                    <PlusCircle size={16} />
                    Add Place
                  </button>
                </div>

                {form.places.length === 0 ? (
                  <div className="destination-no-places">
                    No places added yet.
                  </div>
                ) : (
                  <div className="destination-place-list">
                    {form.places.map((place, index) => (
                      <div className="destination-place-item" key={index}>
                        <div className="destination-place-item-header">
                          <strong>Place {index + 1}</strong>

                          <button
                            type="button"
                            onClick={() => removePlace(index)}
                            aria-label="Remove place"
                          >
                            <MinusCircle size={17} />
                            Remove
                          </button>
                        </div>

                        <div className="destination-form-grid">
                          <label>
                            Place Name *
                            <input
                              value={place.name}
                              onChange={(e) =>
                                updatePlace(index, "name", e.target.value)
                              }
                              placeholder="e.g. Solang Valley"
                            />
                          </label>

                          <label>
                            Image URL
                            <input
                              type="url"
                              value={place.image}
                              onChange={(e) =>
                                updatePlace(index, "image", e.target.value)
                              }
                              placeholder="https://example.com/image.jpg"
                            />
                          </label>
                        </div>

                        <label className="destination-full-field">
                          Description
                          <textarea
                            rows="2"
                            value={place.description}
                            onChange={(e) =>
                              updatePlace(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Describe this place..."
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <div className="destination-form-error">
                  <AlertCircle size={17} />
                  {formError}
                </div>
              )}

              <div className="destination-modal-footer">
                <button
                  type="button"
                  className="destination-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="destination-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Destination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDestinations;
