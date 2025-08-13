import EmberObject, { computed } from '@ember/object';
import { readOnly } from '@ember/object/computed';

import {
  updatePassword,
  fetchAuthSession,
  signOut,
  fetchUserAttributes,
  updateUserAttributes,
  sendUserAttributeVerificationCode,
  confirmUserAttribute,
} from 'aws-amplify/auth';
import { Promise } from 'rsvp';

import { normalizeAttributes } from './utils';

//
// Wraps an AWS CognitoUser.
//
export default class CognitoUser extends EmberObject {
  @computed('user')
  get username() {
    debugger;
    return this.user.getUsername();
  }
  @readOnly('user.attributes') attributes;

  _callback(method, ...args) {
    return new Promise((resolve, reject) => {
      try {
        this.user[method](...args, (err, result) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
      } catch (error) {
        reject(error);
      }
    }, `cognito-user#${method}`);
  }

  changePassword(oldPassword, newPassword) {
    debugger;
    return updatePassword({ oldPassword, newPassword });
  }

  deleteAttributes(attributeList) {
    return this._callback('deleteAttributes', attributeList);
  }

  deleteUser() {
    return this._callback('deleteUser');
  }

  getAttributeVerificationCode(attributeName) {
    debugger;
    return sendUserAttributeVerificationCode({
      userAttributeKey: attributeName,
    });
  }

  getSession() {
    debugger;
    return fetchAuthSession();
  }

  getUserAttributes() {
    debugger;
    return fetchUserAttributes();
  }

  async getUserAttributesHash() {
    debugger;
    const result = await fetchUserAttributes();
    return normalizeAttributes(result, false);
  }

  signOut() {
    return signOut();
  }

  updateAttributes(attributes) {
    const normalized = normalizeAttributes(attributes);
    debugger;
    return updateUserAttributes({ userAttributes: normalized });
  }

  verifyAttribute(attributeName, confirmationCode) {
    debugger;
    return confirmUserAttribute({
      userAttributeKey: attributeName,
      confirmationCode,
    });
  }

  // Non-AWS method
  async getGroups() {
    const session = await this.getSession();
    let payload = session.getIdToken().payload || {};
    return payload['cognito:groups'] || [];
  }
}
