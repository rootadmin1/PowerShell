/**
 * Runs once after login to:
 *  1. Fetch the user's Azure AD profile via Graph
 *  2. Resolve their group memberships
 *  3. Determine if they're an admin
 *  4. Bootstrap tenant data
 */

import { useEffect, useRef } from 'react';
import { useMsal } from '@azure/msal-react';
import { getMe, getMyGroups } from '../services/graphService';
import { useUserStore } from '../store/userStore';
import { useTenantStore } from '../store/tenantStore';
import { MOCK_TENANTS } from '../services/mockData';

// Group object ID that grants portal admin rights
const ADMIN_GROUP_ID = import.meta.env.VITE_ADMIN_GROUP_ID ?? 'g-obj-2';

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { instance, accounts } = useMsal();
  const { setProfile } = useUserStore();
  const { setTenants, setCurrentTenant } = useTenantStore();
  const initialized = useRef(false);

  useEffect(() => {
    const account = accounts[0];
    if (!account || initialized.current) return;
    initialized.current = true;

    async function init() {
      try {
        // Acquire Graph token silently
        const result = await instance.acquireTokenSilent({
          scopes: ['User.Read', 'GroupMember.Read.All'],
          account,
        });
        const token = result.accessToken;

        const [me, groups] = await Promise.all([getMe(token), getMyGroups(token)]);
        const groupIds = groups.map((g) => g.id);

        setProfile({
          oid:             me.id,
          upn:             me.userPrincipalName,
          displayName:     me.displayName,
          tenantId:        account.tenantId,
          groups:          groupIds,
          isAdmin:         groupIds.includes(ADMIN_GROUP_ID),
        });

        // Bootstrap tenants (replace with API call in production)
        const activeTenants = MOCK_TENANTS.filter(
          (t) => t.tenantId === account.tenantId
        );
        setTenants(MOCK_TENANTS);
        if (activeTenants.length > 0) {
          setCurrentTenant(activeTenants[0]);
        }
      } catch (err) {
        console.error('AuthInitializer failed', err);
        // Fallback: set minimal profile from MSAL claims
        setProfile({
          oid:         account.localAccountId,
          upn:         account.username,
          displayName: account.name ?? account.username,
          tenantId:    account.tenantId,
          groups:      ['g-obj-1', 'g-obj-2', 'g-obj-3', 'g-obj-4'], // demo fallback
          isAdmin:     true, // demo fallback
        });
        setTenants(MOCK_TENANTS);
        setCurrentTenant(MOCK_TENANTS[0]);
      }
    }

    init();
  }, [accounts, instance, setProfile, setTenants, setCurrentTenant]);

  return <>{children}</>;
}
