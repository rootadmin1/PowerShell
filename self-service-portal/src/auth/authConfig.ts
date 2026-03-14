import { LogLevel } from '@azure/msal-browser';
import type { Configuration, PopupRequest } from '@azure/msal-browser';

// ─── Replace with your actual Azure AD App Registration values ────────────────
// For multi-tenant: authority must use 'organizations' or 'common'
export const MSAL_CONFIG: Configuration = {
  auth: {
    // Your App Registration client ID
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID ?? 'YOUR_CLIENT_ID',
    // 'organizations' = work/school accounts from any tenant (multi-tenant)
    // 'common'        = work/school + personal Microsoft accounts
    authority: `https://login.microsoftonline.com/organizations`,
    redirectUri: window.location.origin,
    postLogoutRedirectUri: window.location.origin,
  },
  cache: {
    cacheLocation: 'sessionStorage',
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) return;
        if (import.meta.env.DEV) {
          switch (level) {
            case LogLevel.Error:   console.error(message);   break;
            case LogLevel.Warning: console.warn(message);    break;
            case LogLevel.Info:    console.info(message);    break;
            case LogLevel.Verbose: console.debug(message);   break;
          }
        }
      },
    },
  },
};

// Scopes requested at login. openid + profile are always included.
// Add your Function App scope here if you use Function-level auth.
export const LOGIN_REQUEST: PopupRequest = {
  scopes: ['openid', 'profile', 'email', 'User.Read', 'GroupMember.Read.All'],
};

// Scopes for calling Azure Function Apps (add your Function App app ID here)
export const FUNCTION_APP_TOKEN_REQUEST = {
  scopes: [
    import.meta.env.VITE_FUNCTION_APP_SCOPE ?? 'api://YOUR_FUNCTION_APP_ID/.default',
  ],
};
