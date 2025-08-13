import BaseService from 'ember-cognito/services/cognito';

import ENV from '../config/environment';

const cognitoEnv = Object.assign(
  {
    autoRefreshSession: false,
  },
  ENV.cognito,
);

export default class CognitoService extends BaseService {
  get poolId() {
    return cognitoEnv.poolId;
  }

  get clientId() {
    return cognitoEnv.clientId;
  }

  get autoRefreshSession() {
    return cognitoEnv.autoRefreshSession;
  }

  get authenticationFlowType() {
    return cognitoEnv.authenticationFlowType;
  }
}
