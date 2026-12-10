import { useEffect, useState } from 'react';
import { getJWTRemainingTime } from '../utils/apiMiniCRM';
import { useSelector } from 'react-redux';
import { getUserName } from '../features/login/authSlice';

function Footer({
  message,
  optionalMessage,
  optionalMessageStyle,
  optionalSpinner = false,
  onSessionExpired,
}) {
  const [timeLeft, setTimeLeft] = useState(() => getJWTRemainingTime());

  const userName = useSelector(getUserName);

  useEffect(() => {
    if (!userName) {
      return;
    }

    const checkExpiration = () => {
      const remaining = getJWTRemainingTime();
      setTimeLeft(remaining);

      if (remaining === 'Expired') {
        onSessionExpired?.();
        return true;
      }
      return false;
    };

    if (checkExpiration()) {
      return;
    }

    const interval = setInterval(() => {
      if (checkExpiration()) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [userName, onSessionExpired]);

  const hasOptionalMessage = Boolean(
    optionalMessage != null && String(optionalMessage).trim(),
  );

  const styleClass = optionalMessageStyle || 'text-stone-200';

  return (
    <footer className="border-t border-slate-400 bg-slate-700 px-4 py-3 sm:px-6">
      <div className="flex items-center justify-between text-lg font-semibold text-stone-200">
        <div className="flex items-center gap-2">
          <span>{message}</span>
          {hasOptionalMessage && (
            <span className="inline-flex items-center gap-2">
              <span>:</span>
              <span className={`${styleClass}`}>{optionalMessage}</span>
              {optionalSpinner && (
                <span className="loader-secondary mx-4 inline-block" />
              )}
            </span>
          )}
        </div>
        {userName && <span>Time to logout : [{timeLeft}]</span>}
      </div>
    </footer>
  );
}

export default Footer;
