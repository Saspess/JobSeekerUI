import { AbstractControl, ValidationErrors } from '@angular/forms';

export class ValidationHelper {
    static whitespaceValidator(
        control: AbstractControl
    ): ValidationErrors | null {
        if (control.value == null || control.value === '') {
            return null;
        }

        if (
            typeof control.value === 'string' &&
            control.value.trim().length === 0
        ) {
            return { whitespace: true };
        }

        return null;
    }
}
