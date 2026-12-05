// @flow

import { type AppState, Auth0Provider } from '@auth0/auth0-react'
// minified file is imported because of https://github.com/bugsnag/bugsnag-js/issues/366
import bugsnag from 'bugsnag-js/dist/bugsnag.min'
import createPlugin from 'bugsnag-react'
import * as React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import {ToastContainer} from 'react-toastify'

import AdminPage from '../../admin/components/AdminPage'
import MainAlertsViewer from '../../alerts/containers/MainAlertsViewer'
import ActiveAlertEditor from '../../alerts/containers/ActiveAlertEditor'
import OidcAuthProvider from '../auth/AppAuth'
import Login from '../components/Login'
import PageNotFound from '../components/PageNotFound'
import { AUTH0_CLIENT_ID, AUTH0_DEFAULT_SCOPE, AUTH0_DISABLED, AUTH0_DOMAIN } from '../constants'
import ActiveGtfsEditor from '../../editor/containers/ActiveGtfsEditor'
import ActiveFeedSourceViewer from '../../manager/containers/ActiveFeedSourceViewer'
import ActiveProjectsList from '../../manager/containers/ActiveProjectsList'
import ActiveProjectViewer from '../../manager/containers/ActiveProjectViewer'
import ActiveLicenseTerms from '../../public/containers/ActiveLicenseTerms'
import ActivePublicLandingPage from '../../public/containers/ActivePublicLandingPage'
import ActiveUserAccount from '../../public/containers/ActiveUserAccount'
import ActiveUserHomePage from '../../manager/containers/ActiveUserHomePage'
import CreateProject from '../../manager/containers/CreateProject'
import ActiveGtfsPlusEditor from '../../gtfsplus/containers/ActiveGtfsPlusEditor'
import AppRouter from '../routing/AppRouter'
import browserHistory from '../routing/browserHistory'
import RoutedPage from '../routing/RoutedPage'

import ActiveUserRetriever from './ActiveUserRetriever'
import AppInfoRetriever from './AppInfoRetriever'
import LocalUserRetriever from './LocalUserRetriever'
import wrapComponentInAuthStrategy from './wrapComponentInAuthStrategy'

const SettingsRedirect = () => <Navigate replace to='/settings/profile' />
const AdminRedirect = () => <Navigate replace to='/admin/users' />

function createRoutes (oidc: boolean) {
  const loginOptional = Component => wrapComponentInAuthStrategy(Component)
  const authRequired = Component => wrapComponentInAuthStrategy(Component, true, false, oidc)
  const adminRequired = Component => wrapComponentInAuthStrategy(Component, true, true, oidc)
  const feedSourceViewer = authRequired(ActiveFeedSourceViewer)
  return [
    {
      component: authRequired(SettingsRedirect),
      path: '/settings'
    },
    {
      component: authRequired(ActiveUserAccount),
      path: '/settings/:subpage/:projectId?'
    },
    {
      component: adminRequired(AdminRedirect),
      path: '/admin'
    },
    {
      component: adminRequired(AdminPage),
      path: '/admin/:subpage'
    },
    {
      component: authRequired(MainAlertsViewer),
      path: '/alerts'
    },
    {
      component: authRequired(ActiveAlertEditor),
      path: '/alerts/new'
    },
    {
      component: authRequired(ActiveAlertEditor),
      path: '/alert/:alertId'
    },
    {
      component: authRequired(ActiveUserHomePage),
      path: '/home/:projectId?'
    },
    ...(!oidc ? [{
      component: authRequired(ActiveLicenseTerms),
      path: '/license'
    }] : []),
    {
      component: loginOptional(ActivePublicLandingPage),
      path: '/'
    },
    {
      component: authRequired(ActiveProjectsList),
      path: '/project'
    },
    {
      component: authRequired(CreateProject),
      path: '/project/new'
    },
    {
      component: authRequired(ActiveProjectViewer),
      path: '/project/:projectId/:subpage?/:subsubpage?'
    },
    {
      component: authRequired(ActiveGtfsEditor),
      path:
        '/feed/:feedSourceId/edit/:activeComponent?/:activeEntityId?/:subComponent?/:subEntityId?/:subSubComponent?/:activeSubSubEntity?'
    },
    {
      component: feedSourceViewer,
      path: '/feed/:feedSourceId/version/:feedVersionIndex/:subpage?/:subsubpage?'
    },
    {
      component: feedSourceViewer,
      path: '/feed/:feedSourceId/:subpage?/:subsubpage?'
    },
    {
      component: authRequired(ActiveGtfsPlusEditor),
      path: '/gtfsplus/:feedSourceId/:feedVersionId'
    },
    {
      component: loginOptional(PageNotFound),
      path: '*'
    }
  ]
}

const oidcRoutes = createRoutes(true)
const standardRoutes = createRoutes(false)

export function AppRoutes ({oidc}: {oidc: boolean}) {
  return (
    <AppRouter>
      <Routes>
        <Route element={<Login />} path='/login' />
        {(oidc ? oidcRoutes : standardRoutes).map(({component, path}) => (
          <Route element={<RoutedPage component={component} />} key={path} path={path} />
        ))}
      </Routes>
    </AppRouter>
  )
}

export default class App extends React.Component<{}> {
  /**
   * Performs the redirect to the login-protected page after the user has entered credentials.
   */
  handleRedirect = (appState?: AppState) => {
    browserHistory.push((appState && appState.returnTo) || window.location.pathname)
  }

  renderRoutes = (authMode?: 'oidc') => {
    const oidc = authMode === 'oidc'
    const appContent = <AppRoutes oidc={oidc} />
    if (oidc) return <OidcAuthProvider>{appContent}</OidcAuthProvider>
    return AUTH0_DISABLED ? <>
      <LocalUserRetriever />
      {appContent}
    </>
      : (
        <Auth0Provider
          authorizationParams={{
            audience: '',
            redirect_uri: window.location.origin,
            scope: AUTH0_DEFAULT_SCOPE
          }}
          // Continue to cache tokens in localstorage (speeds up updating login state when refreshing pages).
          cacheLocation='localstorage'
          clientId={AUTH0_CLIENT_ID}
          domain={AUTH0_DOMAIN}
          onRedirectCallback={this.handleRedirect}
          useFormData={false}
        >
          <ActiveUserRetriever />
          {appContent}
        </Auth0Provider>
      )
  }

  render () {
    const content = (
      <>
        <AppInfoRetriever renderApp={this.renderRoutes} />
        <ToastContainer />
      </>
    )
    const bugsnagKey = process.env.BUGSNAG_KEY
    if (typeof bugsnagKey === 'string' && /^[a-f0-9]{32}$/i.test(bugsnagKey.trim())) {
      const bugsnagClient = bugsnag(bugsnagKey.trim())
      const ErrorBoundary = bugsnagClient.use(createPlugin(React))
      return (
        <ErrorBoundary>
          {content}
        </ErrorBoundary>
      )
    } else {
      return content
    }
  }
}
