import { useCallback, useState } from 'react';
import { Outlet, useNavigation } from 'react-router-dom';
import { useDelay } from '../hooks/useDelay';
import Footer from './Footer';
import Header from './Header';
import Loader from './Loader';
import Logout from '../features/logout/Logout';

function AppLayout() {
  const [footerText, setFooterText] = useState('Default Footer Text');
  const [optionalFooterText, setOptionalFooterText] = useState('');
  const [optionalFooterStyle, setOptionalFooterStyle] = useState('');
  const [optionalSpinner, setOptionalSpinner] = useState(false);

  // fake delay for Loader (do NOT pass to OutLet)
  const { isLoading, startLoader, stopLoader } = useDelay(500);

  const [sessionModal, setSessionModal] = useState({
    isOpen: false,
    reason: 'manual', // 'manual' | 'expired'
  });

  const [sessionTimerKey, setSessionTimerKey] = useState(0);

  const openManualLogout = useCallback(() => {
    setSessionModal({ isOpen: true, reason: 'manual' });
  }, []);

  const openExpiredPrompt = useCallback(() => {
    setSessionModal({ isOpen: true, reason: 'expired' });
  }, []);

  const closeSessionModal = useCallback(() => {
    setSessionModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleSessionExtended = useCallback(() => {
    // Incrementing key resets Footer's timer state and restarts its interval
    setSessionTimerKey((prev) => prev + 1);
  }, []);

  // Automatically observe React Router navigation.
  const navigation = useNavigation();

  // const fetchers = useFetchers();

  // const fetcherLoading = fetchers.some((fetcher) => fetcher.state !== 'idle');

  // Show Loader for manual operations OR route loading.
  const show = isLoading || navigation.state !== 'idle';

  // console.log({ manualLoading, navigationState: navigation.state, showLoader });
  // console.log('AppLayout is re-rendered');

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden">
      <Loader showLoader={show} />

      <Header
        onLoadingStart={startLoader}
        onLoadingEnd={stopLoader}
        onOpenLogoutModal={openManualLogout}
      />

      <main className="min-h-0 overflow-hidden">
        <Outlet
          context={{
            setFooterText,
            setOptionalFooterText,
            setOptionalFooterStyle,
            setOptionalSpinner,
            startLoader,
            stopLoader,
          }}
        />
      </main>

      <Footer
        key={sessionTimerKey}
        message={footerText}
        optionalMessage={optionalFooterText}
        optionalMessageStyle={optionalFooterStyle}
        optionalSpinner={optionalSpinner}
        onSessionExpired={openExpiredPrompt}
      />

      <Logout
        isOpen={sessionModal.isOpen}
        reason={sessionModal.reason}
        onClose={closeSessionModal}
        onSessionExtended={handleSessionExtended}
        onLoadingStart={startLoader}
        onLoadingEnd={stopLoader}
      />
    </div>
  );
}

export default AppLayout;
