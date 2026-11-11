import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdminDashboard.css";

type Category = {
  id: string;
  name: string;
  description: string | null;
};

type Activity = {
  id: string;
  name: string;
  location: string;
  description: string;
  price: string;
  duration: string;
  difficulty: string;
  ageLimit: number;
  availableSlots: number;
  categoryId: string;
};

type Booking = {
  id: string;
  travelDate: string;
  numberOfPeople: number;
  totalAmount: string;
  status: string;
  createdAt: string;

  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };

  activity: {
    id: string;
    name: string;
    location: string;
    category: {
      id: string;
      name: string;
    };
  };

  payment: {
    id: string;
    amount: string;
    status: string;
    paymentDate: string | null;
  } | null;
};

function AdminDashboard() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loading, setLoading] = useState(true);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingCategoryId, setEditingCategoryId] =
    useState<string | null>(null);

  const [editingActivityId, setEditingActivityId] =
    useState<string | null>(null);

  /* =========================
     CATEGORY FORM
  ========================= */

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categoryLoading, setCategoryLoading] = useState(false);

  /* =========================
     ACTIVITY FORM
  ========================= */
const [activityName, setActivityName] = useState("");
const [activityLocation, setActivityLocation] = useState("");
const [activityDescription, setActivityDescription] = useState("");
const [activityImageUrl, setActivityImageUrl] = useState("");
const [activityPrice, setActivityPrice] = useState("");
const [activityDuration, setActivityDuration] = useState("");
const [activityDifficulty, setActivityDifficulty] =
  useState("MODERATE");
const [activityAgeLimit, setActivityAgeLimit] = useState("12");
const [activitySlots, setActivitySlots] = useState("20");
const [activityCategoryId, setActivityCategoryId] = useState("");
const [activityLoading, setActivityLoading] = useState(false);

  /* =========================
     ADMIN CHECK
  ========================= */

  useEffect(() => {
    const userString = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !userString) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(userString);

      if (user.role !== "ADMIN") {
        navigate("/activities");
      }
    } catch {
      navigate("/login");
    }
  }, [navigate]);

  /* =========================
     FETCH DATA
  ========================= */

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const [categoriesResponse, activitiesResponse] =
        await Promise.all([
          api.get("/categories"),
          api.get("/activities"),
        ]);

      setCategories(categoriesResponse.data.categories);
      setActivities(activitiesResponse.data.activities);

      try {
        setBookingsLoading(true);

        const bookingsResponse = await api.get(
          "/bookings/admin/all",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setBookings(bookingsResponse.data.bookings);
      } catch (bookingError: any) {
        console.error(
          "Unable to load bookings:",
          bookingError
        );

        setError(
          bookingError.response?.data?.message ||
            "Unable to load bookings."
        );
      } finally {
        setBookingsLoading(false);
      }
    } catch (error: any) {
      console.error(error);

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        navigate("/activities");
        return;
      }

      setError(
        error.response?.data?.message ||
          "Unable to load admin data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* =========================
     REFRESH BOOKINGS
  ========================= */

  const refreshBookings = async () => {
    try {
      setBookingsLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get(
        "/bookings/admin/all",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookings(response.data.bookings);
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to refresh bookings."
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  /* =========================
     CREATE CATEGORY
  ========================= */

  const handleCreateCategory = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (!categoryName.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setCategoryLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.post(
        "/categories",
        {
          name: categoryName.trim(),
          description: categoryDescription.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCategories((currentCategories) => [
        ...currentCategories,
        response.data.category,
      ]);

      setCategoryName("");
      setCategoryDescription("");
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to create category."
      );
    } finally {
      setCategoryLoading(false);
    }
  };

  /* =========================
     EDIT CATEGORY
  ========================= */

  const handleEditCategory = async (
    category: Category
  ) => {
    const name = window.prompt(
      "Category name:",
      category.name
    );

    if (name === null) return;

    const description = window.prompt(
      "Category description:",
      category.description || ""
    );

    if (description === null) return;

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setEditingCategoryId(category.id);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.put(
        `/categories/${category.id}`,
        {
          name: name.trim(),
          description: description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCategories((currentCategories) =>
        currentCategories.map((item) =>
          item.id === category.id
            ? response.data.category
            : item
        )
      );
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to update category."
      );
    } finally {
      setEditingCategoryId(null);
    }
  };

  /* =========================
     DELETE CATEGORY
  ========================= */

  const handleDeleteCategory = async (
    categoryId: string
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const token = localStorage.getItem("token");

      await api.delete(
        `/categories/${categoryId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCategories((currentCategories) =>
        currentCategories.filter(
          (category) =>
            category.id !== categoryId
        )
      );
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to delete category."
      );
    }
  };

  /* =========================
     CREATE ACTIVITY
  ========================= */

  const handleCreateActivity = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    if (
      !activityName.trim() ||
      !activityLocation.trim() ||
      !activityPrice ||
      !activityDuration ||
      !activityCategoryId
    ) {
      setError(
        "Please fill in all required activity fields."
      );
      return;
    }

    try {
      setActivityLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.post(
        "/activities",
        {
          name: activityName.trim(),
          location: activityLocation.trim(),
          description: activityDescription.trim(),
	  imageUrl: activityImageUrl.trim() || null,
          price: Number(activityPrice),
          duration: activityDuration.trim(),
          difficulty: activityDifficulty,
          ageLimit: Number(activityAgeLimit),
          availableSlots: Number(activitySlots),
          categoryId: activityCategoryId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setActivities((currentActivities) => [
        ...currentActivities,
        response.data.activity,
      ]);

      setActivityName("");
      setActivityLocation("");
      setActivityDescription("");
      setActivityImageUrl("");
      setActivityPrice("");
      setActivityDuration("");
      setActivityDifficulty("MODERATE");
      setActivityAgeLimit("12");

      setActivitySlots("20");
      setActivityCategoryId("");
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to create activity."
      );
    } finally {
      setActivityLoading(false);
    }
  };

  /* =========================
     EDIT ACTIVITY
  ========================= */

  const handleEditActivity = async (
    activity: Activity
  ) => {
    const name = window.prompt(
      "Activity name:",
      activity.name
    );

    if (name === null) return;

    const location = window.prompt(
      "Location:",
      activity.location
    );

    if (location === null) return;

    const description = window.prompt(
      "Description:",
      activity.description
    );

    if (description === null) return;

    const price = window.prompt(
      "Price:",
      activity.price
    );

    if (price === null) return;

    const duration = window.prompt(
      "Duration:",
      activity.duration
    );

    if (duration === null) return;

    const ageLimit = window.prompt(
      "Age limit:",
      String(activity.ageLimit)
    );

    if (ageLimit === null) return;

    const availableSlots = window.prompt(
      "Available slots:",
      String(activity.availableSlots)
    );

    if (availableSlots === null) return;

    try {
      setEditingActivityId(activity.id);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.put(
        `/activities/${activity.id}`,
        {
          name: name.trim(),
          location: location.trim(),
          description: description.trim(),
          price: Number(price),
          duration: duration.trim(),
          difficulty: activity.difficulty,
          ageLimit: Number(ageLimit),
          availableSlots: Number(
            availableSlots
          ),
          categoryId: activity.categoryId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setActivities((currentActivities) =>
        currentActivities.map((item) =>
          item.id === activity.id
            ? response.data.activity
            : item
        )
      );
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to update activity."
      );
    } finally {
      setEditingActivityId(null);
    }
  };

  /* =========================
     DELETE ACTIVITY
  ========================= */

  const handleDeleteActivity = async (
    activityId: string
  ) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const token = localStorage.getItem("token");

      await api.delete(
        `/activities/${activityId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setActivities((currentActivities) =>
        currentActivities.filter(
          (activity) =>
            activity.id !== activityId
        )
      );
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Unable to delete activity."
      );
    }
  };

  /* =========================
     LOADING
  ========================= */

  if (loading) {
    return (
      <div className="page">
        <p className="status-message">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  /* =========================
     UI
  ========================= */

  return (
    <div className="page admin-page">

      <div className="admin-header">
        <div>
          <p className="eyebrow-dark">
            ADVENTUREGO
          </p>

          <h1>Admin Dashboard</h1>

          <p>
            Manage AdventureGo activities,
            categories and bookings.
          </p>
        </div>

        <Link
          to="/activities"
          className="back-link"
        >
          ← Activities
        </Link>
      </div>

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {/* =========================
          CATEGORIES
      ========================= */}

      <section className="admin-section">

        <div className="admin-section-header">
          <div>
            <h2>Categories</h2>

            <p>
              Create and manage adventure
              categories.
            </p>
          </div>

          <span className="admin-count">
            {categories.length} categories
          </span>
        </div>

        <div className="admin-grid">

          <div className="admin-form-card">

            <h3>Add Category</h3>

            <form
              onSubmit={handleCreateCategory}
            >

              <label>
                Category Name
              </label>

              <input
                type="text"
                placeholder="e.g. Trekking"
                value={categoryName}
                onChange={(event) =>
                  setCategoryName(
                    event.target.value
                  )
                }
              />

              <label>
                Description
              </label>

              <textarea
                placeholder="Category description"
                value={categoryDescription}
                onChange={(event) =>
                  setCategoryDescription(
                    event.target.value
                  )
                }
                rows={4}
              />

              <button
                type="submit"
                className="admin-primary-button"
                disabled={categoryLoading}
              >
                {categoryLoading
                  ? "Creating..."
                  : "Add Category"}
              </button>

            </form>

          </div>

          <div className="admin-list-card">

            <h3>
              Existing Categories
            </h3>

            {categories.length === 0 ? (
              <p className="admin-empty">
                No categories found.
              </p>
            ) : (
              <div className="admin-list">

                {categories.map(
                  (category) => (
                    <div
                      className="admin-list-item"
                      key={category.id}
                    >

                      <div>
                        <strong>
                          {category.name}
                        </strong>

                        <p>
                          {category.description ||
                            "No description"}
                        </p>
                      </div>

                      <div className="admin-action-buttons">

                        <button
                          className="admin-edit-button"
                          disabled={
                            editingCategoryId ===
                            category.id
                          }
                          onClick={() =>
                            handleEditCategory(
                              category
                            )
                          }
                        >
                          {editingCategoryId ===
                          category.id
                            ? "Saving..."
                            : "Edit"}
                        </button>

                        <button
                          className="admin-delete-button"
                          onClick={() =>
                            handleDeleteCategory(
                              category.id
                            )
                          }
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

        </div>

      </section>

      {/* =========================
          ACTIVITIES
      ========================= */}

      <section className="admin-section">

        <div className="admin-section-header">

          <div>
            <h2>Activities</h2>

            <p>
              Create and manage adventure
              activities.
            </p>
          </div>

          <span className="admin-count">
            {activities.length} activities
          </span>

        </div>

        <div className="admin-grid">

          <div className="admin-form-card">

            <h3>Add Activity</h3>

            <form
              onSubmit={handleCreateActivity}
            >

              <label>
                Activity Name
              </label>

              <input
                type="text"
                placeholder="Nandi Hills Sunrise Trek"
                value={activityName}
                onChange={(event) =>
                  setActivityName(
                    event.target.value
                  )
                }
              />

              <label>
                Location
              </label>

              <input
                type="text"
                placeholder="Nandi Hills, Karnataka"
                value={activityLocation}
                onChange={(event) =>
                  setActivityLocation(
                    event.target.value
                  )
                }
              />

              <label>
                Description
              </label>

              <textarea
                placeholder="Describe the adventure..."
                value={activityDescription}
                onChange={(event) =>
                  setActivityDescription(
                    event.target.value
                  )
                }
                rows={4}
              />
	     <label>Activity Image URL</label>

		<input
  		type="url"
  		placeholder="https://example.com/activity-image.jpg"
  		value={activityImageUrl}
  		onChange={(event) =>
    		setActivityImageUrl(event.target.value)
  		}
		/>

              <label>
                Category
              </label>

              <select
                value={activityCategoryId}
                onChange={(event) =>
                  setActivityCategoryId(
                    event.target.value
                  )
                }
              >

                <option value="">
                  Select category
                </option>

                {categories.map(
                  (category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  )
                )}

              </select>

              <div className="admin-form-row">

                <div>
                  <label>Price</label>

                  <input
                    type="number"
                    min="0"
                    placeholder="799"
                    value={activityPrice}
                    onChange={(event) =>
                      setActivityPrice(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div>
                  <label>
                    Duration
                  </label>

                  <input
                    type="text"
                    placeholder="4 hours"
                    value={activityDuration}
                    onChange={(event) =>
                      setActivityDuration(
                        event.target.value
                      )
                    }
                  />
                </div>

              </div>

              <div className="admin-form-row">

                <div>
                  <label>
                    Difficulty
                  </label>

                  <select
                    value={activityDifficulty}
                    onChange={(event) =>
                      setActivityDifficulty(
                        event.target.value
                      )
                    }
                  >
                    <option value="EASY">
                      Easy
                    </option>

                    <option value="MODERATE">
                      Moderate
                    </option>

                    <option value="HARD">
                      Hard
                    </option>
                  </select>
                </div>

                <div>
                  <label>
                    Age Limit
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={activityAgeLimit}
                    onChange={(event) =>
                      setActivityAgeLimit(
                        event.target.value
                      )
                    }
                  />
                </div>

              </div>

              <label>
                Available Slots
              </label>

              <input
                type="number"
                min="1"
                value={activitySlots}
                onChange={(event) =>
                  setActivitySlots(
                    event.target.value
                  )
                }
              />

              <button
                type="submit"
                className="admin-primary-button"
                disabled={activityLoading}
              >
                {activityLoading
                  ? "Creating..."
                  : "Add Activity"}
              </button>

            </form>

          </div>

          <div className="admin-list-card">

            <h3>
              Existing Activities
            </h3>

            {activities.length === 0 ? (
              <p className="admin-empty">
                No activities found.
              </p>
            ) : (
              <div className="admin-list">

                {activities.map(
                  (activity) => (
                    <div
                      className="admin-list-item"
                      key={activity.id}
                    >

                      <div>
                        <strong>
                          {activity.name}
                        </strong>

                        <p>
                          {activity.location}
                          {" • "}
                          ₹{activity.price}
                        </p>

                        <small>
                          {activity.difficulty}
                          {" • "}
                          {activity.availableSlots}{" "}
                          slots
                        </small>
                      </div>

                      <div className="admin-action-buttons">

                        <button
                          className="admin-edit-button"
                          disabled={
                            editingActivityId ===
                            activity.id
                          }
                          onClick={() =>
                            handleEditActivity(
                              activity
                            )
                          }
                        >
                          {editingActivityId ===
                          activity.id
                            ? "Saving..."
                            : "Edit"}
                        </button>

                        <button
                          className="admin-delete-button"
                          onClick={() =>
                            handleDeleteActivity(
                              activity.id
                            )
                          }
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

        </div>

      </section>

      {/* =========================
          ALL BOOKINGS
      ========================= */}

      <section className="admin-section">

        <div className="admin-section-header">

          <div>
            <h2>All Bookings</h2>

            <p>
              View and monitor all AdventureGo
              customer bookings.
            </p>
          </div>

          <div className="admin-booking-header-actions">

            <span className="admin-count">
              {bookings.length} bookings
            </span>

            <button
              className="admin-refresh-button"
              onClick={refreshBookings}
              disabled={bookingsLoading}
            >
              {bookingsLoading
                ? "Refreshing..."
                : "↻ Refresh"}
            </button>

          </div>

        </div>

        {bookingsLoading ? (
          <div className="admin-list-card">
            <p className="admin-empty">
              Loading bookings...
            </p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="admin-list-card">
            <p className="admin-empty">
              No bookings found.
            </p>
          </div>
        ) : (
          <div className="admin-bookings-wrapper">

            <div className="admin-bookings-table-container">

              <table className="admin-bookings-table">

                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Customer</th>
                    <th>Activity</th>
                    <th>Travel Date</th>
                    <th>People</th>
                    <th>Amount</th>
                    <th>Booking Status</th>
                    <th>Payment</th>
                  </tr>
                </thead>

                <tbody>

                  {bookings.map(
                    (booking) => (
                      <tr key={booking.id}>

                        <td>
                          <strong>
                            #{booking.id}
                          </strong>

                          <small>
                            Created:{" "}
                            {new Date(
                              booking.createdAt
                            ).toLocaleDateString(
                              "en-IN"
                            )}
                          </small>
                        </td>

                        <td>
                          <strong>
                            {booking.user.name}
                          </strong>

                          <small>
                            {booking.user.email}
                          </small>

                          {booking.user.phone && (
                            <small>
                              {booking.user.phone}
                            </small>
                          )}
                        </td>

                        <td>
                          <strong>
                            {booking.activity.name}
                          </strong>

                          <small>
                            {booking.activity.location}
                          </small>

                          <small>
                            {booking.activity.category.name}
                          </small>
                        </td>

                        <td>
                          {new Date(
                            booking.travelDate
                          ).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </td>

                        <td>
                          {booking.numberOfPeople}
                        </td>


<td>
  <strong>
    ₹
    {booking.totalAmount != null &&
    booking.totalAmount !== "" &&
    Number.isFinite(Number(booking.totalAmount))
      ? Number(booking.totalAmount).toLocaleString("en-IN")
      : "0"}
  </strong>
</td>


                       {/* Booking Status */}
<td>
  <span
    className={`admin-booking-status admin-booking-${(
      booking.status || "unknown"
    ).toLowerCase()}`}
  >
    {booking.status || "UNKNOWN"}
  </span>
</td>

{/* Payment */}
<td>
  {booking.payment ? (
    <span
      className={`admin-payment-status admin-payment-${(
        booking.payment.status || "unknown"
      ).toLowerCase()}`}
    >
      {booking.payment.status || "UNKNOWN"}
    </span>
  ) : (
    <span className="admin-payment-none">
      Not created
    </span>
  )}
</td>
                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>
        )}

      </section>

    </div>
  );
}

export default AdminDashboard;