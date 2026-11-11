import api from "./api";

export const getActivityReviews = async (
  activityId: string
) => {
  const response = await api.get(
    `/reviews/activity/${activityId}`
  );

  return response.data;
};

export const createReview = async (
  activityId: string,
  rating: number,
  comment: string
) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/reviews",
    {
      activityId,
      rating,
      comment,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const deleteReview = async (
  reviewId: string
) => {
  const token = localStorage.getItem("token");

  const response = await api.delete(
    `/reviews/${reviewId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};