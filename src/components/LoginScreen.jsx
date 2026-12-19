import { useEffect, useRef, useState } from 'react';

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

async function generateNoncePair() {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  const rawNonce = Array.from(randomBytes, (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');

  const encoded = new TextEncoder().encode(rawNonce);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashedNonce = Array.from(new Uint8Array(hashBuffer), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');

  return { rawNonce, hashedNonce };
}

function loadGoogleIdentityScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${GIS_SCRIPT_SRC}"]`,
    );

    if (existingScript) {
      if (existingScript.dataset.loaded === 'true') {
        if (window.google?.accounts?.id) {
          resolve();
        } else {
          reject(new Error('Google Sign-In unavailable'));
        }
        return;
      }

      if (existingScript.dataset.failed === 'true') {
        reject(new Error('Failed to load Google Sign-In script'));
        return;
      }

      const onLoad = () => {
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        if (window.google?.accounts?.id) {
          resolve();
        } else {
          reject(new Error('Google Sign-In unavailable'));
        }
      };

      const onError = () => {
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
        reject(new Error('Failed to load Google Sign-In script'));
      };

      existingScript.addEventListener('load', onLoad);
      existingScript.addEventListener('error', onError);
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      script.dataset.loaded = 'true';
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        reject(new Error('Google Sign-In unavailable'));
      }
    };

    script.onerror = () => {
      script.dataset.failed = 'true';
      reject(new Error('Failed to load Google Sign-In script'));
    };

    document.head.appendChild(script);
  });
}

export default function LoginScreen({
  onGoogleCredential,
  errorMessage,
  isSubmitting,
}) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || '';
  const configError = !clientId
    ? 'Google Sign-In is not configured (missing VITE_GOOGLE_CLIENT_ID).'
    : '';

  const [gisError, setGisError] = useState('');
  const [isGisReady, setIsGisReady] = useState(false);

  const buttonContainerRef = useRef(null);
  const rawNonceRef = useRef('');
  const onCredentialRef = useRef(onGoogleCredential);

  useEffect(() => {
    onCredentialRef.current = onGoogleCredential;
  }, [onGoogleCredential]);

  useEffect(() => {
    if (!clientId) return undefined;

    let isCancelled = false;

    const initGoogleButton = async () => {
      try {
        await loadGoogleIdentityScript();
        if (isCancelled) return;

        const setupWithFreshNonce = async () => {
          const { rawNonce, hashedNonce } = await generateNoncePair();
          if (isCancelled) return;

          rawNonceRef.current = rawNonce;

          window.google.accounts.id.initialize({
            client_id: clientId,
            nonce: hashedNonce,
            use_fedcm_for_prompt: true,
            callback: async (response) => {
              const currentRawNonce = rawNonceRef.current;
              if (!response?.credential || !currentRawNonce) {
                setGisError('Google Sign-In did not return a valid credential.');
                return;
              }

              setGisError('');
              await onCredentialRef.current(
                response.credential,
                currentRawNonce,
              );

              if (!isCancelled) {
                await setupWithFreshNonce();
              }
            },
          });

          if (buttonContainerRef.current) {
            buttonContainerRef.current.innerHTML = '';
            window.google.accounts.id.renderButton(buttonContainerRef.current, {
              theme: 'filled_black',
              size: 'large',
              shape: 'pill',
              text: 'signin_with',
              width: 260,
            });
          }
        };

        await setupWithFreshNonce();
        if (!isCancelled) {
          setGisError('');
          setIsGisReady(true);
        }
      } catch {
        if (!isCancelled) {
          setGisError(
            'Failed to load Google Sign-In. Please check your connection and try again.',
          );
          setIsGisReady(false);
        }
      }
    };

    initGoogleButton();

    return () => {
      isCancelled = true;
    };
  }, [clientId]);

  const displayedError = configError || gisError || errorMessage;

  return (
    <div className="min-h-screen flex items-center justify-center py-10">
      <div className="w-full max-w-md rounded-2xl bg-[#0E1428] border border-[#1E2A4A] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.45)] text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-5 rounded-full bg-[#070B1A]/80 border border-[#1E2A4A] text-xs font-medium text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#A855F7] to-[#38BDF8]" />
          <span>Anonymous · College only</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-[#A855F7] to-[#38BDF8] bg-clip-text text-transparent leading-tight">
          Campus Confessions
        </h1>

        <p className="mt-2.5 text-sm sm:text-base text-slate-400">
          An anonymous confession wall for our college
        </p>

        {displayedError && (
          <div
            role="alert"
            className="mt-5 rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-2.5 text-xs sm:text-sm text-red-200"
          >
            {displayedError}
          </div>
        )}

        {!configError && !gisError && (
          <div className="mt-6 flex flex-col items-center justify-center min-h-[44px]">
            {!isGisReady && (
              <p className="text-xs text-slate-400 animate-pulse">
                Loading Google Sign-In...
              </p>
            )}
            <div
              ref={buttonContainerRef}
              className={
                isSubmitting
                  ? 'pointer-events-none opacity-60 flex justify-center'
                  : 'flex justify-center'
              }
            />
            {isSubmitting && (
              <p className="mt-2 text-xs text-slate-400">Signing in...</p>
            )}
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400 leading-relaxed">
          Only @chitkara.edu.in emails can enter. Your name is never shown.
        </p>
      </div>
    </div>
  );
}
