# Managing users

## Sign in with Keycloak

On the ColombiaTransit stack, Keycloak manages user accounts and passwords.
Datatools stores project and feed access locally. Users appear in Datatools
after their first sign-in and start without grants. For the initial
administrator, follow [OpenID Connect sign-in](../dev/deployment.md#openid-connect-sign-in).

Signing out ends the Datatools session. Keycloak may still have an active
single sign-on session. Use Keycloak to reset a user's password or manage the
account.

## Grant project or feed access

Use the [Datatools grants API](https://github.com/ColombiaTransit/datatools-server#assign-project-and-feed-access)
with the administrator's signed-in session. List users with
`GET /api/auth/oidc/users`. Use the returned user ID when reading or updating
`/api/auth/oidc/users/<user.id>/grants`. Include the Datatools site origin
when making a write request.

| Scope | How to assign it |
| --- | --- |
| All feeds in a project | Set `projectId` and omit `feedId`. |
| One feed | Set both `projectId` and `feedId`. |

Supported roles are `viewer`, `editor`, `feed-manager`, `approver`, and
`project-admin`. A PUT replaces the user's complete grant list. Use the GET
endpoint to review current grants before editing them. Verify access by
opening the relevant project or feed as the affected user.

The upstream Auth0 user-management walkthrough remains available in the
[IBI Data Tools documentation](https://data-tools-docs.ibi-transit.com/en/latest/).
