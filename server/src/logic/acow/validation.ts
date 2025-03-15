import { version as uuidVersion } from 'uuid';
import { validate as uuidValidate } from 'uuid';

function isValidUsernameFmt(username: string): boolean {
  return username.length >= 3 && username.length <= 10 && /^[a-zA-Z0-9]+$/.test(username);
}

function isValidUuidV4(uuid: string) {
  return uuidValidate(uuid) && uuidVersion(uuid) === 4;
}

export {isValidUsernameFmt, isValidUuidV4};