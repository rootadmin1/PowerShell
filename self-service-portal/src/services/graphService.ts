/**
 * Microsoft Graph API helpers.
 * Used to resolve the current user's group memberships after login.
 */

const GRAPH_BASE = 'https://graph.microsoft.com/v1.0';

async function graphGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${GRAPH_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Graph ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export interface GraphUser {
  id: string;
  displayName: string;
  userPrincipalName: string;
}

export interface GraphGroup {
  id: string;
  displayName: string;
}

/** Fetch the signed-in user's profile */
export async function getMe(token: string): Promise<GraphUser> {
  return graphGet<GraphUser>('/me', token);
}

/** Fetch all transitive group memberships for the signed-in user */
export async function getMyGroups(token: string): Promise<GraphGroup[]> {
  type Response = { value: GraphGroup[] };
  const data = await graphGet<Response>(
    '/me/transitiveMemberOf/microsoft.graph.group?$select=id,displayName',
    token
  );
  return data.value;
}
