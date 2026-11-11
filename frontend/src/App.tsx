import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import { useEffect, useState } from "react";

import api from "./services/api";
import { createBooking } from "./services/booking";

import {
  createPayment,
  updatePaymentStatus,
} from "./services/payment";

import {
  getActivityReviews,
  createReview,
  deleteReview,
} from "./services/review";
import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";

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
  rating: string | null;
  imageUrl: string | null;
};

type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
  };
};

/* =========================
   HOME
========================= */
function Home() {
  const categories = [
    {
      title: "Trekking",
      description: "Find your path through the hills.",
      image:
        "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=800&q=80",
      tag: "For explorers",
    },
    {
      title: "Water Adventures",
      description: "Make a splash and try something new.",
      image:
        "https://images.unsplash.com/photo-1530053969600-caed2596d242?auto=format&fit=crop&w=800&q=80",
      tag: "Feel the thrill",
    },
    {
      title: "Camping & Nature",
      description: "Slow down and reconnect outdoors.",
      image:
        "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=800&q=80",
      tag: "Find your calm",
    },
  ];

  const benefits = [
    {
      number: "01",
      title: "Discover",
      description:
        "Explore outdoor experiences and find something that excites you.",
    },
    {
      number: "02",
      title: "Choose your pace",
      description:
        "Compare locations, prices, duration and difficulty before you decide.",
    },
    {
      number: "03",
      title: "Make it happen",
      description:
        "Book your experience and keep track of your adventure in one place.",
    },
  ];

  return (
    <div className="home">
      <section className="hero">
        <nav className="navbar">
          <Link to="/" className="logo">
            AdventureGo<span className="brand-dot">.</span>
          </Link>

          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/activities">Activities</Link>
            <Link to="/bookings">My Bookings</Link>
            <Link to="/login">Login</Link>
          </div>
        </nav>

        <div className="hero-content">
          <p className="eyebrow">DISCOVER · EXPLORE · BREATHE</p>

          <h1>
            Find your kind
            <br />
            of <span>adventure.</span>
          </h1>

          <p className="hero-description">
            From peaceful nights under the stars to unforgettable
            mountain trails, find an experience that feels like you.
          </p>

          <div className="hero-actions">
            <Link to="/activities" className="hero-button">
              Explore adventures <span aria-hidden="true">↗</span>
            </Link>

            <a href="#experiences" className="hero-secondary">
              Take a little look ↓
            </a>
          </div>

          <p className="hero-note">
            A little adventure can change your whole day.
          </p>
        </div>

        <div className="hero-decoration" aria-hidden="true">
          <span>YOUR NEXT CHAPTER STARTS OUTSIDE</span>
        </div>
      </section>

      <section className="features home-features">
        <div>
          <span className="feature-icon">✳</span>
          <h3>Find your experience</h3>
          <p>Explore adventures for every mood and energy level.</p>
        </div>

        <div>
          <span className="feature-icon">⌁</span>
          <h3>Choose with confidence</h3>
          <p>Compare activity details, prices and availability.</p>
        </div>

        <div>
          <span className="feature-icon">♡</span>
          <h3>Make memories</h3>
          <p>Spend less time planning and more time experiencing.</p>
        </div>
      </section>

      <section className="home-section" id="experiences">
        <div className="section-heading">
          <div>
            <p className="eyebrow-dark">A LITTLE SOMETHING FOR EVERYONE</p>
            <h2>What feels like you?</h2>
            <p>
              Big thrills, quiet escapes, or a little bit of everything.
            </p>
          </div>

          <Link to="/activities" className="section-link">
            Explore all activities ↗
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to="/activities"
              className="category-card"
              key={category.title}
            >
              <img
                src={category.image}
                alt={category.title}
                loading="lazy"
              />

              <div className="category-overlay">
                <span className="category-tag">{category.tag}</span>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
                <span className="category-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mix-section">
        <div className="mix-copy">
          <p className="eyebrow-dark">WHY PICK JUST ONE?</p>
          <h2>
            A little trekking.
            <br />
            A little water.
            <br />
            <span>A lot of memories.</span>
          </h2>

          <p>
            Your ideal getaway can combine mountain trails, refreshing
            water adventures and peaceful nights outdoors. Build a trip
            around the experiences you love.
          </p>

          <Link to="/activities" className="hero-button">
            Find your next escape ↗
          </Link>

          <p className="mix-note">
            Browse available activities to plan your combination.
          </p>
        </div>

        <div className="mix-visual">
          <img
            src="https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1000&q=85"
            alt="A peaceful campsite surrounded by nature"
            loading="lazy"
          />
          <div className="mix-badge">
            <span>GO OUTSIDE</span>
            <strong>Come back refreshed.</strong>
          </div>
        </div>
      </section>

      <section className="home-section how-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow-dark">SIMPLE BY NATURE</p>
            <h2>Your adventure, made easy.</h2>
            <p>Three little steps between you and a great experience.</p>
          </div>
        </div>

        <div className="steps-grid">
          {benefits.map((benefit) => (
            <article className="step-card" key={benefit.number}>
              <span className="step-number">{benefit.number}</span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <p className="eyebrow">THE OUTDOORS IS CALLING</p>
        <h2>Make room for a little wonder.</h2>
        <p>
          Your next favourite memory might be just one adventure away.
        </p>
        <Link to="/activities" className="hero-button">
          Let's explore ↗
        </Link>
      </section>

      <footer className="home-footer">
        <Link to="/" className="logo">
          AdventureGo<span className="brand-dot">.</span>
        </Link>
        <p>Find your pace. Follow your curiosity. Get out there.</p>
        <Link to="/activities">Discover adventures ↗</Link>
      </footer>
    </div>
  );
}
/* =========================
   ACTIVITIES
========================= */

function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await api.get("/activities");

        setActivities(response.data.activities);
      } catch (error) {
        console.error(error);
        setError("Unable to load activities.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="page">
      <div className="activities-header">
        <div>
          <p className="eyebrow-dark">ADVENTUREGO</p>

          <h1>Explore Adventures</h1>

          <p>Find your next unforgettable experience.</p>
        </div>

        <Link to="/" className="back-link">
          ← Home
        </Link>
      </div>

      {loading && (
        <p className="status-message">
          Loading adventures...
        </p>
      )}

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      <div className="activity-grid">
        {activities.map((activity) => (
          <div
            className="activity-card"
            key={activity.id}
          >
            {activity.imageUrl ? (
              <img
                src={activity.imageUrl}
                alt={activity.name}
                className="activity-image"
              />
            ) : (
              <div className="activity-image placeholder">
                Adventure
              </div>
            )}

            <div className="activity-content">
              <div className="activity-top">
                <span className="difficulty">
                  {activity.difficulty}
                </span>

                <span className="rating">
                  ★ {activity.rating || "New"}
                </span>
              </div>

              <h2>{activity.name}</h2>

              <p className="location">
                📍 {activity.location}
              </p>

              <p className="description">
                {activity.description}
              </p>

              <div className="activity-info">
                <span>⏱ {activity.duration}</span>

                <span>
                  👥 {activity.availableSlots} slots
                </span>
              </div>

              <div className="activity-bottom">
                <div>
                  <small>Starting from</small>

                  <strong>
                    ₹{activity.price}
                  </strong>
                </div>

                <Link
                  to={`/activities/${activity.id}`}
                  className="details-button"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================
   ACTIVITY DETAILS
========================= */

function ActivityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activity, setActivity] =
    useState<Activity | null>(null);

  const [loading, setLoading] = useState(true);

  const [travelDate, setTravelDate] =
    useState("");

  const [numberOfPeople, setNumberOfPeople] =
    useState(1);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [bookingLoading, setBookingLoading] =
    useState(false);

  /* Reviews */

  const [reviews, setReviews] =
    useState<Review[]>([]);

  const [reviewsLoading, setReviewsLoading] =
    useState(true);

  const [reviewRating, setReviewRating] =
    useState(5);

  const [reviewComment, setReviewComment] =
    useState("");

  const [reviewLoading, setReviewLoading] =
    useState(false);

  const [reviewError, setReviewError] =
    useState("");

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const response =
          await api.get(`/activities/${id}`);

        setActivity(response.data.activity);
      } catch (error) {
        console.error(error);
        setError("Unable to load activity.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivity();
  }, [id]);

  /* Fetch reviews */

  useEffect(() => {
    const fetchReviews = async () => {
      if (!id) return;

      try {
        setReviewsLoading(true);

        const response =
          await getActivityReviews(id);

        setReviews(
          response.reviews || []
        );
      } catch (error) {
        console.error(error);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  /* Booking */

  const handleBooking = async () => {
    setError("");
    setSuccess("");

    const token =
      localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!travelDate) {
      setError(
        "Please select a travel date."
      );
      return;
    }

    if (!activity) {
      return;
    }

    if (
      numberOfPeople >
      activity.availableSlots
    ) {
      setError(
        "Not enough available slots."
      );
      return;
    }

    try {
      setBookingLoading(true);

      await createBooking(
        activity.id,
        travelDate,
        numberOfPeople
      );

      setSuccess(
        "Booking created successfully!"
      );

      setTimeout(() => {
        navigate("/bookings");
      }, 1000);
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Booking failed."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  /* Create review */

  const handleReviewSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setReviewError("");

    const token =
      localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!id) return;

    if (!reviewComment.trim()) {
      setReviewError(
        "Please write a comment."
      );
      return;
    }

    try {
      setReviewLoading(true);

      const response =
        await createReview(
          id,
          reviewRating,
          reviewComment.trim()
        );

      const newReview =
        response.review;

      setReviews((currentReviews) => [
        newReview,
        ...currentReviews,
      ]);

      setReviewRating(5);
      setReviewComment("");
    } catch (error: any) {
      console.error(error);

      setReviewError(
        error.response?.data?.message ||
          "Unable to submit review."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  /* Delete review */

  const handleDeleteReview = async (
    reviewId: string
  ) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to delete this review?"
      );

    if (!confirmed) return;

    try {
      await deleteReview(reviewId);

      setReviews(
        (currentReviews) =>
          currentReviews.filter(
            (review) =>
              review.id !== reviewId
          )
      );
    } catch (error: any) {
      console.error(error);

      setReviewError(
        error.response?.data?.message ||
          "Unable to delete review."
      );
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p className="status-message">
          Loading activity...
        </p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="page">
        <p className="error-message">
          Activity not found.
        </p>
      </div>
    );
  }

  const totalPrice =
    Number(activity.price) *
    numberOfPeople;

  return (
    <div className="page">
      <Link
        to="/activities"
        className="back-link"
      >
        ← Back to Activities
      </Link>

      {/* Activity + Booking */}

      <div className="details-layout">
        <div>
          {activity.imageUrl ? (
            <img
              src={activity.imageUrl}
              alt={activity.name}
              className="details-image"
            />
          ) : (
            <div className="details-image placeholder">
              Adventure
            </div>
          )}

          <div className="details-content">
            <span className="difficulty">
              {activity.difficulty}
            </span>

            <h1>{activity.name}</h1>

            <p className="location">
              📍 {activity.location}
            </p>

            <p className="details-description">
              {activity.description}
            </p>

            <div className="details-stats">
              <div>
                <small>Price</small>

                <strong>
                  ₹{activity.price}
                </strong>
              </div>

              <div>
                <small>Duration</small>

                <strong>
                  {activity.duration}
                </strong>
              </div>

              <div>
                <small>Age Limit</small>

                <strong>
                  {activity.ageLimit}+
                </strong>
              </div>

              <div>
                <small>Available</small>

                <strong>
                  {activity.availableSlots}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div className="booking-card">
          <h2>
            Book this adventure
          </h2>

          <label>
            Travel Date
          </label>

          <input
            type="date"
            value={travelDate}
            onChange={(event) =>
              setTravelDate(
                event.target.value
              )
            }
            min={
              new Date()
                .toISOString()
                .split("T")[0]
            }
          />

          <label>
            Number of People
          </label>

          <input
            type="number"
            min="1"
            max={activity.availableSlots}
            value={numberOfPeople}
            onChange={(event) =>
              setNumberOfPeople(
                Number(
                  event.target.value
                )
              )
            }
          />

          <div className="booking-total">
            <span>Total</span>

            <strong>
              ₹{totalPrice}
            </strong>
          </div>

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          {success && (
            <p className="success-message">
              {success}
            </p>
          )}

          <button
            className="book-button"
            onClick={handleBooking}
            disabled={bookingLoading}
          >
            {bookingLoading
              ? "Booking..."
              : "Book Now"}
          </button>
        </div>
      </div>

      {/* =========================
          REVIEWS
      ========================= */}

      <section className="reviews-section">
        <div className="reviews-heading">
          <div>
            <p className="eyebrow-dark">
              COMMUNITY
            </p>

            <h2>Reviews</h2>
          </div>

          <span className="review-count">
            {reviews.length}{" "}
            {reviews.length === 1
              ? "review"
              : "reviews"}
          </span>
        </div>

        {/* Review form */}

        <div className="review-form-card">
          <h3>Share your experience</h3>

          <form
            onSubmit={handleReviewSubmit}
          >
            <label>
              Rating
            </label>

            <div className="rating-selector">
              {[1, 2, 3, 4, 5].map(
                (rating) => (
                  <button
                    key={rating}
                    type="button"
                    className={
                      rating <=
                      reviewRating
                        ? "star active"
                        : "star"
                    }
                    onClick={() =>
                      setReviewRating(
                        rating
                      )
                    }
                  >
                    ★
                  </button>
                )
              )}
            </div>

            <label>
              Comment
            </label>

            <textarea
              value={reviewComment}
              onChange={(event) =>
                setReviewComment(
                  event.target.value
                )
              }
              placeholder="Tell other adventurers about your experience..."
              rows={4}
            />

            {reviewError && (
              <p className="form-error">
                {reviewError}
              </p>
            )}

            <button
              type="submit"
              className="review-submit-button"
              disabled={reviewLoading}
            >
              {reviewLoading
                ? "Submitting..."
                : "Submit Review"}
            </button>
          </form>
        </div>

        {/* Existing reviews */}

        <div className="reviews-list">
          {reviewsLoading ? (
            <p className="status-message">
              Loading reviews...
            </p>
          ) : reviews.length === 0 ? (
            <div className="empty-reviews">
              <h3>
                No reviews yet
              </h3>

              <p>
                Be the first person to
                share your experience.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <div
                className="review-card"
                key={review.id}
              >
                <div className="review-card-header">
                  <div>
                    <strong>
                      {review.user?.name ||
                        "AdventureGo User"}
                    </strong>

                    <div className="review-stars">
                      {"★".repeat(
                        review.rating
                      )}
                      {"☆".repeat(
                        5 - review.rating
                      )}
                    </div>
                  </div>

                  <small>
                    {new Date(
                      review.createdAt
                    ).toLocaleDateString()}
                  </small>
                </div>

                <p className="review-comment">
                  {review.comment}
                </p>

                <button
                  className="delete-review-button"
                  onClick={() =>
                    handleDeleteReview(
                      review.id
                    )
                  }
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

/* =========================
   LOGIN
========================= */

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleLogin = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response =
        await api.post("/auth/login", {
          email,
          password,
        });

      localStorage.setItem(
        "token",
        response.data.token
      );

      if (response.data.user) {
        localStorage.setItem(
          "user",
          JSON.stringify(
            response.data.user
          )
        );
      }

      navigate("/activities");
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link
          to="/"
          className="auth-logo"
        >
          AdventureGo
        </Link>

        <h1>Welcome back</h1>

        <p className="auth-subtitle">
          Login to continue your adventure.
        </p>

        <form onSubmit={handleLogin}>
          <label>Email</label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value
              )
            }
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            required
          />

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}

          <Link to="/register">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

/* =========================
   REGISTER
========================= */

function Register() {
  const navigate = useNavigate();

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleRegister = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      navigate("/login");
    } catch (error: any) {
      setError(
        error.response?.data?.message ||
          "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link
          to="/"
          className="auth-logo"
        >
          AdventureGo
        </Link>

        <h1>Create account</h1>

        <p className="auth-subtitle">
          Start planning your next adventure.
        </p>

        <form onSubmit={handleRegister}>
          <label>Name</label>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(event) =>
              setName(
                event.target.value
              )
            }
            required
          />

          <label>Email</label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) =>
              setEmail(
                event.target.value
              )
            }
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            required
          />

          {error && (
            <p className="form-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading
              ? "Creating..."
              : "Create Account"}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{" "}

          <Link to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

/* =========================
   BOOKINGS
========================= */

function Bookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [cancellingId, setCancellingId] =
    useState<string | null>(null);

  const [paymentLoadingId, setPaymentLoadingId] =
    useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      const token =
        localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response =
          await api.get("/bookings", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

        setBookings(
          response.data.bookings
        );
      } catch (error: any) {
        console.error(error);

        setError(
          error.response?.data?.message ||
            "Unable to load bookings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);


const handleCancel = async (bookingId: string) => {
  const confirmed = window.confirm(
    "Are you sure you want to cancel this booking?"
  );

  if (!confirmed) return;

  try {
    setCancellingId(bookingId);
    setError("");

    const token = localStorage.getItem("token");

    const response = await api.delete(
      `/bookings/${bookingId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Show the cancellation/refund message from the backend.
    window.alert(
      response.data?.refundMessage ||
      "Your booking has been cancelled successfully."
    );

    // Update the booking status and payment in the UI.
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === bookingId
          ? {
              ...booking,
              status: "CANCELLED",
              payment: booking.payment
                ? {
                    ...booking.payment,
                    paymentStatus:
                      booking.payment.paymentStatus === "PAID"
                        ? "REFUNDED"
                        : booking.payment.paymentStatus,
                  }
                : null,
            }
          : booking
      )
    );
  } catch (error: any) {
    console.error(error);

    setError(
      error.response?.data?.message ||
        "Unable to cancel booking."
    );
  } finally {
    setCancellingId(null);
  }
};


  const handlePayment = async (
    booking: any
  ) => {
    try {
      setPaymentLoadingId(booking.id);
      setError("");

      let payment =
        booking.payment;

      if (!payment) {
        const response =
          await createPayment(
            booking.id
          );

        payment =
          response.payment;
      }

      await updatePaymentStatus(
        payment.id,
        "PAID"
      );

      setBookings(
        (currentBookings) =>
          currentBookings.map(
            (currentBooking) =>
              currentBooking.id ===
              booking.id
                ? {
                    ...currentBooking,
                    payment: {
                      ...payment,
                      paymentStatus:
                        "PAID",
                    },
                  }
                : currentBooking
          )
      );
    } catch (error: any) {
      console.error(error);

      setError(
        error.response?.data?.message ||
          "Payment failed."
      );
    } finally {
      setPaymentLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <h1>My Bookings</h1>

        <p>
          Loading your bookings...
        </p>
      </div>
    );
  }

  return (
    <div className="page bookings-page">
      <h1>My Bookings</h1>

      {error && (
        <p className="error-message">
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
        <div className="empty-bookings">
          <h2>No bookings yet</h2>

          <p>
            Explore an adventure and
            make your first booking.
          </p>

          <Link
            to="/activities"
            className="primary-button"
          >
            Explore Activities
          </Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map(
            (booking) => (
              <div
                className="booking-card"
                key={booking.id}
              >
                <div className="booking-header">
                  <div>
                    <h2>
                      {booking.activity?.name}
                    </h2>

                    <p>
                      {booking.activity?.location}
                    </p>
                  </div>

                  <span
                    className={`booking-status ${booking.status.toLowerCase()}`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="booking-details">
                  <div>
                    <strong>
                      Travel Date
                    </strong>

                    <span>
                      {new Date(
                        booking.travelDate
                      ).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <strong>People</strong>

                    <span>
                      {booking.numberOfPeople}
                    </span>
                  </div>

                  <div>
                    <strong>Total</strong>

                    <span>
                      ₹{booking.totalAmount}
                    </span>
                  </div>

                  <div>
                    <strong>Payment</strong>

                    <span>
                      {booking.payment
                        ?.paymentStatus ||
                        "PENDING"}
                    </span>
                  </div>
                </div>

                <div className="booking-actions">
                  {booking.status !==
                    "CANCELLED" &&
                    booking.payment
                      ?.paymentStatus !==
                      "PAID" && (
                      <button
                        className="pay-button"
                        onClick={() =>
                          handlePayment(
                            booking
                          )
                        }
                        disabled={
                          paymentLoadingId ===
                          booking.id
                        }
                      >
                        {paymentLoadingId ===
                        booking.id
                          ? "Processing..."
                          : "Pay Now"}
                      </button>
                    )}

                  {booking.payment
                    ?.paymentStatus ===
                    "PAID" && (
                    <span className="payment-success">
                      ✓ Payment Successful
                    </span>
                  )}

                  {booking.status !==
                    "CANCELLED" && (
                    <button
                      className="cancel-button"
                      onClick={() =>
                        handleCancel(
                          booking.id
                        )
                      }
                      disabled={
                        cancellingId ===
                        booking.id
                      }
                    >
                      {cancellingId ===
                      booking.id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

/* =========================
   APP
========================= */

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/activities"
          element={<Activities />}
        />

        <Route
          path="/activities/:id"
          element={<ActivityDetails />}
        />

        <Route
          path="/bookings"
          element={<Bookings />}
        />
	  <Route
  	    path="/admin"
 	    element={<AdminDashboard />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;