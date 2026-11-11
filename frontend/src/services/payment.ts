import api from "./api";

export const createPayment = async (bookingId: string) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/payments",
    {
      bookingId,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const updatePaymentStatus = async (
  paymentId: string,
  status: string
) => {
  const token = localStorage.getItem("token");

  const response = await api.put(
    `/payments/${paymentId}/status`,
    {
      status,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};