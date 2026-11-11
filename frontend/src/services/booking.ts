import api from "./api";

export const createBooking = async (
  activityId: string,
  travelDate: string,
  numberOfPeople: number
) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/bookings",
    {
      activityId,
      travelDate,
      numberOfPeople,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const getMyBookings = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/bookings", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const cancelBooking = async (bookingId: string) => {
  const token = localStorage.getItem("token");

  const response = await api.delete(
    `/bookings/${bookingId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};