import React, { createContext, useContext, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  updateProfile,
  linkWithCredential,
  linkWithPopup,
  EmailAuthProvider,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  multiFactor,
  TotpMultiFactorGenerator,
  TotpSecret,
  getMultiFactorResolver,
  MultiFactorResolver
} from 'firebase/auth';
import QRCode from 'qrcode';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { normalizeCanonicalRole, isUserStatusInactive, BusinessCategorySelection } from '../types';

export type ProfileRole =
  | 'super_admin'
  | 'ellix_admin'
  | 'client'
  | 'customer'
  | 'crew'
  | 'wholesaler_admin'
  | 'unauthorized'
  // Legacy compatibility
  | 'retailer'
  | 'owner'
  | 'wholesaler'
  | 'admin'
  | 'platform_admin'
  | 'employee'
  | 'cashier'
  | 'staff';

export interface UserProfile {
  uid: string;
  name?: string;
  email?: string;
  emailVerified: boolean;
  phoneNumber?: string;
  phoneVerified: boolean;
  displayName?: string;
  photoURL?: string;
  role: ProfileRole;
  clientId?: string;
  assignedStoreIds?: string[];
  wholesalerId?: string;
  status?: 'active' | 'pending_approval' | 'suspended' | 'inactive' | 'revoked' | 'disabled';
  disabled?: boolean;
  active?: boolean;
  isActive?: boolean;
  linkedProviders: string[]; // e.g. ['google.com', 'password', 'phone']
  passwordSynchronized: boolean;
  totpEnrolled?: boolean;
  twoFactorEnabled?: boolean;
  twoFactorType?: 'totp' | 'sms' | 'none';
  businessCategory?: BusinessCategorySelection;
  onboardingInquiry?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export type AuthModalMode = 'login' | 'register' | 'phone' | 'forgot_password' | 'mfa_totp';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isInitializing: boolean;
  isAuthReady: boolean;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  isSyncHubOpen: boolean;
  isTotpEnrolled: boolean;
  totpSecret: TotpSecret | null;
  mfaResolver: MultiFactorResolver | null;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  setIsSyncHubOpen: (open: boolean) => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName: string,
    role?: ProfileRole
  ) => Promise<void>;
  setUpPhoneRecaptcha: (containerId: string) => RecaptchaVerifier;
  sendPhoneOtp: (phoneNumber: string, recaptchaVerifier: RecaptchaVerifier) => Promise<ConfirmationResult>;
  confirmPhoneOtp: (
    confirmationResult: ConfirmationResult,
    otpCode: string,
    displayName?: string,
    role?: ProfileRole
  ) => Promise<void>;
  linkGoogleAccount: () => Promise<void>;
  linkEmailAndPassword: (email: string, password: string) => Promise<void>;
  linkPhoneOtp: (confirmationResult: ConfirmationResult, otpCode: string) => Promise<void>;
  synchronizeMasterPassword: (newPassword: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  startTotpEnrollment: () => Promise<{ secretKey: string; qrCodeUrl: string; qrCodeDataUrl: string; totpSecret: TotpSecret }>;
  confirmTotpEnrollment: (totpSecret: TotpSecret, verificationCode: string) => Promise<void>;
  unenrollTotp: () => Promise<void>;
  resolveTotpSignIn: (code: string) => Promise<void>;
  cancelMfaSignIn: () => void;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  loginWithDemoRole: (role: ProfileRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export async function readVerifiedTokenClaims(user: FirebaseUser): Promise<Record<string, any>> {
  try {
    if (typeof user.getIdTokenResult === 'function') {
      const tokenResult = await user.getIdTokenResult();
      return (tokenResult?.claims || {}) as Record<string, any>;
    }
  } catch {
    // Fail closed when token claims cannot be read
  }
  return {};
}

export function resolveAuthoritativeRole(
  firestoreData?: Partial<UserProfile> | null,
  tokenClaims?: Record<string, any> | null
): ProfileRole {
  if (firestoreData && isUserStatusInactive(firestoreData)) {
    return 'unauthorized';
  }
  if (firestoreData && firestoreData.role !== undefined) {
    return normalizeCanonicalRole(firestoreData.role);
  }
  if (tokenClaims) {
    if (tokenClaims.role !== undefined) {
      return normalizeCanonicalRole(tokenClaims.role);
    }
    if (tokenClaims.super_admin === true || tokenClaims.superAdmin === true) {
      return 'super_admin';
    }
    if (tokenClaims.ellix_admin === true || tokenClaims.admin === true) {
      return 'ellix_admin';
    }
  }
  return 'unauthorized';
}


const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function applySynchronousThemeTokens(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'dark';
  let resolvedTheme: 'light' | 'dark' = 'dark';
  try {
    const saved = typeof window !== 'undefined' ? window.localStorage?.getItem('ellix_theme') : null;
    if (saved === 'light') {
      resolvedTheme = 'light';
    }
  } catch {
    resolvedTheme = 'dark';
  }

  const isLight = resolvedTheme === 'light';
  const bg = isLight ? '#F1F5F9' : '#070B14';
  const fg = isLight ? '#0F172A' : '#F8FAFC';
  const root = document.documentElement;
  const body = document.body;

  for (const el of [root, body]) {
    if (!el) continue;
    if (isLight) {
      el.classList.remove('dark');
      el.classList.add('light', 'theme-light');
    } else {
      el.classList.add('dark');
      el.classList.remove('light', 'theme-light');
    }
    el.style.backgroundColor = bg;
    el.style.color = fg;
  }
  root.dataset.theme = resolvedTheme;
  root.style.colorScheme = resolvedTheme;
  return resolvedTheme;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    applySynchronousThemeTokens();
  }

  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(() => {
    try {
      return auth?.currentUser ?? null;
    } catch {
      return null;
    }
  });
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [isSyncHubOpen, setIsSyncHubOpen] = useState<boolean>(false);
  const [isTotpEnrolled, setIsTotpEnrolled] = useState<boolean>(false);
  const [totpSecret, setTotpSecret] = useState<TotpSecret | null>(null);
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);

  useIsomorphicLayoutEffect(() => {
    applySynchronousThemeTokens();
    document.documentElement.dataset.authState = loading
      ? 'initializing'
      : currentUser
        ? 'authenticated'
        : 'unauthenticated';
  }, [loading, currentUser]);

  const checkTotpEnrollment = useCallback((user: FirebaseUser | null): boolean => {
    if (!user) return false;
    try {
      const mfaUser = multiFactor(user);
      return mfaUser.enrolledFactors.some(
        f => f.factorId === TotpMultiFactorGenerator.FACTOR_ID
      );
    } catch {
      return false;
    }
  }, []);

  // Sync or create user profile document in Firestore
  const syncProfileDoc = useCallback(async (
    user: FirebaseUser,
    additionalData?: Partial<UserProfile>
  ): Promise<UserProfile> => {
    const userDocRef = doc(db, 'users', user.uid);
    const linkedProviders = user.providerData.map(p => p.providerId);

    // Check if password provider exists or if synchronized
    const hasPassword = linkedProviders.includes('password');
    const isEmailVerified = user.emailVerified || linkedProviders.includes('google.com');
    const hasPhone = Boolean(user.phoneNumber) || linkedProviders.includes('phone');

    try {
      const [snap, tokenClaims] = await Promise.all([
        getDoc(userDocRef),
        readVerifiedTokenClaims(user)
      ]);
      const nowIso = new Date().toISOString();

      if (snap.exists()) {
        const existingData = snap.data() as UserProfile;
        const mergedProviders = Array.from(new Set([...linkedProviders, ...(existingData.linkedProviders || [])]));

        if (isUserStatusInactive(existingData)) {
          const inactiveProfile: UserProfile = {
            ...existingData,
            uid: user.uid,
            role: 'unauthorized',
            clientId: undefined,
            assignedStoreIds: [],
            linkedProviders: mergedProviders
          };
          setUserProfile(inactiveProfile);
          return inactiveProfile;
        }

        // Derive authoritative role strictly from Firestore users/{uid} record or verified token claims
        const resolvedCanonical = existingData.role !== undefined
          ? normalizeCanonicalRole(existingData.role)
          : resolveAuthoritativeRole(undefined, tokenClaims);

        const resolvedClientId =
          typeof existingData.clientId === 'string' && existingData.clientId.trim()
            ? existingData.clientId.trim()
            : typeof (existingData as any).client_id === 'string' && (existingData as any).client_id.trim()
            ? (existingData as any).client_id.trim()
            : typeof tokenClaims.clientId === 'string' && tokenClaims.clientId.trim()
            ? tokenClaims.clientId.trim()
            : typeof tokenClaims.client_id === 'string' && tokenClaims.client_id.trim()
            ? tokenClaims.client_id.trim()
            : undefined;

        const resolvedAssignedStoreIds = Array.isArray(existingData.assignedStoreIds)
          ? existingData.assignedStoreIds
          : Array.isArray(tokenClaims.assignedStoreIds)
          ? tokenClaims.assignedStoreIds
          : [];

        // Only write safe profile metadata fields to Firestore (never mutate role, clientId, assignedStoreIds, or status)
        const safeFirestoreUpdates: Record<string, any> = {
          emailVerified: isEmailVerified,
          phoneNumber: user.phoneNumber || existingData.phoneNumber || '',
          phoneVerified: hasPhone,
          displayName: user.displayName || additionalData?.displayName || existingData.displayName || (user.email ? user.email.split('@')[0] : 'Customer'),
          photoURL: user.photoURL || existingData.photoURL || '',
          linkedProviders: mergedProviders,
          passwordSynchronized: additionalData?.passwordSynchronized ?? existingData.passwordSynchronized ?? hasPassword,
          totpEnrolled: additionalData?.totpEnrolled ?? existingData.totpEnrolled ?? checkTotpEnrollment(user),
          twoFactorEnabled: additionalData?.twoFactorEnabled ?? existingData.twoFactorEnabled ?? checkTotpEnrollment(user),
          twoFactorType: ((additionalData?.twoFactorEnabled ?? existingData.twoFactorEnabled ?? checkTotpEnrollment(user))) ? 'totp' : 'none',
          updatedAt: nowIso
        };

        try {
          await updateDoc(userDocRef, safeFirestoreUpdates);
        } catch (updateErr) {
          console.warn('[AuthContext] Safe profile metadata update skipped:', updateErr);
        }

        const updatedProfile: UserProfile = {
          ...existingData,
          ...safeFirestoreUpdates,
          uid: user.uid,
          email: existingData.email || user.email || '',
          role: resolvedCanonical,
          clientId: resolvedClientId,
          assignedStoreIds: resolvedAssignedStoreIds,
          status: existingData.status || 'active'
        };
        setUserProfile(updatedProfile);
        return updatedProfile;
      } else {
        // New profile creation: never grant admin or privileged tenant access from email or client-supplied role
        const claimsRole = resolveAuthoritativeRole(undefined, tokenClaims);
        const requestedSelfRole = normalizeCanonicalRole(additionalData?.role);
        const initialRole: ProfileRole =
          claimsRole !== 'unauthorized'
            ? claimsRole
            : requestedSelfRole === 'client'
            ? 'client'
            : 'customer';
        const initialClientId =
          typeof tokenClaims.clientId === 'string' && tokenClaims.clientId.trim()
            ? tokenClaims.clientId.trim()
            : initialRole === 'client'
            ? `client-${user.uid}`
            : initialRole === 'customer'
            ? 'customer'
            : undefined;
        const initialAssignedStoreIds = Array.isArray(tokenClaims.assignedStoreIds)
          ? tokenClaims.assignedStoreIds
          : [];

        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          emailVerified: isEmailVerified,
          phoneNumber: user.phoneNumber || '',
          phoneVerified: hasPhone,
          displayName: user.displayName || additionalData?.displayName || (user.email ? user.email.split('@')[0] : 'Customer'),
          photoURL: user.photoURL || '',
          role: initialRole,
          ...(initialClientId ? { clientId: initialClientId } : {}),
          assignedStoreIds: initialAssignedStoreIds,
          status: 'active',
          linkedProviders: linkedProviders.length > 0 ? linkedProviders : ['anonymous'],
          passwordSynchronized: hasPassword,
          totpEnrolled: additionalData?.totpEnrolled ?? checkTotpEnrollment(user),
          twoFactorEnabled: additionalData?.twoFactorEnabled ?? checkTotpEnrollment(user),
          twoFactorType: checkTotpEnrollment(user) ? 'totp' : 'none',
          createdAt: nowIso,
          updatedAt: nowIso
        };

        await setDoc(userDocRef, newProfile);
        setUserProfile(newProfile);
        return newProfile;
      }
    } catch (error: any) {
      console.warn('[AuthContext] Firestore syncProfile failed closed:', error?.message || error);
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }

      // Fail closed: never grant admin, client, or crew privileges when Firestore authorization lookup fails
      const failClosedProfile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        emailVerified: user.emailVerified,
        phoneNumber: user.phoneNumber || '',
        phoneVerified: Boolean(user.phoneNumber),
        displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'User'),
        photoURL: user.photoURL || '',
        role: 'unauthorized',
        clientId: undefined,
        assignedStoreIds: [],
        status: 'active',
        linkedProviders,
        passwordSynchronized: hasPassword,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setUserProfile(failClosedProfile);
      return failClosedProfile;
    }
  }, [checkTotpEnrollment]);

  const refreshUserProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setUserProfile(null);
      return;
    }
    await syncProfileDoc(auth.currentUser);
  }, [syncProfileDoc]);

  // Listen to Firebase Auth state changes with real-time Firestore profile sync
  useEffect(() => {
    let isMounted = true;
    let unsubsDoc: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (!isMounted) return;

        if (unsubsDoc) {
          unsubsDoc();
          unsubsDoc = null;
        }

        if (user) {
          setCurrentUser(user);
          setIsTotpEnrolled(checkTotpEnrollment(user));
          await syncProfileDoc(user);
          if (!isMounted) return;

          // Real-time synchronization when Admin updates user role or status in Firestore
          unsubsDoc = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
            if (!isMounted) return;
            if (docSnap.exists()) {
              const data = docSnap.data() as UserProfile;
              const resolvedRole: ProfileRole = isUserStatusInactive(data)
                ? 'unauthorized'
                : normalizeCanonicalRole(data.role);

              setUserProfile(prev => {
                const merged = prev ? { ...prev, ...data } : { ...data };
                return {
                  ...merged,
                  uid: user.uid,
                  role: resolvedRole,
                  assignedStoreIds: Array.isArray(data.assignedStoreIds) ? data.assignedStoreIds : []
                };
              });
            } else {
              setUserProfile(prev => prev ? { ...prev, role: 'unauthorized', clientId: undefined, assignedStoreIds: [] } : null);
            }
          }, (err) => {
            if (!isMounted) return;
            console.warn('[AuthContext] Real-time profile listener error, failing closed:', err);
            setUserProfile(prev => prev ? { ...prev, role: 'unauthorized', clientId: undefined, assignedStoreIds: [] } : null);
          });
        } else {
          setCurrentUser(null);
          setUserProfile(null);
          setIsTotpEnrolled(false);
          setTotpSecret(null);
          setMfaResolver(null);
        }

        if (isMounted) {
          setLoading(false);
        }
      },
      (error) => {
        console.warn('[AuthContext] Auth state initialization error, failing closed:', error);
        if (!isMounted) return;
        setCurrentUser(null);
        setUserProfile(null);
        setIsTotpEnrolled(false);
        setTotpSecret(null);
        setMfaResolver(null);
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
      if (unsubsDoc) unsubsDoc();
    };
  }, [syncProfileDoc, checkTotpEnrollment]);

  const openAuthModal = (mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  // 1. Google 1-Click Login (with TOTP 2FA intercept)
  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncProfileDoc(result.user, {
        emailVerified: true
      });
      closeAuthModal();
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/multi-factor-auth-required') {
        try {
          const resolver = getMultiFactorResolver(auth, error);
          const totpHint = resolver.hints.find(h => h.factorId === TotpMultiFactorGenerator.FACTOR_ID);
          if (totpHint) {
            setMfaResolver(resolver);
            setAuthModalMode('mfa_totp');
            setIsAuthModalOpen(true);
            return;
          }
        } catch (mfaErr) {
          console.error('[Auth] Failed to initialize MFA resolver:', mfaErr);
        }
      }
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        console.info('[Auth] Google Sign-In popup closed or cancelled by user.');
      } else {
        console.error('[Auth] Google Sign-In Error:', error);
      }
      throw error;
    }
  };

  // 2. Email & Password Login (with TOTP 2FA intercept — fail closed via Firebase Auth)
  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
      await syncProfileDoc(result.user, {
        passwordSynchronized: true
      });
      closeAuthModal();
    } catch (error: any) {
      if (error?.code === 'auth/multi-factor-auth-required') {
        try {
          const resolver = getMultiFactorResolver(auth, error);
          const totpHint = resolver.hints.find(h => h.factorId === TotpMultiFactorGenerator.FACTOR_ID);
          if (totpHint) {
            setMfaResolver(resolver);
            setAuthModalMode('mfa_totp');
            setIsAuthModalOpen(true);
            return;
          }
        } catch (mfaErr) {
          console.error('[Auth] Failed to initialize MFA resolver:', mfaErr);
        }
      }
      console.error('[Auth] Email Login Error:', error);
      throw error;
    }
  };

  // 3. Email & Password Registration with Verification
  const registerWithEmail = async (
    email: string,
    pass: string,
    displayName: string,
    role: ProfileRole = 'customer'
  ) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      
      // Update display name
      await updateProfile(result.user, {
        displayName: displayName.trim()
      });

      // Send verification email
      try {
        await sendEmailVerification(result.user);
      } catch (err) {
        console.warn('[Auth] Verification email dispatch deferred:', err);
      }

      await syncProfileDoc(result.user, {
        displayName: displayName.trim(),
        role,
        passwordSynchronized: true,
        emailVerified: false
      });

      closeAuthModal();
    } catch (error: any) {
      console.error('[Auth] Email Registration Error:', error);
      throw error;
    }
  };

  // 3b. Quick Demo Account Login / Auto-Registration for Testing (Development Only)
  const loginWithDemoRole = async (role: ProfileRole) => {
    if (!(import.meta as any).env?.DEV) {
      throw new Error('Demo role login is disabled in production builds.');
    }
    let demoEmail = '';
    const demoPass = (import.meta as any).env?.VITE_DEMO_AUTH_PASSWORD || '';
    if (!demoPass) {
      throw new Error('Demo account password is not configured. Set VITE_DEMO_AUTH_PASSWORD in your local .env file.');
    }
    let demoName = '';

    if (role === 'super_admin') {
      demoEmail = 'superadmin@ellic.com';
      demoName = 'Akash Joshi (Super Admin)';
    } else if (role === 'ellix_admin' || role === 'admin') {
      demoEmail = 'admin@ellic.com';
      demoName = 'Siddharth Admin (Ellic)';
    } else if (role === 'client' || role === 'retailer') {
      demoEmail = 'client@ellic.com';
      demoName = 'Vikram Malhotra (Client Owner)';
    } else if (role === 'crew' || role === 'employee') {
      demoEmail = 'crew@ellic.com';
      demoName = 'Rahul Sharma (Store Crew)';
    } else if (role === 'wholesaler') {
      demoEmail = 'wholesaler@ellic.com';
      demoName = 'Metro Wholesaler (Supplier)';
    } else {
      demoEmail = 'client@ellic.com';
      demoName = 'Vikram Malhotra (Client Owner)';
    }

    try {
      // 1. Try standard sign in
      const result = await signInWithEmailAndPassword(auth, demoEmail, demoPass);
      await syncProfileDoc(result.user, {
        displayName: demoName,
        role,
        emailVerified: true
      });
      closeAuthModal();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials') {
        try {
          // 2. If not registered in Firebase yet, auto-create this demo user account
          const regResult = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
          await updateProfile(regResult.user, { displayName: demoName });
          await syncProfileDoc(regResult.user, {
            displayName: demoName,
            role,
            emailVerified: true,
            passwordSynchronized: true
          });
          closeAuthModal();
        } catch (regErr: any) {
          if (regErr?.code === 'auth/email-already-in-use') {
            const fallbackResult = await signInWithEmailAndPassword(auth, demoEmail, demoPass);
            await syncProfileDoc(fallbackResult.user, { displayName: demoName, role });
            closeAuthModal();
          } else {
            console.error('[Auth] Demo auto-registration error:', regErr);
            throw regErr;
          }
        }
      } else {
        console.error('[Auth] Demo login error:', err);
        throw err;
      }
    }
  };

  // 4. Phone Recaptcha & OTP Verification
  const setUpPhoneRecaptcha = (containerId: string): RecaptchaVerifier => {
    const existingVerifier = (window as any).recaptchaVerifier;
    if (existingVerifier) {
      try {
        existingVerifier.clear();
      } catch {
        // ignore
      }
    }

    const verifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved - will allow signInWithPhoneNumber
      },
      'expired-callback': () => {
        console.warn('[Auth] Recaptcha expired.');
      }
    });

    (window as any).recaptchaVerifier = verifier;
    return verifier;
  };

  const sendPhoneOtp = async (
    phoneNumber: string,
    recaptchaVerifier: RecaptchaVerifier
  ): Promise<ConfirmationResult> => {
    try {
      // E.164 sanitization (ensure starts with +)
      const cleanPhone = phoneNumber.trim().startsWith('+')
        ? phoneNumber.trim()
        : `+${phoneNumber.trim()}`;
      
      const confirmationResult = await signInWithPhoneNumber(auth, cleanPhone, recaptchaVerifier);
      return confirmationResult;
    } catch (error: any) {
      console.error('[Auth] Phone OTP dispatch failed:', error);
      throw error;
    }
  };

  const confirmPhoneOtp = async (
    confirmationResult: ConfirmationResult,
    otpCode: string,
    displayName?: string,
    role: 'retailer' | 'wholesaler' | 'admin' | 'employee' | 'customer' = 'customer'
  ) => {
    try {
      const result = await confirmationResult.confirm(otpCode.trim());
      if (displayName) {
        await updateProfile(result.user, { displayName });
      }
      await syncProfileDoc(result.user, {
        displayName: displayName || result.user.displayName || 'Verified Phone User',
        phoneVerified: true,
        role
      });
      closeAuthModal();
    } catch (error: any) {
      console.error('[Auth] Confirm Phone OTP Error:', error);
      throw error;
    }
  };

  // 5. Account Synchronization: Link Google Account
  const linkGoogleAccount = async () => {
    if (!auth.currentUser) throw new Error('No authenticated user to link');
    try {
      const result = await linkWithPopup(auth.currentUser, googleProvider);
      await syncProfileDoc(result.user, { emailVerified: true });
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        console.info('[Auth] Link Google popup closed or cancelled by user.');
      } else {
        console.error('[Auth] Link Google Error:', error);
      }
      throw error;
    }
  };

  // 6. Account Synchronization: Link Email and Password with synchronized password
  const linkEmailAndPassword = async (email: string, pass: string) => {
    if (!auth.currentUser) throw new Error('No authenticated user to link');
    try {
      const credential = EmailAuthProvider.credential(email.trim(), pass);
      const result = await linkWithCredential(auth.currentUser, credential);
      
      // Update profile with email
      await updateProfile(result.user, {
        displayName: result.user.displayName || email.split('@')[0]
      });

      // Send email verification
      try {
        await sendEmailVerification(result.user);
      } catch (e) {
        console.warn('[Auth] Verification email dispatch note:', e);
      }

      await syncProfileDoc(result.user, {
        email: email.trim(),
        passwordSynchronized: true
      });
    } catch (error: any) {
      console.error('[Auth] Link Email & Password Error:', error);
      throw error;
    }
  };

  // 7. Account Synchronization: Link Phone with OTP
  const linkPhoneOtp = async (
    confirmationResult: ConfirmationResult,
    otpCode: string
  ) => {
    if (!auth.currentUser) throw new Error('No authenticated user to link');
    try {
      const credential = PhoneAuthProvider.credential(
        confirmationResult.verificationId,
        otpCode.trim()
      );
      const result = await linkWithCredential(auth.currentUser, credential);
      await syncProfileDoc(result.user, {
        phoneVerified: true,
        phoneNumber: result.user.phoneNumber || undefined
      });
    } catch (error: any) {
      console.error('[Auth] Link Phone Error:', error);
      throw error;
    }
  };

  // 8. Synchronize Master Password Across All Methods
  const synchronizeMasterPassword = async (newPassword: string) => {
    if (!auth.currentUser) throw new Error('No authenticated user active');
    try {
      await updatePassword(auth.currentUser, newPassword);
      await syncProfileDoc(auth.currentUser, {
        passwordSynchronized: true
      });
    } catch (error: any) {
      console.error('[Auth] Synchronize Password Error:', error);
      throw error;
    }
  };

  // 9. Email Verification Dispatch
  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('No authenticated user found');
    await sendEmailVerification(auth.currentUser);
  };

  // 10. Password Reset Dispatch
  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  // 11. TOTP Two-Factor Authentication: Start Enrollment
  const startTotpEnrollment = async () => {
    if (!auth.currentUser) {
      throw new Error('Please sign in before setting up Two-Factor Authentication.');
    }
    const user = auth.currentUser;
    const hasPassword = user.providerData.some(p => p.providerId === 'password');
    const hasGoogle = user.providerData.some(p => p.providerId === 'google.com');

    if (hasPassword && !user.emailVerified && !hasGoogle) {
      try {
        await sendEmailVerification(user);
      } catch {
        // ignore
      }
      throw new Error('Email verification is required by Firebase before enabling Two-Factor Authentication. A verification link has been sent to your email.');
    }

    try {
      const mfaUser = multiFactor(user);
      const session = await mfaUser.getSession();
      const secret = await TotpMultiFactorGenerator.generateSecret(session);
      setTotpSecret(secret);

      const accountName = user.email || user.displayName || 'Ellic Account';
      const issuer = 'Ellic Cloud POS';
      const qrCodeUrl = secret.generateQrCodeUrl(accountName, issuer);
      const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });

      return {
        secretKey: secret.secretKey,
        qrCodeUrl,
        qrCodeDataUrl,
        totpSecret: secret
      };
    } catch (err: any) {
      console.error('[Auth] Failed to start TOTP enrollment:', err);
      if (err.code === 'auth/unverified-email') {
        throw new Error('Your email address must be verified before setting up Two-Factor Authentication.');
      }
      if (err.code === 'auth/requires-recent-login') {
        throw new Error('For your security, please sign out and log in again before setting up Two-Factor Authentication.');
      }
      throw new Error(err.message || 'Failed to initialize authenticator setup.');
    }
  };

  // 12. TOTP Two-Factor Authentication: Confirm Enrollment with 6-digit Code
  const confirmTotpEnrollment = async (secret: TotpSecret, verificationCode: string) => {
    if (!auth.currentUser) throw new Error('No active user session found.');
    const cleanCode = verificationCode.trim().replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      throw new Error('Please enter the complete 6-digit code from your authenticator app.');
    }

    try {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(secret, cleanCode);
      const mfaUser = multiFactor(auth.currentUser);
      await mfaUser.enroll(assertion, 'Authenticator App');
      setIsTotpEnrolled(true);
      setTotpSecret(null);
      await syncProfileDoc(auth.currentUser, {
        totpEnrolled: true,
        twoFactorEnabled: true,
        twoFactorType: 'totp'
      });
    } catch (err: any) {
      console.error('[Auth] Failed to confirm TOTP enrollment:', err);
      if (err.code === 'auth/invalid-verification-code') {
        throw new Error('Invalid verification code. Please check your authenticator app and ensure your device clock is accurate.');
      }
      throw new Error(err.message || 'Failed to activate Two-Factor Authentication.');
    }
  };

  // 13. TOTP Two-Factor Authentication: Unenroll / Remove 2FA
  const unenrollTotp = async () => {
    if (!auth.currentUser) throw new Error('No active user session found.');
    try {
      const mfaUser = multiFactor(auth.currentUser);
      const enrolledTotp = mfaUser.enrolledFactors.find(
        f => f.factorId === TotpMultiFactorGenerator.FACTOR_ID
      );
      if (enrolledTotp) {
        await mfaUser.unenroll(enrolledTotp);
      }
      setIsTotpEnrolled(false);
      setTotpSecret(null);
      await syncProfileDoc(auth.currentUser, {
        totpEnrolled: false,
        twoFactorEnabled: false,
        twoFactorType: 'none'
      });
    } catch (err: any) {
      console.error('[Auth] Failed to unenroll TOTP:', err);
      if (err.code === 'auth/requires-recent-login') {
        throw new Error('For security, please log out and sign in again before disabling Two-Factor Authentication.');
      }
      throw new Error(err.message || 'Failed to disable Two-Factor Authentication.');
    }
  };

  // 14. Resolve TOTP Challenge During Sign In
  const resolveTotpSignIn = async (code: string) => {
    if (!mfaResolver) throw new Error('No pending Two-Factor Authentication challenge found.');
    const cleanCode = code.trim().replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      throw new Error('Please enter the 6-digit code from your authenticator app.');
    }
    const totpHint = mfaResolver.hints.find(h => h.factorId === TotpMultiFactorGenerator.FACTOR_ID);
    if (!totpHint) throw new Error('TOTP security factor not found for this account.');

    try {
      const assertion = TotpMultiFactorGenerator.assertionForSignIn(totpHint.uid, cleanCode);
      const userCredential = await mfaResolver.resolveSignIn(assertion);
      setMfaResolver(null);
      await syncProfileDoc(userCredential.user);
      closeAuthModal();
    } catch (err: any) {
      console.error('[Auth] TOTP 2FA Verification Error:', err);
      if (err.code === 'auth/invalid-verification-code') {
        throw new Error('Incorrect 6-digit verification code. Please check your authenticator app and try again.');
      }
      throw new Error(err.message || 'Two-Factor Authentication failed.');
    }
  };

  const cancelMfaSignIn = () => {
    setMfaResolver(null);
    setAuthModalMode('login');
  };

  // 15. Sign Out
  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUserProfile(null);
    setIsTotpEnrolled(false);
    setTotpSecret(null);
    setMfaResolver(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isInitializing: loading,
        isAuthReady: !loading,
        isAuthModalOpen,
        authModalMode,
        isSyncHubOpen,
        isTotpEnrolled,
        totpSecret,
        mfaResolver,
        openAuthModal,
        closeAuthModal,
        setIsSyncHubOpen,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        setUpPhoneRecaptcha,
        sendPhoneOtp,
        confirmPhoneOtp,
        linkGoogleAccount,
        linkEmailAndPassword,
        linkPhoneOtp,
        synchronizeMasterPassword,
        resendVerificationEmail,
        sendPasswordReset,
        startTotpEnrollment,
        confirmTotpEnrollment,
        unenrollTotp,
        resolveTotpSignIn,
        cancelMfaSignIn,
        logout,
        refreshUserProfile,
        loginWithDemoRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export interface AuthLoadingScreenProps {
  label?: string;
  compact?: boolean;
}

export const AuthLoadingScreen: React.FC<AuthLoadingScreenProps> = ({
  label = 'Loading Ellic...',
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="ellix-auth-loading-compact ellix-ssr-skeleton-root w-full space-y-5 p-1 bg-[var(--ellix-bg-level-0,var(--ssr-bg,#070B14))] text-[var(--ellix-text-primary,var(--ssr-text,#F8FAFC))] font-['Plus_Jakarta_Sans',sans-serif]"
      >
        <span className="sr-only">{label}</span>
        <div className="p-5 sm:p-6 rounded-2xl border border-slate-800/80 bg-[#121826]/70 space-y-3">
          <div className="h-5 w-48 rounded-lg bg-slate-800/80 animate-pulse ellix-ssr-skeleton" />
          <div className="h-3.5 w-80 max-w-full rounded-lg bg-slate-800/70 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-4 rounded-2xl border border-slate-800/80 bg-[#121826]/70 space-y-2.5">
              <div className="h-3 w-20 rounded bg-slate-800/70 animate-pulse" />
              <div className="h-7 w-24 rounded-lg bg-slate-800/80 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="h-64 rounded-2xl border border-slate-800/80 bg-[#121826]/70 animate-pulse" />
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="ellix-auth-loading ellix-ssr-private ellix-ssr-skeleton w-full min-h-screen flex flex-row overflow-hidden bg-[var(--ellix-bg-level-0,var(--ssr-bg,#070B14))] text-[var(--ellix-text-primary,var(--ssr-text,#F8FAFC))] font-['Plus_Jakarta_Sans',sans-serif] text-left p-0"
    >
      <span className="sr-only">{label}</span>
      {/* Sidebar Shell Skeleton (Desktop) */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col justify-between border-r border-slate-800/80 bg-[#0B101B] p-4">
        <div className="space-y-5">
          <div className="flex items-center gap-2.5 px-1">
            <span className="ellix-ssr-brand-mark" aria-hidden="true">E</span>
            <div className="h-4 w-24 rounded-lg bg-slate-800/80 animate-pulse" />
          </div>
          <div className="p-3 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-2">
            <div className="h-3.5 w-28 rounded bg-slate-800/80 animate-pulse" />
            <div className="h-2.5 w-20 rounded bg-slate-800/60 animate-pulse" />
          </div>
          <div className="space-y-2 pt-2">
            {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <div key={idx} className="h-9 w-full rounded-xl bg-slate-900/70 border border-slate-800/50 animate-pulse" />
            ))}
          </div>
        </div>
        <div className="h-14 w-full rounded-xl bg-slate-900/70 border border-slate-800/60 animate-pulse" />
      </aside>

      {/* Main Content Area Skeleton */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar Skeleton */}
        <header className="h-14 sm:h-[58px] border-b border-slate-800/80 bg-[#0B101B]/90 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="md:hidden w-8 h-8 rounded-lg bg-slate-800/80 animate-pulse" />
            <div className="h-7 w-36 rounded-xl bg-slate-800/80 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-20 rounded-lg bg-slate-800/70 animate-pulse hidden sm:block" />
            <div className="h-8 w-8 rounded-lg bg-slate-800/70 animate-pulse" />
            <div className="h-8 w-28 rounded-lg bg-slate-800/80 animate-pulse" />
          </div>
        </header>

        {/* Dashboard Section Skeleton */}
        <div className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1720px] w-full mx-auto">
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-800/80 bg-[#121826]/70 space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="h-6 w-28 rounded-lg bg-slate-800/80 animate-pulse" />
              <div className="h-6 w-36 rounded-lg bg-slate-800/70 animate-pulse" />
            </div>
            <div className="h-8 w-64 max-w-full rounded-xl bg-slate-800/80 animate-pulse" />
            <div className="h-4 w-96 max-w-full rounded-lg bg-slate-800/60 animate-pulse" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-slate-800/80 bg-[#121826]/70 space-y-3">
                <div className="flex justify-between">
                  <div className="w-8 h-8 rounded-full bg-slate-800/80 animate-pulse" />
                  <div className="w-14 h-5 rounded-full bg-slate-800/70 animate-pulse" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 w-24 rounded bg-slate-800/70 animate-pulse" />
                  <div className="h-7 w-28 rounded bg-slate-800/80 animate-pulse" />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 h-72 rounded-2xl border border-slate-800/80 bg-[#121826]/70 animate-pulse" />
            <div className="lg:col-span-4 h-72 rounded-2xl border border-slate-800/80 bg-[#121826]/70 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
