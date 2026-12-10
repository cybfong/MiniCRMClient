import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout, updateAccessToken } from '../login/authSlice';
import { fetchRefreshToken } from '../..//utils/apiMiniCRM';
import { persistor } from '../../store'; // Uncomment if using redux-persist

import Button from '../../ui/Button';

function Logout({
  isOpen,
  reason = 'manual',
  onClose,
  onSessionExtended,
  onLoadingStart,
  onLoadingEnd,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) {
    return null;
  }

  const isExpired = reason === 'expired';

  const handleProceedLogout = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    // Loader defined in AppLayout
    await onLoadingStart();
    try {
      // resets the in-memory Redux auth slice
      dispatch(logout());
      // removes the persisted entry from sessionStorage
      await persistor.purge().catch((error) => {
        console.error('Logout cleanup failed:', error);
      });
      onClose();
      navigate('/');
    } finally {
      setIsSubmitting(false);
      onLoadingEnd();
    }
  };

  const handleExtendSession = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    // Loader defined in AppLayout
    await onLoadingStart();
    try {
      const tokenData = await fetchRefreshToken();
      dispatch(updateAccessToken(tokenData));
      onSessionExtended?.();
      onClose();
    } catch (error) {
      console.error('Failed to extend session:', error);
      setErrorMsg('Unable to extend session. Please log in again.');
    } finally {
      setIsSubmitting(false);
      onLoadingEnd();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-700/40 px-4 pt-60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-slate-800 shadow-xl">
        <h2
          id="session-modal-title"
          className="text-lg font-semibold text-slate-900"
        >
          {isExpired ? 'Session Expired' : 'Confirm Logout'}
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          {isExpired
            ? 'Session is expired, would you like to extend ?'
            : 'Proceed logout ?'}
        </p>

        {errorMsg && (
          <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {errorMsg}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          {isExpired ? (
            <>
              <Button
                type="small"
                onClick={handleProceedLogout}
                disabled={isSubmitting}
              >
                Proceed Logout
              </Button>
              <Button
                type="small"
                onClick={handleExtendSession}
                disabled={isSubmitting}
              >
                Yes
              </Button>
            </>
          ) : (
            <>
              <Button
                type="small"
                onClick={() => {
                  setErrorMsg('');
                  onClose();
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="small"
                onClick={handleProceedLogout}
                disabled={isSubmitting}
              >
                OK
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Logout;
