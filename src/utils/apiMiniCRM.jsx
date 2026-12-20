import axios from 'axios';

// You cannot use useSelector outside REACT component !!
import store from '../store';

const API_URL = 'http://localhost:8080/api';

// Token and User related
export const doLogin = async (login) => {
  try {
    const res = await axios.post(
      `${API_URL}/user/login`,
      {
        userName: login.userName,
        password: login.password,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    console.log('Login response status:', res.status);
    console.log('Login response content-type:', res.headers['content-type']);

    // Axios already parses JSON into res.data: { accessToken: "...", refreshToken: "..." }
    return res.data;
  } catch (error) {
    console.error('doLogin error:', error);
    const serverData = error?.response?.data;
    const serverMessage =
      typeof serverData === 'string'
        ? serverData
        : serverData?.message || serverData?.error;

    throw new Error(serverMessage || error?.message || 'Failed to login', {
      cause: error,
    });
  }
};

export const fetchRefreshToken = async () => {
  const accessToken = store.getState().auth.accessToken;
  const refreshToken = store.getState().auth.refreshToken;
  console.log(`accessToken, refreshToken : ${accessToken}, ${refreshToken}`);

  try {
    const response = await axios.post(
      `${API_URL}/user/refresh`,
      {
        accessToken: accessToken,
        refreshToken: refreshToken,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer Token
        },
      },
    );
    // console.log('RefreshToken Data from server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export function getJWTRemainingTime() {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in getJWTRemainingTime() = ${accessToken}`);

  if (!accessToken) return '00:00';

  try {
    const payloadBase64 = accessToken.split('.')[1];
    if (!payloadBase64) return '00:00';

    // Decode Base64URL string safely
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );

    const { exp } = JSON.parse(jsonPayload);
    if (!exp) return 'No Exp';

    const totalSeconds = exp - Math.floor(Date.now() / 1000);
    if (totalSeconds <= 0) return 'Expired';

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    // Formats into MM:SS (e.g. 04:05)
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  } catch (err) {
    console.error('Error decoding JWT:', err);
    return 'Invalid';
  }
}

export const fetchUserDetails = async (userName) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in fetchUserDetails() = ${accessToken}`);

  try {
    const response = await axios.get(`${API_URL}/user/${userName}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer Token
      },
    });
    console.log('User Data from server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

// Customer related
export const fetchCustomers = async () => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in fetchCustomers() = ${accessToken}`);

  try {
    const response = await axios.get(`${API_URL}/customers`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer Token
      },
    });
    console.log('Customer Data from server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const createCustomer = async (newCustomer) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in createCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.post(
      `${API_URL}/customers`,
      {
        address: newCustomer.address,
        city: newCustomer.city,
        country: newCustomer.country,
        customerName: newCustomer.customerName,
        deleted: false,
        email: newCustomer.email,
        industry: newCustomer.industry,
        phone: newCustomer.phone,
        status: newCustomer.status,
        website: newCustomer.website,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('New Customer Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const updateCustomer = async (updateCustomer) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in updateCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.put(
      `${API_URL}/customers/${updateCustomer.id}`,
      {
        address: updateCustomer.address,
        city: updateCustomer.city,
        country: updateCustomer.country,
        customerName: updateCustomer.customerName,
        deleted: updateCustomer.deleted,
        email: updateCustomer.email,
        industry: updateCustomer.industry,
        phone: updateCustomer.phone,
        status: updateCustomer.status,
        website: updateCustomer.website,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('Update Customer Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const deleteCustomer = async (id) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in deleteCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.delete(`${API_URL}/customers/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
      },
    });
    console.log('Deleted Customer server response :', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

// Contact related
export const fetchContactById = async (id) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in fetchContactById() = ${accessToken}`);

  try {
    const response = await axios.get(`${API_URL}/contacts/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer Token
      },
    });
    console.log('Contact Data from server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const createContact = async (newContact, customerId) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in createCustomers() = ${accessToken}`);

  if (!customerId) throw new Error('Customer ID is required');

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.post(
      `${API_URL}/contacts`,
      {
        firstName: newContact.firstName,
        lastName: newContact.lastName,
        email: newContact.email,
        phone: newContact.phone,
        jobTitle: newContact.jobTitle,
        deleted: false, // optional, as backend also setting the same
        customer: { id: customerId },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('New Contact Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const updateContact = async (updateContact) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in updateCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.put(
      `${API_URL}/contacts/${updateContact.id}`,
      {
        firstName: updateContact.firstName,
        lastName: updateContact.lastName,
        email: updateContact.email,
        phone: updateContact.phone,
        jobTitle: updateContact.jobTitle,
        deleted: updateContact.deleted,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('Update Contact Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const deleteContact = async (id) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in deleteCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.delete(`${API_URL}/contacts/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
      },
    });
    console.log('Deleted Contact server response :', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

// Note related
export const fetchNoteById = async (id) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in fetchNoteById() = ${accessToken}`);

  try {
    const response = await axios.get(`${API_URL}/notes/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer Token
      },
    });
    console.log('Note Data from server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const createNote = async (newNote, customerId) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in createCustomers() = ${accessToken}`);

  if (!customerId) throw new Error('Customer ID is required');

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.post(
      `${API_URL}/notes`,
      {
        noteText: newNote.noteText,
        deleted: false, // optional, as backend also setting the same
        customer: { id: customerId },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('New Note Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const updateNote = async (updateNote) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in updateCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.put(
      `${API_URL}/notes/${updateNote.id}`,
      {
        noteText: updateNote.noteText,
        deleted: updateNote.deleted,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
        },
      },
    );
    console.log('Update Note Data send to server:', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};

export const deleteNote = async (id) => {
  const accessToken = store.getState().auth.accessToken;
  // console.log(`JWT Token in deleteCustomers() = ${accessToken}`);

  try {
    // axios.post(url, data, config) : must follow sequence
    const response = await axios.delete(`${API_URL}/notes/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`, // Attach Bearer accessToken
      },
    });
    console.log('Deleted Note server response :', response.data);
    return response.data;
  } catch (error) {
    console.error('Request failed:', error.response?.status);
    throw error;
  }
};
