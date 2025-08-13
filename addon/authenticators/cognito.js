import { set } from '@ember/object';
import { inject as service } from '@ember/service';

import {
  confirmSignIn,
  getCurrentUser,
  fetchAuthSession,
  signIn,
} from 'aws-amplify/auth';
import Base from 'ember-simple-auth/authenticators/base';

export default class CognitoAuthenticator extends Base {
  @service cognito;

  get poolId() {
    return this.cognito.poolId;
  }

  get clientId() {
    return this.cognito.clientId;
  }

  get authenticationFlowType() {
    return this.cognito.authenticationFlowType;
  }

  async restore({ poolId, clientId }) {
    this.cognito.configure({
      userPoolId: poolId,
      userPoolWebClientId: clientId,
    });
    const { username, signInDetails } = await getCurrentUser();

    const { tokens: session } = await fetchAuthSession();
    const user = {
      username,
      signInDetails,
      session,
    };
    debugger;
    return this._resolveAuth(user);
  }

  _makeAuthData(user, session) {
    debugger;
    return {
      poolId: user.pool.getUserPoolId(),
      clientId: user.pool.getClientId(),
      access_token: session.getIdToken().getJwtToken(),
    };
  }

  async _resolveAuth(user) {
    const { cognito } = this;
    cognito._setUser(user);
    // Now pull out the (promisified) user
    debugger;
    const session = await cognito.user.getSession();
    cognito.startRefreshTask(session);
    return this._makeAuthData(user, session);
  }

  _handleSignIn(user) {
    // console.log(user);
    debugger;
    if (user.challengeName) {
      // This is mainly for backward compat
      if (user.challengeName === 'NEW_PASSWORD_REQUIRED') {
        throw { state: { name: 'newPasswordRequired', user } };
      } else {
        throw { state: { name: user.challengeName, user } };
      }
    } else {
      return this._resolveAuth(user);
    }
  }

  async _handleNewPasswordRequired({ password, state: { user } }) {
    const user2 = await confirmSignIn({ challengeResponse: password });
    debugger;
    return this._handleSignIn(user2);
  }

  async _handleRefresh() {
    const { cognito } = this;
    const { user } = cognito;
    // Get the session, which will refresh it if necessary
    debugger;
    const session = await user.getSession();
    if (session.isValid()) {
      cognito.startRefreshTask(session);
      const { username, signInDetails } = await getCurrentUser();

      const { tokens: session } = await fetchAuthSession();
      const awsUser = {
        username,
        signInDetails,
        session,
      };
      debugger;
      return this._makeAuthData(awsUser, session);
    } else {
      throw new Error('session is invalid');
    }
  }

  _handleState(name, params) {
    if (name === 'refresh') {
      return this._handleRefresh();
    } else if (name === 'newPasswordRequired') {
      return this._handleNewPasswordRequired(params);
    } else {
      throw new Error('invalid state');
    }
  }

  async authenticate(params) {
    const { username, password, state } = params;
    if (state) {
      return this._handleState(state.name, params);
    }

    const { authenticationFlowType, cognito } = this;
    cognito.configure({ authenticationFlowType });

    const user = await signIn({ username, password });
    debugger;
    return this._handleSignIn(user);
  }

  async invalidate(data) {
    debugger;
    await this.cognito.user.signOut();
    set(this, 'cognito.user', undefined);
    return data;
  }
}
