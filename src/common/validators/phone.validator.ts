import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';
import { PhoneUtils } from '../utils/phone.utils';

@ValidatorConstraint({ name: 'phoneNumber', async: false })
export class PhoneNumberValidator implements ValidatorConstraintInterface {
  validate(phoneNumber: string, args: ValidationArguments) {
    return PhoneUtils.validatePhoneNumber(phoneNumber);
  }

  defaultMessage(args: ValidationArguments) {
    return '유효하지 않은 전화번호 형식입니다.';
  }
}