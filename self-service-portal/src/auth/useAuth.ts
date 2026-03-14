import { useCallback } from 'react';
import {
  useMsal,
  useIsAuthenticated,
  useAccount,
} from '@azure/msal-react';
import { InteractionRequiredAuthError } from '@azure/msal-browser';
import { LOGIN_REQUEST, FUNCTION_APP_TOKEN_REQUEST } from './authConfig';
import { useUserStore } from '../store/userStore';

export function useAuth() {
  const { instance, accounts } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const account = useAccount(accounts[0] ?? {});
  const { profile } = useUserStore();

  const login = useCallback(async () => {
    try {
      await instance.loginPopup(LOGIN_REQUEST);
    } catch (err) {
      console.error('Login failed', err);
      throw err;
    }
  }, [instance]);

  const logout = useCallback(() => {
    instance.logoutPopup({ account: account ?? undefined });
  }, [instance, account]);

  /** Get a bearer token for calling the Azure Function App */
  const getFunctionToken = useCallback(async (): Promise<string> => {
    if (!account) throw new Error('No account signed in');
    try {
      const result = await instance.acquireTokenSilent({
        ...FUNCTION_APP_TOKEN_REQUEST,
        account,
      });
      return result.accessToken;
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        const result = await instance.acquireTokenPopup(FUNCTION_APP_TOKEN_REQUEST);
        return result.accessToken;
      }
      throw err;
    }
  }, [instance, account]);

  /** Get MS Graph token (for reading user groups, etc.) */
  const getGraphToken = useCallback(async (): Promise<string> => {
    if (!account) throw new Error('No account signed in');
    try {
      const result = await instance.acquireTokenSilent({
        scopes: ['User.Read', 'GroupMember.Read.All'],
        account,
      });
      return result.accessToken;
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) {
        const result = await instance.acquireTokenPopup({
          scopes: ['User.Read', 'GroupMember.Read.All'],
        });
        return result.accessToken;
      }
      throw err;
    }
  }, [instance, account]);

  return {
    isAuthenticated,
    account,
    profile,
    login,
    logout,
    getFunctionToken,
    getGraphToken,
  };
}
